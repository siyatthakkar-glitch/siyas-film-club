export type Film = {
  id: string;
  title: string;
  tags: string[];
  description?: string;
  poster?: string;
  year?: string;
  /** 1–5 star rating set by the user. */
  rating?: number;
  /** Personal notes or comments. */
  notes?: string;
};

export type Recommendation = {
  title: string;
  reason: string;
  /** Poster URL, enriched client-side from the vault. */
  poster?: string;
};

export type VaultFilter =
  | { type: "all" }
  | { type: "faves" }
  | { type: "genre"; tag: string }
  | { type: "genres" };
