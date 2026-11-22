import { motion } from "framer-motion";
import { Sparkles, FileText, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export interface HeroProps {
  userName: string;
  nextAction?: string;
  resumeUploaded?: boolean;
  resumeFilename?: string | null;
  /** Backwards compatibility props (optional) */
  goalCompleted?: number;
  goalTarget?: number;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function Hero({
  userName,
  nextAction = "Explore new job opportunities and track your applications.",
  resumeUploaded = false,
  resumeFilename,
}: HeroProps) {
  const navigate = useNavigate();
  const greeting = getGreeting();

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      aria-label="Career overview"
      className="relative overflow-hidden w-full rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm"
    >
      {/* Subtle background decorative gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/5 blur-3xl"
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left side — greeting + dynamic coaching message */}
        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {greeting}, {userName}
            </h1>

            {/* Resume status badge */}
            {resumeUploaded ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="max-w-[200px] truncate">
                  {resumeFilename || "Resume Active"}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-400 ring-1 ring-inset ring-amber-500/20">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                No Resume Uploaded
              </span>
            )}
          </div>

          {/* AI Recommendation callout */}
          <div className="flex items-start gap-2.5 rounded-xl bg-background/80 border border-border/80 px-3.5 py-2.5 text-sm">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
            <div className="flex-1 text-sm text-foreground">
              <span className="font-semibold text-foreground mr-1.5">Buddy's Next Move:</span>
              <span className="text-muted-foreground">{nextAction}</span>
            </div>
          </div>
        </div>

        {/* Right side — Quick primary actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/jobs")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Find Jobs
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigate("/resume")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
          >
            <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            {resumeUploaded ? "Review Resume" : "Upload Resume"}
          </button>
        </div>
      </div>
    </motion.section>
  );
}
