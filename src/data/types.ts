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
  /** A picture of a PDF certificate, shown in the viewer. The PDF is what gets downloaded. */
  certificatePreview?: string;
  tags: string[];
  km?: Partial<Pick<Achievement, "title" | "description" | "type" | "tags">>;
}

export interface Education {
  id: string;
  show?: boolean;
  /** File name (without .svg) in public/assets/icons/education/ */
  icon: string;
  years: string;
  /** The one you are studying now: gets the pulsing node and the "Active" badge */
  active?: boolean;
  title: string;
  school: string;
  location: string;
  tags: string[];
  description?: string;
  km?: Partial<Pick<Education, "title" | "school" | "location" | "tags" | "description">>;
}

export interface Experience {
  id: string;
  show?: boolean;
  /** Current job: gets the live badge */
  active?: boolean;
  /** Small label next to the period, e.g. "Internship" */
  badge?: string;
  role: string;
  company: string;
  url?: string;
  /** Without a logo the card shows a briefcase icon */
  logo?: string;
  location: string;
  period: string;
  schedule?: string;
  highlights: string[];
  /** One line shown in the "learning" callout */
  learning?: string;
  tags: string[];
  km?: Partial<Pick<Experience, "badge" | "role" | "location" | "period" | "schedule" | "highlights" | "learning">>;
}
