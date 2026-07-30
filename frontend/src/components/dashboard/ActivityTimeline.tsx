import { motion } from "framer-motion";
import {
  Briefcase,
  FileText,
  CalendarClock,
  Sparkles,
  UserRound,
  History,
  type LucideIcon,
} from "lucide-react";

/**
 * Small local classname combiner.
 * Avoids assuming a `cn`/`clsx`/`tailwind-merge` utility exists elsewhere in the project.
 */
function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type ActivityType =
  | "Application"
  | "Resume"
  | "Interview"
  | "AI"
  | "Profile";

export interface ActivityItem {
  /** Stable unique identifier, used as the React list key. */
  id: string;
  /** Short headline describing what happened. */
  title: string;
  /** Supporting detail about the activity. */
  description: string;
  /** ISO-8601 timestamp string, e.g. "2026-07-29T10:30:00Z". */
  timestamp: string;
  /** Category of the activity, drives badge color and icon. */
  type: ActivityType;
}

export interface ActivityTimelineProps {
  /** List of activity items to display, expected in display order. */
  activities: ActivityItem[];
  /** Optional heading override. Defaults to "Activity Timeline". */
  title?: string;
  /** Optional additional classes for the outer container. */
  className?: string;
}

interface TypeStyle {
  badge: string;
  dot: string;
  icon: LucideIcon;
}

const typeStyles: Record<ActivityType, TypeStyle> = {
  Application: {
    badge: "bg-blue-500/10 text-blue-400 ring-1 ring-inset ring-blue-500/20",
    dot: "bg-blue-500",
    icon: Briefcase,
  },
  Resume: {
    badge: "bg-violet-500/10 text-violet-400 ring-1 ring-inset ring-violet-500/20",
    dot: "bg-violet-500",
    icon: FileText,
  },
  Interview: {
    badge: "bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20",
    dot: "bg-emerald-500",
    icon: CalendarClock,
  },
  AI: {
    badge: "bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/20",
    dot: "bg-amber-500",
    icon: Sparkles,
  },
  Profile: {
    badge: "bg-zinc-800 text-zinc-400 ring-1 ring-inset ring-zinc-700",
    dot: "bg-zinc-500",
    icon: UserRound,
  },
};

/**
 * Formats an ISO timestamp into a readable absolute date/time, e.g.
 * "Jul 29, 2026 · 10:30 AM". Falls back to the raw string if unparseable.
 */
function formatTimestamp(timestamp: string): string {
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) {
    return timestamp;
  }
  const datePart = parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timePart = parsed.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} · ${timePart}`;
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
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" as const },
  },
};

function EmptyState() {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-zinc-800 bg-zinc-900 px-6 py-12 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800">
        <History className="h-5 w-5 text-zinc-400" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-zinc-300">No activity yet</p>
        <p className="text-sm text-zinc-500">
          Actions like applications, resume edits, and interviews will show
          up here.
        </p>
      </div>
    </div>
  );
}

interface ActivityRowProps {
  activity: ActivityItem;
  isLast: boolean;
}

function ActivityRow({ activity, isLast }: ActivityRowProps) {
  const style = typeStyles[activity.type];
  const TypeIcon = style.icon;

  return (
    <motion.li variants={itemVariants} className="relative flex gap-4">
      <div className="flex flex-col items-center">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-sm",
            style.dot
          )}
          aria-hidden="true"
        >
          <TypeIcon className="h-4 w-4" />
        </span>
        {!isLast && (
          <span
            aria-hidden="true"
            className="mt-1 w-px flex-1 bg-zinc-800"
          />
        )}
      </div>

      <div
        className={cn(
          "group flex-1 rounded-xl border border-zinc-800 bg-zinc-900 p-4 transition-colors duration-200 hover:bg-zinc-800/50",
          !isLast && "mb-4"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-zinc-50">
            {activity.title}
          </h3>
          <span
            className={cn(
              "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
              style.badge
            )}
          >
            {activity.type}
          </span>
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
          {activity.description}
        </p>

        <time
          dateTime={activity.timestamp}
          className="mt-2 block text-xs text-zinc-500"
        >
          {formatTimestamp(activity.timestamp)}
        </time>
      </div>
    </motion.li>
  );
}

export function ActivityTimeline({
  activities,
  title = "Activity Timeline",
  className,
}: ActivityTimelineProps) {
  const hasActivities = activities.length > 0;

  return (
    <section
      aria-labelledby="activity-timeline-heading"
      className={cn(
        "rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="activity-timeline-heading"
          className="text-base font-semibold text-zinc-50"
        >
          {title}
        </h2>
        {hasActivities && (
          <span className="text-xs font-medium text-zinc-500">
            {activities.length}{" "}
            {activities.length === 1 ? "activity" : "activities"}
          </span>
        )}
      </div>

      {hasActivities ? (
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col"
        >
          {activities.map((activity, index) => (
            <ActivityRow
              key={activity.id}
              activity={activity}
              isLast={index === activities.length - 1}
            />
          ))}
        </motion.ul>
      ) : (
        <EmptyState />
      )}
    </section>
  );
}