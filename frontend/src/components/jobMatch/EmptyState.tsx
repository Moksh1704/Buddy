// src/components/jobmatch/EmptyState.tsx
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link2, FileText, Sparkles, Loader2 } from "lucide-react";

interface EmptyStateProps {
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

interface RecentAnalysis {
  company: string;
  role: string;
  match: number;
  date: string;
}

const recentAnalyses: RecentAnalysis[] = [
  { company: "Google", role: "AI Engineer", match: 86, date: "2 days ago" },
  { company: "Amazon", role: "Backend Engineer", match: 74, date: "5 days ago" },
  { company: "Microsoft", role: "Software Engineer", match: 91, date: "1 week ago" },
];

type InputTab = "url" | "description";

export function EmptyState({ onAnalyze, isAnalyzing }: EmptyStateProps) {
  const [activeTab, setActiveTab] = useState<InputTab>("url");
  const [jobUrl, setJobUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const canAnalyze =
    activeTab === "url" ? Boolean(jobUrl) : Boolean(jobDescription);

  return (
    <div className="flex flex-col gap-5">
      <div className="mx-auto w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-xl border border-border bg-card p-5 text-left shadow-sm"
        >
          <div className="mb-4 inline-flex rounded-lg border border-border bg-background p-1">
            <button
              onClick={() => setActiveTab("url")}
              className={
                activeTab === "url"
                  ? "relative rounded-md px-3.5 py-1.5 text-sm font-medium text-foreground"
                  : "relative rounded-md px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {activeTab === "url" && (
                <motion.span
                  layoutId="input-tab-pill"
                  className="absolute inset-0 rounded-md bg-card shadow-sm"
                  transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5" />
                Job URL
              </span>
            </button>
            <button
              onClick={() => setActiveTab("description")}
              className={
                activeTab === "description"
                  ? "relative rounded-md px-3.5 py-1.5 text-sm font-medium text-foreground"
                  : "relative rounded-md px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {activeTab === "description" && (
                <motion.span
                  layoutId="input-tab-pill"
                  className="absolute inset-0 rounded-md bg-card shadow-sm"
                  transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                Job Description
              </span>
            </button>
          </div>

          <div className="relative h-[200px] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              {activeTab === "url" ? (
                <motion.div
                  key="url"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute inset-0 flex flex-col justify-center"
                >
                  <input
                    type="text"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    placeholder="https://linkedin.com/jobs/view/..."
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="description"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the complete job description..."
                    className="h-full w-full resize-none rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={onAnalyze}
            disabled={isAnalyzing || !canAnalyze}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity disabled:opacity-40 md:w-auto"
          >
            {isAnalyzing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Analyze with Buddy
          </button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="mx-auto w-full max-w-2xl text-left"
      >
        <h2 className="mb-3 text-sm font-medium text-foreground">
          Recent Analyses
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {recentAnalyses.map((item) => (
            <div
              key={`${item.company}-${item.role}`}
              className="rounded-xl border border-border bg-card p-3.5 shadow-sm transition-colors hover:border-foreground/20"
            >
              <p className="text-xs text-muted-foreground">{item.company}</p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {item.role}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">
                  {item.match}%
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        className="mx-auto max-w-md text-center text-xs text-muted-foreground"
      >
        We'll compare your resume with the job and identify missing skills,
        keywords and improvements.
      </motion.p>
    </div>
  );
}