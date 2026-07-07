"use client";

import { Loader2, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
  const [pending, setPending] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  async function handleSelect(result: SearchResult) {
    setResults([]);
    setSelectedTitle(result.title);
    setQuery(result.title);
    setPending(true);
    try {
      await onAdd(result.title, []);
      setQuery("");
      setSelectedTitle(null);
    } finally {
      setPending(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="bevel-in flex items-center gap-2 px-2">
        <Search className="size-4 shrink-0 text-(--chrome-dark)" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedTitle(null);
          }}
          placeholder="search for a film to add…"
          disabled={pending}
          autoComplete="off"
          className="h-10 w-full bg-transparent text-(--cl-ink) outline-none placeholder:text-(--chrome-dark) disabled:opacity-60"
        />
        {(searching || pending) && (
          <Loader2 className="size-4 shrink-0 animate-spin text-(--chrome-dark)" />
        )}
      </div>

      {results.length > 0 && (
        <div className="search-dropdown">
          {results.map((result) => (
            <button
              key={result.imdbID}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                void handleSelect(result);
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
              <span className="ml-auto text-[10px] text-(--chrome-dark) opacity-70">
                tap to add
              </span>
            </button>
          ))}
        </div>
      )}

      {pending && (
        <p className="mt-1 text-[10px] text-(--chrome-dark)">adding to vault…</p>
      )}
    </div>
  );
}
