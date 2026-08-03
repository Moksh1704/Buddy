import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Search, X } from "lucide-react";

interface JobSearchProps {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}

export function JobSearch({
  value,
  onChange,
  onClear,
  placeholder = "Search by role, company, skill or location...",
  autoFocus = false,
  disabled = false,
}: JobSearchProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    setIsMac(/Mac|iPod|iPhone|iPad/.test(window.navigator.platform ?? ""));
  }, []);

  // Cmd+K / Ctrl+K focuses the search input, matching the visible hint.
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange("");
    }
    inputRef.current?.focus();
  };

  return (
    <div className="w-full">
      <label htmlFor={inputId} className="sr-only">
        Search jobs
      </label>

      <div
        className={`group relative flex items-center rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 focus-within:border-foreground/30 focus-within:ring-2 focus-within:ring-foreground/10 ${
          disabled ? "opacity-60" : "hover:shadow-md"
        }`}
      >
        <Search
          className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-muted-foreground"
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="searchbox"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          autoFocus={autoFocus}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-2xl bg-transparent py-3.5 pl-11 pr-16 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
        />

        {value.length > 0 ? (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            aria-label="Clear search"
            className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground disabled:pointer-events-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          !disabled && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-3 hidden items-center gap-0.5 rounded-md border border-border bg-muted px-1.5 py-1 text-[11px] font-medium text-muted-foreground sm:flex"
            >
              {isMac ? "\u2318" : "Ctrl"}K
            </kbd>
          )
        )}
      </div>
    </div>
  );
}