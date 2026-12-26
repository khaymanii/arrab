"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { StudioProfile } from "@/lib/content/schema";

import {
  Field,
  LinkRows,
  NewlineListInput,
  Notice,
  inputClass,
  textareaClass,
  type LinkRow,
} from "./fields";

export function ProfileForm({ profile }: { profile: StudioProfile }) {
  const router = useRouter();
  const [draft, setDraft] = useState<StudioProfile>(profile);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof StudioProfile>(key: K, value: StudioProfile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSaved(false);

    const socials = draft.socials.filter((link) => link.href.trim() && link.label.trim());

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, socials }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; profile?: StudioProfile };

      if (!response.ok) {
        setError(data.error ?? "Could not save the studio profile.");
        setPending(false);
        return;
      }

      if (data.profile) setDraft(data.profile);
      setSaved(true);
      setPending(false);
      router.refresh();
    } catch {
      setError("The save did not reach the server. Try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? <Notice tone="error">{error}</Notice> : null}
      {saved ? <Notice tone="success">Studio profile saved.</Notice> : null}

      <section className="border border-line bg-paper-2/25">
        <header className="border-b border-line px-4 py-3">
          <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">Identity</h2>
        </header>
        <div className="space-y-4 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Studio name">
              <input className={inputClass} value={draft.name} onChange={(event) => update("name", event.target.value)} />
            </Field>
            <Field label="Tagline">
              <input className={inputClass} value={draft.tagline} onChange={(event) => update("tagline", event.target.value)} />
            </Field>
          </div>
          <Field label="Positioning line" hint="Used in metadata and the footer">
            <input className={inputClass} value={draft.positioning} onChange={(event) => update("positioning", event.target.value)} />
          </Field>
          <Field label="Intro">
            <textarea className={textareaClass} rows={3} value={draft.intro} onChange={(event) => update("intro", event.target.value)} />
          </Field>
          <Field label="Studio statement">
            <textarea className={textareaClass} rows={5} value={draft.statement} onChange={(event) => update("statement", event.target.value)} />
          </Field>
        </div>
      </section>

      <section className="border border-line bg-paper-2/25">
        <header className="border-b border-line px-4 py-3">
          <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">Philosophy</h2>
          <p className="mt-1 text-[0.72rem] text-ink-3">Each line becomes a principle on the About page.</p>
        </header>
        <div className="p-4">
          <NewlineListInput value={draft.philosophy} onChange={(next) => update("philosophy", next)} rows={6} />
        </div>
      </section>

      <section className="border border-line bg-paper-2/25">
        <header className="border-b border-line px-4 py-3">
          <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">Contact & availability</h2>
        </header>
        <div className="grid gap-4 p-4 sm:grid-cols-2">
          <Field label="Email">
            <input type="email" className={inputClass} value={draft.email} onChange={(event) => update("email", event.target.value)} />
          </Field>
          <Field label="Location">
            <input className={inputClass} value={draft.location} onChange={(event) => update("location", event.target.value)} />
          </Field>
          <Field label="Availability" className="sm:col-span-2">
            <input className={inputClass} value={draft.availability} onChange={(event) => update("availability", event.target.value)} />
          </Field>
        </div>
      </section>

      <section className="border border-line bg-paper-2/25">
        <header className="border-b border-line px-4 py-3">
          <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">Social & external links</h2>
        </header>
        <div className="p-4">
          <LinkRows value={draft.socials as LinkRow[]} onChange={(next) => update("socials", next as StudioProfile["socials"])} />
        </div>
      </section>

      <section className="border border-line bg-paper-2/25">
        <header className="border-b border-line px-4 py-3">
          <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">Search & sharing</h2>
          <p className="mt-1 text-[0.72rem] text-ink-3">Leave blank to use the tagline and positioning line.</p>
        </header>
        <div className="space-y-4 p-4">
          <Field label="SEO title">
            <input className={inputClass} value={draft.seoTitle} onChange={(event) => update("seoTitle", event.target.value)} />
          </Field>
          <Field label="SEO description">
            <textarea
              className={textareaClass}
              rows={3}
              value={draft.seoDescription}
              onChange={(event) => update("seoDescription", event.target.value)}
            />
          </Field>
        </div>
      </section>

      <div className="flex justify-end border-t border-line pt-5">
        <button type="submit" disabled={pending} className="btn disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving…" : "Save studio profile"}
        </button>
      </div>
    </form>
  );
}
