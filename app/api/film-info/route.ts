import { NextResponse } from "next/server";

type OmdbResponse = {
  Response: "True" | "False";
  Title?: string;
  Year?: string;
  Genre?: string;
  Plot?: string;
  Poster?: string;
  Error?: string;
};

export type FilmInfo = {
  found: boolean;
  title?: string;
  year?: string;
  genres?: string[];
  description?: string;
  poster?: string;
};

/**
 * Server-side proxy to OMDb so the OMDB_API_KEY never reaches the client.
 * Given a title, returns its genres and a short one-line description.
 * Any miss or failure resolves to { found: false } so adding a film never
 * blocks on the lookup.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title")?.trim();

  if (!title) {
    return NextResponse.json({ found: false } satisfies FilmInfo);
  }

  const apiKey = process.env.OMDB_API_KEY;
  if (!apiKey) {
    // Not configured – degrade gracefully, the film still gets added.
    return NextResponse.json({ found: false } satisfies FilmInfo);
  }

  try {
    const url = `https://www.omdbapi.com/?apikey=${encodeURIComponent(
      apiKey,
    )}&t=${encodeURIComponent(title)}&type=movie&plot=short`;
    const response = await fetch(url);
    const data = (await response.json()) as OmdbResponse;

    if (data.Response !== "True") {
      return NextResponse.json({ found: false } satisfies FilmInfo);
    }

    const genres = (data.Genre ?? "")
      .split(",")
      .map((genre) => genre.trim())
      .filter((genre) => genre && genre !== "N/A");

    const description =
      data.Plot && data.Plot !== "N/A" ? data.Plot : undefined;

    const poster =
      data.Poster && data.Poster !== "N/A" ? data.Poster : undefined;

    return NextResponse.json({
      found: true,
      title: data.Title ?? title,
      year: data.Year,
      genres,
      description,
      poster,
    } satisfies FilmInfo);
  } catch (error) {
    console.error("film-info lookup failed", error);
    return NextResponse.json({ found: false } satisfies FilmInfo);
  }
}
