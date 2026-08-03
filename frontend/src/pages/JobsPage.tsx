// src/pages/JobsPage.tsx

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Job } from "../types/job";
import { mockJobs } from "../data/jobs";
import { JobSearch } from "../components/jobs/JobSearch";
import { JobFilters } from "../components/jobs/JobFilters";
import type {
  CategoryFilter,
  ExperienceFilter,
  JobFilters as JobFiltersState,
} from "../components/jobs/JobFilters";
import { JobGrid } from "../components/jobs/JobGrid";
import { JobDetailsDrawer } from "../components/jobs/JobDetailsDrawer";
import { Pagination } from "../components/jobs/Pagination";

type SortOption = "relevant" | "newest" | "highestSalary" | "lowestSalary";

const JOBS_PER_PAGE = 9;
const SIMULATED_LOAD_DELAY_MS = 300;

const QUICK_CATEGORIES: CategoryFilter[] = [
  "Backend",
  "AI",
  "Full Stack",
  "Data Engineering",
  "Machine Learning",
  "Internship",
];

const EXPERIENCE_RANGE_LOOKUP: Record<ExperienceFilter, [number, number]> = {
  "0-1": [0, 1],
  "0-2": [0, 2],
  "1-3": [1, 3],
  "2-4": [2, 4],
  "3-5": [3, 5],
};

const SORT_LABELS: Record<SortOption, string> = {
  relevant: "Most Relevant",
  newest: "Newest",
  highestSalary: "Highest Salary",
  lowestSalary: "Lowest Salary",
};

const SORT_COMPARATORS: Record<SortOption, (a: Job, b: Job) => number> = {
  relevant: (a, b) => b.matchScore - a.matchScore,
  newest: (a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime(),
  highestSalary: (a, b) => b.salary.maxSalary - a.salary.maxSalary,
  lowestSalary: (a, b) => a.salary.minSalary - b.salary.minSalary,
};

/** Derives a coarse category from a job's title, since Job has no explicit category field. */
function getJobCategory(job: Job): CategoryFilter {
  const title = job.title.toLowerCase();

  if (job.employmentType === "Internship" || title.includes("intern")) {
    return "Internship";
  }
  if (title.includes("machine learning")) {
    return "Machine Learning";
  }
  if (
    title.includes("generative ai") ||
    title.includes("llm") ||
    title.includes("ai engineer")
  ) {
    return "AI";
  }
  if (title.includes("full stack")) {
    return "Full Stack";
  }
  if (title.includes("data engineer")) {
    return "Data Engineering";
  }
  return "Backend";
}

function matchesSearch(job: Job, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  return (
    job.title.toLowerCase().includes(normalized) ||
    job.company.toLowerCase().includes(normalized) ||
    job.location.city.toLowerCase().includes(normalized) ||
    job.preferredSkills.some((skill) => skill.toLowerCase().includes(normalized))
  );
}

function matchesFilters(job: Job, filters: JobFiltersState): boolean {
  if (filters.workMode && job.location.workMode !== filters.workMode) {
    return false;
  }
  if (filters.employmentType && job.employmentType !== filters.employmentType) {
    return false;
  }
  if (filters.category && getJobCategory(job) !== filters.category) {
    return false;
  }
  if (filters.experience) {
    const [selectedMin, selectedMax] = EXPERIENCE_RANGE_LOOKUP[filters.experience];
    const { minimumExperience, maximumExperience } = job.experience;
    const rangesOverlap = minimumExperience <= selectedMax && maximumExperience >= selectedMin;
    if (!rangesOverlap) return false;
  }
  if (filters.minSalary !== undefined && job.salary.maxSalary < filters.minSalary) {
    return false;
  }
  if (filters.maxSalary !== undefined && job.salary.minSalary > filters.maxSalary) {
    return false;
  }
  return true;
}

function sortJobs(jobs: Job[], sortOption: SortOption): Job[] {
  return [...jobs].sort(SORT_COMPARATORS[sortOption]);
}

export function JobsPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<JobFiltersState>({});
  const [sortOption, setSortOption] = useState<SortOption>("relevant");
  const [currentPage, setCurrentPage] = useState(1);
  const [jobsPerPage] = useState(JOBS_PER_PAGE);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const filteredJobs = useMemo(
    () => mockJobs.filter((job) => matchesSearch(job, searchQuery) && matchesFilters(job, filters)),
    [searchQuery, filters],
  );

  const sortedJobs = useMemo(
    () => sortJobs(filteredJobs, sortOption),
    [filteredJobs, sortOption],
  );

  const totalPages = Math.max(1, Math.ceil(sortedJobs.length / jobsPerPage));

  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * jobsPerPage;
    return sortedJobs.slice(start, start + jobsPerPage);
  }, [sortedJobs, currentPage, jobsPerPage]);

  // Keep the current page in range if filtering shrinks the result set.
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Brief simulated loading state so JobGrid's skeletons show on interaction,
  // even though this page works entirely off local mock data.
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), SIMULATED_LOAD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchQuery, filters, sortOption, currentPage]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  }, []);

  const handleSearchClear = useCallback(() => {
    setSearchQuery("");
    setCurrentPage(1);
  }, []);

  const handleFiltersChange = useCallback((next: JobFiltersState) => {
    setFilters(next);
    setCurrentPage(1);
  }, []);

  const handleFiltersClear = useCallback(() => {
    setFilters({});
    setCurrentPage(1);
  }, []);

  const handleQuickCategoryToggle = useCallback((category: CategoryFilter) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === category ? undefined : category,
    }));
    setCurrentPage(1);
  }, []);

  const handleSortChange = useCallback((option: SortOption) => {
    setSortOption(option);
    setCurrentPage(1);
  }, []);

  const handleViewDetails = useCallback((job: Job) => {
    setSelectedJob(job);
    setIsDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const handleApply = useCallback((job: Job) => {
    // Placeholder — wire up to the real application flow once a backend exists.
    console.log("Apply clicked:", job.id);
  }, []);

  const handleSave = useCallback((job: Job) => {
    // Placeholder — wire up to persisted saved-jobs storage once a backend exists.
    console.log("Save clicked:", job.id);
  }, []);

  const handleAnalyzeMatch = useCallback(
    (job: Job) => {
      navigate(`/job-match/${job.id}`);
    },
    [navigate],
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-10 transition-opacity duration-300 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Find Your Next Opportunity
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Explore curated opportunities tailored to your career goals.
        </p>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{mockJobs.length}</span>{" "}
          opportunities available
        </p>
      </header>

      <div className="mt-8">
        <JobSearch
          value={searchQuery}
          onChange={handleSearchChange}
          onClear={handleSearchClear}
        />
      </div>

      {/* Quick Categories + Advanced Filters read as one cohesive filter block */}
      <div className="mt-6 flex flex-col gap-4">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Quick category filters</legend>
          {QUICK_CATEGORIES.map((category) => {
            const isActive = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleQuickCategoryToggle(category)}
                aria-pressed={isActive}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-foreground/10 ${
                  isActive
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {category}
              </button>
            );
          })}
        </fieldset>

        <JobFilters
          filters={filters}
          onChange={handleFiltersChange}
          onClear={handleFiltersClear}
        />
      </div>

      {/* Results + Sort */}
      <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base font-semibold text-foreground">
          {sortedJobs.length} {sortedJobs.length === 1 ? "Job" : "Jobs"} Found
        </p>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="sr-only">Sort jobs by</span>
          <select
            value={sortOption}
            onChange={(event) => handleSortChange(event.target.value as SortOption)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground shadow-sm transition-colors duration-200 hover:bg-muted focus:outline-none focus:ring-2 focus:ring-foreground/10"
          >
            {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-8">
        <JobGrid
          jobs={paginatedJobs}
          onViewDetails={handleViewDetails}
          onAnalyzeMatch={handleAnalyzeMatch}
          loading={isLoading}
        />
      </div>

      {!isLoading && sortedJobs.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <JobDetailsDrawer
        job={selectedJob}
        open={isDrawerOpen}
        onClose={handleCloseDrawer}
        onApply={handleApply}
        onSave={handleSave}
        onAnalyzeMatch={handleAnalyzeMatch}
      />
    </div>
  );
}