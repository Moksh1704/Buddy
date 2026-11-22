/**
 * Job domain types for the Buddy career platform.
 * Designed for future backend integration (REST/GraphQL) — keep field
 * names and shapes in sync with the API contract when it is finalized.
 */

export type WorkMode = "Remote" | "Hybrid" | "Onsite";

export type SalaryUnit = "LPA" | "Per Month" | "Per Hour";

export type Currency = "INR" | "USD" | "EUR" | "GBP";

export type EmploymentType = "Full Time" | "Internship" | "Contract";

export interface JobLocation {
  city: string;
  workMode: WorkMode;
}

export interface JobSalary {
  minSalary: number;
  maxSalary: number;
  currency: Currency;
  salaryUnit: SalaryUnit;
}

export interface JobExperience {
  minimumExperience: number;
  maximumExperience: number;
}

export interface BuddyInsight {
  summary: string;
  strengths: string[];
  gaps: string[];
}

export interface Job {
  // Basic Information
  id: string;
  company: string;
  companyLogo: string;
  title: string;

  // Location
  location: JobLocation;

  // Salary
  salary: JobSalary;

  // Experience
  experience: JobExperience;

  // Employment Type
  employmentType: EmploymentType;

  // Job Information
  description: string;
  responsibilities: string[];
  requirements: string[];
  preferredSkills: string[];

  // Metadata
  postedAt: string;
  applicationDeadline: string;
  applyUrl: string;

  // Buddy Features
  buddyInsight: BuddyInsight;
  matchScore: number;
  isSaved: boolean;
  isLive?: boolean;
  source?: string;
}