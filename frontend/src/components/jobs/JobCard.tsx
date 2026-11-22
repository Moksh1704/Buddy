import { useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, MapPin, Briefcase, Clock } from "lucide-react";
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
  if (job.employmentType === "Internship") {
    if (job.salary.minSalary === 0 && job.salary.maxSalary === 0) {
      return "Stipend Disclosed in Post";
    }
    if (job.salary.minSalary === 0 && job.salary.maxSalary > 0) {
      const monthly = Math.round((job.salary.maxSalary * 100000) / 12);
      return `Up to ₹${Math.round(monthly / 1000)}k/mo`;
    }
    if (job.salary.minSalary > 0 && job.salary.minSalary <= 12) {
      const minM = Math.round((job.salary.minSalary * 100000) / 12);
      const maxM = Math.round((job.salary.maxSalary * 100000) / 12);
      if (minM === maxM) {
        return `₹${Math.round(minM / 1000)}k/mo`;
      }
      return `₹${Math.round(minM / 1000)}k–₹${Math.round(maxM / 1000)}k/mo`;
    }
  }
  const symbol = CURRENCY_SYMBOLS[job.salary.currency] || "₹";
  return `${symbol}${job.salary.minSalary}–${job.salary.maxSalary} ${job.salary.salaryUnit}`;
}

function formatExperience(job: Job): string {
  const { minimumExperience, maximumExperience } = job.experience;
  return `${minimumExperience}–${maximumExperience} yrs`;
}

function formatPostAge(postedAt?: string): { label: string; isRecent: boolean } {
  if (!postedAt) return { label: "Recently", isRecent: true };
  const d = new Date(postedAt);
  const time = d.getTime();
  if (isNaN(time)) return { label: "Recently", isRecent: true };

  const now = Date.now();
  const diffMs = Math.max(0, now - time);
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) {
    return { label: diffMins <= 5 ? "Just now" : `${diffMins}m ago`, isRecent: true };
  }
  if (diffHours < 24) {
    return { label: `${diffHours}h ago`, isRecent: true };
  }
  if (diffDays === 1) {
    return { label: "1d ago", isRecent: false };
  }
  if (diffDays < 7) {
    return { label: `${diffDays}d ago`, isRecent: false };
  }
  return { label: `${Math.floor(diffDays / 7)}w ago`, isRecent: false };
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
  const postAge = formatPostAge(job.postedAt);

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
      className="group flex h-full w-full cursor-pointer flex-col justify-between rounded-2xl border border-border/80 bg-card p-4 sm:p-5 transition-all duration-200 hover:-translate-y-1 hover:border-foreground/30 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
    >
      <div className="flex flex-col gap-2.5">
        {/* Row 1: Company & Source Badge (h-8) + Save */}
        <div className="flex h-8 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt=""
                className="h-8 w-8 shrink-0 rounded-lg border border-border bg-background object-contain p-1"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50 text-xs font-bold text-foreground">
                {job.company.charAt(0)}
              </div>
            )}
            <span className="max-w-[100px] truncate text-xs font-medium text-muted-foreground">
              {job.company}
            </span>
            {job.isLive ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live {job.source && job.source !== "direct" ? `· ${job.source.charAt(0).toUpperCase() + job.source.slice(1)}` : ""}
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                Catalog
              </span>
            )}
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

        {/* Row 2: Title (h-6, single line truncate) */}
        <h3
          title={job.title}
          className="flex h-6 items-center text-[15px] font-semibold leading-snug text-foreground group-hover:text-primary transition-colors truncate"
        >
          {job.title}
        </h3>

        {/* Row 3: Location • Work mode • Employment type (h-5, single line) */}
        <div className="flex h-5 items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap overflow-hidden">
          <span className="flex min-w-0 shrink items-center gap-1 font-medium text-foreground/80">
            <MapPin className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="max-w-[80px] sm:max-w-[95px] truncate">{job.location.city}</span>
          </span>
          <span aria-hidden="true" className="shrink-0 text-border">•</span>
          <span className="shrink-0">{job.location.workMode}</span>
          <span aria-hidden="true" className="shrink-0 text-border">•</span>
          <span className="flex shrink-0 items-center gap-1">
            <Briefcase className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="shrink-0">{job.employmentType}</span>
          </span>
        </div>

        {/* Row 4: Salary / Stipend (h-5) */}
        <div className="flex h-5 items-center gap-2 text-xs">
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate">
            {formatSalary(job)}
          </span>
          <span aria-hidden="true" className="text-border shrink-0">•</span>
          <span className="text-muted-foreground shrink-0">{formatExperience(job)}</span>
        </div>

        {/* Row 5: Match Tier Pill & Post Time (h-6) */}
        <div className="flex h-6 items-center justify-between gap-2">
          <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium border-border/70 bg-card ${matchTier.toneClassName}`}>
            <span aria-hidden="true">{matchTier.icon}</span>
            <span>{job.matchScore}% Match</span>
            <span className="font-normal text-muted-foreground">· {matchTier.label}</span>
          </div>

          <span
            title={`Posted ${postAge.label}`}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
              postAge.isRecent
                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold"
                : "border border-border/60 bg-muted/30 text-muted-foreground/80"
            }`}
          >
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{postAge.label}</span>
          </span>
        </div>

        {/* Row 6: Tech Stack Pills (min-h-[26px], single line) */}
        <div className="flex min-h-[26px] items-center gap-1.5 overflow-hidden">
          {job.preferredSkills && job.preferredSkills.length > 0 ? (
            <>
              {job.preferredSkills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="inline-flex shrink-0 items-center rounded-md border border-border/50 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                  {skill}
                </span>
              ))}
              {job.preferredSkills.length > 3 && (
                <span className="shrink-0 text-[11px] text-muted-foreground/70">
                  +{job.preferredSkills.length - 3}
                </span>
              )}
            </>
          ) : (
            <span className="text-[11px] text-muted-foreground/50">Tech stack verified</span>
          )}
        </div>
      </div>

      {/* Row 7: Apply Button (pinned at bottom) */}
      <a
        href={job.applyUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleApplyClick}
        className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-foreground px-4 text-center text-xs font-semibold text-background shadow-xs transition-all duration-200 hover:opacity-90 hover:shadow"
      >
        <span>Apply Now</span>
        <span className="text-[11px] opacity-70">↗</span>
      </a>
    </article>
  );
}