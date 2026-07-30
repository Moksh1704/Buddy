import { motion } from "framer-motion";
import { Flame, Clock } from "lucide-react";

export interface HeroProps {
  userName: string;
  goalCompleted: number;
  goalTarget: number;
  /** Optional. Rendered as a streak badge only when provided. */
  streakDays?: number;
  /** Optional. Rendered as a focus-time line only when provided. */
  estimatedFocusMinutes?: number;
}

function formatMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0 mins";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} hr${hours === 1 ? "" : "s"}`);
  if (minutes > 0) parts.push(`${minutes} min${minutes === 1 ? "" : "s"}`);
  return parts.join(" ") || "0 mins";
}

/**
 * Picks a single adaptive coaching line based on the user's current
 * state, rather than showing several generic metrics at once.
 */
function getCoachingLine(remaining: number, streakDays?: number): string {
  if (remaining > 0) {
    return `You're only ${remaining} application${remaining === 1 ? "" : "s"} away from today's goal.`;
  }
  if (typeof streakDays === "number" && streakDays > 0) {
    return "You've hit today's goal — keep your streak alive tomorrow.";
  }
  return "You've hit today's goal — great momentum.";
}

export function Hero({
  userName,
  goalCompleted,
  goalTarget,
  streakDays,
  estimatedFocusMinutes,
}: HeroProps) {
  const remaining = Math.max(goalTarget - goalCompleted, 0);
  const progressPercent =
    goalTarget > 0
      ? Math.min((goalCompleted / goalTarget) * 100, 100)
      : 0;

  const coachingLine = getCoachingLine(remaining, streakDays);

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      aria-label="Career overview"
      className="w-full rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:justify-between lg:gap-8">
        {/* Left side — greeting + coaching message */}
        <div className="flex flex-1 flex-col justify-center">
          <motion.h1
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.03, ease: "easeOut" }}
            className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            Good Morning, {userName} 👋
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
            className="mt-2 max-w-md text-lg font-medium leading-snug text-foreground"
          >
            {coachingLine}
          </motion.p>

          {typeof streakDays === "number" && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15, ease: "easeOut" }}
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1"
            >
              <Flame className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="text-xs font-medium text-foreground">
                {streakDays} Day Streak
              </span>
            </motion.div>
          )}
        </div>

        {/* Right side — canonical home for Today's Goal */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
          className="flex w-full flex-col rounded-xl border border-border bg-background p-4 lg:w-72"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Today&apos;s Goal
            </h2>
            <span className="text-xl font-semibold text-foreground">
              {Math.round(progressPercent)}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={goalCompleted}
            aria-valuemin={0}
            aria-valuemax={goalTarget}
            aria-label="Applications completed today"
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-card"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6, delay: 0.25, ease: "easeOut" }}
              className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400"
            />
          </div>

          <p className="mt-2 text-sm font-medium text-foreground">
            {goalCompleted} / {goalTarget} Applications
          </p>

          {typeof estimatedFocusMinutes === "number" && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {formatMinutes(estimatedFocusMinutes)} of focus time left
            </p>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}