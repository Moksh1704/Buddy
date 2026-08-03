// src/components/jobMatch/AnalyzeAnotherJob.tsx
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

interface AnalyzeAnotherJobProps {
  onReset: () => void;
}

export function AnalyzeAnotherJob({ onReset }: AnalyzeAnotherJobProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25 }}
      className="flex justify-center pt-2"
    >
      <button
        onClick={onReset}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-background"
      >
        <RotateCcw className="h-4 w-4" />
        Analyze another job
      </button>
    </motion.div>
  );
}