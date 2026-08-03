import type { ResumeSummaryData } from "../../types/resume";

interface ResumeSummaryProps {
  summary: ResumeSummaryData | null;
}

const RADIUS = 30;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ResumeSummary({ summary }: ResumeSummaryProps) {
  if (!summary) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
        <p className="text-sm text-muted-foreground">Upload a resume to see your score breakdown.</p>
      </div>
    );
  }

  const offset = CIRCUMFERENCE - (summary.overallScore / 100) * CIRCUMFERENCE;

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-sm">
      <p className="text-sm font-semibold text-foreground">Resume Score</p>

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
            <span className="text-base font-semibold leading-none text-foreground">{summary.overallScore}</span>
            <span className="mt-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">Overall</span>
          </div>
        </div>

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
      </div>
    </div>
  );
}