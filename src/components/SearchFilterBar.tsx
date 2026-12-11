"use client";

import { useState } from "react";

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  placeholder?: string;
  activeFilters: number; // shown as a badge on the Filter button
  onReset?: () => void;
  children: React.ReactNode; // filter controls shown when the Filter button is open
}

/** Search bar + Filter button, styled with the mockups' pill buttons and card colours. */
export function SearchFilterBar({ query, onQueryChange, placeholder = "Search", activeFilters, onReset, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full">
      <div className="flex items-center gap-3">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={placeholder}
            className="h-11 w-full rounded-[20px] border border-brand/40 bg-card pl-11 pr-4 text-base text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex h-11 items-center gap-2 rounded-[20px] bg-mint px-5 text-base font-semibold text-forest hover:brightness-95"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 5h18l-7 8v6l-4-2v-4z" strokeLinejoin="round" />
          </svg>
          Filter
          {activeFilters > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-forest text-xs text-white">{activeFilters}</span>
          )}
        </button>
      </div>

      {open && (
        <div className="mt-3 rounded-[20px] bg-card p-5 shadow-[0_0_14px_rgba(0,0,0,0.12)]">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
          {onReset && activeFilters > 0 && (
            <button type="button" onClick={onReset} className="mt-4 text-sm font-medium text-forest underline">
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** A labelled <select> for the filter panel. */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-[20px] border border-brand/40 bg-white px-3 text-sm text-ink focus:border-brand focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
