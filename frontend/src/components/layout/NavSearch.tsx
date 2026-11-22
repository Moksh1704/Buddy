import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { mockJobs } from "@/data/jobs";
import { navSections } from "@/config/navigation";

const MAX_JOB_RESULTS = 5;

const quickLinks = navSections.flatMap((section) =>
  section.items.map((item) => ({ label: item.label, href: item.href })),
);

/**
 * Global nav search. Client-side only (no backend): matches against
 * the app's own nav destinations and the mock jobs dataset. Selecting
 * a job hands the term to Jobs' own search via a `q` param rather than
 * duplicating its filtering logic here.
 */
export function NavSearch() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchedLinks = useMemo(() => {
    if (!normalizedQuery) return quickLinks;
    return quickLinks.filter((link) => link.label.toLowerCase().includes(normalizedQuery));
  }, [normalizedQuery]);

  const matchedJobs = useMemo(() => {
    if (!normalizedQuery) return [];
    return mockJobs
      .filter(
        (job) =>
          job.title.toLowerCase().includes(normalizedQuery) ||
          job.company.toLowerCase().includes(normalizedQuery) ||
          job.preferredSkills.some((skill) => skill.toLowerCase().includes(normalizedQuery)),
      )
      .slice(0, MAX_JOB_RESULTS);
  }, [normalizedQuery]);

  const hasResults = matchedLinks.length > 0 || matchedJobs.length > 0;

  function goToJobsSearch(term: string) {
    navigate(`/jobs?q=${encodeURIComponent(term)}`);
    closeAndReset();
  }

  function closeAndReset() {
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (normalizedQuery) goToJobsSearch(query.trim());
  }

  function handleSelectLink(href: string) {
    navigate(href);
    closeAndReset();
  }

  return (
    <div ref={containerRef} className="relative max-w-sm flex-1">
      <form
        onSubmit={handleSubmit}
        className="flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-tertiary transition-colors hover:border-border hover:bg-surface-2 focus-within:bg-surface-2"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="searchbox"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Search…"
          aria-label="Search jobs and pages"
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent text-primary placeholder:text-tertiary focus:outline-none"
        />
        {query.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="shrink-0 text-tertiary transition-colors hover:text-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <kbd className="ml-auto hidden shrink-0 rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-tertiary sm:inline-block">
            ⌘K
          </kbd>
        )}
      </form>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-lg border border-border bg-surface shadow-lg"
        >
          {!hasResults ? (
            <p className="px-3.5 py-4 text-center text-sm text-tertiary">
              No results for &ldquo;{query}&rdquo;
            </p>
          ) : (
            <>
              {matchedLinks.length > 0 && (
                <div className="py-1.5">
                  <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wide text-tertiary">
                    Pages
                  </p>
                  {matchedLinks.map((link) => (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => handleSelectLink(link.href)}
                      className="flex w-full items-center px-3.5 py-2 text-left text-sm text-primary hover:bg-surface-2"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}

              {matchedJobs.length > 0 && (
                <div className="border-t border-border py-1.5">
                  <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wide text-tertiary">
                    Jobs
                  </p>
                  {matchedJobs.map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => goToJobsSearch(job.title)}
                      className="flex w-full flex-col items-start px-3.5 py-2 text-left hover:bg-surface-2"
                    >
                      <span className="truncate text-sm text-primary">{job.title}</span>
                      <span className="truncate text-xs text-tertiary">{job.company}</span>
                    </button>
                  ))}
                </div>
              )}

              {normalizedQuery && (
                <button
                  type="button"
                  onClick={() => goToJobsSearch(query.trim())}
                  className="flex w-full items-center gap-1.5 border-t border-border px-3.5 py-2.5 text-left text-sm font-medium text-accent hover:bg-surface-2"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  Search &ldquo;{query}&rdquo; in Jobs
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}