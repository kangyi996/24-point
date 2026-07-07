import { solve } from '../solver/engine';
import type { SolverRequest, SolverResult } from '../shared/types';

interface WorkerMessage {
  id: string;
  request: SolverRequest;
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const { id, request } = e.data;
  const result: SolverResult = solve(request);
  self.postMessage({ id, result });
};
