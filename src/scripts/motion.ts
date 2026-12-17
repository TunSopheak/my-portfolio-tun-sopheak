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

// Hero card: tilts a little towards the mouse, and the photo moves the other way.
// The movement itself is CSS (see .hero-text in global.css); here we only set the numbers.
function heroCardTilt(): void {
  const card = document.querySelector<HTMLElement>(".hero-text");
  if (!card || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  card.addEventListener("pointermove", (event) => {
    const box = card.getBoundingClientRect();
    const dx = (event.clientX - box.left) / box.width - 0.5; // -0.5 … 0.5
    const dy = (event.clientY - box.top) / box.height - 0.5;
    card.style.setProperty("--ry", `${dx * 6}deg`);
    card.style.setProperty("--rx", `${dy * -5}deg`);
    card.style.setProperty("--px", `${dx * -18}px`);
    card.style.setProperty("--py", `${dy * -10}px`);
  });
  card.addEventListener("pointerleave", () => {
    ["--ry", "--rx", "--px", "--py"].forEach((name) => card.style.removeProperty(name));
  });
}

if (!reduceMotion) {
  inView(".reveal", (el) => reveal(el), { margin: "0px 0px -8% 0px", amount: 0.08 });
  inView("[data-count]", (el) => countUp(el as HTMLElement), { amount: 0.4 });
  heroParallax();
  heroCardTilt();
}
