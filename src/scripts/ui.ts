// src/scripts/ui.ts
// Site-wide behaviour, loaded once from BaseLayout:
//   • language switch (EN / ខ្មែរ)      • dark / light theme
//   • smooth scroll, progress bar      • back-to-top button
// Reveal and count-up animations live in scripts/motion.ts.
// The *initial* theme and language are applied earlier by the inline script in
// BaseLayout's <head>, so there is no flash on load.

import "./network";

type Lang = "en" | "km";
const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const store = {
  get(key: string): string | null {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key: string, value: string): void {
    try { localStorage.setItem(key, value); } catch { /* private mode: ignore */ }
  },
};

/** Current UI language ("en" | "km"). Other scripts import this. */
export const getLang = (): Lang => (root.lang === "km" ? "km" : "en");

// ---------------------------------------------------------------
// Language
// ---------------------------------------------------------------
/** Swap attributes that can't hold two <span>s: data-ph-en/km -> placeholder, and so on. */
const ATTRS: Record<string, string> = { ph: "placeholder", aria: "aria-label", alt: "alt", content: "content" };

function applyAttributes(lang: Lang): void {
  for (const [key, attr] of Object.entries(ATTRS)) {
    document.querySelectorAll<HTMLElement>(`[data-${key}-en]`).forEach((el) => {
      const value = lang === "km" ? el.dataset[key + "Km"] : el.dataset[key + "En"];
      el.setAttribute(attr, value ?? "");
    });
  }
  // the tab title
  const title = document.querySelector<HTMLElement>("title[data-title-km]");
  if (title) document.title = (lang === "km" ? title.dataset.titleKm : title.dataset.titleEn) ?? document.title;
}

function setLang(lang: Lang): void {
  root.lang = lang;
  store.set("lang", lang);
  applyAttributes(lang);
  document.dispatchEvent(new CustomEvent<Lang>("langchange", { detail: lang }));
}

applyAttributes(getLang());
document.addEventListener("click", (event) => {
  const target = (event.target as Element).closest<HTMLElement>("[data-set-lang]");
  if (target) setLang(target.dataset.setLang === "km" ? "km" : "en");
});

// ---------------------------------------------------------------
// Theme
// ---------------------------------------------------------------
document.addEventListener("click", (event) => {
  if (!(event.target as Element).closest("[data-theme-toggle]")) return;
  // fade colours for a moment instead of snapping (skipped for reduced motion)
  if (!reduceMotion) {
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 400);
  }
  const dark = root.classList.toggle("dark");
  store.set("theme", dark ? "dark" : "light");
});

// ---------------------------------------------------------------
// Smooth scrolling: eased, scaled to the distance, cancelled when the user scrolls
// ---------------------------------------------------------------
let scrollRaf = 0;
const cancelScroll = () => cancelAnimationFrame(scrollRaf);
["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, cancelScroll, { passive: true }));

function smoothScrollTo(targetY: number): void {
  cancelScroll();
  const startY = window.scrollY;
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  const endY = Math.max(0, Math.min(targetY, maxY));
  const distance = endY - startY;
  if (reduceMotion || Math.abs(distance) < 2) {
    window.scrollTo(0, endY);
    return;
  }
  const duration = Math.min(1100, Math.max(450, Math.abs(distance) * 0.45));
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min((now - t0) / duration, 1);
    window.scrollTo(0, startY + distance * ease(p));
    if (p < 1) scrollRaf = requestAnimationFrame(step);
  };
  scrollRaf = requestAnimationFrame(step);
}

document.addEventListener("click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
  if (!link || event.defaultPrevented || link.target === "_blank") return;
  if ((event as MouseEvent).metaKey || (event as MouseEvent).ctrlKey || (event as MouseEvent).shiftKey) return;
  const url = new URL(link.href, location.href);
  if (url.pathname !== location.pathname || url.origin !== location.origin) return; // other page: let the browser navigate
  const target = url.hash.length > 1 ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
  if (!target) return;
  event.preventDefault();
  const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  smoothScrollTo(target.getBoundingClientRect().top + window.scrollY - offset);
  target.focus({ preventScroll: true });
});

// Keep "#section" out of the address bar. A shared link like /#contact still
// lands on that section first, then the address is cleaned up.
window.addEventListener("load", () => {
  if (!location.hash) return;
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
  history.replaceState(null, "", location.pathname + location.search);
});

// ---------------------------------------------------------------
// Scroll-linked UI: progress bar, header shadow, back-to-top (one throttled handler)
// ---------------------------------------------------------------
const progress = document.getElementById("scroll-progress");
const header = document.getElementById("site-header");
const backToTop = document.getElementById("back-to-top");
let ticking = false;

// Back-to-top appears while scrolling DOWN (far enough from the top) and hides when scrolling back UP.
// It also hides when the page is still for a moment, and right after it is used.
const SHOW_AFTER = 500; // px from the top before it can appear
const DOWN_DISTANCE = 40; // px scrolled downwards before it appears (so a tiny wobble does not trigger it)
const IDLE_MS = 2500; // hides after this long without scrolling
let lastY = window.scrollY;
let downRun = 0;
let hideTimer = 0;
let suppress = false; // true while the page is scrolling to the top after a click
let hovered = false;

function setBackToTop(show: boolean): void {
  if (backToTop) backToTop.dataset.show = String(show);
}
function armIdleHide(): void {
  clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => (hovered ? armIdleHide() : setBackToTop(false)), IDLE_MS);
}

function onScroll(): void {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress?.style.setProperty("--p", String(max > 0 ? Math.min(y / max, 1) : 0));
  if (header) header.dataset.scrolled = String(y > 8);

  const delta = y - lastY;
  lastY = y;
  if (y <= SHOW_AFTER) {
    suppress = false;
    downRun = 0;
    setBackToTop(false);
  } else if (delta < 0) {
    downRun = 0; // scrolling up: hide it
    setBackToTop(false);
  } else if (delta > 0 && !suppress) {
    downRun += delta;
    if (downRun >= DOWN_DISTANCE) {
      setBackToTop(true);
      armIdleHide();
    }
  }
  ticking = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
window.addEventListener("resize", onScroll, { passive: true });
backToTop?.addEventListener("click", () => {
  suppress = true;
  setBackToTop(false);
  smoothScrollTo(0);
});
backToTop?.addEventListener("pointerenter", () => (hovered = true));
backToTop?.addEventListener("pointerleave", () => (hovered = false));
onScroll();

// The Angkor watermark is hidden while the hero is on screen (home page only)
const watermark = document.getElementById("angkor-watermark");
const hero = document.getElementById("hero");
if (watermark && hero && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    watermark.dataset.hide = String(entry.intersectionRatio > 0.35);
  }, { threshold: [0, 0.35, 1] }).observe(hero);
}
