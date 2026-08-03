import { Plus } from "lucide-react";
import { motion } from "framer-motion";

interface JobTrackerHeaderProps {
  totalApplications: number;
  onAddJob: () => void;
}

export function JobTrackerHeader({ totalApplications, onAddJob }: JobTrackerHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
    >
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Job Tracker</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track every application, interview and offer in one place.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {totalApplications} {totalApplications === 1 ? "Application" : "Applications"}
        </p>
      </div>

      <button
        type="button"
        onClick={onAddJob}
        className="inline-flex h-9 items-center gap-2 self-start rounded-lg border border-border bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" />
        Add Job
      </button>
    </motion.div>
  );
}