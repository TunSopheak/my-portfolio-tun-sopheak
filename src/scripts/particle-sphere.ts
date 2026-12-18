// Khmer letters round the hero photo (<canvas data-sphere>), drawn like an atom:
// three ellipses cross over the photo, and the skill logos ride along them like electrons.
// Hover (or tap on a phone) and the letters open out into rings round the photo, the logos
// go back to their round orbits; leave and everything returns to the atom.
// Each letter is drawn once to a small canvas and copied, so it stays fast.
// It stops when the tab is hidden or the hero is off screen.

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One colour per theme (letters) and the light behind them
const PALETTE = {
  dark: { ink: "252,211,77", haze: ["251,191,36,0.20", "249,135,52,0.07"] },
  light: { ink: "194,65,12", haze: ["255,250,240,0.75", "251,191,36,0.16"] },
};

// the 33 Khmer consonants, ក to អ
const LETTERS = "កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ".split("");

// the letter fills about 55% of its small picture, the rest is room for the glow
const GLYPH_FILL = 0.55;

// Sizes below are in "radius units": 1 = half of the solar box (the photo reaches about 0.7)
const ELLIPSE = { a: 1.28, b: 0.86 }; // long and short half-axis of each ellipse; the short one only just clears the photo (0.7) and a logo (0.13), so the logos never sit on the photo
const STEP = Math.PI / 3; // the ellipses are 60 degrees apart
const FLAT_RINGS = [0.9, 1.08, 1.26]; // the rings the letters open out into on hover
const LETTER_SPEED = 0.00035; // radians per millisecond along a ring (about 18 s for a lap)
const ATOM_SPEED = 0.00004; // the whole atom turns very slowly

type Dot = {
  k: number; // which ellipse / ring it is on
  a: number; // its angle along it
  letter: number;
  ta: number; // its angle on the flat ring
  delay: number; // leaves a little earlier or later on hover
  phase: number; speed: number; // own rhythm for the twinkle
  sx: number; sy: number; // screen position, filled in every frame
};

/** Rotation (cos, sin) of each ellipse. Worked out once per frame, not once per letter. */
const turns = FLAT_RINGS.map(() => ({ cos: 1, sin: 0 }));
function setTurns(clock: number): void {
  turns.forEach((turn, k) => {
    const tilt = k * STEP + clock * ATOM_SPEED;
    turn.cos = Math.cos(tilt);
    turn.sin = Math.sin(tilt);
  });
}

/** A point on ellipse k at angle `along`, as x, y in radius units (call setTurns first). */
function ellipsePoint(k: number, along: number): { x: number; y: number } {
  const ex = Math.cos(along) * ELLIPSE.a;
  const ey = Math.sin(along) * ELLIPSE.b;
  const { cos, sin } = turns[k];
  return { x: ex * cos - ey * sin, y: ex * sin + ey * cos };
}

/** Letters spread along the three ellipses, in order ក, ខ, គ … អ, then start again.
 *  Rings that are longer when flat get more letters, so the spacing stays the same after hover. */
function makeDots(count: number): Dot[] {
  const dots: Dot[] = [];
  const total = FLAT_RINGS.reduce((sum, r) => sum + r, 0);
  let n = 0;
  FLAT_RINGS.forEach((radius, k) => {
    const letters = Math.round((count * radius) / total);
    for (let i = 0; i < letters; i++, n++) {
      dots.push({
        k, a: (i / letters) * Math.PI * 2, letter: n % LETTERS.length,
        ta: (i / letters) * Math.PI * 2, delay: Math.random(),
        phase: Math.random() * Math.PI * 2, speed: 0.6 + Math.random() * 0.8, sx: 0, sy: 0,
      });
    }
  });
  return dots;
}

type Planet = { el: HTMLElement; k: number; start: number; outer: boolean; angle: number; width: number };

function createSphere(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const solar = canvas.closest<HTMLElement>(".solar");

  let dots: Dot[] = [];
  let sprites: HTMLCanvasElement[] = []; // sprites[letter]
  let hazeCanvas: HTMLCanvasElement | null = null; // the light behind the letters, drawn once
  let size = 0;
  let glyph = 0; // size of one letter on screen, in CSS pixels
  let dpr = 1;
  let last = 0;
  let clock = 0; // milliseconds of animation, drives the movement and the twinkle
  let raf = 0;
  let visible = true;
  let goal = 0; // 1 while the letters should open out into rings
  let morph = 0; // 0 = atom, 1 = rings

  // The logos: five of them share the three ellipses, one after another
  const planets: Planet[] = [...(solar?.querySelectorAll<HTMLElement>(".planet") ?? [])].map((el, i, all) => ({
    el,
    k: i % FLAT_RINGS.length,
    // Every logo uses the same position along its ellipse (or the opposite one, for the second logo on an ellipse).
    // Ellipses are 60 degrees apart, so two logos are then always at least half the long axis apart: they can never touch.
    start: Math.floor(i / FLAT_RINGS.length) * Math.PI,
    outer: !!el.closest(".orbit-ring--outer"),
    angle: (parseFloat(el.style.getPropertyValue("--a")) * Math.PI) / 180 || 0,
    width: 0, // measured when the size changes
  }));

  /** Draw every letter once, at the size it is shown (so it is copied without scaling), and the light behind them. */
  function buildSprites(): void {
    const side = Math.max(16, Math.round(glyph * dpr));
    const theme = PALETTE[root.classList.contains("dark") ? "dark" : "light"];
    sprites = LETTERS.map((letter) => {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = side;
      const c = sprite.getContext("2d")!;
      c.font = `700 ${side * GLYPH_FILL}px "Battambang", sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = `rgb(${theme.ink})`;
      c.fillText(letter, side / 2, side / 2);
      return sprite;
    });

    const unit = size * 0.357;
    hazeCanvas = document.createElement("canvas");
    hazeCanvas.width = hazeCanvas.height = Math.round(size * dpr);
    const h = hazeCanvas.getContext("2d")!;
    const glow = h.createRadialGradient(hazeCanvas.width / 2, hazeCanvas.width / 2, 0, hazeCanvas.width / 2, hazeCanvas.width / 2, unit * dpr * 1.2);
    glow.addColorStop(0, `rgba(${theme.haze[0]})`);
    glow.addColorStop(0.6, `rgba(${theme.haze[1]})`);
    glow.addColorStop(1, "rgba(255,255,255,0)");
    h.fillStyle = glow;
    h.fillRect(0, 0, hazeCanvas.width, hazeCanvas.width);
  }

  const ease = (t: number) => t * t * (3 - 2 * t);

  /** Move the logos: on their ellipse at rest, on their round orbit while the letters are in rings. */
  function placePlanets(unit: number): void {
    const phone = window.innerWidth < 640; // same breakpoint as the .solar sizes in global.css
    const e = ease(morph);
    const spots = planets.map((p) => {
      const along = p.start + clock * LETTER_SPEED;
      const onEllipse = ellipsePoint(p.k, along);
      const radius = (p.outer ? 0.66 : phone ? 0.48 : 0.46) * 2; // r-outer / r-inner of the CSS, in radius units
      const lap = p.angle + (clock / (p.outer ? 40000 : 22000)) * Math.PI * 2; // 40 s and 22 s like before
      return {
        x: (onEllipse.x + (Math.cos(lap) * radius - onEllipse.x) * e) * unit,
        y: (onEllipse.y + (Math.sin(lap) * radius - onEllipse.y) * e) * unit,
      };
    });
    // safety net while the logos travel between the ellipses and the round orbits
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const dx = spots[j].x - spots[i].x;
        const dy = spots[j].y - spots[i].y;
        const gap = Math.hypot(dx, dy) || 0.01;
        const need = (planets[i].width + planets[j].width) * 0.6;
        if (gap >= need) continue;
        const push = (need - gap) / 2;
        spots[i].x -= (dx / gap) * push;
        spots[i].y -= (dy / gap) * push;
        spots[j].x += (dx / gap) * push;
        spots[j].y += (dy / gap) * push;
      }
    }
    planets.forEach((p, i) => (p.el.style.transform = `translate3d(${spots[i].x.toFixed(1)}px, ${spots[i].y.toFixed(1)}px, 0)`));
  }

  function draw(): void {
    if (!sprites.length || !hazeCanvas) return; // the font is still loading
    const unit = size * 0.357; // canvas pixels per radius unit (the box is 1 / 1.4 of the canvas)
    const centre = size / 2;

    setTurns(clock);
    ctx!.clearRect(0, 0, size, size);
    ctx!.drawImage(hazeCanvas, 0, 0, size, size); // soft light behind the letters (also keeps them clear on a busy background)

    for (const d of dots) {
      const p = ellipsePoint(d.k, d.a + clock * LETTER_SPEED);
      let x = p.x, y = p.y;
      if (morph > 0.001) {
        // each letter leaves a little earlier or later, so the rings fill in like a wave
        const t = Math.max(0, Math.min(1, morph * 1.5 - d.delay * 0.5));
        const e = ease(t);
        const turn = d.ta + (d.k % 2 ? -1 : 1) * clock * LETTER_SPEED * 0.4; // neighbouring rings turn opposite ways
        x += (Math.cos(turn) * FLAT_RINGS[d.k] - x) * e;
        y += (Math.sin(turn) * FLAT_RINGS[d.k] - y) * e;
      }
      d.sx = centre + x * unit;
      d.sy = centre + y * unit;
    }
    for (const d of dots) {
      ctx!.globalAlpha = 0.8 * (0.78 + 0.22 * Math.sin(clock * 0.0021 * d.speed + d.phase));
      ctx!.drawImage(sprites[d.letter], d.sx - glyph / 2, d.sy - glyph / 2, glyph, glyph);
    }
    ctx!.globalAlpha = 1;
    placePlanets((solar?.clientWidth ?? 0) / 2); // CSS pixels per radius unit
  }

  function tick(now: number): void {
    const dt = Math.min(now - last, 50); // a long pause must not make the letters jump
    last = now;
    clock += dt;
    morph += (goal - morph) * (1 - Math.exp(-dt / 220));
    if (Math.abs(goal - morph) < 0.002) morph = goal;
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
    const phone = window.innerWidth < 640;
    dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2); // sharp enough, and lighter for a phone
    size = canvas.clientWidth;
    if (!size) return stop();
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    glyph = (9 * Math.max(0.8, (size * 0.357) / 220)) / GLYPH_FILL;
    planets.forEach((p) => (p.width = p.el.offsetWidth));
    // fewer, bigger letters read better than many tiny ones (and fewer again on phones)
    dots = makeDots(phone ? 120 : 300);
    buildSprites();
    if (reduceMotion) draw();
    else start();
  }

  // hover (mouse) or tap (phone): the letters open into rings; leaving, or a few seconds later on a phone, closes them
  if (solar && !reduceMotion) {
    solar.classList.add("is-atom"); // the logos are moved from here, not by the CSS animation
    let backTimer = 0;
    const show = (on: boolean) => {
      goal = on ? 1 : 0;
      start();
    };
    solar.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") show(true);
    });
    solar.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") show(false);
    });
    solar.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      window.clearTimeout(backTimer);
      show(goal === 0);
      if (goal === 1) backTimer = window.setTimeout(() => show(false), 4000);
    });
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  }).observe(canvas);
  // theme change: draw the letters again in the new colour (a running loop picks them up by itself)
  new MutationObserver(() => {
    if (size) buildSprites();
    if (reduceMotion) draw();
  }).observe(root, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  // wait for the Khmer font (it is only downloaded when a Khmer letter is used), then start
  document.fonts.load('700 24px "Battambang"', LETTERS.join("")).then(resize);
}

document.querySelectorAll<HTMLCanvasElement>("canvas[data-sphere]").forEach(createSphere);
