"use client";

import { useCallback, useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import type { Film } from "@/lib/types";

const LS_KEY = "as-if:watchlist";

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

function rowToFilm(row: Record<string, unknown>): Film {
  return {
    id: row.id as string,
    title: row.title as string,
    tags: JSON.parse((row.tags as string | null) ?? "[]") as string[],
    description: (row.description as string | null) ?? undefined,
    poster: (row.poster as string | null) ?? undefined,
    year: (row.year as string | null) ?? undefined,
    rating: (row.rating as number | null) ?? undefined,
    notes: (row.notes as string | null) ?? undefined,
  };
}

export function useWatchlist() {
  const [films, setFilms] = useState<Film[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  function loadFromLocalStorage() {
    try {
      const raw = window.localStorage.getItem(LS_KEY);
      if (raw) setFilms(JSON.parse(raw) as Film[]);
    } catch {}
    setHydrated(true);
  }

  // Auth setup (only when Supabase is configured)
  useEffect(() => {
    if (!supabase) {
      loadFromLocalStorage();
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      setUserEmail(session?.user?.email ?? null);
      if (!uid) loadFromLocalStorage();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evt, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      setUserEmail(session?.user?.email ?? null);
      if (!uid) loadFromLocalStorage();
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load from Supabase when signed in
  useEffect(() => {
    if (!supabase || !userId) return;
    setHydrated(false);
    supabase
      .from("films")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (data && !error) setFilms(data.map(rowToFilm));
        setHydrated(true);
      });
  }, [userId]);

  // Persist to localStorage when Supabase is not in use / user not signed in
  useEffect(() => {
    if (supabase && userId) return;
    if (!hydrated) return;
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(films));
    } catch {}
  }, [films, hydrated, userId]);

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
      setFilms((prev) => [newFilm, ...prev]);
      if (supabase && userId) {
        await supabase.from("films").insert({
          id: newFilm.id,
          user_id: userId,
          title: newFilm.title,
          tags: JSON.stringify(newFilm.tags),
          description: newFilm.description ?? null,
          poster: newFilm.poster ?? null,
          year: newFilm.year ?? null,
        });
      }
    },
    [userId],
  );

  const removeFilm = useCallback(
    async (id: string) => {
      setFilms((prev) => prev.filter((f) => f.id !== id));
      if (supabase) await supabase.from("films").delete().eq("id", id);
    },
    [],
  );

  const updateFilm = useCallback(
    async (id: string, updates: Partial<Film>) => {
      setFilms((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...updates } : f)),
      );
      if (supabase && userId) {
        const dbUpdates: Record<string, unknown> = {};
        if ("rating" in updates) dbUpdates.rating = updates.rating ?? null;
        if ("notes" in updates) dbUpdates.notes = updates.notes ?? null;
        if (Object.keys(dbUpdates).length > 0) {
          await supabase.from("films").update(dbUpdates).eq("id", id);
        }
      }
    },
    [userId],
  );

  const signIn = async (email: string) => {
    if (!supabase) return { error: "Supabase not configured" as string | null };
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo:
          typeof window !== "undefined" ? window.location.origin : "",
      },
    });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return {
    films,
    hydrated,
    addFilm,
    removeFilm,
    updateFilm,
    userId,
    userEmail,
    signIn,
    signOut,
    supabaseEnabled: !!supabase,
  };
}
