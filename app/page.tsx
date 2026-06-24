"use client";

import { useState } from "react";
import { toast } from "sonner";

import { AddFilmForm } from "@/components/watchlist/add-film-form";
import { FilmList } from "@/components/watchlist/film-list";
import { MoodPicker } from "@/components/watchlist/mood-picker";
import { RecommendationCard } from "@/components/watchlist/recommendation-card";
import {
  ScreenPanel,
  WardrobeFrame,
} from "@/components/watchlist/wardrobe-frame";
import { useWatchlist } from "@/hooks/use-watchlist";
import type { Recommendation } from "@/lib/types";

const FALLBACK_ERROR =
  "My wardrobe computer is totally buggin' – try again in a sec.";

type FoundFilmInfo = {
  found: true;
  title?: string;
  genres?: string[];
  description?: string;
};

function isFoundFilmInfo(data: unknown): data is FoundFilmInfo {
  return (
    !!data &&
    typeof data === "object" &&
    (data as { found?: unknown }).found === true
  );
}

function errorMessage(data: unknown): string {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    typeof (data as { error: unknown }).error === "string"
  ) {
    return (data as { error: string }).error;
  }
  return FALLBACK_ERROR;
}

export default function Home() {
  const { films, hydrated, addFilm, removeFilm } = useWatchlist();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add a film, enriching it with genre + a one-liner from OMDb when possible.
  // The lookup never blocks the add: any miss or failure just stores what was typed.
  async function handleAddFilm(title: string, tags: string[]) {
    try {
      const response = await fetch(
        `/api/film-info?title=${encodeURIComponent(title)}`,
      );
      if (response.ok) {
        const data: unknown = await response.json();
        if (isFoundFilmInfo(data)) {
          addFilm(
            data.title ?? title,
            [...tags, ...(data.genres ?? [])],
            data.description,
          );
          return;
        }
      }
    } catch {
      // Network hiccup – fall through and add what the user typed.
    }
    addFilm(title, tags);
  }

  async function getRecommendation(mood: string) {
    setLoading(true);
    setError(null);
    setRecommendation(null);
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mood, films }),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = errorMessage(data);
        setError(message);
        toast.error(message);
        return;
      }
      setRecommendation(data as Recommendation);
    } catch {
      setError(FALLBACK_ERROR);
      toast.error(FALLBACK_ERROR);
    } finally {
      setLoading(false);
    }
  }

  return (
    <WardrobeFrame>
      <ScreenPanel title="my watchlist">
        <AddFilmForm onAdd={handleAddFilm} />
        <div className="mt-3">
          <FilmList films={films} hydrated={hydrated} onRemove={removeFilm} />
        </div>
      </ScreenPanel>

      <ScreenPanel title="how are you feeling?">
        <MoodPicker
          disabled={hydrated && films.length === 0}
          loading={loading}
          onPick={getRecommendation}
        />
      </ScreenPanel>

      {loading || error || recommendation ? (
        <RecommendationCard
          recommendation={recommendation}
          loading={loading}
          error={error}
        />
      ) : null}
    </WardrobeFrame>
  );
}
