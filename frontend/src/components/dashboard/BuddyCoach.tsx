import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  MessageCircleQuestion,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  FileCheck,
} from "lucide-react";
import type { StatTrend, StatTrendDirection } from "./StatCard";
import { useBuddyChat } from "@/context/BuddyChatContext";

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
  /** ATS/resume match score, 0-100 or null if not yet analyzed. */
  resumeScore?: number | null;
  /** Optional trend badge under the score, e.g. { direction: "up", label: "+4% this week" }. */
  scoreTrend?: StatTrend;
  /** Short (1-2 sentence) motivational coaching message. */
  message: string;
  /** Optional override for Ask Buddy. Defaults to opening the Buddy Chat drawer. */
  onAskBuddy?: () => void;
  /** Optional override. Defaults to navigating to /jobs via React Router. */
  onContinueJobSearch?: () => void;
}

/**
 * Compact AI-companion card: resume score, one short coaching message,
 * and two actions. Deliberately does not duplicate information shown
 * elsewhere on the dashboard.
 */
export function BuddyCoach({
  resumeScore,
  scoreTrend,
  message,
  onAskBuddy,
  onContinueJobSearch,
}: BuddyCoachProps) {
  const navigate = useNavigate();
  let buddyChat: { openChat: () => void } | null = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    buddyChat = useBuddyChat();
  } catch {
    // Graceful fallback if rendered outside provider
  }

  const handleAskBuddy = onAskBuddy ?? (() => {
    if (buddyChat) {
      buddyChat.openChat();
    } else {
      navigate("/job-match");
    }
  });

  const handleContinueJobSearch = onContinueJobSearch ?? (() => navigate("/jobs"));
  const TrendIcon = scoreTrend ? trendIcon[scoreTrend.direction] : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-label="Buddy Coach"
      className="w-full rounded-2xl border border-border bg-card p-6 shadow-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Buddy AI Assistant</h2>
            <p className="text-xs text-muted-foreground">Always active</p>
          </div>
        </div>
      </div>

      {/* Resume score */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
        className="mt-4 rounded-xl bg-background p-3.5 border border-border/80"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Resume ATS Health
        </span>
        <div className="mt-1 flex items-baseline gap-2">
          {resumeScore !== null && resumeScore !== undefined ? (
            <>
              <span className="text-2xl font-bold text-foreground">
                {resumeScore}%
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                ATS Match Rate
              </span>
            </>
          ) : (
            <div className="flex items-center gap-2 py-0.5">
              <FileCheck className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                No score yet
              </span>
            </div>
          )}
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

      {/* Motivational / AI recommendation message */}
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
        className="mt-4 text-sm leading-relaxed text-muted-foreground"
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
          className="inline-flex h-9 flex-1 min-w-[120px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-indigo-500"
        >
          <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
          Ask Buddy
        </motion.button>

        <motion.button
          type="button"
          onClick={handleContinueJobSearch}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.15 }}
          className="inline-flex h-9 flex-1 min-w-[120px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
        >
          Explore Jobs
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
