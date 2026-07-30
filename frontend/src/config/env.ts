/**
 * Single source of truth for environment configuration.
 *
 * Every other module reads config through `env`, never through
 * `import.meta.env` directly. That keeps environment access in one
 * place (Dependency Inversion: consumers depend on this abstraction,
 * not on Vite's env mechanism) and fails fast with a clear error
 * instead of the app silently calling `undefined/api/...` at runtime.
 */
function readApiBaseUrl(): string {
  const value = import.meta.env.VITE_API_BASE_URL;
  if (!value) {
    throw new Error(
      "Missing VITE_API_BASE_URL. Copy .env.example to .env and set it to your FastAPI backend URL.",
    );
  }
  return value;
}

export const env = {
  apiBaseUrl: readApiBaseUrl(),
} as const;
