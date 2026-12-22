// The one file that says who this site is and which extras are on.
// Cloning for someone else? Change this file first, then profile.js, then src/i18n.

/** Production address. Used for the sitemap, canonical links and share previews. */
export const url = "https://tun-sopheak-portfolio.vercel.app";

/** The person the site is about. Short names are used in chat answers ("Sopheak works with…"). */
export const owner = {
  en: "Sopheak",
  km: "សុភ័ក្ខ",
  fullEn: "TUN Sopheak",
  fullKm: "ទុន សុភ័ក្ខ",
};

/** Pictures used by the layout. Files live in public/assets/images/. */
export const images = {
  /** Link preview (Facebook, Telegram, Google). Use a .jpg or .png, about 1200 × 630. */
  share: "/assets/images/tun-sopheak-profile.jpg",
  logo: "/assets/images/logo.webp",
  icon: "/assets/images/logoo-192.png",
  heroBackground: "/assets/images/khmer-bg.webp",
  /** Black-and-white cut-out standing on the hero card */
  heroCutout: "/assets/images/sopheak-cutout.webp",
  /** Round portrait in the hero (the code-scan effect runs over it) */
  heroPortrait: "/assets/images/tun-sopheak-profile.webp",
  aboutPhoto: "/assets/images/sopheak-dream-img.webp",
};

/** Social handle for link previews, and extra profile links that only search engines read. */
export const twitter = "@sopheak_tun";
export const moreLinks = [
  "https://www.youtube.com/@Sopheak-TUN-Channel",
  "https://www.instagram.com/tunsopheak.cs",
  "https://x.com/sopheak_tun",
];

/**
 * Switches. Set one to false and that extra disappears completely
 * (its markup, its script and its download), nothing else changes.
 */
export const features = {
  /** Vidū, the chat avatar. Needs GEMINI_API_KEY only for its AI answers. */
  vidu: true,
  /** The 3D Khmer sword beside the photo in About (loads three.js when near) */
  sword: true,
  /** Shooting stars over the hero in dark mode */
  nightSky: true,
};
