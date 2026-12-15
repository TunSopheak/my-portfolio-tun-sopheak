// src/scripts/particle-sphere.ts
// A slowly turning sphere of bold Khmer letters (ក to អ) behind the profile photo in the hero
// (<canvas data-sphere>). Drawn with canvas 2D, no library. Each letter is drawn once into a tiny
// picture and copied many times, so it stays fast. Letters in front are bigger and brighter,
// letters at the back are small and dim, which gives the depth. Colours follow the light / dark theme.
// It stops while the tab is hidden or the hero is off screen, and with "reduce motion"
// it draws one still picture.

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// six colours per theme, a steady gradient from the top of the sphere to the bottom (the colours never change while it turns).
// Dark: pale gold -> gold -> amber. Light: vivid amber -> orange, deep enough to stay clear on the bright photo.
// glow = soft light around each letter, haze = soft light behind the whole sphere.
const PALETTE = {
  dark: {
    colours: ["254,240,170", "253,224,71", "252,211,77", "251,191,36", "251,176,36", "245,158,11"],
    shine: "255,255,238",
    glow: "251,191,36",
    haze: ["251,191,36,0.20", "249,135,52,0.07"],
  },
  light: {
    colours: ["217,119,6", "202,95,6", "194,65,12", "217,100,10", "180,83,9", "194,75,12"],
    shine: "217,119,6",
    glow: "255,255,255",
    haze: ["255,250,240,0.75", "251,191,36,0.16"],
  },
};
const SHADES = 6;

// the 33 Khmer consonants, ក to អ
const LETTERS = "កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ".split("");

// the letter fills about 55% of its small picture, the rest is room for the glow
const GLYPH_SPACE = 1;
const GLYPH_FILL = 0.55;

type Dot = {
  x: number; y: number; z: number; color: number; letter: number;
  phase: number; speed: number; // own rhythm for the twinkle and breathing
  depth: number; sx: number; sy: number; size: number; alpha: number; // filled in every frame
};

/** gradient position: mostly by height on the sphere, with a little noise so it does not look striped */
const shade = (y: number) => Math.max(0, Math.min(SHADES - 1, Math.round(((y + 1) / 2) * 0.8 * (SHADES - 1) + Math.random() * 0.2 * (SHADES - 1))));
const rhythm = () => ({ phase: Math.random() * Math.PI * 2, speed: 0.6 + Math.random() * 0.8, depth: 0, sx: 0, sy: 0, size: 0, alpha: 0 });

/** Letters spread evenly over a sphere (Fibonacci spiral), plus a few loose ones around it.
 *  Along the spiral the letters run in order ក, ខ, គ … អ, then start again. */
function makeDots(count: number): Dot[] {
  const dots: Dot[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const a = i * golden;
    dots.push({ x: Math.cos(a) * ring, y, z: Math.sin(a) * ring, color: shade(y), letter: i % LETTERS.length, ...rhythm() });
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
      color: shade(y),
      letter: Math.floor(Math.random() * LETTERS.length),
      ...rhythm(),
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
  let haze = PALETTE.light.haze;
  let spin = Math.random() * Math.PI * 2; // turning around the vertical axis
  let tiltX = 0.35; // the sphere leans a little, like in the picture
  let aim = { x: 0, y: 0 }; // where the pointer wants the sphere to lean
  let lean = { x: 0, y: 0 };
  let last = 0;
  let clock = 0; // milliseconds of animation, drives the twinkle and the sweeping light
  let raf = 0;
  let visible = true;

  /** Draw every letter once, in every colour, into its own small canvas (bold, with a soft glow). */
  function buildSprites(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const side = Math.round(GLYPH_SPACE * 40 * dpr);
    const theme = PALETTE[root.classList.contains("dark") ? "dark" : "light"];
    haze = theme.haze;
    sprites = [...theme.colours, theme.shine].map((colour) =>
      LETTERS.map((letter) => {
        const sprite = document.createElement("canvas");
        sprite.width = sprite.height = side;
        const c = sprite.getContext("2d")!;
        c.font = `700 ${side * 0.55}px "Battambang", sans-serif`;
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
    const base = Math.max(0.8, radius / 220);

    ctx!.clearRect(0, 0, size, size);
    // soft light behind the sphere (also keeps the letters clear on a busy background)
    const glow = ctx!.createRadialGradient(centre, centre, 0, centre, centre, radius * 1.2);
    glow.addColorStop(0, `rgba(${haze[0]})`);
    glow.addColorStop(0.6, `rgba(${haze[1]})`);
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx!.fillStyle = glow;
    ctx!.fillRect(0, 0, size, size);

    for (const d of dots) {
      // gently breathing distance from the centre
      const breathe = 1 + 0.035 * Math.sin(clock * 0.0009 * d.speed + d.phase);
      // turn around Y, then lean around X
      const x1 = d.x * cosY + d.z * sinY;
      const z1 = -d.x * sinY + d.z * cosY;
      const y2 = d.y * cosP - z1 * sinP;
      const z2 = d.y * sinP + z1 * cosP;
      const depth = Math.max(0, Math.min(1, (z2 + 1) / 2)); // 0 = back, 1 = front
      const persp = 0.85 + 0.3 * depth; // a little perspective: the near side is a bit larger
      d.depth = depth;
      d.sx = centre + x1 * radius * breathe * persp;
      d.sy = centre + y2 * radius * breathe * persp;
      d.size = ((6 + 6 * depth) * base) / GLYPH_FILL;
      const twinkle = 0.78 + 0.22 * Math.sin(clock * 0.0021 * d.speed + d.phase);
      d.alpha = (0.25 + 0.75 * Math.pow(depth, 1.3)) * twinkle;
    }
    // far letters first, so the near ones are never hidden behind them
    dots.sort((a, b) => a.depth - b.depth);
    for (const d of dots) {
      ctx!.globalAlpha = d.alpha;
      ctx!.drawImage(sprites[d.color][d.letter], d.sx - d.size / 2, d.sy - d.size / 2, d.size, d.size);
    }
    ctx!.globalAlpha = 1;
  }

  function tick(now: number): void {
    const dt = Math.min(now - last, 50); // a long pause must not make the sphere jump
    last = now;
    clock += dt;
    spin += dt * 0.00014; // a calm turn, about one in 45 seconds
    lean.x += (aim.x - lean.x) * 0.035; // ease slowly towards the pointer
    lean.y += (aim.y - lean.y) * 0.035;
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
    // fewer, bigger letters read better than many tiny ones (and fewer again on phones)
    dots = makeDots(window.innerWidth < 640 ? 190 : 460);
    if (reduceMotion) draw();
    else start();
  }

  // lean a little towards the mouse (real mouse only)
  const hero = document.getElementById("hero");
  if (hero && finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", (event) => {
      const box = hero.getBoundingClientRect();
      aim = {
        x: ((event.clientX - box.left) / box.width - 0.5) * 0.5,
        y: ((event.clientY - box.top) / box.height - 0.5) * 0.3,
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
  document.fonts.load('700 24px "Battambang"', LETTERS.join("")).then(() => {
    buildSprites();
    resize();
  });
}

document.querySelectorAll<HTMLCanvasElement>("canvas[data-sphere]").forEach(createSphere);
