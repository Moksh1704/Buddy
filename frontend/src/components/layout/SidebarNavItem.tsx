import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import type { NavItem } from "@/types/navigation";
import { cn } from "@/lib/utils";

/**
 * Renders one nav entry and owns the "active route" visual treatment:
 * a filled pill background plus a thin animated accent bar that
 * slides between items via Framer Motion's shared layoutId. Isolating
 * this from Sidebar keeps Sidebar a pure list-renderer (SRP).
 */
export function SidebarNavItem({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const { label, href, icon: Icon, badge } = item;

  return (
    <NavLink
      to={href}
      end={href === "/"}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "text-primary"
            : "text-secondary hover:text-primary hover:bg-surface-2",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="sidebar-active-pill"
              className="absolute inset-0 rounded-lg bg-surface-2 ring-1 ring-inset ring-border"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
          {isActive && (
            <motion.span
              layoutId="sidebar-active-bar"
              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-accent"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
          <Icon
            className={cn(
              "relative z-10 h-[18px] w-[18px] shrink-0",
              isActive ? "text-accent" : "text-tertiary group-hover:text-secondary",
            )}
          />
          {!collapsed && <span className="relative z-10 truncate">{label}</span>}
          {!collapsed && badge && (
            <span className="relative z-10 ml-auto rounded-full bg-accent-muted px-2 py-0.5 text-xs text-accent">
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}
