"use client";

import { Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

const PRESETS = [
  "i've had a long day",
  "feeling cosy",
  "want a laugh",
  "need a cry",
  "easily distracted",
];

type MoodPickerProps = {
  disabled: boolean;
  loading: boolean;
  onPick: (mood: string) => void;
};

export function MoodPicker({ disabled, loading, onPick }: MoodPickerProps) {
  const [mood, setMood] = useState("");
  const busy = disabled || loading;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = mood.trim();
    if (!trimmed || busy) return;
    onPick(trimmed);
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="mood-input">
          Describe your mood
        </label>
        <div className="bevel-in flex flex-1 items-center px-2">
          <input
            id="mood-input"
            value={mood}
            onChange={(event) => setMood(event.target.value)}
            placeholder="tell me how you're feeling…"
            disabled={busy}
            className="h-9 w-full bg-transparent text-(--cl-ink) outline-none placeholder:text-(--chrome-dark) disabled:opacity-60"
          />
        </div>
        <button
          type="submit"
          disabled={busy || mood.trim() === ""}
          className="bevel-out flex items-center justify-center gap-1.5 px-4 py-1.5 text-sm tracking-wider"
        >
          <Sparkles className="size-4" />
          {loading ? "screening…" : "screen me"}
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={busy}
            onClick={() => {
              setMood(preset);
              onPick(preset);
            }}
            className="bevel-out px-2.5 py-1 text-xs"
          >
            {preset}
          </button>
        ))}
      </div>

      {disabled ? (
        <p className="text-xs text-(--chrome-dark)">
          {"add a film to your vault and I'll pick one for you."}
        </p>
      ) : null}
    </div>
  );
}
