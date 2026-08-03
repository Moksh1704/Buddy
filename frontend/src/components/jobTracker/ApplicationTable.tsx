import { motion } from "framer-motion";

import { ApplicationRow } from "@/components/jobTracker/ApplicationRow";
import type { Application } from "@/types/jobTracker";

interface ApplicationTableProps {
  applications: Application[];
  onSelectApplication: (application: Application) => void;
}

const COLUMNS = ["Company", "Role", "Status", "Applied Date", "Deadline", "Actions"];

export function ApplicationTable({ applications, onSelectApplication }: ApplicationTableProps) {
  if (applications.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-border bg-card">
        <p className="text-sm text-muted-foreground">No applications found.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="overflow-x-auto overflow-y-hidden rounded-xl border border-border bg-card"
    >
      <table className="w-full min-w-[640px] border-collapse sm:min-w-0">
        <thead className="hidden bg-muted/50 sm:table-header-group">
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column}
                className={`px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground ${
                  column === "Actions" ? "text-right" : "text-left"
                }`}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block sm:table-row-group">
          {applications.map((application) => (
            <ApplicationRow
              key={application.id}
              application={application}
              onClick={onSelectApplication}
            />
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}