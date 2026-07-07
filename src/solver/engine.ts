import type { CancelSignal, OperatorType, Solution, SolverRequest, SolverResult } from '../shared/types';
import {
  EPSILON,
  MAX_EXPONENT_BASE,
  MAX_EXPONENT_VALUE,
  MAX_INTERMEDIATE,
  OPERATORS,
  OPERATOR_SYMBOL,
  SOLVER_TIMEOUT_MS,
  TARGET_VALUE,
} from '../shared/constants';

type Op = OperatorType;

interface ExprNode {
  val: number;
  expr: string;
  display: string;
  ops: Set<Op>;
  fp: string;
}

function makeLeaf(n: number): ExprNode {
  return {
    val: n,
    expr: String(n),
    display: String(n),
    ops: new Set<Op>(),
    fp: String(n),
  };
}

function applyOp(a: ExprNode, b: ExprNode, op: Op): ExprNode | null {
  let val: number;
  switch (op) {
    case 'add':
      val = a.val + b.val;
      break;
    case 'sub':
      val = a.val - b.val;
      break;
    case 'mul':
      val = a.val * b.val;
      break;
    case 'div':
      if (Math.abs(b.val) < EPSILON) return null;
      val = a.val / b.val;
      break;
    case 'pow':
      if (Math.abs(a.val) > MAX_EXPONENT_BASE || b.val < 0 || b.val > MAX_EXPONENT_VALUE) return null;
      val = a.val ** b.val;
      break;
  }

  if (!Number.isFinite(val) || Number.isNaN(val) || Math.abs(val) > MAX_INTERMEDIATE) return null;

  const ops = new Set([...a.ops, ...b.ops, op]);

  let fp: string;
  if (op === 'add' || op === 'mul') {
    const sorted = [a.fp, b.fp].sort();
    fp = `(${sorted[0]}${op}${sorted[1]})`;
  } else {
    fp = `(${a.fp}${op}${b.fp})`;
  }

  return {
    val,
    expr: `(${a.expr}${op}${b.expr})`,
    display: `(${a.display} ${OPERATOR_SYMBOL[op]} ${b.display})`,
    ops,
    fp,
  };
}

function permutations(arr: number[]): number[][] {
  if (arr.length <= 1) return [arr];
  const result: number[][] = [];
  arr.forEach((first, i) => {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const perm of permutations(rest)) {
      result.push([first, ...perm]);
    }
  });
  return result;
}

function solveRecursive(
  nodes: ExprNode[],
  enabledOps: Op[],
  seen: Set<string>,
  solutions: Solution[],
): void {
  if (nodes.length === 1) {
    const node = nodes[0] as ExprNode;
    if (!Number.isFinite(node.val) || Number.isNaN(node.val)) return;
    if (Math.abs(node.val - TARGET_VALUE) < EPSILON && !seen.has(node.fp)) {
      seen.add(node.fp);
      solutions.push({
        expression: node.expr,
        displayExpression: node.display,
        usesOperators: [...node.ops].sort(),
      });
    }
    return;
  }

  for (let i = 0; i < nodes.length; i++) {
    const nodeA = nodes[i] as ExprNode;
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const nodeB = nodes[j] as ExprNode;
      for (const op of enabledOps) {
        if ((op === 'add' || op === 'mul') && i > j) continue;

        const result = applyOp(nodeA, nodeB, op);
        if (!result) continue;

        const remaining: ExprNode[] = [];
        for (let k = 0; k < nodes.length; k++) {
          if (k !== i && k !== j) {
            remaining.push(nodes[k] as ExprNode);
          }
        }
        remaining.push(result);

        solveRecursive(remaining, enabledOps, seen, solutions);
      }
    }
  }
}

export function solve(req: SolverRequest): SolverResult {
  const startTime = Date.now();
  const { numbers, operatorToggles, timeoutMs, cancelSignal } = req;
  const deadline = timeoutMs != null ? startTime + timeoutMs : startTime + SOLVER_TIMEOUT_MS;

  const enabledOps: Op[] = OPERATORS.filter((op) => operatorToggles[op]);

  const seen = new Set<string>();
  const solutions: Solution[] = [];

  const perms = permutations([...numbers]);

  for (const perm of perms) {

    // Check cancel signal at each outer loop iteration
    if (cancelSignal?.cancelled) {
      return {
        solutions,
        timedOut: false,
        truncated: true,
        elapsedMs: Date.now() - startTime,
      };
    }

    // Check timeout at each outer loop iteration
    if (Date.now() > deadline) {
      return {
        solutions,
        timedOut: true,
        truncated: true,
        elapsedMs: Date.now() - startTime,
      };
    }

    const nodes: ExprNode[] = perm.map(makeLeaf);
    solveRecursive(nodes, enabledOps, seen, solutions);
  }

  return {
    solutions,
    timedOut: false,
    truncated: false,
    elapsedMs: Date.now() - startTime,
  };
}

export function createCancelSignal(): CancelSignal {
  return { cancelled: false };
}
