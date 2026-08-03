import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import type { Application, JobStatus, WorkMode } from "@/types/jobTracker";

interface EditApplicationModalProps {
  open: boolean;
  application: Application | null;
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

const WORK_MODE_OPTIONS: WorkMode[] = ["Remote", "Hybrid", "Onsite"];

type EditableFields = Pick<
  Application,
  | "company"
  | "role"
  | "jobUrl"
  | "status"
  | "appliedDate"
  | "deadline"
  | "salary"
  | "location"
  | "workMode"
  | "recruiterName"
  | "recruiterEmail"
  | "notes"
>;

type FormErrors = Partial<Record<"company" | "role" | "status" | "appliedDate", string>>;

const inputClasses =
  "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary";

const labelClasses = "text-sm font-medium text-foreground";

function toFormFields(application: Application): EditableFields {
  return {
    company: application.company,
    role: application.role,
    jobUrl: application.jobUrl,
    status: application.status,
    appliedDate: application.appliedDate,
    deadline: application.deadline,
    salary: application.salary,
    location: application.location,
    workMode: application.workMode,
    recruiterName: application.recruiterName ?? "",
    recruiterEmail: application.recruiterEmail ?? "",
    notes: application.notes,
  };
}

export function EditApplicationModal({
  open,
  application,
  onClose,
  onSave,
}: EditApplicationModalProps) {
  const [form, setForm] = useState<EditableFields | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!open || !application) return;
    setForm(toFormFields(application));
    setErrors({});
  }, [open, application]);

  if (!application || !form) return null;

  const updateField = <K extends keyof EditableFields>(field: K, value: EditableFields[K]) => {
    setForm((previous) => (previous ? { ...previous, [field]: value } : previous));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!form.company.trim()) nextErrors.company = "Company is required.";
    if (!form.role.trim()) nextErrors.role = "Role is required.";
    if (!form.status) nextErrors.status = "Status is required.";
    if (!form.appliedDate) nextErrors.appliedDate = "Applied date is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave(application.id, form);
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
            aria-labelledby="edit-application-title"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 id="edit-application-title" className="text-lg font-semibold text-foreground">
                Edit Application
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Company *</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(event) => updateField("company", event.target.value)}
                  className={inputClasses}
                />
                {errors.company && <p className="text-xs text-red-500">{errors.company}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Role *</label>
                <input
                  type="text"
                  value={form.role}
                  onChange={(event) => updateField("role", event.target.value)}
                  className={inputClasses}
                />
                {errors.role && <p className="text-xs text-red-500">{errors.role}</p>}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className={labelClasses}>Job URL</label>
                <input
                  type="text"
                  value={form.jobUrl}
                  onChange={(event) => updateField("jobUrl", event.target.value)}
                  className={inputClasses}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Status *</label>
                <select
                  value={form.status}
                  onChange={(event) => updateField("status", event.target.value as JobStatus)}
                  className={inputClasses}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.status && <p className="text-xs text-red-500">{errors.status}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Work Mode</label>
                <select
                  value={form.workMode ?? ""}
                  onChange={(event) =>
                    updateField(
                      "workMode",
                      event.target.value ? (event.target.value as WorkMode) : undefined
                    )
                  }
                  className={inputClasses}
                >
                  <option value="">Not specified</option>
                  {WORK_MODE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Applied Date *</label>
                <input
                  type="date"
                  value={form.appliedDate}
                  onChange={(event) => updateField("appliedDate", event.target.value)}
                  className={inputClasses}
                />
                {errors.appliedDate && (
                  <p className="text-xs text-red-500">{errors.appliedDate}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Deadline</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(event) => updateField("deadline", event.target.value)}
                  className={inputClasses}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Salary</label>
                <input
                  type="text"
                  value={form.salary}
                  onChange={(event) => updateField("salary", event.target.value)}
                  className={inputClasses}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(event) => updateField("location", event.target.value)}
                  className={inputClasses}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Recruiter Name</label>
                <input
                  type="text"
                  value={form.recruiterName}
                  onChange={(event) => updateField("recruiterName", event.target.value)}
                  className={inputClasses}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Recruiter Email</label>
                <input
                  type="email"
                  value={form.recruiterEmail}
                  onChange={(event) => updateField("recruiterEmail", event.target.value)}
                  className={inputClasses}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className={labelClasses}>Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(event) => updateField("notes", event.target.value)}
                  rows={3}
                  className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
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
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}