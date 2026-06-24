"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

type AddFilmFormProps = {
  onAdd: (title: string, tags: string[]) => void | Promise<void>;
};

export function AddFilmForm({ onAdd }: AddFilmFormProps) {
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError(true);
      return;
    }
    const parsedTags = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    setPending(true);
    try {
      await onAdd(trimmed, parsedTags);
      setTitle("");
      setTags("");
      setError(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="film-title">
          Film title
        </label>
        <div className="bevel-in flex flex-1 items-center px-2">
          <input
            id="film-title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error) setError(false);
            }}
            placeholder="add a film – e.g. Clueless"
            aria-invalid={error}
            disabled={pending}
            className="h-9 w-full bg-transparent text-(--cl-ink) outline-none placeholder:text-(--chrome-dark) disabled:opacity-60"
          />
        </div>
        <div className="bevel-in flex items-center px-2 sm:w-48">
          <input
            id="film-tags"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="extra tags (optional)"
            aria-label="Extra genre tags, comma separated"
            disabled={pending}
            className="h-9 w-full bg-transparent text-(--cl-ink) outline-none placeholder:text-(--chrome-dark) disabled:opacity-60"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="bevel-out flex items-center justify-center gap-1 px-3 py-1.5 text-sm tracking-wider"
        >
          <Plus className="size-4" /> {pending ? "looking up…" : "add"}
        </button>
      </div>
      {error ? (
        <p className="text-xs text-(--cl-blue-deep)">
          ugh, a film needs a name first – as if I could match nothing.
        </p>
      ) : null}
    </form>
  );
}
