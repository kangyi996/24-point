import { useRef, useCallback, useState } from 'react';
import type { SolverRequest, SolverResult } from '../shared/types';

interface UseSolverReturn {
  solveAsync: (request: SolverRequest) => Promise<SolverResult>;
  cancel: () => void;
  isSolving: boolean;
  lastResult: SolverResult | null;
  lastError: Error | null;
}

export function useSolver(): UseSolverReturn {
  const workerRef = useRef<Worker | null>(null);
  const idRef = useRef(0);
  const [isSolving, setIsSolving] = useState(false);
  const [lastResult, setLastResult] = useState<SolverResult | null>(null);
  const [lastError, setLastError] = useState<Error | null>(null);

  const solveAsync = useCallback((request: SolverRequest): Promise<SolverResult> => {
    // Cancel previous
    if (workerRef.current) {
      workerRef.current.terminate();
    }

    return new Promise((resolve, reject) => {
      const worker = new Worker(
        new URL('../workers/solver.worker.ts', import.meta.url),
        { type: 'module' }
      );
      workerRef.current = worker;
      const id = String(++idRef.current);

      setIsSolving(true);
      setLastError(null);

      worker.onmessage = (e: MessageEvent<{ id: string; result: SolverResult }>) => {
        if (e.data.id === id) {
          setLastResult(e.data.result);
          setIsSolving(false);
          worker.terminate();
          workerRef.current = null;
          resolve(e.data.result);
        }
      };

      worker.onerror = (err) => {
        const error = new Error(err.message);
        setLastError(error);
        setIsSolving(false);
        worker.terminate();
        workerRef.current = null;
        reject(error);
      };

      worker.postMessage({ id, request });
    });
  }, []);

  const cancel = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
      setIsSolving(false);
    }
  }, []);

  return { solveAsync, cancel, isSolving, lastResult, lastError };
}
