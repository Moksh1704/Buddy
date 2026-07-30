import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges conditional class names and resolves conflicting Tailwind
 * utility classes (e.g. `px-2` vs `px-4`) so the last one wins
 * predictably. Used by every component that accepts a `className`
 * prop for style overrides — see components/ui for examples.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
