import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { navSections } from "@/config/navigation";
import { Logo } from "@/components/ui/Logo";
import { SidebarNavItem } from "@/components/layout/SidebarNavItem";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** Controls mobile off-canvas visibility; ignored on desktop (lg:). */
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

/**
 * Pure presentational shell: it renders `navSections` (config/navigation.ts)
 * and delegates active-state logic to SidebarNavItem. It knows nothing
 * about routes or business data, which is what keeps it reusable
 * across any future page set.
 */
export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Mobile scrim */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-surface transition-all duration-200 ease-out",
          "lg:static lg:z-0 lg:translate-x-0",
          collapsed ? "lg:w-[68px]" : "lg:w-[240px]",
          "w-[240px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Logo withWordmark={!collapsed} />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navSections.map((section, index) => (
            <div key={section.title ?? index} className={cn(index > 0 && "mt-6")}>
              {section.title && !collapsed && (
                <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-tertiary">
                  {section.title}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <SidebarNavItem key={item.href} item={item} collapsed={collapsed} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <button
            onClick={onToggleCollapsed}
            className="hidden lg:flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-tertiary hover:bg-surface-2 hover:text-secondary transition-colors"
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
            {!collapsed && "Collapse"}
          </button>
        </div>
      </aside>
    </>
  );
}
