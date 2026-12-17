// src/scripts/activity-helix.ts
// The activity cards stand on a 3D helix. Drag, swipe, arrow keys or a sideways wheel turn it,
// and it drifts slowly by itself. `position` is the card in front, it keeps counting so the turn never ends.

import { animate, motionValue } from "motion";

const MAX_STEP = 55;
const GAP = 1.0; // 1 = neighbour cards just touch, more = space between them
const RISE = 0.12;
const DRIFT = 0.15; // cards per second, the slow turn when nobody touches the helix
const RESUME = 3000; // ms to wait after the visitor, before it drifts again
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function startHelix(stage: HTMLElement): void {
  const ring = stage.querySelector<HTMLElement>("[data-ring]")!;
  const items = Array.from(ring.querySelectorAll<HTMLElement>("[data-activity]"));
  const cards = items.map((item) => item.querySelector<HTMLElement>("[data-card]")!);
  const count = items.length;
  const step = Math.min(360 / count, MAX_STEP);
  const position = motionValue(0);
  let radius = 0;
  let rise = 0;
  let pxPerCard = 200;
  let moving: { stop: () => void } | undefined;
  let shown = -1;
  let lastTouch = 0;
  let flickFrom = 0;

  const wrap = (n: number) => n - count * Math.round(n / count);
  const front = () => ((Math.round(position.get()) % count) + count) % count;
  const inDialog = (e: Event) => (e.target as Element).closest("dialog") !== null;

  function render(): void {
    const now = position.get();
    if (front() !== shown) {
      shown = front();
      cards.forEach((card, i) => (card.tabIndex = i === shown ? 0 : -1));
    }
    items.forEach((item, i) => {
      const away = wrap(i - now);
      const angle = away * step;
      const depth = (1 - Math.cos((angle * Math.PI) / 180)) / 2;
      // the card at the very back goes round to the other side: it fades out first, so it never jumps
      const edge = Math.min(Math.max((count / 2 - Math.abs(away)) * 2, 0), 1);

      item.style.transform = `translateY(${away * rise}px) translateZ(${-radius}px) rotateY(${angle}deg) translateZ(${radius}px)`;
      item.style.filter = depth > 0.01 ? `blur(${(depth * 6).toFixed(1)}px)` : "none";
      item.style.opacity = ((1 - depth * 0.6) * edge).toFixed(3);
      item.style.visibility = edge ? "visible" : "hidden";
    });
  }

  function measure(): void {
    const width = ring.offsetWidth;
    radius = (GAP * width) / (2 * Math.sin((step / 2) * (Math.PI / 180)));
    rise = width * RISE;
    pxPerCard = width * 0.55;
    stage.style.perspective = `${width * 4}px`;
    render();
  }

  function goTo(n: number): void {
    const target = Math.round(n);
    lastTouch = performance.now();
    moving?.stop();
    if (reduceMotion) position.set(target);
    else moving = animate(position, target, { type: "spring", visualDuration: 0.9, bounce: 0 });
  }

  position.on("change", render);
  new ResizeObserver(measure).observe(ring);
  measure();
  if (count < 2) {
    stage.style.cursor = "auto"; // one card only, nothing to turn
    return;
  }

  // Drag and swipe
  let pressed = false;
  let dragging = false;
  let afterDrag = false;
  let startX = 0;
  let startPosition = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocity = 0;

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || inDialog(e)) return;
    lastTouch = performance.now();
    moving?.stop();
    pressed = true;
    afterDrag = false;
    startX = lastX = e.clientX;
    startPosition = position.get();
    flickFrom = Math.round(startPosition);
    lastTime = performance.now();
    velocity = 0;
  });

  stage.addEventListener("pointermove", (e) => {
    if (!pressed) return;
    const dx = e.clientX - startX;
    if (!dragging && Math.abs(dx) > 6) {
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
    }
    if (!dragging) return;

    const now = performance.now();
    if (now > lastTime) velocity = velocity * 0.6 + ((lastX - e.clientX) / pxPerCard / ((now - lastTime) / 1000)) * 0.4;
    lastX = e.clientX;
    lastTime = now;
    position.set(startPosition - dx / pxPerCard);
  });

  function release(): void {
    pressed = false;
    if (!dragging) return;
    dragging = false;
    afterDrag = true;
    lastTouch = performance.now();
    stage.classList.remove("is-dragging");
    if (performance.now() - lastTime > 100) velocity = 0;

    if (reduceMotion) return goTo(position.get());
    moving = animate(position, position.get(), {
      type: "inertia",
      velocity,
      power: 0.5,
      timeConstant: 350,
      // a quick flick always moves at least one card
      modifyTarget: (target) => {
        const card = Math.round(target);
        return card === flickFrom && Math.abs(velocity) > 0.5 ? card + Math.sign(velocity) : card;
      },
    });
  }
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);

  // Click
  stage.addEventListener(
    "click",
    (e) => {
      if (inDialog(e)) return;
      if (afterDrag) {
        afterDrag = false;
        e.stopPropagation();
        return;
      }
      const index = items.indexOf((e.target as Element).closest<HTMLElement>("[data-activity]")!);
      if (index >= 0 && index !== front()) {
        e.stopPropagation();
        goTo(position.get() + wrap(index - position.get()));
      }
    },
    true,
  );

  // Sideways wheel and keyboard
  // A normal up-down wheel is left to the page, or the helix would never let go of the scroll.
  let wheelTimer = 0;
  stage.addEventListener(
    "wheel",
    (e) => {
      const sideways = e.shiftKey ? e.deltaY : e.deltaX;
      if (inDialog(e) || Math.abs(sideways) < Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      lastTouch = performance.now();
      moving?.stop();
      position.set(position.get() + sideways / 400);
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => goTo(position.get()), 120);
    },
    { passive: false },
  );

  stage.addEventListener("keydown", (e) => {
    if (inDialog(e)) return;
    if (e.key === "ArrowRight") goTo(position.get() + 1);
    if (e.key === "ArrowLeft") goTo(position.get() - 1);
  });

  // Slow drift
  if (reduceMotion) return;
  const mouse = window.matchMedia("(hover: hover)").matches; // on a phone :hover stays after a tap
  let onScreen = false;
  let running = false;
  let speed = 0;
  let before = 0;

  function drift(now: number): void {
    const seconds = Math.min((now - before) / 1000, 0.05);
    before = now;
    const busy =
      pressed ||
      document.hidden ||
      (mouse && stage.matches(":hover")) ||
      stage.querySelector("dialog[open]") !== null ||
      now - lastTouch < RESUME;
    speed += ((busy ? 0 : 1) - speed) * Math.min(seconds * 2.5, 1);
    if (speed > 0.001) position.set(position.get() + DRIFT * speed * seconds);

    if (onScreen) requestAnimationFrame(drift);
    else running = false;
  }

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen && !running) {
      running = true;
      before = performance.now();
      requestAnimationFrame(drift);
    }
  }).observe(stage);
}

document.querySelectorAll<HTMLElement>("[data-carousel]").forEach(startHelix);
