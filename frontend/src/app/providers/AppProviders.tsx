import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { BrowserRouter } from "react-router-dom";
import { queryClient } from "@/lib/queryClient";
import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { BuddyChatProvider } from "./BuddyChatProvider";

/**
 * Single composition point for app-wide providers. Adding a new
 * cross-cutting concern (auth context, toast provider, i18n, ...)
 * later means editing this one file, not every entry point —
 * keeps `main.tsx` and tests free of provider-wiring noise.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <BuddyChatProvider>{children}</BuddyChatProvider>
        </BrowserRouter>
      </ThemeProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}