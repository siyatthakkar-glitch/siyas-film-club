import { anthropic } from "@ai-sdk/anthropic";
import { generateObject } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  seedTitle: z.string(),
  seedTags: z.array(z.string()).optional(),
  excludeTitles: z.array(z.string()).optional(),
});

const suggestionsSchema = z.object({
  suggestions: z
    .array(
      z.object({
        title: z.string().describe("Film title"),
        reason: z
          .string()
          .describe("One short sentence on why it's similar"),
      }),
    )
    .length(5),
});

const SYSTEM_PROMPT = `You are a knowledgeable film expert. Given a film the user just added to their vault, suggest 5 other films they would likely enjoy based on shared themes, director, tone, era, or genre. Keep suggestions diverse. Never suggest films already in the vault.`;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ suggestions: [] });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ suggestions: [] });

  const { seedTitle, seedTags = [], excludeTitles = [] } = parsed.data;

  const tagsLine = seedTags.length ? ` (${seedTags.join(", ")})` : "";
  const excludeLine =
    excludeTitles.length
      ? `\n\nDo NOT suggest any of these (already in vault): ${excludeTitles.join(", ")}`
      : "";

  try {
    const { object } = await generateObject({
      model: anthropic("claude-sonnet-4-6"),
      schema: suggestionsSchema,
      system: SYSTEM_PROMPT,
      prompt: `Film just added: ${seedTitle}${tagsLine}${excludeLine}\n\nSuggest 5 similar films.`,
    });

    const apiKey = process.env.OMDB_API_KEY;
    const enriched = await Promise.all(
      object.suggestions.map(async (s) => {
        if (!apiKey) return s;
        try {
          const url = `https://www.omdbapi.com/?apikey=${encodeURIComponent(apiKey)}&t=${encodeURIComponent(s.title)}&type=movie&plot=short`;
          const res = await fetch(url);
          const data = (await res.json()) as {
            Response: string;
            Poster?: string;
            Year?: string;
            Title?: string;
          };
          if (data.Response === "True") {
            return {
              ...s,
              title: data.Title ?? s.title,
              year: data.Year,
              poster:
                data.Poster && data.Poster !== "N/A" ? data.Poster : undefined,
            };
          }
        } catch {
          // OMDb miss – return suggestion without poster.
        }
        return s;
      }),
    );

    return NextResponse.json({ suggestions: enriched });
  } catch (error) {
    console.error("similar route failed", error);
    return NextResponse.json({ suggestions: [] });
  }
}
