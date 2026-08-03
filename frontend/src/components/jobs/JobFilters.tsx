import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";

export type WorkModeFilter = "Remote" | "Hybrid" | "Onsite";
export type EmploymentTypeFilter = "Full Time" | "Internship" | "Contract";
export type ExperienceFilter = "0-1" | "0-2" | "1-3" | "2-4" | "3-5";
export type CategoryFilter =
  | "Backend"
  | "AI"
  | "Full Stack"
  | "Data Engineering"
  | "Machine Learning"
  | "Internship";

export interface JobFilters {
  workMode?: WorkModeFilter;
  employmentType?: EmploymentTypeFilter;
  experience?: ExperienceFilter;
  category?: CategoryFilter;
  minSalary?: number;
  maxSalary?: number;
}

interface JobFiltersProps {
  filters: JobFilters;
  onChange: (filters: JobFilters) => void;
  onClear: () => void;
  /** Lower bound for the salary slider, in `salaryUnitLabel` units. */
  salaryFloor?: number;
  /** Upper bound for the salary slider, in `salaryUnitLabel` units. */
  salaryCeiling?: number;
  /** Unit label shown next to salary values, e.g. "LPA". */
  salaryUnitLabel?: string;
}

const WORK_MODE_OPTIONS: WorkModeFilter[] = ["Remote", "Hybrid", "Onsite"];
const EMPLOYMENT_TYPE_OPTIONS: EmploymentTypeFilter[] = [
  "Full Time",
  "Internship",
  "Contract",
];
const EXPERIENCE_OPTIONS: { value: ExperienceFilter; label: string }[] = [
  { value: "0-1", label: "0\u20131 Years" },
  { value: "0-2", label: "0\u20132 Years" },
  { value: "1-3", label: "1\u20133 Years" },
  { value: "2-4", label: "2\u20134 Years" },
  { value: "3-5", label: "3\u20135 Years" },
];
const EXPERIENCE_LABELS: Record<ExperienceFilter, string> = Object.fromEntries(
  EXPERIENCE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<ExperienceFilter, string>;

export function JobFilters({
  filters,
  onChange,
  onClear,
  salaryFloor = 0,
  salaryCeiling = 50,
  salaryUnitLabel = "LPA",
}: JobFiltersProps) {
  const minSalary = filters.minSalary ?? salaryFloor;
  const maxSalary = filters.maxSalary ?? salaryCeiling;

  const updateFilter = <K extends keyof JobFilters>(
    key: K,
    value: JobFilters[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  const removeFilter = (key: keyof JobFilters) => {
    const next = { ...filters };
    delete next[key];
    onChange(next);
  };

  const handleMinSalaryChange = (value: number) => {
    updateFilter("minSalary", Math.min(value, maxSalary));
  };

  const handleMaxSalaryChange = (value: number) => {
    updateFilter("maxSalary", Math.max(value, minSalary));
  };

  const activeChips: { key: keyof JobFilters; label: string }[] = [];
  if (filters.workMode) {
    activeChips.push({ key: "workMode", label: filters.workMode });
  }
  if (filters.employmentType) {
    activeChips.push({ key: "employmentType", label: filters.employmentType });
  }
  if (filters.experience) {
    activeChips.push({
      key: "experience",
      label: EXPERIENCE_LABELS[filters.experience],
    });
  }
  if (filters.category) {
    activeChips.push({ key: "category", label: filters.category });
  }
  if (filters.minSalary !== undefined || filters.maxSalary !== undefined) {
    activeChips.push({
      key: "minSalary",
      label: `\u20B9${minSalary}\u2013${maxSalary} ${salaryUnitLabel}`,
    });
  }

  const hasActiveFilters = activeChips.length > 0;

  const clearSalaryChip = () => {
    const next = { ...filters };
    delete next.minSalary;
    delete next.maxSalary;
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <FilterDropdown
          label="Work Mode"
          value={filters.workMode}
          options={WORK_MODE_OPTIONS.map((mode) => ({ value: mode, label: mode }))}
          onSelect={(value) => updateFilter("workMode", value)}
        />
        <FilterDropdown
          label="Employment Type"
          value={filters.employmentType}
          options={EMPLOYMENT_TYPE_OPTIONS.map((type) => ({
            value: type,
            label: type,
          }))}
          onSelect={(value) => updateFilter("employmentType", value)}
        />
        <FilterDropdown
          label="Experience"
          value={filters.experience}
          options={EXPERIENCE_OPTIONS}
          onSelect={(value) => updateFilter("experience", value)}
        />

        <SalaryFilterDropdown
          minSalary={minSalary}
          maxSalary={maxSalary}
          floor={salaryFloor}
          ceiling={salaryCeiling}
          unitLabel={salaryUnitLabel}
          isCustom={filters.minSalary !== undefined || filters.maxSalary !== undefined}
          onMinChange={handleMinSalaryChange}
          onMaxChange={handleMaxSalaryChange}
        />
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <ul className="flex flex-wrap gap-2">
            {activeChips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  onClick={() =>
                    chip.key === "minSalary" ? clearSalaryChip() : removeFilter(chip.key)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-200 hover:bg-border"
                >
                  {chip.label}
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">Remove {chip.label} filter</span>
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onClear}
            className="shrink-0 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* FilterDropdown                                                             */
/* -------------------------------------------------------------------------- */

interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface FilterDropdownProps<T extends string> {
  label: string;
  value: T | undefined;
  options: DropdownOption<T>[];
  onSelect: (value: T | undefined) => void;
}

function FilterDropdown<T extends string>({
  label,
  value,
  options,
  onSelect,
}: FilterDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonId = useId();
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const selectedLabel = options.find((option) => option.value === value)?.label;

  return (
    <div ref={containerRef} className="relative">
      <button
        id={buttonId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-w-[9.5rem] items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm shadow-sm transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-foreground/10 ${
          selectedLabel ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        <span className="truncate">{selectedLabel ?? label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <ul
        id={listboxId}
        role="listbox"
        aria-labelledby={buttonId}
        className={`absolute left-0 top-[calc(100%+0.5rem)] z-20 w-56 origin-top overflow-hidden rounded-2xl border border-border bg-card shadow-lg transition-all duration-150 ${
          open
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <li>
          <button
            type="button"
            role="option"
            aria-selected={value === undefined}
            onClick={() => {
              onSelect(undefined);
              setOpen(false);
            }}
            className="w-full px-4 py-2.5 text-left text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted"
          >
            All {label}
          </button>
        </li>
        {options.map((option) => (
          <li key={option.value}>
            <button
              type="button"
              role="option"
              aria-selected={value === option.value}
              onClick={() => {
                onSelect(option.value);
                setOpen(false);
              }}
              className={`w-full px-4 py-2.5 text-left text-sm transition-colors duration-150 hover:bg-muted ${
                value === option.value
                  ? "font-medium text-foreground"
                  : "text-foreground/80"
              }`}
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SalaryFilterDropdown                                                      */
/* -------------------------------------------------------------------------- */

interface SalaryFilterDropdownProps {
  minSalary: number;
  maxSalary: number;
  floor: number;
  ceiling: number;
  unitLabel: string;
  isCustom: boolean;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
}

function SalaryFilterDropdown({
  minSalary,
  maxSalary,
  floor,
  ceiling,
  unitLabel,
  isCustom,
  onMinChange,
  onMaxChange,
}: SalaryFilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonId = useId();
  const panelId = useId();
  const minLabelId = useId();
  const maxLabelId = useId();

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const toPercent = (value: number) => ((value - floor) / (ceiling - floor)) * 100;

  const triggerLabel = isCustom
    ? `Salary \u2022 \u20B9${minSalary}\u2013${maxSalary} ${unitLabel}`
    : "Salary";

  return (
    <div ref={containerRef} className="relative">
      <button
        id={buttonId}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-w-[9.5rem] items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm shadow-sm transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-foreground/10 ${
          isCustom ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        <span className="truncate">{triggerLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        id={panelId}
        role="dialog"
        aria-modal="false"
        aria-label="Salary filter"
        aria-labelledby={buttonId}
        className={`absolute left-0 right-0 top-[calc(100%+0.5rem)] z-20 origin-top rounded-2xl border border-border bg-card p-3.5 shadow-lg transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] sm:right-auto sm:w-72 ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-[0.97] opacity-0"
        }`}
      >
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Salary Range
        </span>
        <p className="mt-0.5 flex items-baseline gap-1 text-base font-semibold tabular-nums text-foreground">
          <span>
            {"\u20B9"}
            {minSalary}
          </span>
          <span className="font-normal text-muted-foreground/70">{"\u2013"}</span>
          <span>
            {"\u20B9"}
            {maxSalary}
          </span>
          <span className="text-xs font-normal text-muted-foreground">{unitLabel}</span>
        </p>

        <div className="relative mt-4 h-4 rounded-full focus-within:ring-2 focus-within:ring-foreground/15 focus-within:ring-offset-2 focus-within:ring-offset-card">
          <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-muted" />
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-foreground transition-[left,right] duration-100 ease-out"
            style={{
              left: `${toPercent(minSalary)}%`,
              right: `${100 - toPercent(maxSalary)}%`,
            }}
          />

          <label htmlFor={minLabelId} className="sr-only">
            Minimum salary
          </label>
          <input
            id={minLabelId}
            type="range"
            min={floor}
            max={ceiling}
            value={minSalary}
            onChange={(event) => onMinChange(Number(event.target.value))}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-card [&::-moz-range-thumb]:bg-foreground [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:duration-150 [&::-moz-range-thumb]:ease-out [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 [&::-webkit-slider-thumb]:ease-out hover:[&::-webkit-slider-thumb]:scale-125 hover:[&::-moz-range-thumb]:scale-125 active:[&::-webkit-slider-thumb]:scale-110 active:[&::-moz-range-thumb]:scale-110"
          />

          <label htmlFor={maxLabelId} className="sr-only">
            Maximum salary
          </label>
          <input
            id={maxLabelId}
            type="range"
            min={floor}
            max={ceiling}
            value={maxSalary}
            onChange={(event) => onMaxChange(Number(event.target.value))}
            className="pointer-events-none absolute inset-0 z-20 h-full w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-card [&::-moz-range-thumb]:bg-foreground [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:duration-150 [&::-moz-range-thumb]:ease-out [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 [&::-webkit-slider-thumb]:ease-out hover:[&::-webkit-slider-thumb]:scale-125 hover:[&::-moz-range-thumb]:scale-125 active:[&::-webkit-slider-thumb]:scale-110 active:[&::-moz-range-thumb]:scale-110"
          />
        </div>
      </div>
    </div>
  );
}