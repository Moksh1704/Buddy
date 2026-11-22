import { useEffect, useState, type ReactNode } from "react";
import type { Job } from "../../types/job";
import { JobCard } from "./JobCard";
import { EmptyState } from "./EmptyState";

interface JobGridProps {
  jobs: Job[];
  onViewDetails?: (job: Job) => void;
  loading?: boolean;
}

const SKELETON_COUNT = 6;
const STAGGER_DELAY_MS = 40;

export function JobGrid({ jobs, onViewDetails, loading = false }: JobGridProps) {
  if (loading) {
    return (
      <ul
        aria-busy="true"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <span className="sr-only">Loading jobs…</span>
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <li key={`job-skeleton-${index}`} aria-hidden="true">
            <SkeletonJobCard />
          </li>
        ))}
      </ul>
    );
  }

  if (jobs.length === 0) {
    return <EmptyState />;
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 items-stretch">
      {jobs.map((job, index) => (
        <li key={job.id} className="h-full flex flex-col">
          <FadeIn index={index}>
            <JobCard job={job} onViewDetails={onViewDetails} />
          </FadeIn>
        </li>
      ))}
    </ul>
  );
}

/** Fades and lifts a card in gently, staggered by list position. */
function FadeIn({ index, children }: { index: number; children: ReactNode }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), index * STAGGER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <div
      className={`h-full flex flex-col w-full transition-all duration-500 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

/** Placeholder card matching JobCard's new compact layout, shown while jobs are loading. */
function SkeletonJobCard() {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4">
      {/* Company */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-muted" />
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-7 w-7 animate-pulse rounded-full bg-muted" />
      </div>

      {/* Title */}
      <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />

      {/* Location / work mode / employment type */}
      <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />

      {/* Salary & experience */}
      <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />

      {/* Buddy match */}
      <div className="h-3 w-2/5 animate-pulse rounded bg-muted" />

      {/* Buddy insight */}
      <div className="h-3 w-full animate-pulse rounded bg-muted" />

      {/* Apply */}
      <div className="mt-1 h-8 w-full animate-pulse rounded-lg bg-muted" />
    </div>
  );
}