import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import type { ResumeInsight, ResumeSummaryData, ResumeActionId } from "../../types/resume";

interface ResumeInsightsProps {
  insights: ResumeInsight[];
  summary: ResumeSummaryData | null;
  onImprove: (id: ResumeActionId) => void;
}

export default function ResumeInsights({ insights, summary, onImprove }: ResumeInsightsProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const estimatedAts = summary ? Math.min(100, summary.atsScore + 15) : null;

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-sm">
      <p className="text-sm font-semibold text-foreground">Buddy Suggestions</p>

      {insights.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No suggestions right now — your resume looks great.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2.5">
          {insights.map((insight) => (
            <li key={insight.id} className="flex items-center gap-2.5 text-sm text-foreground">
              <Check className="h-4 w-4 shrink-0 text-primary" />
              {insight.title}
            </li>
          ))}
        </ul>
      )}

      {(estimatedAts !== null || insights.length > 0) && (
        <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          {estimatedAts !== null && (
            <div>
              <p className="text-xs text-muted-foreground">Estimated ATS after improvements</p>
              <p className="mt-0.5 text-lg font-semibold text-foreground">{estimatedAts} / 100</p>
            </div>
          )}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDismissed(true)}
              className="text-xs font-medium text-muted-foreground transition hover:text-foreground"
            >
              Dismiss
            </button>
            <button
              onClick={() => onImprove("improve-with-ai")}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Improve Resume
            </button>
          </div>
        </div>
      )}
    </div>
  );
}