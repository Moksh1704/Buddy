import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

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

      <Button type="button" onClick={onAddJob} className="self-start">
        <Plus className="h-4 w-4" />
        Add Job
      </Button>
    </motion.div>
  );
}