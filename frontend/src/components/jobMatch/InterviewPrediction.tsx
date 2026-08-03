// src/components/jobMatch/InterviewPrediction.tsx
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface InterviewPredictionProps {
  probability: number;
  confidence: "High" | "Medium" | "Low";
  topics: string[];
}

export function InterviewPrediction({
  probability,
  confidence,
  topics,
}: InterviewPredictionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4 shadow-sm md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-semibold tracking-tight text-foreground">
            {probability}%
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">
              Interview Readiness
            </p>
            <span className="inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium text-foreground">
              {confidence} Confidence
            </span>
          </div>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90">
          Prepare for Interview
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {topics.map((topic, index) => (
          <motion.span
            key={topic}
            initial={{ opacity: 0, y: 4 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2, delay: 0.04 * index }}
            className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
          >
            {topic}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}