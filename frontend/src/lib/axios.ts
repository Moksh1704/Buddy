import axios, { type AxiosError } from "axios";
import { env } from "@/config/env";

/**
 * The single HTTP client for the app. Feature modules (built later)
 * import this instance instead of calling `axios` directly, so base
 * URL, headers, timeouts, and error normalization live in exactly
 * one place (Single Responsibility) and can change without touching
 * call sites (Open/Closed).
 */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Placeholder for auth token attachment once the backend's auth
// scheme is known — kept here so there is exactly one place to wire
// it up. Intentionally a no-op until then.
apiClient.interceptors.request.use((config) => {
  return config;
});

/**
 * Normalizes FastAPI's error shape (`{ detail: string | object }`)
 * into a plain message string, so UI code never needs to know how
 * the backend formats errors.
 */
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ detail?: string }>;
    const detail = axiosError.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (axiosError.message) return axiosError.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
