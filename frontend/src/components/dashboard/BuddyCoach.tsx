import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  MessageCircleQuestion,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import type { StatTrend, StatTrendDirection } from "./StatCard";

const trendIcon: Record<StatTrendDirection, typeof TrendingUp> = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
};

const trendColorClass: Record<StatTrendDirection, string> = {
  up: "text-emerald-600 dark:text-emerald-400",
  down: "text-red-600 dark:text-red-400",
  neutral: "text-muted-foreground",
};

export interface BuddyCoachProps {
  /** ATS/resume match score, 0-100. */
  resumeScore: number;
  /** Optional trend badge under the score, e.g. { direction: "up", label: "+4% this week" }. */
  scoreTrend?: StatTrend;
  /** Short (1-2 sentence) motivational coaching message. */
  message: string;
  /** Optional override. Defaults to navigating to /buddy via React Router. */
  onAskBuddy?: () => void;
  /** Optional override. Defaults to navigating to /jobs via React Router. */
  onContinueJobSearch?: () => void;
}

/**
 * Compact AI-companion card: resume score, one short coaching message,
 * and two actions. Deliberately does not duplicate information shown
 * elsewhere on the dashboard (today's tasks, interviews, job matches) —
 * this is a lightweight assistant surface, not a second analytics panel.
 */
export function BuddyCoach({
  resumeScore,
  scoreTrend,
  message,
  onAskBuddy,
  onContinueJobSearch,
}: BuddyCoachProps) {
  const navigate = useNavigate();

  const handleAskBuddy = onAskBuddy ?? (() => navigate("/buddy"));
  const handleContinueJobSearch = onContinueJobSearch ?? (() => navigate("/jobs"));

  const TrendIcon = scoreTrend ? trendIcon[scoreTrend.direction] : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-label="Buddy Coach"
      className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <Bot className="h-5 w-5 text-foreground" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-foreground">Buddy</h2>
      </div>

      {/* Resume score */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
        className="mt-4"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Resume Score
        </span>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold text-foreground">
            {resumeScore}%
          </span>
          <span className="text-sm font-medium text-muted-foreground">
            ATS Match
          </span>
        </div>
        {scoreTrend && TrendIcon && (
          <p
            className={`mt-1 flex items-center gap-1 text-xs font-medium ${trendColorClass[scoreTrend.direction]}`}
          >
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {scoreTrend.label}
          </p>
        )}
      </motion.div>

      {/* Motivational message */}
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
        className="mt-4 rounded-lg bg-background px-3 py-2.5 text-sm italic leading-relaxed text-foreground"
      >
        "{message}"
      </motion.p>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15, ease: "easeOut" }}
        className="mt-5 flex flex-wrap gap-2.5"
      >
        <motion.button
          type="button"
          onClick={handleAskBuddy}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.15 }}
          className="inline-flex h-10 flex-[3] min-w-[136px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:bg-indigo-500"
        >
          <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
          Ask Buddy
        </motion.button>

        <motion.button
          type="button"
          onClick={handleContinueJobSearch}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.15 }}
          className="inline-flex h-10 flex-[2] min-w-[124px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          Browse Jobs
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </motion.button>
      </motion.div>
    </motion.section>
  );
}