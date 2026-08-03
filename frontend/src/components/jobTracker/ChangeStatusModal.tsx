import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import type {
  Application,
  InterviewDetails,
  JobStatus,
  OADetails,
  OfferDetails,
} from "@/types/jobTracker";

interface ChangeStatusModalProps {
  open: boolean;
  application: Application | null;
  presetStatus?: JobStatus;
  onClose: () => void;
  onSave: (applicationId: string, updates: Partial<Application>) => void;
}

const STATUS_OPTIONS: JobStatus[] = [
  "Wishlist",
  "Applied",
  "OA",
  "Interview",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

const INTERVIEW_TYPES = ["Phone Screen", "Technical", "Onsite", "HR", "Other"];

const inputClasses =
  "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary";

const labelClasses = "text-sm font-medium text-foreground";

const EMPTY_INTERVIEW: InterviewDetails = {
  interviewDate: "",
  interviewType: "",
  meetingLink: "",
  interviewer: "",
  interviewNotes: "",
};

const EMPTY_OA: OADetails = {
  platform: "",
  dueDate: "",
  completed: false,
};

const EMPTY_OFFER: OfferDetails = {
  salary: "",
  joiningDate: "",
  offerLetterUrl: "",
};

export function ChangeStatusModal({
  open,
  application,
  presetStatus,
  onClose,
  onSave,
}: ChangeStatusModalProps) {
  const [status, setStatus] = useState<JobStatus>("Applied");
  const [interviewDetails, setInterviewDetails] = useState<InterviewDetails>(EMPTY_INTERVIEW);
  const [oaDetails, setOaDetails] = useState<OADetails>(EMPTY_OA);
  const [offerDetails, setOfferDetails] = useState<OfferDetails>(EMPTY_OFFER);

  useEffect(() => {
    if (!open || !application) return;
    setStatus(presetStatus ?? application.status);
    setInterviewDetails({ ...EMPTY_INTERVIEW, ...application.interviewDetails });
    setOaDetails({ ...EMPTY_OA, ...application.oaDetails });
    setOfferDetails({ ...EMPTY_OFFER, ...application.offerDetails });
  }, [open, application, presetStatus]);

  if (!application) return null;

  const handleSave = () => {
    const updates: Partial<Application> = { status };
    if (status === "Interview") updates.interviewDetails = interviewDetails;
    if (status === "OA") updates.oaDetails = oaDetails;
    if (status === "Offer") updates.offerDetails = offerDetails;
    onSave(application.id, updates);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
            aria-labelledby="change-status-title"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2 id="change-status-title" className="text-lg font-semibold text-foreground">
                  Change Status
                </h2>
                <p className="text-sm text-muted-foreground">
                  {application.company} · {application.role}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Status</label>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as JobStatus)}
                  className={inputClasses}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              {status === "Interview" && (
                <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Interview Details
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Interview Date</label>
                      <input
                        type="date"
                        value={interviewDetails.interviewDate}
                        onChange={(event) =>
                          setInterviewDetails((prev) => ({
                            ...prev,
                            interviewDate: event.target.value,
                          }))
                        }
                        className={inputClasses}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Interview Type</label>
                      <select
                        value={interviewDetails.interviewType}
                        onChange={(event) =>
                          setInterviewDetails((prev) => ({
                            ...prev,
                            interviewType: event.target.value,
                          }))
                        }
                        className={inputClasses}
                      >
                        <option value="">Select type</option>
                        {INTERVIEW_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Meeting Link</label>
                      <input
                        type="text"
                        value={interviewDetails.meetingLink}
                        onChange={(event) =>
                          setInterviewDetails((prev) => ({
                            ...prev,
                            meetingLink: event.target.value,
                          }))
                        }
                        className={inputClasses}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Interviewer</label>
                      <input
                        type="text"
                        value={interviewDetails.interviewer}
                        onChange={(event) =>
                          setInterviewDetails((prev) => ({
                            ...prev,
                            interviewer: event.target.value,
                          }))
                        }
                        className={inputClasses}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label className={labelClasses}>Interview Notes</label>
                      <textarea
                        value={interviewDetails.interviewNotes}
                        onChange={(event) =>
                          setInterviewDetails((prev) => ({
                            ...prev,
                            interviewNotes: event.target.value,
                          }))
                        }
                        rows={3}
                        className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>
              )}

              {status === "OA" && (
                <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    OA Details
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Platform</label>
                      <input
                        type="text"
                        value={oaDetails.platform}
                        onChange={(event) =>
                          setOaDetails((prev) => ({ ...prev, platform: event.target.value }))
                        }
                        className={inputClasses}
                        placeholder="HackerRank, Codility..."
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Due Date</label>
                      <input
                        type="date"
                        value={oaDetails.dueDate}
                        onChange={(event) =>
                          setOaDetails((prev) => ({ ...prev, dueDate: event.target.value }))
                        }
                        className={inputClasses}
                      />
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <input
                        id="oa-completed"
                        type="checkbox"
                        checked={oaDetails.completed}
                        onChange={(event) =>
                          setOaDetails((prev) => ({ ...prev, completed: event.target.checked }))
                        }
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />
                      <label htmlFor="oa-completed" className="text-sm text-foreground">
                        Completed
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {status === "Offer" && (
                <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Offer Details
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Salary</label>
                      <input
                        type="text"
                        value={offerDetails.salary}
                        onChange={(event) =>
                          setOfferDetails((prev) => ({ ...prev, salary: event.target.value }))
                        }
                        className={inputClasses}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClasses}>Joining Date</label>
                      <input
                        type="date"
                        value={offerDetails.joiningDate}
                        onChange={(event) =>
                          setOfferDetails((prev) => ({
                            ...prev,
                            joiningDate: event.target.value,
                          }))
                        }
                        className={inputClasses}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label className={labelClasses}>Offer Letter URL</label>
                      <input
                        type="text"
                        value={offerDetails.offerLetterUrl}
                        onChange={(event) =>
                          setOfferDetails((prev) => ({
                            ...prev,
                            offerLetterUrl: event.target.value,
                          }))
                        }
                        className={inputClasses}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Save Status
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}