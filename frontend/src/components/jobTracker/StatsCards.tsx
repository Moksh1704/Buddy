import { BadgeCheck, Briefcase, CalendarDays, CircleX } from "lucide-react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

import type { TrackerStats } from "@/types/jobTracker";

interface StatsCardsProps {
  stats: TrackerStats;
}

interface StatCardConfig {
  key: keyof TrackerStats;
  label: string;
  icon: LucideIcon;
}

const CARD_CONFIG: StatCardConfig[] = [
  { key: "applied", label: "Applied", icon: Briefcase },
  { key: "interview", label: "Interview", icon: CalendarDays },
  { key: "offers", label: "Offers", icon: BadgeCheck },
  { key: "rejected", label: "Rejected", icon: CircleX },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={containerVariants}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {CARD_CONFIG.map(({ key, label, icon: Icon }) => (
        <motion.div
          key={key}
          variants={cardVariants}
          transition={{ duration: 0.25 }}
          className="flex h-full items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold text-foreground">{stats[key]}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}