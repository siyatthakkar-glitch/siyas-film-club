"use client";

import { useCallback, useEffect, useState } from "react";

import {
  addFilmAction,
  getFilmsAction,
  removeFilmAction,
} from "@/lib/film-actions";
import type { Film } from "@/lib/types";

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
    getFilmsAction()
      .then((data) => {
        setFilms(data);
        setHydrated(true);
      })
      .catch(() => setHydrated(true));
  }, []);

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
      const newFilm: Film = {
        id: crypto.randomUUID(),
        title: trimmed,
        tags: dedupeTags(tags),
        description: description?.trim() || undefined,
        poster,
        year,
      };
      // Optimistic update — show immediately, persist in background.
      setFilms((prev) => [newFilm, ...prev]);
      await addFilmAction(newFilm);
    },
    [],
  );

  const removeFilm = useCallback(async (id: string) => {
    // Optimistic update — remove immediately, persist in background.
    setFilms((prev) => prev.filter((f) => f.id !== id));
    await removeFilmAction(id);
  }, []);

  return { films, hydrated, addFilm, removeFilm };
}
