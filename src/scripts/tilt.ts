// src/scripts/tilt.ts
// 3D tilt for every [data-tilt] card (the activity cards): the card leans towards the mouse.
// Uses `motion`, already in the project, no extra library.
// Only for a real mouse. On touch screens and with "reduce motion" the cards stay still.

import { animate } from "motion";

const MAX_TILT = 6; // degrees at the very edge of the card
const spring = { type: "spring", stiffness: 150, damping: 18 } as const;

const canTilt =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canTilt) {
  document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width; // 0 (left) … 1 (right)
      const y = (event.clientY - box.top) / box.height; // 0 (top) … 1 (bottom)

      // pointer on the right edge → the right side goes away from you (rotateY positive)
      animate(card, { rotateY: (x - 0.5) * 2 * MAX_TILT, rotateX: (0.5 - y) * 2 * MAX_TILT }, spring);
    });

    card.addEventListener("pointerleave", () => animate(card, { rotateX: 0, rotateY: 0 }, spring));
  });
}
