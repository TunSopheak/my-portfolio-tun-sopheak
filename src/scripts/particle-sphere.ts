// src/scripts/particle-sphere.ts
// A slowly turning sphere of small Khmer letters (ក to អ) behind the profile photo in the hero
// (<canvas data-sphere>). Drawn with canvas 2D, no library. Each letter is drawn once into a tiny
// picture and copied many times, so it stays fast. Letters in front are bigger and brighter,
// letters at the back are small and dim, which gives the depth. Colours follow the light / dark theme.
// It stops while the tab is hidden or the hero is off screen, and with "reduce motion"
// it draws one still picture.

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// four colours per theme, from the bright one to the deep one
const PALETTE = {
  dark: ["255,226,140", "251,191,36", "245,140,30", "234,88,12"],
  light: ["190,95,12", "180,83,9", "146,64,14", "120,53,15"],
};

// the 33 Khmer consonants, ក to អ
const LETTERS = "កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ".split("");

type Dot = { x: number; y: number; z: number; color: number; letter: number };

/** Letters spread evenly over a sphere (Fibonacci spiral), plus a few loose ones around it.
 *  Along the spiral the letters run in order ក, ខ, គ … អ, then start again. */
function makeDots(count: number): Dot[] {
  const dots: Dot[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const a = i * golden;
    dots.push({ x: Math.cos(a) * ring, y, z: Math.sin(a) * ring, color: Math.floor(Math.random() * 4), letter: i % LETTERS.length });
  }
  for (let i = 0; i < count * 0.12; i++) {
    const a = Math.random() * Math.PI * 2;
    const y = Math.random() * 2 - 1;
    const ring = Math.sqrt(1 - y * y);
    const far = 1.05 + Math.random() * 0.25;
    dots.push({
      x: Math.cos(a) * ring * far,
      y: y * far,
      z: Math.sin(a) * ring * far,
      color: Math.floor(Math.random() * 4),
      letter: Math.floor(Math.random() * LETTERS.length),
    });
  }
  return dots;
}

function createSphere(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let dots: Dot[] = [];
  let sprites: HTMLCanvasElement[][] = []; // sprites[colour][letter]
  let size = 0;
  let spin = Math.random() * Math.PI * 2; // turning around the vertical axis
  let tiltX = 0.35; // the sphere leans a little, like in the picture
  let aim = { x: 0, y: 0 }; // where the pointer wants the sphere to lean
  let lean = { x: 0, y: 0 };
  let last = 0;
  let raf = 0;
  let visible = true;

  /** Draw every letter once, in every colour, into its own small canvas. */
  function buildSprites(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const side = Math.round(28 * dpr);
    const palette = PALETTE[root.classList.contains("dark") ? "dark" : "light"];
    sprites = palette.map((colour) =>
      LETTERS.map((letter) => {
        const sprite = document.createElement("canvas");
        sprite.width = sprite.height = side;
        const c = sprite.getContext("2d")!;
        c.font = `500 ${side * 0.8}px "Kantumruy Pro", sans-serif`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = `rgb(${colour})`;
        c.fillText(letter, side / 2, side / 2);
        return sprite;
      }),
    );
  }

  function draw(): void {
    if (!sprites.length) return; // the font is still loading
    const radius = size * 0.357; // the sphere is 1 / 1.4 of the canvas
    const centre = size / 2;
    const yaw = spin + lean.x;
    const pitch = tiltX + lean.y;
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const base = Math.max(0.9, radius / 170);

    ctx!.clearRect(0, 0, size, size);
    for (const d of dots) {
      // turn around Y, then lean around X
      const x1 = d.x * cosY + d.z * sinY;
      const z1 = -d.x * sinY + d.z * cosY;
      const y2 = d.y * cosP - z1 * sinP;
      const z2 = d.y * sinP + z1 * cosP;
      const depth = Math.max(0, Math.min(1, (z2 + 1) / 2)); // 0 = back, 1 = front
      const letter = (5 + 6.5 * depth) * base; // size on screen in px
      ctx!.globalAlpha = 0.15 + 0.85 * Math.pow(depth, 1.5);
      ctx!.drawImage(sprites[d.color][d.letter], centre + x1 * radius - letter / 2, centre + y2 * radius - letter / 2, letter, letter);
    }
    ctx!.globalAlpha = 1;
  }

  function tick(now: number): void {
    const dt = Math.min(now - last, 50); // a long pause must not make the sphere jump
    last = now;
    spin += dt * 0.00018; // about one turn in 35 seconds
    lean.x += (aim.x - lean.x) * 0.06; // ease towards the pointer
    lean.y += (aim.y - lean.y) * 0.06;
    draw();
    raf = requestAnimationFrame(tick);
  }

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const start = () => {
    if (reduceMotion || raf || document.hidden || !visible || !size) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  function resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = canvas.clientWidth;
    if (!size) return stop();
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    // fewer letters on phones
    dots = makeDots(window.innerWidth < 640 ? 260 : 650);
    if (reduceMotion) draw();
    else start();
  }

  // lean a little towards the mouse (real mouse only)
  const hero = document.getElementById("hero");
  if (hero && finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", (event) => {
      const box = hero.getBoundingClientRect();
      aim = {
        x: ((event.clientX - box.left) / box.width - 0.5) * 0.8,
        y: ((event.clientY - box.top) / box.height - 0.5) * 0.5,
      };
    });
    hero.addEventListener("pointerleave", () => (aim = { x: 0, y: 0 }));
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  }).observe(canvas);
  // theme change: draw the letters again in the new colours (a running loop picks them up by itself)
  new MutationObserver(() => {
    buildSprites();
    if (reduceMotion) draw();
  }).observe(root, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  // wait for the Khmer font (it is only downloaded when a Khmer letter is used), then start
  document.fonts.load('600 24px "Kantumruy Pro"', LETTERS.join("")).then(() => {
    buildSprites();
    resize();
  });
}

document.querySelectorAll<HTMLCanvasElement>("canvas[data-sphere]").forEach(createSphere);
