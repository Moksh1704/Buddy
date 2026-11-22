import { motion } from "framer-motion";
import { Building2, Briefcase, Calendar, Inbox } from "lucide-react";

export type ApplicationStatus =
  | "applied"
  | "in_review"
  | "interview"
  | "interviewing"
  | "offer"
  | "accepted"
  | "rejected"
  | "withdrawn"
  | string;

export interface Application {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  /** ISO 8601 date string, e.g. "2026-07-14". */
  appliedDate: string;
  /** Short, human-readable next step, e.g. "Awaiting recruiter reply". */
  nextAction?: string;
}

export interface RecentApplicationsProps {
  applications: Application[];
  /** Extra classes for spacing/sizing overrides from the parent. */
  className?: string;
  /** Optional. When provided, each row becomes clickable and keyboard-operable. */
  onApplicationClick?: (application: Application) => void;
  /** Optional. When provided, renders a "View All" action in the header. */
  onViewAll?: () => void;
}

const statusLabel: Record<string, string> = {
  applied: "Applied",
  in_review: "In Review",
  "in review": "In Review",
  interview: "Interviewing",
  interviewing: "Interviewing",
  offer: "Offer",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

const statusClass: Record<string, string> = {
  applied: "bg-background text-muted-foreground ring-1 ring-inset ring-border",
  in_review:
    "bg-indigo-500/10 text-indigo-700 ring-1 ring-inset ring-indigo-600/20 dark:text-indigo-400 dark:ring-indigo-400/20",
  "in review":
    "bg-indigo-500/10 text-indigo-700 ring-1 ring-inset ring-indigo-600/20 dark:text-indigo-400 dark:ring-indigo-400/20",
  interview:
    "bg-amber-500/10 text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:text-amber-400 dark:ring-amber-400/20",
  interviewing:
    "bg-amber-500/10 text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:text-amber-400 dark:ring-amber-400/20",
  offer:
    "bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:text-emerald-400 dark:ring-emerald-400/20",
  accepted:
    "bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:text-emerald-400 dark:ring-emerald-400/20",
  rejected:
    "bg-rose-500/10 text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:text-rose-400 dark:ring-rose-400/20",
  withdrawn: "bg-background text-muted-foreground ring-1 ring-inset ring-border",
};

/** Joins class name fragments, skipping any falsy values. */
function cx(...classes: Array<string | false | undefined | null>): string {
  return classes.filter(Boolean).join(" ");
}

/** Formats an ISO date string for display, e.g. "Jul 14, 2026". */
function formatAppliedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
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
        <Inbox className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">No applications yet</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Applications you submit will show up here.
        </p>
      </div>
    </div>
  );
}

interface ApplicationRowProps {
  application: Application;
  /** Optional. When provided, the row becomes clickable and keyboard-operable. */
  onApplicationClick?: (application: Application) => void;
}

function ApplicationRow({ application, onApplicationClick }: ApplicationRowProps) {
  const isInteractive = Boolean(onApplicationClick);

  function handleKeyDown(event: React.KeyboardEvent<HTMLLIElement>) {
    if (!onApplicationClick) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onApplicationClick(application);
    }
  }

  return (
    <motion.li
      variants={itemVariants}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={
        isInteractive
          ? `View ${application.company} application details`
          : undefined
      }
      onClick={isInteractive ? () => onApplicationClick?.(application) : undefined}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      className={cx(
        "flex flex-col gap-2 py-4 text-left transition-colors duration-200 sm:flex-row sm:items-start sm:justify-between sm:gap-4",
        isInteractive &&
          "cursor-pointer rounded-lg px-2 -mx-2 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card",
      )}
    >
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2 text-foreground">
          <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h3 className="truncate text-sm font-semibold">{application.company}</h3>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {application.role}
          </span>
          <span className="text-border" aria-hidden="true">
            •
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Applied {formatAppliedDate(application.appliedDate)}
          </span>
        </div>

        {application.nextAction && (
          <p className="mt-1.5 truncate text-xs text-muted-foreground">
            {application.nextAction}
          </p>
        )}
      </div>

      <span
        className={cx(
          "shrink-0 self-start whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold sm:self-center",
          statusClass[(application.status || "applied").toLowerCase()] || statusClass.applied,
        )}
      >
        {statusLabel[(application.status || "applied").toLowerCase()] || application.status}
      </span>
    </motion.li>
  );
}

/**
 * Pure presentational list of recent job applications. Renders
 * exactly what it's given via the `applications` prop — no fetching,
 * no derived business data beyond display formatting (date text,
 * status color/label). Shows a dedicated empty state when the array
 * is empty. Rows become clickable/keyboard-operable only when
 * `onApplicationClick` is supplied; a "View All" action appears only
 * when `onViewAll` is supplied — both fully backward compatible.
 */
export function RecentApplications({
  applications,
  className,
  onApplicationClick,
  onViewAll,
}: RecentApplicationsProps) {
  const isEmpty = applications.length === 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-labelledby="recent-applications-heading"
      className={cx(
        "w-full rounded-2xl border border-border bg-card p-6 sm:p-8",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="recent-applications-heading" className="text-lg font-semibold text-foreground">
            Recent Applications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your latest submitted applications
          </p>
        </div>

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

      {isEmpty ? (
        <div className="mt-5">
          <EmptyState />
        </div>
      ) : (
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="mt-5 flex flex-col divide-y divide-border"
        >
          {applications.map((application) => (
            <ApplicationRow
              key={application.id}
              application={application}
              onApplicationClick={onApplicationClick}
            />
          ))}
        </motion.ul>
      )}
    </motion.section>
  );
}