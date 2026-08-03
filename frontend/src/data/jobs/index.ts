import type { Job } from "../../types/job";
import { backendJobs } from "./backendJobs";
import { aiJobs } from "./aiJobs";
import { fullStackJobs } from "./fullStackJobs";
import { dataJobs } from "./dataJobs";
import { internshipJobs } from "./internshipJobs";

export { companies } from "../companies/index";
export type { Company, CompanyKey, CompanySize } from "../companies/index";
export { SKILLS, SKILL_CATEGORIES, ALL_SKILLS } from "../skills/index";
export type { SkillKey, SkillName, SkillCategory } from "../skills/index";
export { backendJobs } from "./backendJobs";
export { aiJobs } from "./aiJobs";
export { fullStackJobs } from "./fullStackJobs";
export { dataJobs } from "./dataJobs";
export { internshipJobs } from "./internshipJobs";

/**
 * Single entry point for all mock job data.
 * This is the array the frontend should consume — swapping it for a
 * `GET /api/jobs` response later requires no changes in consuming code.
 */
export const mockJobs: Job[] = [
  ...backendJobs,
  ...aiJobs,
  ...fullStackJobs,
  ...dataJobs,
  ...internshipJobs,
];