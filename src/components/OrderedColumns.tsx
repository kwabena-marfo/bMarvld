"use client";

import { Children, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Columns by screen width (Tailwind's breakpoints): `base` on phones, then the
// count for each wider size that's given.
export type ColumnLayout = { base: number; sm?: number; lg?: number; xl?: number };

const queries = { sm: "(min-width: 640px)", lg: "(min-width: 1024px)", xl: "(min-width: 1280px)" } as const;
const sizes = ["sm", "lg", "xl"] as const;

function subscribe(onChange: () => void) {
  const lists = sizes.map((s) => window.matchMedia(queries[s]));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}

/**
 * Photos of different heights stacked in columns (like CSS columns), but placed
 * row by row: 1, 2, 3, 4 across the top, then 5, 6, 7, 8… so they read in order
 * left to right, and every column gets photos even when there are only a few.
 * (CSS columns fill the first column top to bottom, and can leave the last ones empty.)
 */
export default function OrderedColumns({
  children,
  layout = { base: 2, sm: 3, lg: 4 },
  fit = false,
  className,
  style,
}: {
  children: ReactNode;
  layout?: ColumnLayout;
  fit?: boolean; // never more columns than photos
  className?: string;
  style?: CSSProperties;
}) {
  const wanted = useSyncExternalStore(
    subscribe,
    () => sizes.reduce((n, s) => (layout[s] && window.matchMedia(queries[s]).matches ? layout[s] : n), layout.base),
    () => layout.base
  );
  const items = Children.toArray(children);
  const n = fit ? Math.max(1, Math.min(wanted, items.length)) : wanted;
  const columns = Array.from({ length: n }, (_, c) => items.filter((_, i) => i % n === c));

  return (
    <div className={cn("flex items-start gap-3", className)} style={style}>
      {columns.map((column, c) => (
        <div key={c} className="min-w-0 flex-1">
          {column}
        </div>
      ))}
    </div>
  );
}
