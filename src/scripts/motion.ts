// src/scripts/motion.ts
// All scroll and pointer animation, loaded once from BaseLayout. Uses the `motion` library.
//   • reveal: .reveal elements spring in when they scroll into view (a few at once are staggered)
//   • count-up: [data-count="12"] numbers count from 0 the first time they are seen
//   • hero: the solar system follows the mouse a little (the orbit itself never stops)
// Only transform and opacity are animated. With "reduce motion" nothing moves at all.

import { animate, inView, stagger } from "motion";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const spring = { type: "spring", stiffness: 60, damping: 20 } as const; // soft, no bounce

// ---------------------------------------------------------------
// Reveal on scroll
// ---------------------------------------------------------------
let batch: Element[] = [];

function reveal(el: Element): void {
  // elements that enter in the same frame (e.g. a row of cards) animate one after the other
  batch.push(el);
  if (batch.length > 1) return;
  requestAnimationFrame(() => {
    animate(batch, { opacity: [0, 1], y: [24, 0] }, { type: "spring", stiffness: 120, damping: 20, delay: stagger(0.08) });
    batch = [];
  });
}

// ---------------------------------------------------------------
// Count-up
// ---------------------------------------------------------------
function countUp(el: HTMLElement): void {
  const target = Number(el.dataset.count) || 0;
  animate(0, target, {
    duration: 0.9,
    ease: "easeOut",
    onUpdate: (value) => (el.textContent = String(Math.round(value))),
  });
}

// ---------------------------------------------------------------
// Hero: soft pointer parallax on the solar system
// ---------------------------------------------------------------
function heroParallax(): void {
  const hero = document.getElementById("hero");
  const solar = hero?.querySelector<HTMLElement>(".solar");
  // only for a real mouse; on touch screens it would just jump around
  if (!hero || !solar || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  hero.addEventListener("pointermove", (event) => {
    const box = hero.getBoundingClientRect();
    // -1 … 1 from the centre of the hero
    const dx = (event.clientX - box.left) / box.width - 0.5;
    const dy = (event.clientY - box.top) / box.height - 0.5;
    animate(solar, { x: dx * 14, y: dy * 14 }, spring);
  });
  hero.addEventListener("pointerleave", () => animate(solar, { x: 0, y: 0 }, spring));
}

if (!reduceMotion) {
  inView(".reveal", (el) => reveal(el), { margin: "0px 0px -8% 0px", amount: 0.08 });
  inView("[data-count]", (el) => countUp(el as HTMLElement), { amount: 0.4 });
  heroParallax();
}
