import { NextResponse } from "next/server";

type OmdbSearchItem = {
  Title: string;
  Year: string;
  Poster: string;
  imdbID: string;
};

type OmdbSearchResponse = {
  Search?: OmdbSearchItem[];
  Response: "True" | "False";
};

export type SearchResult = {
  title: string;
  year: string;
  poster?: string;
  imdbID: string;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const apiKey = process.env.OMDB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = `https://www.omdbapi.com/?apikey=${encodeURIComponent(apiKey)}&s=${encodeURIComponent(q)}&type=movie`;
    const response = await fetch(url);
    const data = (await response.json()) as OmdbSearchResponse;

    if (data.Response !== "True" || !data.Search) {
      return NextResponse.json({ results: [] });
    }

    const results: SearchResult[] = data.Search.slice(0, 6).map((item) => ({
      title: item.Title,
      year: item.Year,
      poster: item.Poster !== "N/A" ? item.Poster : undefined,
      imdbID: item.imdbID,
    }));

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
