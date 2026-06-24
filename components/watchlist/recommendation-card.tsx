"use client";

import type { Recommendation } from "@/lib/types";

type RecommendationCardProps = {
  recommendation: Recommendation | null;
  loading: boolean;
  error: string | null;
};

export function RecommendationCard({
  recommendation,
  loading,
  error,
}: RecommendationCardProps) {
  if (loading) {
    return (
      <div className="bevel-in flex flex-col items-center gap-2 p-6 text-center">
        <p className="animate-searching text-lg text-(--cl-blue-deep)">
          searching the wardrobe…
        </p>
        <p className="text-xs text-(--chrome-dark)">
          rifling through your rolodex of films
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bevel-in flex flex-col items-center gap-3 p-6 text-center">
        <span className="match-banner text-4xl sm:text-5xl">UGH!</span>
        <p className="max-w-md text-sm text-(--cl-ink)">{error}</p>
      </div>
    );
  }

  if (!recommendation) return null;

  return (
    // `key` remounts the card per result so the reveal animation re-fires.
    <div key={recommendation.title} className="bevel-in overflow-hidden">
      <div className="plaid flex flex-col items-center gap-3 p-6 text-center">
        <span className="animate-match match-banner text-5xl sm:text-6xl">
          MATCH!
        </span>
        <div className="bevel-out animate-match max-w-md px-4 py-2.5">
          <p className="text-xl font-bold text-(--cl-ink)">
            {recommendation.title}
          </p>
        </div>
        <div className="bevel-in max-w-md bg-white/90 px-4 py-3">
          <p className="text-sm text-(--cl-ink)">{recommendation.reason}</p>
        </div>
      </div>
    </div>
  );
}
