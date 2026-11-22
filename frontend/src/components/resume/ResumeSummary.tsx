import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Sparkles,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { ResumeSummaryData } from "../../types/resume";

interface ResumeSummaryProps {
  summary: ResumeSummaryData | null;
  hasResume?: boolean;
  isAnalyzing?: boolean;
  onAnalyze?: () => void;
  analysisError?: string | null;
}

const RADIUS = 30;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ResumeSummary({
  summary,
  hasResume = false,
  isAnalyzing = false,
  onAnalyze,
  analysisError = null,
}: ResumeSummaryProps) {
  if (!summary) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <Sparkles className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">AI ATS Analysis</h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {hasResume
            ? "Your resume is parsed and ready. Run the AI simulator to evaluate your ATS compatibility score and missing keywords."
            : "Upload a resume to see your ATS score breakdown."}
        </p>

        {analysisError && (
          <p className="mt-3 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 rounded-lg py-1 px-3 inline-block">
            {analysisError}
          </p>
        )}

        {hasResume && onAnalyze && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-500 disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing with AI…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{analysisError ? "Retry Analysis" : "Run ATS Analysis"}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  }

  const score = summary.overallScore ?? summary.atsScore ?? 0;
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">ATS Score & Analysis</p>
          {typeof summary.estimatedScoreAfterImprovements === "number" && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              Potential: {summary.estimatedScoreAfterImprovements}/100
            </span>
          )}
        </div>

        {onAnalyze && (
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing}
            title="Re-run ATS Analysis"
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${isAnalyzing ? "animate-spin" : ""}`} />
            <span>{isAnalyzing ? "Analyzing…" : "Re-analyze"}</span>
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 72 72" className="h-20 w-20 -rotate-90">
            <circle cx="36" cy="36" r={RADIUS} strokeWidth="6" fill="none" className="stroke-muted" />
            <circle
              cx="36"
              cy="36"
              r={RADIUS}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              className="stroke-foreground transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-base font-semibold leading-none text-foreground">{score}</span>
            <span className="mt-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">Overall</span>
          </div>
        </div>

        {summary.categories && summary.categories.length > 0 ? (
          <div className="flex flex-1 flex-col gap-4">
            {summary.categories.map((cat) => (
              <div key={cat.id}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{cat.label}</span>
                  <span className="font-medium text-foreground">{cat.score}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-foreground/80 transition-all duration-500"
                    style={{ width: `${cat.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : summary.summaryText ? (
          <div className="flex-1 text-xs text-muted-foreground leading-relaxed">
            {summary.summaryText}
          </div>
        ) : null}
      </div>

      {(summary.strengths?.length || summary.missingKeywords?.length || summary.improvements?.length) ? (
        <div className="mt-6 flex flex-col gap-4 border-t border-border pt-4 text-xs">
          {summary.strengths && summary.strengths.length > 0 && (
            <div>
              <p className="font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mb-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Strengths
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                {summary.strengths.slice(0, 3).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {summary.missingKeywords && summary.missingKeywords.length > 0 && (
            <div>
              <p className="font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mb-1.5">
                <AlertTriangle className="h-3.5 w-3.5" /> Missing Keywords
              </p>
              <div className="flex flex-wrap gap-1.5">
                {summary.missingKeywords.map((kw, idx) => (
                  <span key={idx} className="rounded-md bg-muted px-2 py-0.5 text-xs text-foreground">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {summary.improvements && summary.improvements.length > 0 && (
            <div>
              <p className="font-medium text-blue-600 dark:text-blue-400 flex items-center gap-1.5 mb-1.5">
                <Lightbulb className="h-3.5 w-3.5" /> Key Improvements
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                {summary.improvements.slice(0, 3).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
