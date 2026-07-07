"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import type { Film, VaultFilter } from "@/lib/types";

type FilmGridProps = {
  films: Film[];
  hydrated: boolean;
  onRemove: (id: string) => void;
  onSelect: (film: Film) => void;
  filter?: VaultFilter;
  onFilterChange?: (f: VaultFilter) => void;
};

export function FilmGrid({
  films,
  hydrated,
  onRemove,
  onSelect,
  filter = { type: "all" },
  onFilterChange,
}: FilmGridProps) {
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
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <div className="text-5xl">🎬</div>
        <p className="font-bold text-(--cl-ink)">your vault is empty!</p>
        <p className="max-w-xs text-xs text-(--chrome-dark)">
          search for a film above — click it from the dropdown to add it instantly
        </p>
      </div>
    );
  }

  // Unique tags across all films (for genre cloud)
  const allTags = Array.from(
    new Set(films.flatMap((f) => f.tags).map((t) => t.toLowerCase())),
  )
    .sort()
    .slice(0, 24);

  // Apply filters
  let filtered = films;
  if (filter.type === "faves") {
    filtered = filtered.filter((f) => (f.rating ?? 0) >= 4);
  } else if (filter.type === "genre") {
    filtered = filtered.filter((f) =>
      f.tags.some((t) => t.toLowerCase() === filter.tag.toLowerCase()),
    );
  }
  if (query) {
    filtered = filtered.filter(
      (f) =>
        f.title.toLowerCase().includes(query.toLowerCase()) ||
        f.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())),
    );
  }

  const hasActiveFilter =
    filter.type === "faves" || filter.type === "genre";

  const ratedCount = films.filter((f) => f.rating).length;

  return (
    <div className="flex flex-col gap-3">
      {/* Stats row */}
      <div className="flex items-center gap-3 text-[10px] text-(--chrome-dark)">
        <span>🎬 {films.length} film{films.length !== 1 ? "s" : ""}</span>
        {ratedCount > 0 && <span>⭐ {ratedCount} rated</span>}
        {allTags.length > 0 && <span>🏷 {allTags.length} genres</span>}
      </div>

      {/* Search row + active filter chip */}
      <div className="flex items-center gap-2">
        <div className="bevel-in flex flex-1 items-center gap-2 px-2">
          <Search className="size-4 shrink-0 text-(--chrome-dark)" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              filter.type === "faves"
                ? "search rated films…"
                : "search your vault…"
            }
            className="h-8 flex-1 bg-transparent text-sm text-(--cl-ink) outline-none placeholder:text-(--chrome-dark)"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="text-(--chrome-dark)"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Active filter chip */}
        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => onFilterChange?.({ type: "all" })}
            className="bevel-out flex shrink-0 items-center gap-1 px-2 py-1 text-[10px]"
          >
            {filter.type === "faves"
              ? "⭐ faves"
              : `🏷 ${(filter as { type: "genre"; tag: string }).tag}`}
            <X className="size-2.5" />
          </button>
        )}
      </div>

      {/* Genre tag cloud */}
      {filter.type === "genres" && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onFilterChange?.({ type: "all" })}
            className="bevel-out px-2 py-0.5 text-[10px]"
          >
            × clear
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onFilterChange?.({ type: "genre", tag })}
              className="bevel-out px-2 py-0.5 text-[10px] capitalize"
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Count */}
      <p className="text-xs text-(--chrome-dark)">
        {filtered.length !== films.length
          ? `${filtered.length} of ${films.length} films`
          : `${films.length} film${films.length !== 1 ? "s" : ""}`}
      </p>

      {/* Grid */}
      <div className="film-grid">
        {filtered.map((film) => (
          <FilmCard
            key={film.id}
            film={film}
            onRemove={onRemove}
            onSelect={onSelect}
          />
        ))}
      </div>

      {/* Empty filter state */}
      {filtered.length === 0 && (
        <div className="py-6 text-center text-sm text-(--chrome-dark)">
          no films match —
          <button
            type="button"
            onClick={() => {
              onFilterChange?.({ type: "all" });
              setQuery("");
            }}
            className="ml-1 underline"
          >
            clear filter
          </button>
        </div>
      )}
    </div>
  );
}

function FilmCard({
  film,
  onRemove,
  onSelect,
}: {
  film: Film;
  onRemove: (id: string) => void;
  onSelect: (film: Film) => void;
}) {
  return (
    <div
      className="film-card bevel-out group cursor-pointer"
      onClick={() => onSelect(film)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect(film)}
      aria-label={`View details for ${film.title}`}
    >
      <div className="relative">
        {film.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={film.poster} alt={film.title} className="film-poster" />
        ) : (
          <div className="film-poster-placeholder">
            <span className="text-2xl">🎬</span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(film.id);
          }}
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
        {film.rating ? (
          <div className="mt-0.5 flex gap-px">
            {[1, 2, 3, 4, 5].map((s) => (
              <span
                key={s}
                className={cn(
                  "text-[8px] leading-none",
                  s <= film.rating! ? "text-yellow-500" : "text-(--chrome-darker)",
                )}
              >
                ★
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
