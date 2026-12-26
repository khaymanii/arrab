export function SearchForm({
  defaultValue = "",
  autoFocus = false,
}: {
  defaultValue?: string;
  autoFocus?: boolean;
}) {
  return (
    <form action="/search" method="get" role="search" className="group">
      <label htmlFor="studio-search" className="eyebrow text-ink-3">
        Search the published archive
      </label>
      <div className="mt-3 flex flex-col gap-3 border-b border-ink pb-3 sm:flex-row sm:items-end">
        <input
          id="studio-search"
          name="q"
          type="search"
          defaultValue={defaultValue}
          autoFocus={autoFocus}
          placeholder="Project, idea, essay, material…"
          className="min-w-0 flex-1 bg-transparent font-serif text-[clamp(1.6rem,3.4vw,2.8rem)] leading-tight tracking-[-0.02em] text-ink outline-none placeholder:text-ink/30"
          autoComplete="off"
        />
        <button type="submit" className="btn shrink-0">
          Search <span aria-hidden="true">↗</span>
        </button>
      </div>
      <p className="eyebrow-sm mt-3 text-ink-3">
        Searches projects, journal entries and ideas. Drafts are never indexed.
      </p>
    </form>
  );
}
