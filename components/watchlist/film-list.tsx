"use client";

import type { Film } from "@/lib/types";

import { FilmItem } from "./film-item";

type FilmListProps = {
  films: Film[];
  hydrated: boolean;
  onRemove: (id: string) => void;
};

/** Compound component: `FilmList` renders the rows, `FilmList.Item` is one row. */
function FilmList({ films, hydrated, onRemove }: FilmListProps) {
  if (!hydrated) {
    return (
      <p className="py-4 text-center text-sm text-(--chrome-dark)">
        loading your wardrobe…
      </p>
    );
  }

  if (films.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 py-6 text-center">
        <p className="text-(--cl-ink)">your watchlist is empty</p>
        <p className="text-xs text-(--chrome-dark)">
          add a film above to get this party started
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col">
      {films.map((film) => (
        <FilmList.Item key={film.id} film={film} onRemove={onRemove} />
      ))}
    </ul>
  );
}

FilmList.Item = FilmItem;

export { FilmList };
