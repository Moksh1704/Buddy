import { QueryClient } from "@tanstack/react-query";

/**
 * The single QueryClient instance for the app. Centralizing defaults
 * here means every future `useQuery`/`useMutation` call inherits
 * consistent caching and retry behavior without repeating options at
 * every call site.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});
