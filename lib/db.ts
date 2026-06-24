import { sql } from "@vercel/postgres";

import type { Film } from "./types";

export async function getUserFilms(userId: string): Promise<Film[]> {
  const { rows } = await sql`
    SELECT id, title, tags, description, poster, year
    FROM films
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `;
  return rows.map((row) => ({
    id: row.id as string,
    title: row.title as string,
    tags: JSON.parse(row.tags as string) as string[],
    description: (row.description as string | null) ?? undefined,
    poster: (row.poster as string | null) ?? undefined,
    year: (row.year as string | null) ?? undefined,
  }));
}

export async function insertFilm(userId: string, film: Film): Promise<void> {
  await sql`
    INSERT INTO films (id, user_id, title, tags, description, poster, year)
    VALUES (
      ${film.id},
      ${userId},
      ${film.title},
      ${JSON.stringify(film.tags)},
      ${film.description ?? null},
      ${film.poster ?? null},
      ${film.year ?? null}
    )
    ON CONFLICT (id) DO NOTHING
  `;
}

export async function deleteFilm(
  userId: string,
  filmId: string,
): Promise<void> {
  await sql`
    DELETE FROM films WHERE id = ${filmId} AND user_id = ${userId}
  `;
}
