"use client";

import { ExternalLink, Trash2, X } from "lucide-react";
import { useEffect } from "react";

import { cn } from "@/lib/utils";
import type { Film } from "@/lib/types";

type FilmDetailModalProps = {
  film: Film | null;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Film>) => void;
  onRemove: (id: string) => void;
};

export function FilmDetailModal({
  film,
  onClose,
  onUpdate,
  onRemove,
}: FilmDetailModalProps) {
  useEffect(() => {
    if (!film) return;
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [film, onClose]);

  if (!film) return null;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={film.title}
    >
      <div
        className="modal-panel font-pixel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title bar */}
        <div className="title-bar flex items-center justify-between px-3 py-1.5 text-sm">
          <span className="truncate tracking-wider">{film.title}</span>
          <button
            type="button"
            onClick={onClose}
            className="bevel-out ml-2 flex size-6 shrink-0 items-center justify-center"
            aria-label="Close"
          >
            <X className="size-3.5" />
          </button>
        </div>

        {/* Poster + info */}
        <div className="flex gap-4 p-4">
          <div className="shrink-0">
            {film.poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={film.poster}
                alt={film.title}
                className="modal-poster bevel-in"
              />
            ) : (
              <div className="modal-poster bevel-in flex items-center justify-center">
                <span className="text-4xl">🎬</span>
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {film.year && (
              <p className="text-xs text-(--chrome-dark)">{film.year}</p>
            )}
            {film.description && (
              <p className="text-xs leading-relaxed text-(--cl-ink)">
                {film.description}
              </p>
            )}

            {film.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {film.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bevel-out px-1.5 py-0.5 text-[10px]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Star rating */}
            <div className="flex flex-col gap-1">
              <p className="text-[10px] uppercase tracking-widest text-(--chrome-dark)">
                your rating
              </p>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      onUpdate(film.id, {
                        rating: star === film.rating ? undefined : star,
                      })
                    }
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className={cn(
                      "text-2xl leading-none transition-transform hover:scale-125 focus:outline-none",
                      star <= (film.rating ?? 0)
                        ? "text-yellow-400"
                        : "text-(--chrome-darker)",
                    )}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="px-4 pb-3">
          <p className="mb-1 text-[10px] uppercase tracking-widest text-(--chrome-dark)">
            your notes
          </p>
          <div className="bevel-in">
            <textarea
              value={film.notes ?? ""}
              onChange={(e) => onUpdate(film.id, { notes: e.target.value })}
              placeholder="add your thoughts, quotes, memories…"
              rows={3}
              className="w-full resize-none bg-transparent p-2 text-xs leading-relaxed text-(--cl-ink) outline-none placeholder:text-(--chrome-dark)"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 px-4 pb-4">
          <a
            href={`https://www.justwatch.com/us/search?q=${encodeURIComponent(film.title)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bevel-out flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs tracking-wider"
          >
            <ExternalLink className="size-3.5" /> where to watch
          </a>
          <button
            type="button"
            onClick={() => {
              onRemove(film.id);
              onClose();
            }}
            className="bevel-out flex items-center gap-1.5 px-3 py-2 text-xs tracking-wider text-red-700"
          >
            <Trash2 className="size-3.5" /> remove
          </button>
        </div>
      </div>
    </div>
  );
}
