import { anthropic } from "@ai-sdk/anthropic";
import { generateObject } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";

import type { Film, Recommendation } from "@/lib/types";

const requestSchema = z.object({
  mood: z.string().min(1),
  films: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        tags: z.array(z.string()),
        description: z.string().optional(),
      }),
    )
    .min(1),
});

const recommendationSchema = z.object({
  title: z
    .string()
    .describe("The exact title of the chosen film, copied from the watchlist"),
  reason: z
    .string()
    .describe("One or two playful sentences in Cher Horowitz's voice"),
});

const SYSTEM_PROMPT = `You are Cher Horowitz from Clueless – bubbly, warm, fashionable, a little dramatic. The user keeps a watchlist of films and will tell you their current mood. Pick exactly one film from their list that best suits the mood. You must only ever choose from the films provided, never invent one. Reply in character: upbeat, playful, lightly using 90s Valley-girl slang, but keep it brief.`;

function randomFilm(films: Film[]): Film {
  return films[Math.floor(Math.random() * films.length)];
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "I couldn't read that – try again?" },
      { status: 400 },
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Add at least one film and tell me your mood, babe." },
      { status: 400 },
    );
  }

  const { mood, films } = parsed.data;

  const filmLines = films
    .map((film) => {
      const tags = film.tags.length ? ` (${film.tags.join(", ")})` : "";
      const description = film.description ? ` – ${film.description}` : "";
      return `- ${film.title}${tags}${description}`;
    })
    .join("\n");

  const userMessage = `My mood: ${mood}\n\nMy watchlist:\n${filmLines}`;

  try {
    const { object } = await generateObject({
      model: anthropic("claude-sonnet-4-6"),
      schema: recommendationSchema,
      system: SYSTEM_PROMPT,
      prompt: userMessage,
    });

    // Guardrail: only ever return a film that is actually on the list. If Claude
    // goes rogue, fall back to a random pick with a generic in-character line.
    const match = films.find(
      (film) => film.title.toLowerCase() === object.title.trim().toLowerCase(),
    );
    const result: Recommendation = match
      ? { title: match.title, reason: object.reason }
      : {
          title: randomFilm(films).title,
          reason:
            "Ooh, this one's totally calling your name – trust me, it's so you.",
        };

    return NextResponse.json(result);
  } catch (error) {
    console.error("recommend route failed", error);
    return NextResponse.json(
      { error: "My wardrobe computer is totally buggin' – try again in a sec." },
      { status: 500 },
    );
  }
}
