import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  CalendarClock,
  MessageCircleQuestion,
  ArrowRight,
  Star,
} from "lucide-react";
import { useBuddyChat } from "../../app/providers/BuddyChatProvider";

export interface CoachInsight {
  id: string;
  type: "success" | "warning" | "tip";
  title: string;
  description: string;
}

export interface BuddyCoachProps {
  insights: CoachInsight[];
  profileStrength: number;
  topJob: {
    title: string;
    company?: string;
    match: number;
  };
  interviewReminder?: {
    company: string;
    daysRemaining: number;
  };
  /** Optional override. Defaults to opening the Buddy chat drawer via BuddyChatProvider. */
  onAskBuddy?: () => void;
  /** Optional override. Defaults to navigating to /jobs via React Router. */
  onContinueJobSearch?: () => void;
}

const insightIconStyles: Record<CoachInsight["type"], string> = {
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  tip: "text-blue-600 dark:text-blue-400",
};

const insightIcons: Record<CoachInsight["type"], typeof CheckCircle2> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  tip: Sparkles,
};

function interviewLabel(daysRemaining: number): string {
  if (daysRemaining <= 0) return "Interview Today";
  if (daysRemaining === 1) return "Interview Tomorrow";
  return `Interview in ${daysRemaining} days`;
}

/**
 * Single conversational line that folds resume score into a coaching
 * message instead of showing it as a separate stat/progress bar.
 */
function getAnalysisLine(profileStrength: number): string {
  if (profileStrength >= 85) {
    return `I analysed your recent activity. Your resume is now scoring ${profileStrength}% — strong enough to match more roles than last week. I'd apply today while those roles are still fresh.`;
  }
  if (profileStrength >= 60) {
    return `I analysed your recent activity. Your resume is scoring ${profileStrength}% right now — a few tweaks could open up more matches.`;
  }
  return `I analysed your recent activity. Your resume is scoring ${profileStrength}% — let's strengthen it before sending more applications.`;
}

export function BuddyCoach({
  insights,
  profileStrength,
  topJob,
  interviewReminder,
  onAskBuddy,
  onContinueJobSearch,
}: BuddyCoachProps) {
  const navigate = useNavigate();
  const { openChat } = useBuddyChat();

  const handleAskBuddy = onAskBuddy ?? openChat;
  const handleContinueJobSearch = onContinueJobSearch ?? (() => navigate("/jobs"));

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-label="Buddy Coach"
      className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <Bot className="h-5 w-5 text-foreground" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Buddy Coach
          </h2>
          <p className="text-xs text-muted-foreground">
            AI-powered career guidance
          </p>
        </div>
      </div>

      {/* Conversational analysis — canonical home for resume score */}
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
        className="mt-4 text-sm leading-relaxed text-foreground"
      >
        {getAnalysisLine(profileStrength)}
      </motion.p>

      {/* Insight list — at most two */}
      {insights.length > 0 && (
        <ul className="mt-4 flex flex-col divide-y divide-border" role="list">
          {insights.slice(0, 2).map((insight, index) => {
            const Icon = insightIcons[insight.type];
            return (
              <motion.li
                key={insight.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: 0.1 + index * 0.04,
                  ease: "easeOut",
                }}
                whileHover={{ x: 2 }}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${insightIconStyles[insight.type]}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {insight.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {insight.description}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}

      {/* Top opportunity */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2, ease: "easeOut" }}
        className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4"
      >
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-foreground px-2 py-0.5 text-[11px] font-medium text-background">
            <Star className="h-3 w-3" aria-hidden="true" />
            Best Match
          </span>
          <p className="mt-1.5 truncate text-sm font-semibold text-foreground">
            {topJob.title}
          </p>
          {topJob.company && (
            <p className="truncate text-xs text-muted-foreground">
              {topJob.company}
            </p>
          )}
        </div>
        <span className="shrink-0 text-sm font-semibold text-foreground">
          {topJob.match}% Match
        </span>
      </motion.div>

      {/* Interview reminder */}
      {interviewReminder && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.25, ease: "easeOut" }}
          className="mt-4 flex items-center gap-2.5 border-t border-border pt-4"
        >
          <CalendarClock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-foreground">
            <span className="font-medium">
              {interviewLabel(interviewReminder.daysRemaining)}
            </span>{" "}
            <span className="text-muted-foreground">
              — {interviewReminder.company}
            </span>
          </p>
        </motion.div>
      )}

      {/* Primary actions */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.3, ease: "easeOut" }}
        className="mt-5 flex flex-col gap-2.5 sm:flex-row"
      >
        <motion.button
          type="button"
          onClick={handleContinueJobSearch}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.15 }}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          Continue Job Search
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </motion.button>

        <motion.button
          type="button"
          onClick={handleAskBuddy}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.15 }}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:bg-indigo-500"
        >
          <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
          Ask Buddy
        </motion.button>
      </motion.div>
    </motion.section>
  );
}