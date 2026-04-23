import { useState, useEffect } from 'react';
import type { AutomationAction } from '../types';
import { getAutomations } from '../services/mockApi';

interface UseAutomationsResult {
  automations: AutomationAction[];
  loading: boolean;
  error: string | null;
}

export function useAutomations(): UseAutomationsResult {
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getAutomations()
      .then((data) => {
        if (!cancelled) {
          setAutomations(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load automations');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { automations, loading, error };
}
