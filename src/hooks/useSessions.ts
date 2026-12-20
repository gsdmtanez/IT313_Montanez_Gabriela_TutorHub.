
import { useCallback, useEffect, useState } from 'react';

import { getSessions } from '@/services/sessionsApi';
import { TutorSession } from '@/types/tutoring';

type UseSessionsResult = {
  sessions: TutorSession[];
  loading: boolean;
  error: string | null;
  refreshSessions: () => Promise<void>;
};

export const useSessions = (): UseSessionsResult => {
  const [sessions, setSessions] = useState<TutorSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getSessions();

      setSessions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load tutoring sessions.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);

  return {
    sessions,
    loading,
    error,
    refreshSessions,
  };
};
