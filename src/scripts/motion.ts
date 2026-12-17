// Scroll and pointer animation: reveal on scroll, count-up numbers, hero parallax.
// Nothing moves when the user prefers reduced motion.

import { animate, inView, stagger } from "motion";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const spring = { type: "spring", stiffness: 60, damping: 20 } as const; // soft, no bounce

// Reveal on scroll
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

// Count-up
function countUp(el: HTMLElement): void {
  const target = Number(el.dataset.count) || 0;
  animate(0, target, {
    duration: 0.9,
    ease: "easeOut",
    onUpdate: (value) => (el.textContent = String(Math.round(value))),
  });
}

// About: paragraphs rise one by one, photo slides in from the right
function aboutIn(el: Element): void {
  animate(el.querySelectorAll(":scope > p"), { opacity: [0, 1], y: [20, 0] }, { duration: 0.6, ease: "easeOut", delay: stagger(0.15) });
  const photo = document.querySelector(".about-photo");
  if (photo) animate(photo, { opacity: [0, 1], x: [48, 0] }, { duration: 0.8, ease: "easeOut" });
}

// Hero: soft pointer parallax on the solar system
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
  inView(".about-text", aboutIn, { amount: 0.2 });
  heroParallax();
}
