"use client";
import type { ReactNode } from "react";
import { Scene } from "./Scene";

export function FilterBar({
  children,
  label,
  className = "",
}: {
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div className={"filter-bar " + className} role="group" aria-label={label}>
      {children}
    </div>
  );
}

export function FilterSelect({
  label,
  options,
  value,
  onSelect,
  placeholder,
  className,
  id,
}: {
  label: string;
  options: string[];
  value: string;
  onSelect: (value: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
}) {
  return (
    <select
      id={id}
      className={className}
      aria-label={label}
      value={value}
      onChange={(e) => onSelect(e.target.value)}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export function FilterChips({
  options,
  label,
  value,
  onSelect,
  children,
}: {
  options: string[] | Record<string, string>;
  label: string;
  value: string;
  onSelect: (key: string) => void;
  children?: ReactNode;
}) {
  const entries = Array.isArray(options)
    ? options.map((v) => [v, v])
    : Object.entries(options);
  return (
    <div className="filter-chips" role="group" aria-label={label}>
      {entries.map(([key, name]) => (
        <button
          type="button"
          key={key}
          aria-pressed={key === value}
          onClick={() => onSelect(key)}
        >
          {name}
        </button>
      ))}
      {children}
    </div>
  );
}

export function NoMatches({ reset }: { reset: () => void }) {
  return (
    <div className="no-matches">
      <Scene variant="backdrop" art="research" />
      <div role="status">
        <strong>No matches</strong>
        <p>Try a shorter search or remove a filter.</p>
      </div>
      <button type="button" className="btn" onClick={reset}>
        Show all results
      </button>
    </div>
  );
}
