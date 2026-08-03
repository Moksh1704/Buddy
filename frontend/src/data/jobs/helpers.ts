/**
 * Small utilities shared across job data files.
 * Kept intentionally minimal — only what the mock data needs.
 */

import type { Currency, SalaryUnit } from "../../types/job";

/** Builds a stable, human-readable id like "backend-001". */
export function generateId(prefix: string, sequence: number): string {
  return `${prefix}-${String(sequence).padStart(3, "0")}`;
}

/** Returns an ISO date string `days` in the past, relative to today. */
export function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split("T")[0];
}

/** Returns an ISO date string `days` in the future, relative to today. */
export function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

/** Formats a salary range for display, e.g. "INR 18–28 LPA". */
export function formatSalary(
  minSalary: number,
  maxSalary: number,
  salaryUnit: SalaryUnit,
  currency: Currency = "INR",
): string {
  return `${currency} ${minSalary}\u2013${maxSalary} ${salaryUnit}`;
}