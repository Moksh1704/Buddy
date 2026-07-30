import { motion } from "framer-motion";
import { Inbox } from "lucide-react";

export type ApplicationStatus =
  | "applied"
  | "in_review"
  | "interviewing"
  | "offer"
  | "rejected"
  | "withdrawn";

export interface Application {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  /** ISO 8601 date string, e.g. "2026-07-14". */
  appliedDate: string;
  /** Short, human-readable next step, e.g. "Awaiting recruiter reply". */
  nextAction: string;
}

export interface RecentApplicationsProps {
  applications: Application[];
  /** Extra classes for spacing/sizing overrides from the parent. */
  className?: string;
}

const statusLabel: Record<ApplicationStatus, string> = {
  applied: "Applied",
  in_review: "In Review",
  interviewing: "Interviewing",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

const statusClass: Record<ApplicationStatus, string> = {
  applied: "bg-zinc-800 text-zinc-300 ring-1 ring-inset ring-zinc-700",
  in_review: "bg-indigo-500/10 text-indigo-400 ring-1 ring-inset ring-indigo-500/30",
  interviewing: "bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/30",
  offer: "bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/30",
  rejected: "bg-rose-500/10 text-rose-400 ring-1 ring-inset ring-rose-500/30",
  withdrawn: "bg-zinc-800 text-zinc-400 ring-1 ring-inset ring-zinc-700",
};

/** Joins class name fragments, skipping any falsy values. */
function cx(...classes: Array<string | false | undefined | null>): string {
  return classes.filter(Boolean).join(" ");
}

/** Formats an ISO date string for display, e.g. "Jul 14, 2026". */
function formatAppliedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/**
 * Pure presentational table of recent job applications. Renders
 * exactly what it's given via the `applications` prop — no fetching,
 * no derived business data beyond display formatting (date text,
 * status color/label). Shows a dedicated empty state when the array
 * is empty.
 */
export function RecentApplications({ applications, className }: RecentApplicationsProps) {
  const isEmpty = applications.length === 0;

  return (
    <div
      className={cx(
        "overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900",
        className,
      )}
    >
      <div className="border-b border-zinc-800 px-5 py-4">
        <h2 className="text-sm font-semibold text-zinc-50">Recent Applications</h2>
        <p className="text-xs text-zinc-500">Your latest submitted applications</p>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center gap-2 px-5 py-12 text-center">
          <Inbox className="h-6 w-6 text-zinc-600" aria-hidden="true" />
          <p className="text-sm font-medium text-zinc-300">No applications yet</p>
          <p className="max-w-xs text-xs text-zinc-500">
            Applications you submit will show up here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-zinc-500">
                <th scope="col" className="px-5 py-2 font-medium">
                  Company
                </th>
                <th scope="col" className="px-5 py-2 font-medium">
                  Role
                </th>
                <th scope="col" className="px-5 py-2 font-medium">
                  Status
                </th>
                <th scope="col" className="px-5 py-2 font-medium">
                  Applied Date
                </th>
                <th scope="col" className="px-5 py-2 font-medium">
                  Next Action
                </th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application, index) => (
                <motion.tr
                  key={application.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.03 }}
                  className="border-t border-zinc-800/80 transition-colors hover:bg-zinc-800/40"
                >
                  <td className="px-5 py-3 font-medium text-zinc-50">{application.company}</td>
                  <td className="px-5 py-3 text-zinc-300">{application.role}</td>
                  <td className="px-5 py-3">
                    <span
                      className={cx(
                        "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium",
                        statusClass[application.status],
                      )}
                    >
                      {statusLabel[application.status]}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-zinc-300">{formatAppliedDate(application.appliedDate)}</td>
                  <td className="px-5 py-3 text-zinc-500">{application.nextAction}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}