// src/data/types.ts
// Every content item is written in English; the optional `km` block holds the
// Khmer version. Anything missing from `km` falls back to the English text.

export interface Activity {
  id: string;
  /** false hides the item but keeps it in the file */
  show?: boolean;
  title: string;
  description: string;
  year: string;
  type: string;
  image: string;
  tags: string[];
  /** not shown on the site: the card and its dialog use `description` */
  details?: string;
  /** more photos for the gallery in the dialog (`image` is the first one, it may be in here too) */
  images?: string[];
  km?: Partial<Pick<Activity, "title" | "description" | "type" | "tags" | "details">>;
}

export interface Project {
  id: string;
  show?: boolean;
  title: string;
  description: string;
  year: string;
  type: string;
  image: string;
  tags: string[];
  /** "coming-soon" hides the detail link and shows a badge instead. Defaults to "live". */
  status?: "live" | "coming-soon";
  github?: string | null;
  liveDemo?: string | null;
  overview?: string;
  features?: string[];
  frontendCode?: string | null;
  backendCode?: string | null;
  km?: Partial<Pick<Project, "title" | "description" | "type" | "overview" | "features">>;
}

export interface Achievement {
  id: string;
  show?: boolean;
  title: string;
  description: string;
  year: string;
  type: string;
  image: string;
  /** URL of the certificate. Without it the card shows "Certificate Pending". */
  certificate?: string;
  tags: string[];
  km?: Partial<Pick<Achievement, "title" | "description" | "type" | "tags">>;
}
