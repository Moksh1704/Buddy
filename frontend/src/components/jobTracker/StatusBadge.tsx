import {
  BadgeCheck,
  Bookmark,
  CalendarClock,
  CircleX,
  FileCheck,
  PartyPopper,
  Send,
  XCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

import type { JobStatus } from "@/types/jobTracker";

interface StatusBadgeProps {
  status: JobStatus;
}

interface StatusConfig {
  icon: LucideIcon;
  className: string;
}

const STATUS_CONFIG: Record<JobStatus, StatusConfig> = {
  Wishlist: {
    icon: Bookmark,
    className:
      "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-400",
  },
  Applied: {
    icon: Send,
    className:
      "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  OA: {
    icon: FileCheck,
    className:
      "bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
  },
  Interview: {
    icon: CalendarClock,
    className:
      "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  },
  Offer: {
    icon: BadgeCheck,
    className:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  Rejected: {
    icon: CircleX,
    className: "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400",
  },
  Accepted: {
    icon: PartyPopper,
    className:
      "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400",
  },
  Withdrawn: {
    icon: XCircle,
    className:
      "bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { icon: Icon, className } = STATUS_CONFIG[status];

  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </motion.span>
  );
}