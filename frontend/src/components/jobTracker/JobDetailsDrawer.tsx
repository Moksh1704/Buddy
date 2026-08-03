import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  MapPin,
  StickyNote,
  X,
} from "lucide-react";

import { StatusBadge } from "@/components/jobTracker/StatusBadge";
import type { Application } from "@/types/jobTracker";

interface JobDetailsDrawerProps {
  open: boolean;
  application: Application | null;
  onClose: () => void;
}

const TIMELINE_STAGES = ["Applied", "Interview", "Offer", "Accepted"] as const;

function formatDate(dateString?: string): string {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getCurrentStageIndex(status: Application["status"]): number {
  const index = TIMELINE_STAGES.indexOf(status as (typeof TIMELINE_STAGES)[number]);
  if (index !== -1) return index;
  // Statuses outside the four core stages (Wishlist, OA, Rejected) are
  // treated as "before Applied" so no stage renders as complete.
  return -1;
}

export function JobDetailsDrawer({ open, application, onClose }: JobDetailsDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!application) return null;

  const currentStageIndex = getCurrentStageIndex(application.status);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/40"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-details-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
            className="absolute right-0 top-0 flex h-full w-full flex-col overflow-hidden border-l border-border bg-card sm:w-[420px] lg:w-[480px]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <h2 id="job-details-title" className="text-base font-semibold text-foreground">
                    {application.company}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Briefcase className="h-3.5 w-3.5" />
                    {application.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <section>
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Status
                </h3>
                <div className="mt-2">
                  <StatusBadge status={application.status} />
                </div>
              </section>

              <section className="mt-6">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Application Details
                </h3>
                <dl className="mt-3 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                    {application.jobUrl ? (
                      <a
                        href={application.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate text-foreground underline-offset-2 hover:underline"
                      >
                        {application.jobUrl}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-foreground">{application.location || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-foreground">{application.salary || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-foreground">
                      Applied {formatDate(application.appliedDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-foreground">
                      Deadline {formatDate(application.deadline)}
                    </span>
                  </div>
                </dl>
              </section>

              <section className="mt-6">
                <h3 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <StickyNote className="h-3.5 w-3.5" />
                  Notes
                </h3>
                <p className="mt-2 text-sm text-foreground">
                  {application.notes?.trim() ? application.notes : "No notes added."}
                </p>
              </section>

              <section className="mt-6">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Timeline
                </h3>
                <ol className="mt-3">
                  {TIMELINE_STAGES.map((stage, index) => {
                    const isComplete = index <= currentStageIndex;
                    const isLast = index === TIMELINE_STAGES.length - 1;

                    return (
                      <li key={stage} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              isComplete ? "bg-primary" : "bg-border"
                            }`}
                          />
                          {!isLast && (
                            <span
                              className={`w-px flex-1 ${
                                index < currentStageIndex ? "bg-primary" : "bg-border"
                              }`}
                              style={{ minHeight: "1.5rem" }}
                            />
                          )}
                        </div>
                        <p
                          className={`pb-6 text-sm ${
                            isComplete ? "font-medium text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {stage}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </section>
            </div>

            <div className="flex items-center justify-end border-t border-border px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}