// src/scripts/activity-dialog.ts
// Click an activity card: its <dialog> opens and the photo flies from the card into the dialog (and back on close).
// With more than one photo the dialog is a small gallery: arrows, dots and the arrow keys.

import { animate, stagger } from "motion";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const spring = { type: "spring", stiffness: 170, damping: 24 } as const;

/** Where the card photo is, compared with the photo in the dialog: how far to move and how much to shrink. */
function photoOffset(thumb: HTMLElement, photo: HTMLElement) {
  const a = thumb.getBoundingClientRect();
  const b = photo.getBoundingClientRect();
  return {
    x: a.left + a.width / 2 - (b.left + b.width / 2),
    y: a.top + a.height / 2 - (b.top + b.height / 2),
    scale: a.width / b.width,
  };
}

document.querySelectorAll<HTMLElement>("[data-activity]").forEach((root) => {
  const card = root.querySelector<HTMLElement>("[data-card]");
  const dialog = root.querySelector<HTMLDialogElement>("[data-dialog]");
  const thumb = root.querySelector<HTMLElement>("[data-thumb]");
  const photo = root.querySelector<HTMLImageElement>("[data-dialog-photo]");
  const glow = root.querySelector<HTMLImageElement>("[data-dialog-glow]");
  const text = root.querySelector<HTMLElement>("[data-dialog-text]");
  if (!card || !dialog) return;

  // Gallery
  const photos: string[] = JSON.parse(dialog.dataset.photos ?? "[]");
  const dots = dialog.querySelector<HTMLElement>("[data-dots]");
  const arrows = dialog.querySelectorAll<HTMLElement>("[data-prev], [data-next]");
  let current = 0;

  function drawDots(): void {
    dots?.replaceChildren(
      ...photos.map((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Photo ${i + 1}`);
        dot.className = `h-2 rounded-full transition-all ${i === current ? "w-5 bg-primary" : "w-2 bg-text-muted/50"}`;
        dot.addEventListener("click", () => show(i));
        return dot;
      }),
    );
    // one photo left (e.g. a file is missing): no arrows and dots
    [dots, ...arrows].forEach((el) => el && (el.hidden = photos.length < 2));
  }

  function show(index: number, fade = true): void {
    if (!photo || !glow) return;
    current = (index + photos.length) % photos.length;
    photo.src = glow.src = photos[current];
    drawDots();
    if (fade && !reduceMotion) animate(photo, { opacity: [0, 1] }, { duration: 0.25 });
  }

  // a photo that does not load is dropped from the gallery
  photo?.addEventListener("error", () => {
    if (photos.length < 2) return photo.remove();
    photos.splice(current, 1);
    show(current);
  });
  dialog.querySelector("[data-prev]")?.addEventListener("click", () => show(current - 1));
  dialog.querySelector("[data-next]")?.addEventListener("click", () => show(current + 1));
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
  drawDots();

  // a file that is missing must not get an arrow, so ask for it before the visitor does
  photos.slice(1).forEach(async (src) => {
    const found = await fetch(src, { method: "HEAD" }).then((res) => res.ok, () => false);
    if (found) return;
    photos.splice(photos.indexOf(src), 1);
    current = Math.min(current, photos.length - 1);
    drawDots();
  });

  function open(): void {
    if (current !== 0) show(0, false); // start with the main photo
    dialog!.showModal();
    if (reduceMotion || !thumb || !photo || !text || !photo.clientWidth) return;
    const { x, y, scale } = photoOffset(thumb, photo);
    animate(photo, { x: [x, 0], y: [y, 0], scale: [scale, 1] }, spring);
    text.style.opacity = "1";
    animate(Array.from(text.children), { opacity: [0, 1], y: [16, 0] }, { delay: stagger(0.07, { startDelay: 0.15 }), duration: 0.45 });
  }

  async function close(): Promise<void> {
    if (!reduceMotion && thumb && photo && text && photo.clientWidth) {
      const { x, y, scale } = photoOffset(thumb, photo);
      animate(text, { opacity: 0 }, { duration: 0.15 });
      await animate(photo, { x, y, scale }, { duration: 0.3, ease: "easeInOut" });
    }
    dialog!.close();
    if (photo) animate(photo, { x: 0, y: 0, scale: 1 }, { duration: 0 });
  }

  card.addEventListener("click", open);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  });

  dialog.querySelector("[data-close]")?.addEventListener("click", close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  // Esc closes the same way, so the photo flies back too
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
});
