// src/components/jobmatch/MatchScore.tsx
import { motion } from "framer-motion";

interface MatchScoreProps {
  score: number;
  status: "Excellent Match" | "Good Match" | "Average Match" | "Poor Match";
}

const statusCopy: Record<MatchScoreProps["status"], string> = {
  "Excellent Match": "Your resume already matches most of this role.",
  "Good Match": "Your resume aligns well, with a few gaps to close.",
  "Average Match": "Your resume covers the basics, but needs work.",
  "Poor Match": "Your resume needs significant changes for this role.",
};

const RADIUS = 56;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function MatchScore({ score, status }: MatchScoreProps) {
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="flex flex-col items-center text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Overall Match
        </p>

        <div className="relative mt-3 flex h-32 w-32 items-center justify-center">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle
              cx="64"
              cy="64"
              r={RADIUS}
              fill="none"
              strokeWidth="8"
              className="stroke-border"
            />
            <motion.circle
              cx="64"
              cy="64"
              r={RADIUS}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className="stroke-primary"
              strokeDasharray={CIRCUMFERENCE}
              initial={{ strokeDashoffset: CIRCUMFERENCE }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="absolute flex flex-col items-center"
          >
            <span className="text-2xl font-semibold tracking-tight text-foreground">
              {score}%
            </span>
          </motion.div>
        </div>

        <motion.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="mt-3 inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
        >
          {status}
        </motion.span>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.45 }}
          className="mt-2 max-w-sm text-sm text-muted-foreground"
        >
          {statusCopy[status]}
        </motion.p>
      </div>
    </div>
  );
}