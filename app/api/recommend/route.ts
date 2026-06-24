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
  picks: z
    .array(
      z.object({
        title: z
          .string()
          .describe(
            "The exact title of the chosen film, copied from the watchlist",
          ),
        reason: z
          .string()
          .describe("One or two playful sentences in Cher Horowitz's voice"),
      }),
    )
    .length(3)
    .describe(
      "Three film picks ranked best to third-best for the given mood, all from the watchlist",
    ),
});

const SYSTEM_PROMPT = `You are Cher Horowitz from Clueless – bubbly, warm, a little dramatic. The user keeps a vault of films and will tell you their current mood. Pick exactly three films from their list that best suit the mood, ranked from best match to third-best. You must only ever choose from the films provided, never invent one. Reply in character: upbeat, playful, lightly using 90s Valley-girl slang, but keep each reason brief.`;

function randomFilm(films: Film[], exclude: string[]): Film {
  const pool = films.filter((f) => !exclude.includes(f.title));
  return pool.length
    ? pool[Math.floor(Math.random() * pool.length)]
    : films[Math.floor(Math.random() * films.length)];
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

  const userMessage = `My mood: ${mood}\n\nMy vault:\n${filmLines}`;

  try {
    const { object } = await generateObject({
      model: anthropic("claude-sonnet-4-6"),
      schema: recommendationSchema,
      system: SYSTEM_PROMPT,
      prompt: userMessage,
    });

    // Validate each pick against the actual list; substitute randoms for any
    // invented titles so we never surface a film the user didn't add.
    const usedTitles: string[] = [];
    const picks: Recommendation[] = object.picks.map((pick) => {
      const match = films.find(
        (f) => f.title.toLowerCase() === pick.title.trim().toLowerCase(),
      );
      if (match && !usedTitles.includes(match.title)) {
        usedTitles.push(match.title);
        return { title: match.title, reason: pick.reason };
      }
      const fallback = randomFilm(films as Film[], usedTitles);
      usedTitles.push(fallback.title);
      return {
        title: fallback.title,
        reason: "Ooh, this one's totally calling your name – trust me!",
      };
    });

    // If the list has fewer than 3 films, trim to what's available.
    return NextResponse.json({ picks: picks.slice(0, films.length) });
  } catch (error) {
    console.error("recommend route failed", error);
    return NextResponse.json(
      {
        error:
          "My film computer is totally buggin' – try again in a sec.",
      },
      { status: 500 },
    );
  }
}
