"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { EntryCard, ListRow, type CardEntry } from "./EntryCard";

export type FilterableItem = CardEntry & {
  category: string;
  tags?: string[];
  date?: string;
};

function FilterChips({
  filters,
  active,
  onChange,
  total,
}: {
  filters: Array<{ label: string; count: number }>;
  active: string;
  onChange: (value: string) => void;
  total: number;
}) {
  return (
    <div className="flex flex-col gap-3 border-y border-line py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto px-1" role="group" aria-label="Filter entries">
        {filters.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => onChange(filter.label)}
            aria-pressed={active === filter.label}
            className={cn(
              "eyebrow-sm shrink-0 px-3 py-2 transition-colors",
              active === filter.label
                ? "bg-ink text-paper"
                : "text-ink-3 hover:bg-paper-2 hover:text-ink",
            )}
          >
            {filter.label}
            <span className="ml-1.5 font-mono text-[0.55rem] opacity-60">{filter.count}</span>
          </button>
        ))}
      </div>
      <p className="eyebrow-sm shrink-0 px-1 text-ink-3" aria-live="polite">
        {total} {total === 1 ? "file" : "files"}
      </p>
    </div>
  );
}

export function FilterableGrid({
  items,
  allLabel = "All files",
  columns = 3,
  emptyTitle = "No files in this view",
  emptyText = "Try another filter, or explore the rest of the archive.",
}: {
  items: FilterableItem[];
  allLabel?: string;
  columns?: 2 | 3;
  emptyTitle?: string;
  emptyText?: string;
}) {
  const filterLabels = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const key = item.category || "Unfiled";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [
      { label: allLabel, count: items.length },
      ...[...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([label, count]) => ({ label, count })),
    ];
  }, [items, allLabel]);

  const [filter, setFilter] = useState(allLabel);
  const visible = filter === allLabel ? items : items.filter((item) => (item.category || "Unfiled") === filter);

  if (items.length === 0) {
    return (
      <div className="border-y border-line py-16 text-center">
        <p className="eyebrow text-signal">Room in progress</p>
        <h3 className="display mt-4 text-3xl">{emptyTitle}</h3>
        <p className="mx-auto mt-3 max-w-sm text-sm text-ink-3">{emptyText}</p>
      </div>
    );
  }

  return (
    <div>
      <FilterChips filters={filterLabels} active={filter} onChange={setFilter} total={visible.length} />

      {visible.length === 0 ? (
        <div className="py-16 text-center">
          <p className="display text-2xl">{emptyTitle}</p>
          <p className="mt-2 text-sm text-ink-3">{emptyText}</p>
        </div>
      ) : (
        <motion.div
          layout
          className={cn("mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2", columns === 3 && "lg:grid-cols-3")}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.2) }}
              >
                <EntryCard entry={item} showTags />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

export function FilterableList({
  items,
  allLabel = "All entries",
  emptyTitle = "Nothing filed here yet",
  emptyText = "Try another category.",
}: {
  items: FilterableItem[];
  allLabel?: string;
  emptyTitle?: string;
  emptyText?: string;
}) {
  const filterLabels = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const key = item.category || "Unfiled";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [
      { label: allLabel, count: items.length },
      ...[...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([label, count]) => ({ label, count })),
    ];
  }, [items, allLabel]);

  const [filter, setFilter] = useState(allLabel);
  const visible = filter === allLabel ? items : items.filter((item) => (item.category || "Unfiled") === filter);

  if (items.length === 0) {
    return (
      <div className="border-y border-line py-16 text-center">
        <p className="eyebrow text-signal">Empty file</p>
        <h3 className="display mt-4 text-3xl">{emptyTitle}</h3>
        <p className="mx-auto mt-3 max-w-sm text-sm text-ink-3">{emptyText}</p>
      </div>
    );
  }

  return (
    <div>
      <FilterChips filters={filterLabels} active={filter} onChange={setFilter} total={visible.length} />
      <div className="mt-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ListRow entry={{ ...item, index: String(index + 1).padStart(2, "0") }} />
            </motion.div>
          ))}
        </AnimatePresence>
        {visible.length === 0 ? (
          <div className="border-t border-line py-14 text-center">
            <p className="display text-2xl">{emptyTitle}</p>
            <p className="mt-2 text-sm text-ink-3">{emptyText}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
