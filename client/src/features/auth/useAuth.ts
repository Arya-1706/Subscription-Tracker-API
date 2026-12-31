import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  getCurrentUser,
  signIn,
  signOut,
  signUp,
  type SignInData,
  type SignUpData,
} from '../../api/auth';
import { normalizeApiError } from '../../lib/api';
import type { User } from '../../types/user';

export const userQueryOptions = queryOptions({
  queryKey: ['me'],
  queryFn: async (): Promise<User | null> => {
    try {
      return await getCurrentUser();
    } catch (error) {
      const apiError = normalizeApiError(error);

      if (apiError.status === 401) {
        return null;
      }

      throw apiError;
    }
  },
  retry: false,
});

export function useUser() {
  return useQuery(userQueryOptions);
}

export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SignInData) => signIn(data),
    onSuccess: (user) => {
      queryClient.setQueryData(['me'], user);
      toast.success('Welcome back!');
    },
  });
}

export function useSignUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SignUpData) => signUp(data),
    onSuccess: (user) => {
      queryClient.setQueryData(['me'], user);
      toast.success('Account created successfully!');
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(['me'], null);
      toast.success('Signed out successfully.');
    },
  });
}