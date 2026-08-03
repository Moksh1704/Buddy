// src/components/ats/ATSScoreCard.tsx

import type { ATSScore } from "@/types/ats";

interface ATSScoreCardProps {
  score: ATSScore;
}

const STATUS_STYLES: Record<ATSScore["status"], string> = {
  excellent: "text-green-600 dark:text-green-400",
  good: "text-blue-600 dark:text-blue-400",
  "needs-work": "text-amber-600 dark:text-amber-400",
  poor: "text-red-600 dark:text-red-400",
};

const STATUS_RING: Record<ATSScore["status"], string> = {
  excellent: "stroke-green-500",
  good: "stroke-blue-600",
  "needs-work": "stroke-amber-500",
  poor: "stroke-red-500",
};

export function ATSScoreCard({ score }: ATSScoreCardProps) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score.overall / 100) * circumference;

  return (
    <div className="border-b border-border px-5 py-5">
      <div className="flex items-center gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg viewBox="0 0 68 68" className="h-16 w-16 -rotate-90">
            <circle
              cx="34"
              cy="34"
              r={radius}
              fill="none"
              strokeWidth="5"
              className="stroke-muted"
            />
            <circle
              cx="34"
              cy="34"
              r={radius}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className={STATUS_RING[score.status]}
            />
          </svg>
          <span className="absolute text-base font-semibold text-foreground">
            {score.overall}
          </span>
        </div>

        <div className="min-w-0">
          <p className={`text-sm font-medium ${STATUS_STYLES[score.status]}`}>
            {score.statusLabel}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {score.summary}
          </p>
        </div>
      </div>
    </div>
  );
}