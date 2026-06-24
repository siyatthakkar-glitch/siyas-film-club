"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";

import type { Film } from "@/lib/types";

type FilmGridProps = {
  films: Film[];
  hydrated: boolean;
  onRemove: (id: string) => void;
};

export function FilmGrid({ films, hydrated, onRemove }: FilmGridProps) {
  const [query, setQuery] = useState("");

  if (!hydrated) {
    return (
      <p className="py-4 text-center text-sm text-(--chrome-dark)">
        loading your vault…
      </p>
    );
  }

  if (films.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 py-6 text-center">
        <p className="text-(--cl-ink)">your vault is empty</p>
        <p className="text-xs text-(--chrome-dark)">
          add a film above to get this party started
        </p>
      </div>
    );
  }

  const filtered = query
    ? films.filter(
        (f) =>
          f.title.toLowerCase().includes(query.toLowerCase()) ||
          f.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())),
      )
    : films;

  return (
    <div className="flex flex-col gap-3">
      <div className="bevel-in flex items-center gap-2 px-2">
        <Search className="size-4 shrink-0 text-(--chrome-dark)" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search your vault…"
          className="h-8 flex-1 bg-transparent text-sm text-(--cl-ink) outline-none placeholder:text-(--chrome-dark)"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="text-(--chrome-dark)"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>

      <p className="text-xs text-(--chrome-dark)">
        {filtered.length} of {films.length} film
        {films.length !== 1 ? "s" : ""}
      </p>

      <div className="film-grid">
        {filtered.map((film) => (
          <FilmCard key={film.id} film={film} onRemove={onRemove} />
        ))}
      </div>
    </div>
  );
}

function FilmCard({
  film,
  onRemove,
}: {
  film: Film;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="film-card bevel-out group">
      <div className="relative">
        {film.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={film.poster}
            alt={film.title}
            className="film-poster"
          />
        ) : (
          <div className="film-poster-placeholder">
            <span className="text-2xl">🎬</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => onRemove(film.id)}
          aria-label={`Remove ${film.title}`}
          className="film-card-delete bevel-out"
        >
          <X className="size-3" />
        </button>
      </div>
      <div className="p-1.5">
        <p
          className="truncate text-[10px] font-bold leading-tight text-(--cl-ink)"
          title={film.title}
        >
          {film.title}
        </p>
        {film.year ? (
          <p className="text-[9px] text-(--chrome-dark)">{film.year}</p>
        ) : null}
      </div>
    </div>
  );
}
