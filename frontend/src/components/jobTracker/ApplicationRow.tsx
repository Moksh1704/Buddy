import { motion } from "framer-motion";

import { ActionsMenu } from "@/components/jobTracker/ActionsMenu";
import { StatusBadge } from "@/components/jobTracker/StatusBadge";
import type { Application } from "@/types/jobTracker";

interface ApplicationRowProps {
  application: Application;
  onClick: (application: Application) => void;
  onEdit: (application: Application) => void;
  onChangeStatus: (application: Application) => void;
  onAddInterview: (application: Application) => void;
  onAddNotes: (application: Application) => void;
  onDelete: (application: Application) => void;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ApplicationRow({
  application,
  onClick,
  onEdit,
  onChangeStatus,
  onAddInterview,
  onAddNotes,
  onDelete,
}: ApplicationRowProps) {
  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      onClick={() => onClick(application)}
      className="block cursor-pointer border-b border-border bg-card transition-colors last:border-b-0 hover:bg-muted/50 sm:table-row sm:border-b sm:border-border"
    >
      <td className="block px-4 py-2 text-sm font-medium text-foreground sm:table-cell sm:py-3">
        <span className="text-xs text-muted-foreground sm:hidden">Company</span>
        <div>{application.company}</div>
      </td>

      <td className="block px-4 py-2 text-sm text-foreground sm:table-cell sm:py-3">
        <span className="text-xs text-muted-foreground sm:hidden">Role</span>
        <div>{application.role}</div>
      </td>

      <td className="block px-4 py-2 sm:table-cell sm:py-3">
        <span className="mb-1 block text-xs text-muted-foreground sm:hidden">Status</span>
        <StatusBadge status={application.status} />
      </td>

      <td className="block px-4 py-2 text-sm text-muted-foreground sm:table-cell sm:py-3">
        <span className="text-xs text-muted-foreground sm:hidden">Applied Date</span>
        <div>{formatDate(application.appliedDate)}</div>
      </td>

      <td className="block px-4 py-2 text-sm text-muted-foreground sm:table-cell sm:py-3">
        <span className="text-xs text-muted-foreground sm:hidden">Deadline</span>
        <div>{formatDate(application.deadline)}</div>
      </td>

      <td
        className="block px-4 py-2 text-right sm:table-cell sm:py-3"
        onClick={(event) => event.stopPropagation()}
      >
        <ActionsMenu
          application={application}
          onEdit={onEdit}
          onChangeStatus={onChangeStatus}
          onAddInterview={onAddInterview}
          onAddNotes={onAddNotes}
          onDelete={onDelete}
        />
      </td>
    </motion.tr>
  );
}