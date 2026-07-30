import { motion } from "framer-motion";
import {
  Building2,
  Briefcase,
  Calendar,
  Clock,
  Tag,
  CalendarX2,
} from "lucide-react";

/**
 * Small local classname combiner.
 * Avoids assuming a `cn`/`clsx`/`tailwind-merge` utility exists elsewhere in the project.
 */
function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export interface Interview {
  /** Stable unique identifier, used as the React list key. */
  id: string;
  /** Company name the interview is with. */
  company: string;
  /** Role/position being interviewed for. */
  role: string;
  /** ISO-8601 date string, e.g. "2026-08-05". */
  date: string;
  /** Human-readable time, e.g. "10:30 AM". */
  time: string;
  /** Type of interview, e.g. "Technical", "HR Round", "System Design". */
  interviewType: string;
}

export interface UpcomingInterviewsProps {
  /** List of upcoming interviews to display. */
  interviews: Interview[];
  /** Optional heading override. Defaults to "Upcoming Interviews". */
  title?: string;
  /** Optional additional classes for the outer container. */
  className?: string;
  /** Optional. When provided, each row becomes clickable and keyboard-operable. */
  onInterviewClick?: (interview: Interview) => void;
  /** Optional. When provided, renders a "View All" action in the header. */
  onViewAll?: () => void;
}

interface CountdownInfo {
  label: string;
  tone: "today" | "soon" | "upcoming" | "past" | "unknown";
}

/**
 * Computes a human-friendly countdown label from an ISO date string.
 * Falls back to an "unknown" tone if the date cannot be parsed.
 */
function getCountdownInfo(dateString: string): CountdownInfo {
  const parsed = new Date(dateString);

  if (Number.isNaN(parsed.getTime())) {
    return { label: "Date unavailable", tone: "unknown" };
  }

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfTarget = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate()
  );

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.round(
    (startOfTarget.getTime() - startOfToday.getTime()) / msPerDay
  );

  if (diffDays < 0) {
    return { label: "Past", tone: "past" };
  }
  if (diffDays === 0) {
    return { label: "Today", tone: "today" };
  }
  if (diffDays === 1) {
    return { label: "Tomorrow", tone: "soon" };
  }
  if (diffDays <= 7) {
    return { label: `In ${diffDays} days`, tone: "soon" };
  }
  return { label: `In ${diffDays} days`, tone: "upcoming" };
}

const countdownStyles: Record<CountdownInfo["tone"], string> = {
  today:
    "bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:text-emerald-400 dark:ring-emerald-400/20",
  soon:
    "bg-amber-500/10 text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:text-amber-400 dark:ring-amber-400/20",
  upcoming:
    "bg-blue-500/10 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:text-blue-400 dark:ring-blue-400/20",
  past: "bg-background text-muted-foreground ring-1 ring-inset ring-border",
  unknown: "bg-background text-muted-foreground ring-1 ring-inset ring-border",
};

/**
 * Formats an ISO date string into a short, readable date, e.g. "Aug 5, 2026".
 * Falls back to the raw string if parsing fails.
 */
function formatDate(dateString: string): string {
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return dateString;
  }
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" as const } },
};

function EmptyState() {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-background px-6 py-12 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-card">
        <CalendarX2 className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          No upcoming interviews
        </p>
        <p className="text-sm text-muted-foreground">
          Scheduled interviews will show up here as soon as you have them.
        </p>
      </div>
    </div>
  );
}

interface InterviewRowProps {
  interview: Interview;
  /** Optional. When provided, the row becomes clickable and keyboard-operable. */
  onInterviewClick?: (interview: Interview) => void;
}

function InterviewRow({ interview, onInterviewClick }: InterviewRowProps) {
  const countdown = getCountdownInfo(interview.date);
  const isPast = countdown.tone === "past";
  const isInteractive = Boolean(onInterviewClick);

  function handleKeyDown(event: React.KeyboardEvent<HTMLLIElement>) {
    if (!onInterviewClick) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onInterviewClick(interview);
    }
  }

  return (
    <motion.li
      variants={itemVariants}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={
        isInteractive
          ? `View ${interview.company} interview details`
          : undefined
      }
      onClick={isInteractive ? () => onInterviewClick?.(interview) : undefined}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      className={cn(
        "flex flex-col gap-2 py-4 text-left transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
        isPast && "opacity-60",
        isInteractive &&
          "cursor-pointer rounded-lg px-2 -mx-2 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      )}
    >
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2 text-foreground">
          <Building2
            className="h-4 w-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <h3 className="truncate text-sm font-semibold">
            {interview.company}
          </h3>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {interview.role}
          </span>
          <span className="text-border" aria-hidden="true">
            •
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {formatDate(interview.date)}
          </span>
          <span className="text-border" aria-hidden="true">
            •
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {interview.time}
          </span>
          <span className="text-border" aria-hidden="true">
            •
          </span>
          <span className="flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {interview.interviewType}
          </span>
        </div>
      </div>

      <span
        role="status"
        className={cn(
          "shrink-0 self-start whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold sm:self-center",
          countdownStyles[countdown.tone]
        )}
      >
        {countdown.label}
      </span>
    </motion.li>
  );
}

export function UpcomingInterviews({
  interviews,
  title = "Upcoming Interviews",
  className,
  onInterviewClick,
  onViewAll,
}: UpcomingInterviewsProps) {
  const hasInterviews = interviews.length > 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-labelledby="upcoming-interviews-heading"
      className={cn(
        "w-full rounded-2xl border border-border bg-card p-6 sm:p-8",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="upcoming-interviews-heading"
          className="text-lg font-semibold text-foreground"
        >
          {title}
        </h2>

        <div className="flex items-center gap-3">
          {hasInterviews && (
            <span className="text-xs font-medium text-muted-foreground">
              {interviews.length}{" "}
              {interviews.length === 1 ? "interview" : "interviews"}
            </span>
          )}

          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              View All
            </button>
          )}
        </div>
      </div>

      {hasInterviews ? (
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="mt-5 flex flex-col divide-y divide-border"
        >
          {interviews.map((interview) => (
            <InterviewRow
              key={interview.id}
              interview={interview}
              onInterviewClick={onInterviewClick}
            />
          ))}
        </motion.ul>
      ) : (
        <div className="mt-5">
          <EmptyState />
        </div>
      )}
    </motion.section>
  );
}