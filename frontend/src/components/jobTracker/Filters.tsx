import { ArrowUpDown, Filter, Search } from "lucide-react";
import { motion } from "framer-motion";

import type { JobStatus } from "@/types/jobTracker";

interface FiltersProps {
  search: string;
  status: JobStatus | "All";
  company: string;
  sort: "Newest" | "Oldest" | "Deadline";
  companies: string[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: JobStatus | "All") => void;
  onCompanyChange: (value: string) => void;
  onSortChange: (value: "Newest" | "Oldest" | "Deadline") => void;
}

const STATUS_OPTIONS: (JobStatus | "All")[] = [
  "All",
  "Wishlist",
  "Applied",
  "OA",
  "Interview",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

const SORT_OPTIONS: ("Newest" | "Oldest" | "Deadline")[] = ["Newest", "Oldest", "Deadline"];

const selectClasses =
  "h-9 rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary appearance-none";

export function Filters({
  search,
  status,
  company,
  sort,
  companies,
  onSearchChange,
  onStatusChange,
  onCompanyChange,
  onSortChange,
}: FiltersProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
    >
      <div className="relative flex-1 sm:min-w-[220px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search company or role..."
          className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="relative">
        <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value as JobStatus | "All")}
          className={selectClasses}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === "All" ? "All Statuses" : option}
            </option>
          ))}
        </select>
      </div>

      <div className="relative">
        <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <select
          value={company}
          onChange={(event) => onCompanyChange(event.target.value)}
          className={selectClasses}
        >
          <option value="All">All Companies</option>
          {companies.map((companyName) => (
            <option key={companyName} value={companyName}>
              {companyName}
            </option>
          ))}
        </select>
      </div>

      <div className="relative">
        <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <select
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value as "Newest" | "Oldest" | "Deadline")
          }
          className={selectClasses}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}