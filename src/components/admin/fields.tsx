"use client";

import type { ReactNode } from "react";

import type { MediaAsset } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full border border-line bg-paper px-3 py-2 text-[0.85rem] text-ink outline-none transition-colors placeholder:text-ink-3/60 focus:border-ink";

export const textareaClass = `${inputClass} min-h-28 resize-y leading-relaxed`;

export const monoClass = `${inputClass} font-mono text-[0.78rem]`;

export const smallButton =
  "inline-flex items-center justify-center gap-1.5 border border-line px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-ink hover:text-ink";

export const dangerButton =
  "inline-flex items-center justify-center gap-1.5 border border-signal px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-signal transition-colors hover:bg-signal hover:text-paper";

export const labelClass = "font-mono text-[0.6rem] uppercase tracking-[0.14em] text-ink-3";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className={cn(labelClass, "flex items-baseline justify-between gap-3")}>
        {label}
        {hint ? <span className="normal-case tracking-normal text-ink-3/80">{hint}</span> : null}
      </span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warning" | "error" | "success";
  children: ReactNode;
}) {
  const tones = {
    info: "border-line bg-paper-2 text-ink-2",
    warning: "border-signal/50 bg-signal/10 text-ink",
    error: "border-signal bg-signal/10 text-signal-deep",
    success: "border-tech bg-tech-soft text-tech-deep",
  };

  return (
    <div className={cn("border px-4 py-3 text-[0.8rem] leading-relaxed", tones[tone])} role={tone === "error" ? "alert" : undefined}>
      {children}
    </div>
  );
}

export type LinkRow = {
  label: string;
  href: string;
  kind: string;
};

const LINK_KINDS = ["live", "source", "listen", "watch", "read", "other"] as const;

export function LinkRows({
  value,
  onChange,
  media,
}: {
  value: LinkRow[];
  onChange: (next: LinkRow[]) => void;
  media?: MediaAsset[];
}) {
  function update(index: number, patch: Partial<LinkRow>) {
    onChange(value.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-2">
      {value.map((row, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)_8rem_2.25rem]">
          <input
            aria-label={`Link ${index + 1} label`}
            className={inputClass}
            placeholder="Label"
            value={row.label}
            onChange={(event) => update(index, { label: event.target.value })}
          />
          <input
            aria-label={`Link ${index + 1} URL`}
            className={inputClass}
            placeholder="https:// or /path"
            value={row.href}
            onChange={(event) => update(index, { href: event.target.value })}
          />
          <select
            aria-label={`Link ${index + 1} kind`}
            className={inputClass}
            value={row.kind || "other"}
            onChange={(event) => update(index, { kind: event.target.value })}
          >
            {LINK_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {kind}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label={`Remove link ${index + 1}`}
            className="border border-line px-2 text-ink-3 transition-colors hover:border-signal hover:text-signal"
            onClick={() => onChange(value.filter((_, rowIndex) => rowIndex !== index))}
          >
            ×
          </button>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={smallButton}
          onClick={() => onChange([...value, { label: "", href: "", kind: "other" }])}
        >
          + Add link
        </button>
        {media && media.length > 0 ? (
          <MediaSelect
            media={media}
            label="Use uploaded file"
            onSelect={(url) => onChange([...value, { label: url.split("/").pop() ?? "File", href: url, kind: "other" }])}
          />
        ) : null}
      </div>
    </div>
  );
}

export function MediaSelect({
  media,
  onSelect,
  label = "From library",
  className,
}: {
  media: MediaAsset[];
  onSelect: (url: string) => void;
  label?: string;
  className?: string;
}) {
  return (
    <select
      aria-label={label}
      className={cn(smallButton, "max-w-[16rem] cursor-pointer appearance-none normal-case tracking-normal", className)}
      value=""
      onChange={(event) => {
        if (event.target.value) onSelect(event.target.value);
      }}
    >
      <option value="">{label}…</option>
      {media.map((asset) => (
        <option key={asset.id} value={asset.url}>
          {asset.name || asset.url}
        </option>
      ))}
    </select>
  );
}

export function ListInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  return (
    <input
      className={inputClass}
      placeholder={placeholder ?? "Comma separated"}
      value={value.join(", ")}
      onChange={(event) => {
        const next = event.target.value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
        onChange(next);
      }}
    />
  );
}

export function NewlineListInput({
  value,
  onChange,
  rows = 4,
  placeholder,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <textarea
      className={textareaClass}
      rows={rows}
      placeholder={placeholder ?? "One per line"}
      value={value.join("\n")}
      onChange={(event) => {
        onChange(
          event.target.value
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}
