export type Film = {
  id: string;
  title: string;
  tags: string[];
  /** Short one-line description, fetched from OMDb when available. */
  description?: string;
};

export type Recommendation = {
  title: string;
  reason: string;
};
