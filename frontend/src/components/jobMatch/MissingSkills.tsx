// src/components/jobMatch/MissingSkills.tsx

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import type { MissingSkillItem } from "@/types/jobMatch";

interface MissingSkillsProps {
  skills: MissingSkillItem[];
}

const importanceStyles: Record<MissingSkillItem["importance"], string> = {
  High: "bg-primary/10 text-primary",
  Medium: "bg-muted text-foreground",
  Low: "bg-muted text-muted-foreground",
};

export function MissingSkills({ skills }: MissingSkillsProps) {
  return (
    <section>
      <h2 className="mb-4 text-base font-semibold text-foreground">
        Missing skills
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {skills.map((skill, index) => (
          <motion.div
            key={skill.id}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-foreground">
                {skill.skill}
              </h3>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  importanceStyles[skill.importance]
                }`}
              >
                {skill.importance}
              </span>
            </div>

            <p className="text-sm text-muted-foreground">
              {skill.whyItMatters}
            </p>

            <a
              href={skill.learningResourceUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-auto flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Learning resource
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </motion.div>
        ))}
      </div>
    </section>
  );
}