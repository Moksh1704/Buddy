// src/components/jobMatch/MatchHero.tsx

import { motion } from "framer-motion";
import { MessageSquareText, Sparkles } from "lucide-react";

interface MatchHeroProps {
  matchPercentage: number;
  matchLabel: string;
  summary: string;
  onImproveResume: () => void;
  onStartInterviewPrep: () => void;
}

export function MatchHero({
  matchPercentage,
  matchLabel,
  summary,
  onImproveResume,
  onStartInterviewPrep,
}: MatchHeroProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-12 text-center"
    >
      <motion.span
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
        className="text-6xl font-semibold tracking-tight text-foreground sm:text-7xl"
      >
        {matchPercentage}%
      </motion.span>

      <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
        {matchLabel}
      </span>

      <p className="max-w-md text-sm text-muted-foreground sm:text-base">{summary}</p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onImproveResume}
          className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Sparkles className="h-4 w-4" />
          Improve resume
        </button>
        <button
          onClick={onStartInterviewPrep}
          className="flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <MessageSquareText className="h-4 w-4" />
          Start interview prep
        </button>
      </div>
    </motion.section>
  );
}