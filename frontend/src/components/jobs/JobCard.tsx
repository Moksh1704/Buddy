import { useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, MapPin, Briefcase } from "lucide-react";
import type { Job, Currency } from "../../types/job";

interface JobCardProps {
  job: Job;
  onViewDetails?: (job: Job) => void;
}

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

function formatSalary(job: Job): string {
  const symbol = CURRENCY_SYMBOLS[job.salary.currency];
  return `${symbol}${job.salary.minSalary}–${job.salary.maxSalary} ${job.salary.salaryUnit}`;
}

function formatExperience(job: Job): string {
  const { minimumExperience, maximumExperience } = job.experience;
  return `${minimumExperience}–${maximumExperience} yrs`;
}

interface MatchTier {
  icon: string;
  label: string;
  toneClassName: string;
}

/** Compact match tier — replaces the old MATCH SCORE progress bar. */
function getMatchTier(score: number): MatchTier {
  if (score >= 90) {
    return { icon: "⭐", label: "Excellent fit", toneClassName: "text-amber-600" };
  }
  if (score >= 75) {
    return { icon: "🟢", label: "Strong match", toneClassName: "text-emerald-600" };
  }
  if (score >= 50) {
    return { icon: "🟡", label: "Good match", toneClassName: "text-amber-600" };
  }
  return { icon: "⚪", label: "Low match", toneClassName: "text-muted-foreground" };
}

export function JobCard({ job, onViewDetails }: JobCardProps) {
  const [isSaved, setIsSaved] = useState(job.isSaved);
  const navigate = useNavigate();
  const matchTier = getMatchTier(job.matchScore);

  const selectJob = () => {
    if (onViewDetails) {
      onViewDetails(job);
    } else {
      navigate(`/jobs/${job.id}`);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectJob();
    }
  };

  const handleSaveClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setIsSaved((prev) => !prev);
  };

  const handleApplyClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={selectJob}
      onKeyDown={handleKeyDown}
      aria-label={`View details for ${job.title} at ${job.company}`}
      className="group flex cursor-pointer flex-col gap-2.5 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
    >
      {/* Company */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src={job.companyLogo}
            alt=""
            className="h-8 w-8 shrink-0 rounded-lg border border-border bg-background object-contain p-1"
          />
          <span className="truncate text-xs font-medium text-muted-foreground">
            {job.company}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSaveClick}
          aria-pressed={isSaved}
          aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
        >
          <Heart
            className={`h-4 w-4 transition-all duration-200 ${
              isSaved ? "fill-rose-500 text-rose-500" : ""
            }`}
          />
        </button>
      </div>

      {/* Title */}
      <h3 className="truncate text-sm font-semibold leading-snug text-foreground">
        {job.title}
      </h3>

      {/* Location • Work mode • Employment type */}
      <div className="flex items-center gap-1.5 overflow-hidden text-xs text-muted-foreground">
        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{job.location.city}</span>
        <span aria-hidden="true" className="shrink-0">•</span>
        <span className="shrink-0">{job.location.workMode}</span>
        <span aria-hidden="true" className="shrink-0">•</span>
        <span className="flex shrink-0 items-center gap-1">
          <Briefcase className="h-3 w-3" aria-hidden="true" />
          {job.employmentType}
        </span>
      </div>

      {/* Salary • Experience */}
      <div className="flex items-center gap-2 text-xs">
        <span className="font-semibold text-foreground">{formatSalary(job)}</span>
        <span aria-hidden="true" className="text-muted-foreground">•</span>
        <span className="text-muted-foreground">{formatExperience(job)}</span>
      </div>

      {/* Buddy Match — compact badge instead of a progress bar */}
      <div className={`flex items-center gap-1.5 text-xs font-medium ${matchTier.toneClassName}`}>
        <span aria-hidden="true">{matchTier.icon}</span>
        <span>{job.matchScore}% Match</span>
        <span className="font-normal text-muted-foreground">· {matchTier.label}</span>
      </div>

      {/* One-line Buddy insight */}
      {job.buddyInsight.summary && (
        <p className="truncate text-xs text-muted-foreground">{job.buddyInsight.summary}</p>
      )}

      {/* Apply — the only remaining action button */}
      <a
        href={job.applyUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleApplyClick}
        className="mt-1 rounded-lg bg-foreground px-3 py-2 text-center text-xs font-medium text-background transition-opacity duration-200 hover:opacity-90"
      >
        Apply
      </a>
    </article>
  );
}