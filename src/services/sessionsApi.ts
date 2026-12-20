
import { supabase } from '@/services/supabase';
import { TutorSession } from '@/types/tutoring';

export const getSessions = async (): Promise<TutorSession[]> => {
  const { data, error } = await supabase
    .from('sessions')
    .select('*');

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TutorSession[];
};

export const getSessionById = async (
  id: number,
): Promise<TutorSession | undefined> => {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as TutorSession | undefined;
};
