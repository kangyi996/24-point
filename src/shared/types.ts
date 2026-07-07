/** 扑克牌数字 1=A ~ 13=K */
export type NumberCard = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export type OperatorType = 'add' | 'sub' | 'mul' | 'div' | 'pow';

export type OperatorToggles = Record<OperatorType, boolean>;

export type NumberToggles = Record<NumberCard, boolean>;

export interface CancelSignal {
  cancelled: boolean;
}

export interface SolverRequest {
  numbers: [NumberCard, NumberCard, NumberCard, NumberCard];
  operatorToggles: OperatorToggles;
  timeoutMs?: number;
  cancelSignal?: CancelSignal;
}

export interface Solution {
  expression: string;
  displayExpression: string;
  usesOperators: OperatorType[];
}

export interface SolverResult {
  solutions: Solution[];
  timedOut: boolean;
  truncated: boolean;
  elapsedMs: number;
}

export interface GameRound {
  id: string;
  numbers: [NumberCard, NumberCard, NumberCard, NumberCard];
  startedAt: number;
  solvedAt?: number;
  failed: boolean;
  failureReason?: 'viewed-answer' | 'wrong-submission';
}

export interface GameStats {
  streak: number;
  perPuzzleMs: number;
  cumulativeMs: number;
  currentRound: GameRound | null;
}

export interface Settings {
  operatorToggles: OperatorToggles;
  numberToggles: NumberToggles;
}

export interface GeneratedPuzzle {
  numbers: [NumberCard, NumberCard, NumberCard, NumberCard];
}
