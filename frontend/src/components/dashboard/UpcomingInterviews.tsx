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
  today: "bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20",
  soon: "bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/20",
  upcoming: "bg-blue-500/10 text-blue-400 ring-1 ring-inset ring-blue-500/20",
  past: "bg-zinc-800 text-zinc-500 ring-1 ring-inset ring-zinc-700",
  unknown: "bg-zinc-800 text-zinc-500 ring-1 ring-inset ring-zinc-700",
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
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-zinc-800 bg-zinc-900 px-6 py-12 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800">
        <CalendarX2 className="h-5 w-5 text-zinc-400" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-zinc-300">
          No upcoming interviews
        </p>
        <p className="text-sm text-zinc-500">
          Scheduled interviews will show up here as soon as you have them.
        </p>
      </div>
    </div>
  );
}

interface InterviewCardProps {
  interview: Interview;
}

function InterviewCard({ interview }: InterviewCardProps) {
  const countdown = getCountdownInfo(interview.date);
  const isPast = countdown.tone === "past";

  return (
    <motion.li
      variants={itemVariants}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={cn(
        "group relative flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 transition-colors duration-200 hover:bg-zinc-800/50 sm:p-5",
        isPast && "opacity-70"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-zinc-50">
            <Building2
              className="h-4 w-4 shrink-0 text-zinc-400"
              aria-hidden="true"
            />
            <h3 className="truncate text-sm font-semibold">
              {interview.company}
            </h3>
          </div>
          <div className="mt-1 flex items-center gap-2 text-zinc-300">
            <Briefcase
              className="h-3.5 w-3.5 shrink-0 text-zinc-400"
              aria-hidden="true"
            />
            <p className="truncate text-sm">{interview.role}</p>
          </div>
        </div>

        <span
          role="status"
          className={cn(
            "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
            countdownStyles[countdown.tone]
          )}
        >
          {countdown.label}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-zinc-800 pt-3 text-xs text-zinc-500">
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          {formatDate(interview.date)}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          {interview.time}
        </span>
        <span className="flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          {interview.interviewType}
        </span>
      </div>
    </motion.li>
  );
}

export function UpcomingInterviews({
  interviews,
  title = "Upcoming Interviews",
  className,
}: UpcomingInterviewsProps) {
  const hasInterviews = interviews.length > 0;

  return (
    <section
      aria-labelledby="upcoming-interviews-heading"
      className={cn(
        "rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="upcoming-interviews-heading"
          className="text-base font-semibold text-zinc-50"
        >
          {title}
        </h2>
        {hasInterviews && (
          <span className="text-xs font-medium text-zinc-500">
            {interviews.length}{" "}
            {interviews.length === 1 ? "interview" : "interviews"}
          </span>
        )}
      </div>

      {hasInterviews ? (
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
        >
          {interviews.map((interview) => (
            <InterviewCard key={interview.id} interview={interview} />
          ))}
        </motion.ul>
      ) : (
        <EmptyState />
      )}
    </section>
  );
}