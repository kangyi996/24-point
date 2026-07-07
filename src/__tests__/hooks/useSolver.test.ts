import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSolver } from '../../hooks/useSolver';
import type { SolverRequest, SolverResult } from '../../shared/types';

interface WorkerMessage {
  id: string;
  request: SolverRequest;
}

interface WorkerResponse {
  id: string;
  result: SolverResult;
}

// Mock Worker
class MockWorker {
  onmessage: ((e: MessageEvent<WorkerResponse>) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  posted: WorkerMessage[] = [];

  postMessage(data: WorkerMessage) {
    this.posted.push(data);
  }

  terminate() { /* mock */ }

  simulateResult(id: string, result: SolverResult) {
    this.onmessage?.({ data: { id, result } } as MessageEvent<WorkerResponse>);
  }

  simulateError(message: string) {
    this.onerror?.({ message } as ErrorEvent);
  }
}

describe('useSolver', () => {
  let mockWorker: MockWorker;

  beforeEach(() => {
    mockWorker = new MockWorker();
    vi.stubGlobal('Worker', vi.fn(() => mockWorker));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should send solve request to worker', async () => {
    const { result } = renderHook(() => useSolver());

    await act(async () => {
      void result.current.solveAsync({
        numbers: [3, 3, 8, 8],
        operatorToggles: { add: true, sub: true, mul: true, div: true, pow: true },
      });
    });

    expect(result.current.isSolving).toBe(true);
    expect(mockWorker.posted.length).toBe(1);
  });
});
