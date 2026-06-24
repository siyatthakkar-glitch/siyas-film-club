"use client";

import { useCallback, useEffect, useState } from "react";

import type { Film } from "@/lib/types";

const STORAGE_KEY = "as-if:watchlist";

/** Drop blanks and case-insensitive duplicates, keeping first appearance. */
function dedupeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const tag = raw.trim();
    const key = tag.toLowerCase();
    if (tag && !seen.has(key)) {
      seen.add(key);
      out.push(tag);
    }
  }
  return out;
}

/**
 * localStorage-backed watchlist CRUD. SSR-safe: `window` is only touched
 * inside effects, and `hydrated` lets callers tell "not read yet" apart from
 * "genuinely empty" so the empty state does not flash on first paint.
 */
export function useWatchlist() {
  const [films, setFilms] = useState<Film[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Read once on mount.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage; can't read window during SSR render
        setFilms(JSON.parse(raw) as Film[]);
      }
    } catch {
      // Malformed or unavailable storage – start fresh, no need to fuss.
    }
    setHydrated(true);
  }, []);

  // Persist on change, but not before the initial read (which would clobber it).
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(films));
    } catch {
      // Storage may be full or blocked – non-fatal for a single-person demo.
    }
  }, [films, hydrated]);

  const addFilm = useCallback(
    (title: string, tags: string[], description?: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setFilms((prev) => [
        {
          id: crypto.randomUUID(),
          title: trimmed,
          tags: dedupeTags(tags),
          description: description?.trim() || undefined,
        },
        ...prev,
      ]);
    },
    [],
  );

  const removeFilm = useCallback((id: string) => {
    setFilms((prev) => prev.filter((film) => film.id !== id));
  }, []);

  return { films, hydrated, addFilm, removeFilm };
}
