// src/components/jobmatch/RequirementsComparison.tsx
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { Skill } from "@/types/jobMatch";

interface SkillsOverviewProps {
  matchingSkills: Skill[];
  missingSkills: Skill[];
}

export function SkillsOverview({
  matchingSkills,
  missingSkills,
}: SkillsOverviewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.3 }}
        className="rounded-xl border border-border bg-card p-4 shadow-sm"
      >
        <h3 className="text-sm font-medium text-foreground">
          Matched Skills
        </h3>
        <ul className="mt-3 flex flex-col gap-2">
          {matchingSkills.map((skill) => (
            <li
              key={skill.id}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              {skill.name}
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.3, delay: 0.06 }}
        className="rounded-xl border border-border bg-card p-4 shadow-sm"
      >
        <h3 className="text-sm font-medium text-foreground">
          Missing Skills
        </h3>
        <ul className="mt-3 flex flex-col gap-2">
          {missingSkills.map((skill) => (
            <li
              key={skill.id}
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <X className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              {skill.name}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}