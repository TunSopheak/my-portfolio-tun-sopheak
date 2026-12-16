// src/scripts/activity-dialog.ts
// Click an activity card → its <dialog> opens and the photo flies from the card to its place in the dialog
// (and back when it closes). Uses the native <dialog>: Esc, focus and the dark backdrop come from the browser.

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
  const photo = root.querySelector<HTMLElement>("[data-dialog-photo]");
  const text = root.querySelector<HTMLElement>("[data-dialog-text]");
  if (!card || !dialog) return;

  function open(): void {
    dialog!.showModal();
    if (reduceMotion || !thumb || !photo || !text || !photo.clientWidth) return; // no photo (yet): nothing to fly
    const { x, y, scale } = photoOffset(thumb, photo);
    animate(photo, { x: [x, 0], y: [y, 0], scale: [scale, 1] }, spring);
    text.style.opacity = "1"; // closing fades the block out; show it again before the lines come in
    // the text block comes in line by line
    animate(Array.from(text.children), { opacity: [0, 1], y: [16, 0] }, { delay: stagger(0.07, { startDelay: 0.15 }), duration: 0.45 });
  }

  async function close(): Promise<void> {
    if (!reduceMotion && thumb && photo && text && photo.clientWidth) {
      const { x, y, scale } = photoOffset(thumb, photo);
      animate(text, { opacity: 0 }, { duration: 0.15 });
      await animate(photo, { x, y, scale }, { duration: 0.3, ease: "easeInOut" });
    }
    dialog!.close();
    // the photo goes back to rest for the next time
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
  // click on the dark area around the dialog
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  // Esc: use our own closing so the photo flies back too
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
});
