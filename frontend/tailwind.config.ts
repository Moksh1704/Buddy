import type { Config } from "tailwindcss";

/**
 * Tailwind is configured to read color values from CSS custom properties
 * (defined in src/index.css). This is what makes theming possible:
 * components use semantic classes like `bg-surface` or `text-primary`,
 * and the *values* those resolve to change when the `dark`/`light`
 * class on <html> changes. Components never hardcode hex values.
 */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "rgb(var(--color-bg-base) / <alpha-value>)",
        surface: "rgb(var(--color-bg-surface) / <alpha-value>)",
        "surface-2": "rgb(var(--color-bg-surface-2) / <alpha-value>)",
        "surface-hover": "rgb(var(--color-bg-surface-hover) / <alpha-value>)",
        border: {
          DEFAULT: "rgb(var(--color-border) / <alpha-value>)",
          subtle: "rgb(var(--color-border-subtle) / <alpha-value>)",
        },
        primary: {
          DEFAULT: "rgb(var(--color-text-primary) / <alpha-value>)",
          foreground: "rgb(var(--color-bg-base) / <alpha-value>)",
        },
        secondary: "rgb(var(--color-text-secondary) / <alpha-value>)",
        tertiary: "rgb(var(--color-text-tertiary) / <alpha-value>)",
        // Aliases for shadcn-style semantic names used across some
        // components (Hero, TodaysPlan, etc). These map onto the same
        // CSS variables as the tokens above rather than introducing new
        // values, so `text-foreground` and `text-primary` always stay
        // in sync, as do `bg-card`/`bg-surface` and `bg-background`/`bg-base`.
        foreground: "rgb(var(--color-text-primary) / <alpha-value>)",
        background: "rgb(var(--color-bg-base) / <alpha-value>)",
        card: "rgb(var(--color-bg-surface) / <alpha-value>)",
        muted: {
          foreground: "rgb(var(--color-text-secondary) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--color-accent) / <alpha-value>)",
          hover: "rgb(var(--color-accent-hover) / <alpha-value>)",
          muted: "rgb(var(--color-accent-muted) / <alpha-value>)",
        },
        success: "rgb(var(--color-success) / <alpha-value>)",
        warning: "rgb(var(--color-warning) / <alpha-value>)",
        danger: "rgb(var(--color-danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter var", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        lg: "10px",
        xl: "14px",
        "2xl": "18px",
      },
      boxShadow: {
        panel: "0 0 0 1px rgb(var(--color-border) / 1), 0 8px 24px -8px rgb(0 0 0 / 0.5)",
        glow: "0 0 0 1px rgb(var(--color-accent) / 0.4), 0 0 24px -4px rgb(var(--color-accent) / 0.35)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config;