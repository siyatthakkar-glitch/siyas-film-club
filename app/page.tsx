"use client";

import { UserButton } from "@clerk/nextjs";
import { useState } from "react";
import { toast } from "sonner";

import { AddFilmForm } from "@/components/watchlist/add-film-form";
import { FilmGrid } from "@/components/watchlist/film-grid";
import { MoodPicker } from "@/components/watchlist/mood-picker";
import { RecommendationCard } from "@/components/watchlist/recommendation-card";
import {
  ScreenPanel,
  WardrobeFrame,
} from "@/components/watchlist/wardrobe-frame";
import { useWatchlist } from "@/hooks/use-watchlist";
import { cn } from "@/lib/utils";
import type { Recommendation } from "@/lib/types";

const FALLBACK_ERROR =
  "My film computer is totally buggin' – try again in a sec.";

type FoundFilmInfo = {
  found: true;
  title?: string;
  year?: string;
  genres?: string[];
  description?: string;
  poster?: string;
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

type Tab = "vault" | "oracle";

export default function Home() {
  const { films, hydrated, addFilm, removeFilm } = useWatchlist();
  const [activeTab, setActiveTab] = useState<Tab>("vault");
  const [picks, setPicks] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAddFilm(title: string, tags: string[]) {
    try {
      const response = await fetch(
        `/api/film-info?title=${encodeURIComponent(title)}`,
      );
      if (response.ok) {
        const data: unknown = await response.json();
        if (isFoundFilmInfo(data)) {
          await addFilm(
            data.title ?? title,
            [...tags, ...(data.genres ?? [])],
            data.description,
            data.poster,
            data.year,
          );
          return;
        }
      }
    } catch {
      // Network hiccup – fall through and add what the user typed.
    }
    await addFilm(title, tags);
  }

  async function getRecommendation(mood: string) {
    setLoading(true);
    setError(null);
    setPicks([]);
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
      const result = data as { picks: Recommendation[] };
      setPicks(result.picks ?? []);
    } catch {
      setError(FALLBACK_ERROR);
      toast.error(FALLBACK_ERROR);
    } finally {
      setLoading(false);
    }
  }

  return (
    <WardrobeFrame headerRight={<UserButton />}>
      {/* Tab switcher */}
      <div className="flex gap-0">
        <button
          type="button"
          className={cn("tab-btn flex-1", activeTab === "vault" && "tab-btn-active")}
          onClick={() => setActiveTab("vault")}
        >
          🎬 the vault
        </button>
        <button
          type="button"
          className={cn("tab-btn flex-1", activeTab === "oracle" && "tab-btn-active")}
          onClick={() => setActiveTab("oracle")}
        >
          ✨ mood matcher
        </button>
      </div>

      {/* Vault tab */}
      {activeTab === "vault" && (
        <>
          <ScreenPanel title="add to your vault">
            <AddFilmForm onAdd={handleAddFilm} />
          </ScreenPanel>
          <ScreenPanel
            title={
              hydrated
                ? `your collection – ${films.length} film${films.length !== 1 ? "s" : ""}`
                : "your collection"
            }
          >
            <FilmGrid films={films} hydrated={hydrated} onRemove={removeFilm} />
          </ScreenPanel>
        </>
      )}

      {/* Mood Matcher tab */}
      {activeTab === "oracle" && (
        <>
          <ScreenPanel title="how are you feeling?">
            <MoodPicker
              disabled={hydrated && films.length === 0}
              loading={loading}
              onPick={getRecommendation}
            />
          </ScreenPanel>

          {(loading || error || picks.length > 0) && (
            <RecommendationCard
              picks={picks}
              loading={loading}
              error={error}
            />
          )}
        </>
      )}
    </WardrobeFrame>
  );
}
