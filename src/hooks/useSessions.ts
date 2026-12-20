
import { useQuery } from '@tanstack/react-query';

import { getSessions } from '@/services/sessionsApi';

import { TutorSession } from '@/types/tutoring';

export const useSessions = () => {
  const query = useQuery<TutorSession[], Error>({
    queryKey: ['sessions'],
    queryFn: getSessions,
    staleTime: 1000 * 60 * 5,
  });

  return {
    sessions: query.data ?? [],
    loading: query.isLoading,
    error: query.error?.message ?? null,
    refreshSessions: async () => {
      await query.refetch();
    },
  };
};
