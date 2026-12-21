import {
  QueryCache,
  QueryClient,
  MutationCache,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { ApiError, normalizeApiError } from './api';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      const apiError = normalizeApiError(error);

      if (apiError.status === 401) return;

      toast.error(apiError.message);
    },
  }),

  mutationCache: new MutationCache({
    onError: (error) => {
      const apiError = normalizeApiError(error);

      toast.error(apiError.message);
    },
  }),

  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: (failureCount, error) => {
        if (
          error instanceof ApiError &&
          error.status >= 400 &&
          error.status < 500
        ) {
          return false;
        }

        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});