
import { supabase } from '@/services/supabase';
import type { Session, User } from '@supabase/supabase-js';

export type SignUpData = {
  fullName: string;
  email: string;
  password: string;
};

export type AuthResult = {
  user: User | null;
  session: Session | null;
};

export const signUp = async ({
  fullName,
  email,
  password,
}: SignUpData): Promise<AuthResult> => {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: data.user,
    session: data.session,
  };
};

export const signIn = async (
  email: string,
  password: string,
): Promise<AuthResult> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: data.user,
    session: data.session,
  };
};

export const signOut = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
};

export const getCurrentSession = async (): Promise<Session | null> => {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  return data.session;
};
