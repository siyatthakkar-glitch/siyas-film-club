"use client";

import type { Recommendation } from "@/lib/types";

type RecommendationCardProps = {
  picks: Recommendation[];
  loading: boolean;
  error: string | null;
};

export function RecommendationCard({
  picks,
  loading,
  error,
}: RecommendationCardProps) {
  if (loading) {
    return (
      <div className="bevel-in flex flex-col items-center gap-2 p-6 text-center">
        <p className="animate-searching text-lg text-(--cl-blue-deep)">
          scanning the screening room…
        </p>
        <p className="text-xs text-(--chrome-dark)">
          combing through your vault…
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

  if (picks.length === 0) return null;

  const [first, ...rest] = picks;

  return (
    <div key={first.title} className="bevel-in overflow-hidden">
      <div className="plaid flex flex-col items-center gap-3 p-6 text-center">
        <span className="animate-match match-banner text-5xl sm:text-6xl">
          MATCH!
        </span>
        <div className="bevel-out animate-match max-w-md px-4 py-2.5">
          <p className="text-xl font-bold text-(--cl-ink)">{first.title}</p>
        </div>
        <div className="bevel-in max-w-md bg-white/90 px-4 py-3">
          <p className="text-sm text-(--cl-ink)">{first.reason}</p>
        </div>
      </div>

      {rest.length > 0 ? (
        <div className="flex flex-col gap-2 bg-white p-3">
          <p className="text-[0.65rem] tracking-widest text-(--chrome-dark) uppercase">
            also consider
          </p>
          {rest.map((rec, i) => (
            <div
              key={rec.title}
              className="bevel-in flex items-start gap-3 px-3 py-2.5"
            >
              <span className="bevel-out flex size-6 shrink-0 items-center justify-center text-xs font-bold text-(--cl-blue-deep)">
                {i + 2}
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-bold text-(--cl-ink)">{rec.title}</p>
                <p className="text-xs text-(--chrome-dark)">{rec.reason}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
