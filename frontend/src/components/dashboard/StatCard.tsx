import { motion } from "framer-motion";
import { Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

export type StatTrendDirection = "up" | "down" | "neutral";

export interface StatTrend {
  direction: StatTrendDirection;
  /** Pre-formatted trend copy, e.g. "+12% this month". */
  label: string;
}

export interface StatCardProps {
  /** Any Lucide icon component, rendered in the card's icon chip. */
  icon: LucideIcon;
  /** Metric name, e.g. "Applications". */
  label: string;
  /** Headline value. Accepts a number or a pre-formatted string (e.g. "87%"). */
  value: string | number;
  /** Supporting context line under the label. */
  subtitle: string;
  /** Optional trend indicator chip. Omit for metrics with no trend to show. */
  trend?: StatTrend;
  /** Extra classes for spacing/sizing overrides from the parent grid. */
  className?: string;
  /**
   * Optional. When provided, the whole card becomes clickable and
   * keyboard-operable, and this handler runs on activation. Takes
   * precedence over `to` if both are supplied.
   */
  onClick?: () => void;
  /**
   * Optional. Route path to navigate to (via React Router's
   * `useNavigate()`) when the card is activated and no `onClick`
   * is supplied. Lets a parent make a card clickable without
   * wiring up a handler manually.
   */
  to?: string;
}

const trendIcon: Record<StatTrendDirection, LucideIcon> = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
};

const trendColorClass: Record<StatTrendDirection, string> = {
  up: "text-emerald-600 dark:text-emerald-400",
  down: "text-red-600 dark:text-red-400",
  neutral: "text-muted-foreground",
};

/** Joins class name fragments, skipping any falsy values. */
function cx(...classes: Array<string | false | undefined | null>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Reusable statistics card: icon chip, headline value, label,
 * subtitle, and an optional trend chip. Purely presentational and
 * driven entirely by props, so it can display any metric a parent
 * feeds it without modification. Becomes an interactive, keyboard-
 * operable card when `onClick` or `to` is provided; stays inert
 * otherwise. `onClick` takes precedence over `to` when both are set.
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  subtitle,
  trend,
  className,
  onClick,
  to,
}: StatCardProps) {
  const navigate = useNavigate();
  const TrendIcon = trend ? trendIcon[trend.direction] : null;

  const handleActivate = onClick ?? (to ? () => navigate(to) : undefined);
  const isInteractive = Boolean(handleActivate);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!handleActivate) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleActivate();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={isInteractive ? `View ${label} details — ${subtitle}` : undefined}
      onClick={handleActivate}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      className={cx(
        "flex h-full w-full flex-col gap-4 rounded-xl border border-border bg-card p-5",
        "transition-shadow duration-150 hover:shadow-sm",
        isInteractive &&
          "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>

        {trend && TrendIcon && (
          <span
            className={cx(
              "flex items-center gap-1 whitespace-nowrap text-xs font-medium",
              trendColorClass[trend.direction],
            )}
          >
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {trend.label}
          </span>
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-1.5 truncate text-2xl font-semibold tracking-tight text-foreground">
          {value}
        </p>
        <p className="mt-1 truncate text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </motion.div>
  );
} 