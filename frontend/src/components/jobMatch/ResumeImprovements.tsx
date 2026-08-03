// src/components/jobMatch/ResumeImprovements.tsx
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import type { Improvement } from "@/types/jobMatch";

interface ResumeImprovementsProps {
  improvements: Improvement[];
  onGenerate?: () => void;
}

export function ResumeImprovements({
  improvements,
  onGenerate,
}: ResumeImprovementsProps) {
  const topThree = improvements.slice(0, 3);

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm md:p-6">
      <h2 className="text-sm font-medium text-foreground">
        Buddy Recommendations
      </h2>

      <ul className="mt-3 flex flex-col gap-2">
        {topThree.map((item, index) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.25, delay: index * 0.06 }}
            className="flex items-center gap-2 text-sm text-foreground"
          >
            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
            {item.title}
          </motion.li>
        ))}
      </ul>

      <button
        onClick={onGenerate}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 md:w-auto"
      >
        <Sparkles className="h-4 w-4" />
        Generate Tailored Resume
      </button>
    </div>
  );
}