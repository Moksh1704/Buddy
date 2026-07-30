import type { LucideIcon } from "lucide-react";

/**
 * A single sidebar entry. Keeping this as data (see
 * config/navigation.ts) rather than JSX means the Sidebar component
 * stays a pure renderer — new links are added by editing config, not
 * by touching the component (Open/Closed Principle).
 */
export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Optional badge, e.g. a count. Left undefined until a real page needs it. */
  badge?: string;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}
