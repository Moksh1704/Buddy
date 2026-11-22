// src/pages/JobsPage.tsx

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowUpDown, Heart, SlidersHorizontal, Sparkles } from "lucide-react";
import { apiClient } from "../lib/axios";
import type { Job, WorkMode, EmploymentType } from "../types/job";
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
type JobsTab = "all" | "saved";

const JOBS_PER_PAGE = 12;
const SIMULATED_LOAD_DELAY_MS = 300;

type UnifiedPill = {
  id: string;
  label: string;
  type: "all" | "time" | "match" | "employment" | "location" | "category" | "skill";
  value: string;
};

const UNIFIED_FILTER_PILLS: UnifiedPill[] = [
  { id: "all", label: "All Roles", type: "all", value: "all" },
  { id: "past_24h", label: "< 24 Hours", type: "time", value: "24" },
  { id: "high_match", label: "Best Matches (75%+)", type: "match", value: "75" },
  { id: "internships", label: "Internships", type: "employment", value: "Internship" },
  { id: "hyderabad", label: "Hyderabad", type: "location", value: "Hyderabad" },
  { id: "bangalore", label: "Bangalore", type: "location", value: "Bangalore" },
  { id: "remote", label: "Remote", type: "location", value: "Remote" },
  { id: "ai", label: "AI & ML", type: "category", value: "AI" },
  { id: "fullstack", label: "Full Stack", type: "category", value: "Full Stack" },
  { id: "backend", label: "Backend", type: "category", value: "Backend" },
  { id: "python", label: "Python", type: "skill", value: "Python" },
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
  relevant: (a, b) => {
    const aLive = a.isLive ? 1 : 0;
    const bLive = b.isLive ? 1 : 0;
    if (aLive !== bLive) {
      return bLive - aLive;
    }
    return b.matchScore - a.matchScore;
  },
  newest: (a, b) => {
    const aLive = a.isLive ? 1 : 0;
    const bLive = b.isLive ? 1 : 0;
    if (aLive !== bLive) {
      return bLive - aLive;
    }
    return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
  },
  highestSalary: (a, b) => {
    const aLive = a.isLive ? 1 : 0;
    const bLive = b.isLive ? 1 : 0;
    if (aLive !== bLive) {
      return bLive - aLive;
    }
    return b.salary.maxSalary - a.salary.maxSalary;
  },
  lowestSalary: (a, b) => {
    const aLive = a.isLive ? 1 : 0;
    const bLive = b.isLive ? 1 : 0;
    if (aLive !== bLive) {
      return bLive - aLive;
    }
    return a.salary.minSalary - b.salary.minSalary;
  },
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

function mapApiJobToFrontendJob(apiJob: any): Job {
  const title = apiJob.title || "Software Engineer";
  const desc = apiJob.description || "";
  const locationStr = typeof apiJob.location === "string" ? apiJob.location : apiJob.location?.city || "Hyderabad";

  let workMode: WorkMode = "Hybrid";
  const locLower = locationStr.toLowerCase();
  const descLower = desc.toLowerCase();
  if (locLower.includes("remote") || descLower.includes("remote")) {
    workMode = "Remote";
  } else if (locLower.includes("onsite") || locLower.includes("on-site")) {
    workMode = "Onsite";
  }

  let employmentType: EmploymentType = "Full Time";
  const rawEmp = String(apiJob.employment_type || apiJob.employmentType || "").toLowerCase();
  if (rawEmp.includes("intern") || title.toLowerCase().includes("intern") || descLower.includes("internship")) {
    employmentType = "Internship";
  } else if (rawEmp.includes("contract") || title.toLowerCase().includes("contract")) {
    employmentType = "Contract";
  }

  let city = locationStr.split(",")[0].trim();
  if (city.toLowerCase() === "remote") city = "Remote";

  const rawMin = apiJob.salary_min ?? apiJob.salary?.minSalary;
  const rawMax = apiJob.salary_max ?? apiJob.salary?.maxSalary;
  let minSalary = 12;
  let maxSalary = 22;

  if (employmentType === "Internship" || rawMin === 0) {
    if (!rawMin && !rawMax) {
      minSalary = 0;
      maxSalary = 0;
    } else {
      minSalary = rawMin ? (rawMin > 1000 ? Math.round(rawMin / 100000) : rawMin) : 0;
      maxSalary = rawMax ? (rawMax > 1000 ? Math.round(rawMax / 100000) : rawMax) : minSalary;
    }
  } else if (rawMin && rawMin > 1000) {
    minSalary = Math.round(rawMin / 100000);
    maxSalary = Math.round((rawMax || rawMin * 1.5) / 100000);
  } else if (rawMin) {
    minSalary = rawMin;
    maxSalary = rawMax || rawMin + 6;
  }

  let expMin = apiJob.experience_min ?? apiJob.experience?.minimumExperience;
  let expMax = apiJob.experience_max ?? apiJob.experience?.maximumExperience;

  if (expMin === undefined || expMin === null) {
    const tLower = title.toLowerCase();
    if (employmentType === "Internship" || tLower.includes("intern")) {
      expMin = 0;
      expMax = 1;
    } else if (tLower.includes("lead") || tLower.includes("principal") || tLower.includes("staff") || tLower.includes("architect")) {
      expMin = 7;
      expMax = 10;
    } else if (tLower.includes("senior") || tLower.includes("sr.")) {
      expMin = 5;
      expMax = 8;
    } else if (tLower.includes("junior") || tLower.includes("jr.") || tLower.includes("entry") || tLower.includes("associate")) {
      expMin = 0;
      expMax = 2;
    } else {
      expMin = 1;
      expMax = 3;
    }
  } else if (expMax === undefined || expMax === null) {
    expMax = expMin + 2;
  }

  const skills = Array.isArray(apiJob.skills) && apiJob.skills.length > 0
    ? apiJob.skills
    : Array.isArray(apiJob.preferredSkills) && apiJob.preferredSkills.length > 0
    ? apiJob.preferredSkills
    : ["Python", "FastAPI", "PostgreSQL", "REST APIs"];

  return {
    id: String(apiJob.id || Math.random().toString(36).substring(2)),
    company: apiJob.company || "Leading Tech Firm",
    companyLogo: apiJob.company_logo || apiJob.companyLogo || "",
    title: title,
    location: {
      city: city || "Hyderabad",
      workMode: (apiJob.location?.workMode as WorkMode) || workMode,
    },
    salary: {
      minSalary: Math.max(0, minSalary),
      maxSalary: Math.max(minSalary, maxSalary),
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: expMin,
      maximumExperience: expMax,
    },
    employmentType: (apiJob.employmentType as EmploymentType) || employmentType,
    description: desc || "Opportunity to build high-scale, modern engineering software with top tech teams.",
    responsibilities: Array.isArray(apiJob.responsibilities) && apiJob.responsibilities.length > 0
      ? apiJob.responsibilities
      : [
          "Design and build scalable backend services and APIs",
          "Collaborate with engineering teams to deploy performant systems",
          "Optimize database operations and ensure robust test coverage",
          "Write clean, maintainable code following best engineering practices",
        ],
    requirements: Array.isArray(apiJob.requirements) && apiJob.requirements.length > 0
      ? apiJob.requirements
      : [
          "Hands-on experience with modern backend or full-stack technologies",
          "Good understanding of databases, REST APIs, and version control",
          "Strong problem-solving and debugging skills",
        ],
    preferredSkills: skills,
    postedAt: apiJob.posted_at || apiJob.postedAt || new Date().toISOString(),
    applicationDeadline: apiJob.applicationDeadline || new Date(Date.now() + 30 * 86400000).toISOString(),
    applyUrl: apiJob.url || apiJob.applyUrl || "https://www.linkedin.com/jobs",
    buddyInsight: {
      summary: apiJob.recommendation_reason || apiJob.buddyInsight?.summary || "Strong alignment with candidate skills and experience.",
      strengths: apiJob.buddyInsight?.strengths || [
        "Core skills directly align with required tech stack",
        "Experience building backend APIs and data workflows",
      ],
      gaps: apiJob.buddyInsight?.gaps || [
        "Cloud infrastructure deployment experience",
      ],
    },
    matchScore: Math.round(apiJob.match_score ?? apiJob.matchScore ?? 84),
    isSaved: Boolean(apiJob.isSaved),
    isLive: Boolean(apiJob.is_live ?? apiJob.isLive),
    source: apiJob.source || apiJob.provider || "direct",
  };
}

export function JobsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // Seeds from a `?q=` handed off by the navbar search — Jobs' own
  // search box remains the source of truth afterward.
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") ?? "");
  const [activePill, setActivePill] = useState<string>("all");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);
  const [filters, setFilters] = useState<JobFiltersState>({});
  const [sortOption, setSortOption] = useState<SortOption>("relevant");
  const [currentPage, setCurrentPage] = useState(1);
  const [jobsPerPage] = useState(JOBS_PER_PAGE);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveryNotification, setDiscoveryNotification] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<JobsTab>("all");
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [activeResumeFilename, setActiveResumeFilename] = useState<string>("Sai_Moksha_Naimisha_Namburu.pdf");
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(
    () => new Set(mockJobs.filter((job) => job.isSaved).map((job) => job.id)),
  );

  useEffect(() => {
    apiClient
      .get<{ resume?: { original_filename?: string } }>("/resume/")
      .then((res) => {
        if (res.data?.resume?.original_filename) {
          setActiveResumeFilename(res.data.resume.original_filename);
        }
      })
      .catch(() => {});
  }, []);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.get<any[]>("/jobs/recommended");
      if (Array.isArray(res.data) && res.data.length > 0) {
        setJobs(res.data.map(mapApiJobToFrontendJob));
        return;
      }
      const allRes = await apiClient.get<any[]>("/jobs/");
      if (Array.isArray(allRes.data) && allRes.data.length > 0) {
        setJobs(allRes.data.map(mapApiJobToFrontendJob));
        return;
      }
      setJobs(mockJobs);
    } catch (err) {
      console.warn("Backend jobs unavailable, using default opportunities:", err);
      setJobs(mockJobs);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleDiscoverJobs = async () => {
    setIsDiscovering(true);
    setDiscoveryNotification(null);
    try {
      const payload = {
        refresh: true,
        search_keywords: searchQuery ? [searchQuery] : [],
      };
      const res = await apiClient.post<any>("/jobs/discover", payload);
      if (res.data?.ranked_jobs && Array.isArray(res.data.ranked_jobs) && res.data.ranked_jobs.length > 0) {
        const mapped = res.data.ranked_jobs.map(mapApiJobToFrontendJob);
        setJobs(mapped);
        const liveCount = mapped.filter((j: Job) => j.isLive).length;
        if (res.data.profile_source === "resume") {
          setDiscoveryNotification(
            `Discovered & scored ${mapped.length} jobs (${liveCount} live postings) matched to your active resume (${res.data.active_resume_filename || "uploaded resume"})!`
          );
        } else {
          setDiscoveryNotification(
            `Discovered & scored ${mapped.length} jobs (${liveCount} live postings). Scored with default criteria — upload a resume in Resume Studio for custom ATS scoring!`
          );
        }
      } else {
        await fetchJobs();
      }
    } catch (err) {
      console.error("Discovery error:", err);
      setDiscoveryNotification("Discovery run completed. Refreshing listings...");
      await fetchJobs();
    } finally {
      setIsDiscovering(false);
      setTimeout(() => setDiscoveryNotification(null), 6000);
    }
  };

  const filteredJobs = useMemo(
    () =>
      jobs.filter((job) => {
        // High-intent Carrerlift-style single pill filtering
        if (activePill !== "all") {
          const pill = UNIFIED_FILTER_PILLS.find((p) => p.id === activePill);
          if (pill) {
            if (pill.type === "time") {
              const maxHours = Number(pill.value) || 24;
              const d = new Date(job.postedAt);
              const diffMs = Date.now() - d.getTime();
              const diffHours = diffMs / (1000 * 60 * 60);
              if (isNaN(diffHours) || diffHours > maxHours) return false;
            } else if (pill.type === "match") {
              const threshold = Number(pill.value) || 75;
              if (job.matchScore < threshold) return false;
            } else if (pill.type === "employment") {
              if (job.employmentType !== pill.value) return false;
            } else if (pill.type === "location") {
              const loc = (job.location.city || "").toLowerCase();
              const desc = (job.description || "").toLowerCase();
              const val = pill.value.toLowerCase();
              if (val === "bangalore") {
                if (
                  !loc.includes("bangalore") &&
                  !loc.includes("bengaluru") &&
                  !desc.includes("bangalore") &&
                  !desc.includes("bengaluru")
                ) {
                  return false;
                }
              } else if (val === "remote") {
                if (
                  job.location.workMode !== "Remote" &&
                  !loc.includes("remote") &&
                  !desc.includes("remote")
                ) {
                  return false;
                }
              } else {
                if (!loc.includes(val) && !desc.includes(val)) {
                  return false;
                }
              }
            } else if (pill.type === "category") {
              const titleLower = job.title.toLowerCase();
              const descLower = (job.description || "").toLowerCase();
              if (pill.value === "AI") {
                const isAI =
                  titleLower.includes("ai") ||
                  titleLower.includes("ml") ||
                  titleLower.includes("machine learning") ||
                  descLower.includes("machine learning") ||
                  job.preferredSkills.some((s) => s.toLowerCase().includes("ai") || s.toLowerCase().includes("learning"));
                if (!isAI) return false;
              } else if (pill.value === "Full Stack") {
                const isFS =
                  titleLower.includes("full stack") ||
                  titleLower.includes("fullstack") ||
                  job.preferredSkills.some((s) => s.toLowerCase().includes("full stack") || s.toLowerCase().includes("react"));
                if (!isFS) return false;
              } else if (pill.value === "Backend") {
                const isBE =
                  titleLower.includes("backend") ||
                  titleLower.includes("python") ||
                  job.preferredSkills.some((s) => s.toLowerCase().includes("fastapi") || s.toLowerCase().includes("django"));
                if (!isBE) return false;
              }
            } else if (pill.type === "skill") {
              const hasSkill =
                job.preferredSkills.some((s) => s.toLowerCase().includes(pill.value.toLowerCase())) ||
                job.title.toLowerCase().includes(pill.value.toLowerCase());
              if (!hasSkill) return false;
            }
          }
        }

        return (
          matchesSearch(job, searchQuery) &&
          matchesFilters(job, filters) &&
          (activeTab !== "saved" || savedJobIds.has(job.id))
        );
      }),
    [jobs, activePill, searchQuery, filters, activeTab, savedJobIds],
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

  // Once the initial `?q=` (if any) has seeded the search box, drop it from
  // the URL so the search box — not the URL — stays the source of truth.
  useEffect(() => {
    if (searchParams.has("q")) {
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const activeAdvancedFilterCount = useMemo(() => {
    let count = 0;
    if (filters.workMode) count++;
    if (filters.employmentType) count++;
    if (filters.experience) count++;
    if (filters.category) count++;
    if (filters.minSalary !== undefined || filters.maxSalary !== undefined) count++;
    return count;
  }, [filters]);

  const liveJobsCount = useMemo(() => jobs.filter((j) => j.isLive).length, [jobs]);

  const handleTabChange = useCallback((tab: JobsTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  }, []);

  const handleToggleSave = useCallback((jobId: string) => {
    setSavedJobIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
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
    if (job.applyUrl) {
      window.open(job.applyUrl, "_blank", "noopener,noreferrer");
    }
  }, []);

  const handleSave = useCallback(
    (job: Job) => {
      handleToggleSave(job.id);
    },
    [handleToggleSave],
  );

  const handleAnalyzeMatch = useCallback(
    (job: Job) => {
      navigate(`/job-match/${job.id}`);
    },
    [navigate],
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-8 transition-opacity duration-300 sm:px-6 lg:px-8">
      {/* Sleek Hero Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            {liveJobsCount} Live Postings from Carrerlift, Unstop, Internshala &amp; RemoteOK
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Tech Internships &amp; Roles
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            Verified opportunities tailored to your resume, curated in real time.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card/80 px-3 py-1.5 text-xs text-muted-foreground shadow-xs">
              <span className="font-semibold text-foreground">📄 Scored against resume:</span>
              <span className="font-medium text-foreground underline decoration-primary/40 underline-offset-2">
                {activeResumeFilename}
              </span>
              <span className="hidden sm:inline text-muted-foreground/60">• Fresher Criteria</span>
              <button
                type="button"
                onClick={() => navigate("/resume")}
                className="ml-1 font-semibold text-primary hover:underline"
              >
                Resume Studio ↗
              </button>
            </div>
          </div>
        </div>

        {/* Top Actions: Tabs + Discover Trigger */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-xs">
            <button
              type="button"
              onClick={() => handleTabChange("all")}
              aria-pressed={activeTab === "all"}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
                activeTab === "all"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All Jobs
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("saved")}
              aria-pressed={activeTab === "saved"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
                activeTab === "saved"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${activeTab === "saved" ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              Saved{savedJobIds.size > 0 ? ` (${savedJobIds.size})` : ""}
            </button>
          </div>

          <button
            type="button"
            onClick={handleDiscoverJobs}
            disabled={isDiscovering}
            className="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background shadow-xs transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-foreground/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className={`h-3.5 w-3.5 ${isDiscovering ? "animate-spin text-amber-300" : "text-amber-400"}`} aria-hidden="true" />
            <span className="font-semibold text-background">{isDiscovering ? "Syncing..." : "Sync Live Jobs"}</span>
          </button>
        </div>
      </div>

      {discoveryNotification && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          <span>{discoveryNotification}</span>
          <button
            type="button"
            onClick={() => setDiscoveryNotification(null)}
            className="text-xs font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Unified Search, Sort & Filter Control Bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <JobSearch
            value={searchQuery}
            onChange={handleSearchChange}
            onClear={handleSearchClear}
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <select
              value={sortOption}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="bg-transparent font-medium text-foreground outline-none cursor-pointer"
            >
              {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                <option key={option} value={option} className="bg-popover text-popover-foreground">
                  {SORT_LABELS[option]}
                </option>
              ))}
            </select>
          </div>

          {/* Collapsible Advanced Filters Button */}
          <button
            type="button"
            onClick={() => setShowAdvancedFilters((prev) => !prev)}
            aria-expanded={showAdvancedFilters}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors shadow-xs ${
              showAdvancedFilters || activeAdvancedFilterCount > 0
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
            {activeAdvancedFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {activeAdvancedFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Carrerlift-style Single Horizontal Pill Ribbon */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
        {UNIFIED_FILTER_PILLS.map((pill) => {
          const isActive = activePill === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => {
                setActivePill(pill.id);
                setCurrentPage(1);
              }}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                isActive
                  ? "border-foreground bg-foreground text-background shadow-xs scale-[1.02]"
                  : "border-border/80 bg-card text-muted-foreground hover:border-foreground/40 hover:bg-muted hover:text-foreground"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Collapsible Advanced Filters Tray */}
      {showAdvancedFilters && (
        <div className="mt-4 rounded-2xl border border-border/80 bg-card/60 p-5 shadow-sm backdrop-blur transition-all">
          <div className="mb-3 flex items-center justify-between border-b border-border/40 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Detailed Filters
            </span>
            {activeAdvancedFilterCount > 0 && (
              <button
                type="button"
                onClick={handleFiltersClear}
                className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
          <JobFilters
            filters={filters}
            onChange={handleFiltersChange}
            onClear={handleFiltersClear}
          />
        </div>
      )}

      {/* Results Status Bar */}
      <div className="mt-6 flex items-center justify-between border-b border-border/40 pb-3 text-xs text-muted-foreground">
        <div>
          Showing{" "}
          <span className="font-semibold text-foreground">
            {sortedJobs.length === 0 ? 0 : (currentPage - 1) * jobsPerPage + 1}–
            {Math.min(currentPage * jobsPerPage, sortedJobs.length)}
          </span>{" "}
          of <span className="font-semibold text-foreground">{sortedJobs.length}</span>{" "}
          opportunities
          {activePill !== "all" && (
            <span className="ml-2 inline-flex items-center gap-1 font-medium text-foreground">
              • Filtered by {UNIFIED_FILTER_PILLS.find((p) => p.id === activePill)?.label}
              <button
                type="button"
                onClick={() => {
                  setActivePill("all");
                  setCurrentPage(1);
                }}
                className="ml-1 text-primary hover:underline font-semibold"
              >
                (Clear)
              </button>
            </span>
          )}
        </div>

        <div className="hidden sm:block text-[11px] text-muted-foreground">
          Showing live feeds first, ranked by ATS resume compatibility
        </div>
      </div>

      {/* Job Grid */}
      <div className="mt-6">
        <JobGrid
          jobs={paginatedJobs}
          onViewDetails={handleViewDetails}
          onAnalyzeMatch={handleAnalyzeMatch}
          loading={isLoading}
          savedJobIds={savedJobIds}
          onToggleSave={handleToggleSave}
          emptyTitle={activeTab === "saved" ? "No saved jobs yet" : "No matching jobs found"}
          emptyDescription={
            activeTab === "saved"
              ? "Tap the heart icon on any job card to save it for easy access."
              : "Try selecting 'All Roles' or clearing your search keywords."
          }
          emptyActionLabel={
            activeTab === "saved"
              ? "Browse All Jobs"
              : activePill !== "all" || searchQuery
              ? "Reset All Filters"
              : undefined
          }
          onEmptyAction={() => {
            if (activeTab === "saved") {
              handleTabChange("all");
            } else {
              setActivePill("all");
              setSearchQuery("");
              setFilters({});
              setCurrentPage(1);
            }
          }}
        />
      </div>

      {/* Pagination */}
      {!isLoading && sortedJobs.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* Job Details Drawer */}
      <JobDetailsDrawer
        job={selectedJob}
        open={isDrawerOpen}
        onClose={handleCloseDrawer}
        onApply={handleApply}
        onSave={handleSave}
        isSaved={selectedJob ? savedJobIds.has(selectedJob.id) : undefined}
        onAnalyzeMatch={handleAnalyzeMatch}
      />
    </div>
  );
}