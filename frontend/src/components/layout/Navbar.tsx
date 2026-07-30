import { Menu, Search, Moon, Sun, Bell } from "lucide-react";
import { useTheme } from "@/app/providers/ThemeProvider";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

interface NavbarProps {
  onOpenMobileSidebar: () => void;
}

/**
 * Top bar. Purely presentational aside from the theme toggle, which
 * it reads from ThemeProvider via `useTheme()` rather than owning
 * theme state itself — one owner for that state, many consumers.
 */
export function Navbar({ onOpenMobileSidebar }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-base/80 px-4 backdrop-blur-md">
      <button
        onClick={onOpenMobileSidebar}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary hover:bg-surface-2 hover:text-primary lg:hidden"
        aria-label="Open sidebar"
      >
        <Menu className="h-[18px] w-[18px]" />
      </button>

      <button
        className="flex h-9 flex-1 max-w-sm items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-tertiary transition-colors hover:border-border hover:bg-surface-2"
        aria-label="Search"
      >
        <Search className="h-4 w-4" />
        <span>Search…</span>
        <kbd className="ml-auto hidden rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-tertiary sm:inline-block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </Button>
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="h-[18px] w-[18px]" />
        </Button>
        <div className="ml-1.5 h-6 w-px bg-border" />
        <Avatar name="Guest User" className="ml-1.5" />
      </div>
    </header>
  );
}
