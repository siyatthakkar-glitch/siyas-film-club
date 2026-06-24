"use client";

import { X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Film } from "@/lib/types";

type FilmItemProps = {
  film: Film;
  onRemove: (id: string) => void;
};

export function FilmItem({ film, onRemove }: FilmItemProps) {
  return (
    <li className="flex flex-col gap-1 border-b border-dashed border-(--chrome-darker) py-2 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className="flex-1 truncate text-(--cl-ink)">{film.title}</span>
        {film.tags.map((tag) => (
          <Badge key={tag} className="rounded-[3px]">
            {tag}
          </Badge>
        ))}
        <button
          type="button"
          onClick={() => onRemove(film.id)}
          aria-label={`Remove ${film.title}`}
          className="bevel-out flex size-6 shrink-0 items-center justify-center"
        >
          <X className="size-3.5" />
        </button>
      </div>
      {film.description ? (
        <p className="text-xs text-(--chrome-dark)">{film.description}</p>
      ) : null}
    </li>
  );
}
