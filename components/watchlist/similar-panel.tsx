"use client";

import { Loader2, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { Film } from "@/lib/types";

type Suggestion = {
  title: string;
  reason: string;
  year?: string;
  poster?: string;
};

type SimilarPanelProps = {
  seedFilm: Film | null;
  allFilms: Film[];
  open: boolean;
  onClose: () => void;
  onAdd: (title: string, tags: string[]) => Promise<void>;
};

export function SimilarPanel({
  seedFilm,
  allFilms,
  open,
  onClose,
  onAdd,
}: SimilarPanelProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !seedFilm) return;
    setSuggestions([]);
    setLoading(true);
    fetch("/api/similar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        seedTitle: seedFilm.title,
        seedTags: seedFilm.tags,
        excludeTitles: allFilms.map((f) => f.title),
      }),
    })
      .then((r) => r.json())
      .then((d: { suggestions: Suggestion[] }) => setSuggestions(d.suggestions ?? []))
      .catch(() => setSuggestions([]))
      .finally(() => setLoading(false));
  }, [open, seedFilm, allFilms]);

  async function handleAdd(suggestion: Suggestion) {
    setAdding(suggestion.title);
    await onAdd(suggestion.title, []);
    setAdding(null);
    setSuggestions((prev) => prev.filter((s) => s.title !== suggestion.title));
  }

  return (
    <Drawer open={open} onOpenChange={(v) => !v && onClose()}>
      <DrawerContent className="font-pixel max-h-[80vh]">
        <DrawerHeader className="title-bar px-4 py-2">
          <DrawerTitle className="text-sm tracking-widest text-white">
            {seedFilm ? `more like ${seedFilm.title}` : "more films"}
          </DrawerTitle>
        </DrawerHeader>

        <div className="overflow-y-auto p-4">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-(--chrome-dark)">
              <Loader2 className="size-4 animate-spin" />
              <span className="animate-searching">searching the vault…</span>
            </div>
          )}

          {!loading && suggestions.length === 0 && (
            <p className="py-6 text-center text-sm text-(--chrome-dark)">
              nothing found – try adding more films first
            </p>
          )}

          <div className="flex flex-col gap-3">
            {suggestions.map((s) => {
              const alreadyAdded = allFilms.some(
                (f) => f.title.toLowerCase() === s.title.toLowerCase(),
              );
              return (
                <div key={s.title} className="bevel-in flex gap-3 p-3">
                  {s.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.poster}
                      alt={s.title}
                      className="similar-poster bevel-out"
                    />
                  ) : (
                    <div className="similar-poster bevel-out flex items-center justify-center">
                      <span className="text-xl">🎬</span>
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="truncate text-sm font-bold text-(--cl-ink)">
                      {s.title}
                    </p>
                    {s.year && (
                      <p className="text-[10px] text-(--chrome-dark)">{s.year}</p>
                    )}
                    <p className="text-xs leading-snug text-(--chrome-dark)">
                      {s.reason}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={alreadyAdded || adding === s.title}
                    onClick={() => handleAdd(s)}
                    className="bevel-out flex shrink-0 items-center gap-1 self-center px-2 py-1 text-[10px] tracking-wider disabled:opacity-50"
                  >
                    {adding === s.title ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Plus className="size-3" />
                    )}
                    {alreadyAdded ? "added" : "add"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
