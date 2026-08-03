import { FolderOpen, Plus } from "lucide-react";
import { motion } from "framer-motion";

interface EmptyStateProps {
  onAddJob: () => void;
}

export function EmptyState({ onAddJob }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto flex max-w-[500px] flex-col items-center rounded-xl border border-border bg-card px-6 py-16 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-background">
        <FolderOpen className="h-7 w-7 text-muted-foreground" />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-foreground">No applications yet</h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Start tracking your job applications to stay organized throughout your job search.
      </p>

      <button
        type="button"
        onClick={onAddJob}
        className="mt-6 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" />
        Add Job
      </button>
    </motion.div>
  );
}