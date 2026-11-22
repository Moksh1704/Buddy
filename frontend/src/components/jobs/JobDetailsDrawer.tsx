import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Heart,
  MapPin,
  Briefcase,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";
import type { Job, Currency } from "../../types/job";

interface JobDetailsDrawerProps {
  job: Job | null;
  open: boolean;
  onClose: () => void;
  onApply?: (job: Job) => void;
  onSave?: (job: Job) => void;
  isSaved?: boolean;
  onAnalyzeMatch?: (job: Job) => void;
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
      return "Unpaid / Academic Fellowship";
    }
    if (job.salary.minSalary === 0) {
      return `Stipend up to ₹${job.salary.maxSalary} LPA`;
    }
  }
  const symbol = CURRENCY_SYMBOLS[job.salary.currency];
  return `${symbol}${job.salary.minSalary}–${job.salary.maxSalary} ${job.salary.salaryUnit}`;
}

function formatExperience(job: Job): string {
  const { minimumExperience, maximumExperience } = job.experience;
  return `${minimumExperience}–${maximumExperience} Years`;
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

export function JobDetailsDrawer({
  job,
  open,
  onClose,
  onApply,
  onSave,
  isSaved: isSavedProp,
  onAnalyzeMatch,
}: JobDetailsDrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);

  const [isSaved, setIsSaved] = useState(isSavedProp ?? job?.isSaved ?? false);
  const postAge = formatPostAge(job?.postedAt);

  const isOpen = open && job !== null;

  // Keep local save state in sync whenever a new job is shown.
  useEffect(() => {
    setIsSaved(isSavedProp ?? job?.isSaved ?? false);
  }, [job?.id, job?.isSaved, isSavedProp]);

  // Escape to close, focus trap while open, restore focus on close, lock scroll.
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedElement.current = document.activeElement as HTMLElement;
    closeButtonRef.current?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusableElements = panelRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previouslyFocusedElement.current?.focus();
    };
  }, [isOpen, onClose]);

  const handleToggleSave = () => {
    if (!job) return;
    setIsSaved((prev) => !prev);
    onSave?.(job);
  };

  const handleApply = () => {
    if (!job) return;
    onApply?.(job);
  };

  return (
    <AnimatePresence>
      {isOpen && job && (
        <>
          <motion.div
            key="job-drawer-overlay"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/40"
            aria-hidden="true"
          />

          <motion.div
            key="job-drawer-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
            className="fixed right-0 top-0 z-50 flex h-full w-full flex-col bg-card shadow-2xl sm:w-[80%] lg:w-[560px]"
          >
            {/* Header */}
            <header className="flex flex-col gap-4 border-b border-border px-6 py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {job.companyLogo ? (
                    <img
                      src={job.companyLogo}
                      alt={`${job.company} logo`}
                      className="h-11 w-11 shrink-0 rounded-xl border border-border bg-background object-contain p-1.5"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/40 text-sm font-bold text-foreground">
                      {job.company.charAt(0)}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-muted-foreground">
                      {job.company}
                    </span>
                    {job.isLive ? (
                      <span className="mt-0.5 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Live Posting
                      </span>
                    ) : (
                      <span className="mt-0.5 inline-flex w-fit items-center rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        Curated Catalog
                      </span>
                    )}
                  </div>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close job details"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <h2
                id={titleId}
                className="text-xl font-semibold leading-snug text-foreground"
              >
                {job.title}
              </h2>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {job.location.city}
                </span>
                <span aria-hidden="true">•</span>
                <span>{job.location.workMode}</span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  {job.employmentType}
                </span>
                <span aria-hidden="true">•</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs ${
                    postAge.isRecent
                      ? "bg-emerald-500/10 font-semibold text-emerald-700 dark:text-emerald-400"
                      : "text-muted-foreground"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Posted {postAge.label}{postAge.isRecent ? " (< 24 hrs)" : ""}</span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
                  <Sparkles className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                  {job.matchScore}% Match · Scored against Active Resume
                </span>

                <button
                  type="button"
                  onClick={handleToggleSave}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
                >
                  <Heart
                    className={`h-5 w-5 transition-all duration-200 ${
                      isSaved ? "fill-rose-500 text-rose-500" : ""
                    }`}
                  />
                </button>
              </div>
            </header>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-8">
                <section aria-labelledby={`${titleId}-overview`}>
                  <h3
                    id={`${titleId}-overview`}
                    className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    Overview
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground">
                    {job.description}
                  </p>
                </section>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-border p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Salary
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatSalary(job)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Experience
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatExperience(job)}
                    </p>
                  </div>
                </div>

                <section aria-labelledby={`${titleId}-responsibilities`}>
                  <h3
                    id={`${titleId}-responsibilities`}
                    className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    Responsibilities
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {job.responsibilities.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm leading-relaxed text-foreground"
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby={`${titleId}-requirements`}>
                  <h3
                    id={`${titleId}-requirements`}
                    className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    Requirements
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {job.requirements.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm leading-relaxed text-foreground"
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby={`${titleId}-skills`}>
                  <h3
                    id={`${titleId}-skills`}
                    className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    Preferred Skills
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {job.preferredSkills.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </section>

                <section
                  aria-labelledby={`${titleId}-buddy-insight`}
                  className="rounded-2xl bg-blue-50 p-5"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    <h3
                      id={`${titleId}-buddy-insight`}
                      className="text-sm font-semibold text-blue-900"
                    >
                      Buddy Insight
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-blue-900">
                    {job.buddyInsight.summary}
                  </p>

                  {job.buddyInsight.strengths.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
                        Strengths
                      </p>
                      <ul className="flex flex-col gap-1.5">
                        {job.buddyInsight.strengths.map((strength) => (
                          <li
                            key={strength}
                            className="flex items-center gap-2 text-sm text-blue-900"
                          >
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            {strength}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {job.buddyInsight.gaps.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
                        Gaps
                      </p>
                      <ul className="flex flex-col gap-1.5">
                        {job.buddyInsight.gaps.map((gap) => (
                          <li
                            key={gap}
                            className="flex items-center gap-2 text-sm text-blue-900"
                          >
                            <AlertCircle
                              className="h-4 w-4 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            {gap}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {onAnalyzeMatch && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onAnalyzeMatch(job);
                      }}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Deep Resume Match &amp; Interview Prep ↗</span>
                    </button>
                  )}
                </section>
              </div>
            </div>

            {/* Sticky footer */}
            <footer className="flex items-center gap-3 border-t border-border px-6 py-4">
              <button
                type="button"
                onClick={handleApply}
                className="flex-1 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity duration-200 hover:opacity-90"
              >
                {job.isLive ? "Apply on External Site ↗" : "Apply Now"}
              </button>
              <button
                type="button"
                onClick={handleToggleSave}
                className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted"
              >
                {isSaved ? "Saved" : "Save Job"}
              </button>
            </footer>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}