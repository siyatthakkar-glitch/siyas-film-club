"use client";

import { useCallback, useEffect, useState } from "react";

import type { Film } from "@/lib/types";

const STORAGE_KEY = "as-if:watchlist";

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

export function useWatchlist() {
  const [films, setFilms] = useState<Film[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setFilms(JSON.parse(raw) as Film[]);
    } catch {
      // Malformed or unavailable storage – start fresh.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(films));
    } catch {
      // Storage may be full or blocked – non-fatal.
    }
  }, [films, hydrated]);

  const addFilm = useCallback(
    async (
      title: string,
      tags: string[],
      description?: string,
      poster?: string,
      year?: string,
    ) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setFilms((prev) => [
        {
          id: crypto.randomUUID(),
          title: trimmed,
          tags: dedupeTags(tags),
          description: description?.trim() || undefined,
          poster,
          year,
        },
        ...prev,
      ]);
    },
    [],
  );

  const removeFilm = useCallback(async (id: string) => {
    setFilms((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const updateFilm = useCallback(
    (id: string, updates: Partial<Film>) => {
      setFilms((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...updates } : f)),
      );
    },
    [],
  );

  return { films, hydrated, addFilm, removeFilm, updateFilm };
}
