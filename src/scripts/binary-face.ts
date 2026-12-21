// The hero photo, scanned into 0s and 1s and back again, in a loop.
// The digits are not random: read row by row they are "TUN SOPHEAK " in 8-bit ASCII.

const NAME_BITS = Array.from("TUN SOPHEAK ", (c) => c.charCodeAt(0).toString(2).padStart(8, "0")).join("");
const COLS = 56; // 7 letters per row
const DETAIL = 112; // two blocks of picture under each digit, to keep the face sharp
const INK = "#6ff3e0";
const PAPER = [11, 9, 22];
const SWEEP = 2200; // one pass of the scan line
const HOLD = 1500; // how long the whole face stays before the next pass

const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-binary-face]");
const photo = canvas?.parentElement?.querySelector("img");
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Which cells are the plain studio wall: everything like the top and upper sides that touches the edge. */
function wall(data: Uint8ClampedArray, cols: number, rows: number): Uint8Array {
  const mask = new Uint8Array(cols * rows);
  const near = (a: number, b: number) =>
    Math.abs(data[a * 4] - data[b * 4]) + Math.abs(data[a * 4 + 1] - data[b * 4 + 1]) + Math.abs(data[a * 4 + 2] - data[b * 4 + 2]) < 22;
  const todo: [number, number][] = [];
  for (let x = 0; x < cols; x++) todo.push([x, x]);
  for (let y = 0; y < rows / 2; y++) todo.push([y * cols, y * cols], [y * cols + cols - 1, y * cols + cols - 1]);
  while (todo.length) {
    const [i, from] = todo.pop()!;
    if (mask[i] || !near(i, from)) continue;
    mask[i] = 1;
    const x = i % cols;
    if (x > 0) todo.push([i - 1, i]);
    if (x < cols - 1) todo.push([i + 1, i]);
    if (i >= cols) todo.push([i - cols, i]);
    if (i + cols < mask.length) todo.push([i + cols, i]);
  }
  return mask;
}

/** The photo as brightness values, cropped like object-fit: cover so it is the same picture. */
function read(img: HTMLImageElement, cols: number, rows: number) {
  const small = document.createElement("canvas");
  small.width = cols;
  small.height = rows;
  const ctx = small.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, cols, rows);
  const pixels = ctx.getImageData(0, 0, cols, rows);
  const { data } = pixels;
  const back = wall(data, cols, rows);
  const light = Array.from({ length: cols * rows }, (_, i) => (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255);
  const at = (x: number, y: number) => light[Math.max(0, Math.min(rows - 1, y)) * cols + Math.max(0, Math.min(cols - 1, x))];
  /** 0 to 1, sharpened so eyes, nose and mouth stand out. */
  const tone = (x: number, y: number) => {
    const edge = at(x, y) * 4 - at(x - 1, y) - at(x + 1, y) - at(x, y - 1) - at(x, y + 1);
    // a cell on the outline is half wall, which would draw a bright rim around the hair
    const rim = [x > 0 && back[y * cols + x - 1], x < cols - 1 && back[y * cols + x + 1], y > 0 && back[(y - 1) * cols + x]].some(Boolean);
    return Math.max(0, Math.min(1, (at(x, y) + edge * 0.7 - 0.08) / 0.78)) * (rim ? 0.45 : 1);
  };
  return { small, ctx, pixels, back, tone };
}

/** Draw the whole portrait once; the animation only reveals it. */
function paint(img: HTMLImageElement, size: number): HTMLCanvasElement {
  const art = document.createElement("canvas");
  art.width = art.height = size;
  const ctx = art.getContext("2d")!;

  // 1. the face in blocks of green, dark in the hair and eyes, mint on the skin
  const under = read(img, DETAIL, DETAIL);
  for (let i = 0; i < DETAIL * DETAIL; i++) {
    // hair and suit keep a faint glow, so the silhouette does not vanish into the wall
    const t = under.back[i] ? 0 : 0.12 + 0.88 * under.tone(i % DETAIL, Math.floor(i / DETAIL)) ** 1.5;
    const colour = under.back[i] ? PAPER : [8 + 112 * t * t, 22 + 198 * t, 24 + 150 * t];
    under.pixels.data.set([...colour, 255], i * 4);
  }
  under.ctx.putImageData(under.pixels, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(under.small, 0, 0, size, size);

  // 2. the digits, built from straight strokes on whole pixels so they stay sharp:
  //    0 is a tall box, 1 is a bar
  const cw = size / COLS;
  const rows = Math.round(size / (cw * 1.3));
  const ch = size / rows;
  const face = read(img, COLS, rows);
  const line = Math.max(1, Math.round(cw * 0.17));
  const w = Math.max(line * 3, Math.round(cw * 0.62));
  const h = Math.max(line * 4, Math.round(ch * 0.7));
  for (let i = 0; i < COLS * rows; i++) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    if (face.back[i]) continue;
    const t = face.tone(col, row);
    // a little variety, so the digits sparkle like a screen
    const luck = (i * 7919) % 11;
    ctx.fillStyle = t > 0.6 && luck < 6 ? "#eafff8" : t > 0.28 && luck < 8 ? "#19e6d8" : t > 0.28 ? "#8ff0cf" : "#0f6b66";
    const x = Math.round(col * cw + (cw - w) / 2);
    const y = Math.round(row * ch + (ch - h) / 2);
    if (NAME_BITS[i % NAME_BITS.length] === "1") {
      ctx.fillRect(x + Math.round((w - line) / 2), y, line, h);
    } else {
      ctx.fillRect(x, y, w, line);
      ctx.fillRect(x, y + h - line, w, line);
      ctx.fillRect(x, y, line, h);
      ctx.fillRect(x + w - line, y, line, h);
    }
  }
  return art;
}

function run(screen: HTMLCanvasElement, img: HTMLImageElement): void {
  const ctx = screen.getContext("2d")!;
  let art: HTMLCanvasElement | null = null;
  let frame = 0;

  const resize = () => {
    const size = Math.round(screen.clientWidth * Math.min(window.devicePixelRatio || 1, 3));
    if (!size || size === screen.width) return;
    screen.width = screen.height = size;
    art = paint(img, size);
  };

  // real face → the line turns it into digits → the next pass brings the face back
  let start = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (!art) return;
    start ||= now - HOLD + 800; // the first scan comes soon after the page opens
    const half = HOLD + SWEEP;
    const time = (now - start) % (half * 2);
    const toPhoto = time >= half;
    const p = Math.max(0, ((time % half) - HOLD) / SWEEP); // 0 while holding
    const size = screen.width;
    const line = p * size;

    // digits cover what the line has passed, or what it has not yet passed on the way back
    ctx.clearRect(0, 0, size, size);
    const from = toPhoto ? line : 0;
    const to = toPhoto ? size : line;
    if (to - from >= 1) ctx.drawImage(art, 0, from, size, to - from, 0, from, size, to - from);
    if (p === 0) return;

    const band = size * 0.14;
    const beam = ctx.createLinearGradient(0, line - band, 0, line);
    beam.addColorStop(0, "rgba(40,190,210,0)");
    beam.addColorStop(1, "rgba(40,190,210,0.45)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, line - band, size, band);
    ctx.fillStyle = INK;
    ctx.fillRect(0, line, size, Math.max(2, size / 160));
  };

  new ResizeObserver(resize).observe(screen);
  if (!still) {
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    }).observe(screen);
  }
  resize();
}

// With reduced motion or without scripts the photo simply stays as it is
if (canvas && photo) photo.decode().then(() => run(canvas, photo), () => {});
