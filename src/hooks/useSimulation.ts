import { useState, useCallback } from 'react';
import type { SimulationResult, SerializedGraph } from '../types';
import { simulate } from '../services/mockApi';

interface UseSimulationResult {
  result: SimulationResult | null;
  loading: boolean;
  error: string | null;
  runSimulation: (graph: SerializedGraph) => Promise<void>;
  clearResult: () => void;
}

export function useSimulation(): UseSimulationResult {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = useCallback(async (graph: SerializedGraph) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await simulate(graph);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, runSimulation, clearResult };
}
