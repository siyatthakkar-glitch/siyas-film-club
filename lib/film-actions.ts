"use server";

import { auth } from "@clerk/nextjs/server";

import { deleteFilm, getUserFilms, insertFilm } from "./db";
import type { Film } from "./types";

export async function getFilmsAction(): Promise<Film[]> {
  const { userId } = await auth();
  if (!userId) return [];
  return getUserFilms(userId);
}

export async function addFilmAction(film: Film): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");
  await insertFilm(userId, film);
}

export async function removeFilmAction(filmId: string): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");
  await deleteFilm(userId, filmId);
}
