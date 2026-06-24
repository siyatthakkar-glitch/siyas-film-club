"use client";

import { Loader2, Plus, Search } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

type SearchResult = {
  title: string;
  year: string;
  poster?: string;
  imdbID: string;
};

type AddFilmFormProps = {
  onAdd: (title: string, tags: string[]) => void | Promise<void>;
};

export function AddFilmForm({ onAdd }: AddFilmFormProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const [tags, setTags] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setResults([]);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Debounced OMDb search
  useEffect(() => {
    if (!query || selectedTitle) {
      setResults([]);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (query.length < 2) return;
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search-films?q=${encodeURIComponent(query)}`,
        );
        const data = (await res.json()) as { results: SearchResult[] };
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, selectedTitle]);

  function handleSelect(result: SearchResult) {
    setSelectedTitle(result.title);
    setQuery(result.title);
    setResults([]);
    setError(false);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const title = (selectedTitle ?? query).trim();
    if (!title) {
      setError(true);
      return;
    }
    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    setPending(true);
    try {
      await onAdd(title, parsedTags);
      setQuery("");
      setSelectedTitle(null);
      setTags("");
      setError(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        {/* Search input with autocomplete */}
        <div ref={containerRef} className="relative flex-1">
          <div className="bevel-in flex items-center gap-2 px-2">
            <Search className="size-4 shrink-0 text-(--chrome-dark)" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedTitle(null);
                if (error) setError(false);
              }}
              placeholder="search for a film…"
              disabled={pending}
              aria-invalid={error}
              autoComplete="off"
              className="h-9 w-full bg-transparent text-(--cl-ink) outline-none placeholder:text-(--chrome-dark) disabled:opacity-60"
            />
            {searching && (
              <Loader2 className="size-4 shrink-0 animate-spin text-(--chrome-dark)" />
            )}
          </div>

          {/* Dropdown */}
          {results.length > 0 && (
            <div className="search-dropdown">
              {results.map((result) => (
                <button
                  key={result.imdbID}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(result);
                  }}
                  className="search-result-item"
                >
                  {result.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={result.poster}
                      alt=""
                      className="search-result-poster"
                    />
                  ) : (
                    <div className="search-result-poster search-result-poster-placeholder">
                      🎬
                    </div>
                  )}
                  <div className="flex flex-col gap-0.5 text-left">
                    <span className="text-xs font-bold text-(--cl-ink)">
                      {result.title}
                    </span>
                    <span className="text-[10px] text-(--chrome-dark)">
                      {result.year}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bevel-in flex items-center px-2 sm:w-40">
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="extra tags (optional)"
            aria-label="Extra tags, comma separated"
            disabled={pending}
            className="h-9 w-full bg-transparent text-sm text-(--cl-ink) outline-none placeholder:text-(--chrome-dark) disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="bevel-out flex items-center justify-center gap-1 px-3 py-1.5 text-sm tracking-wider"
        >
          <Plus className="size-4" /> {pending ? "adding…" : "add"}
        </button>
      </div>

      {error && (
        <p className="text-xs text-(--cl-blue-deep)">
          ugh, a film needs a name first – as if I could match nothing.
        </p>
      )}
    </form>
  );
}
