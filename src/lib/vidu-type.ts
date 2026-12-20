// Types text into an element like a terminal, one readable letter at a time.

/** A letter with everything attached to it: Khmer subscripts and vowels, joined emoji. */
const LETTERS = /.(?:\u17d2.|\u200d.|[\p{M}\ufe0f])*/gsu;

const running = new WeakMap<HTMLElement, number>();

export function typeText(el: HTMLElement, text: string, onDone?: () => void): void {
  cancelAnimationFrame(running.get(el) ?? 0);
  const letters = text.match(LETTERS) ?? [];
  // the untyped part is there but invisible, so the bubble has its final size from the start
  const done = document.createElement("span");
  const rest = document.createElement("span");
  rest.className = "vidu-rest";
  rest.textContent = text;
  el.replaceChildren(done, rest);

  const finish = () => {
    el.classList.remove("is-typing");
    done.textContent = text;
    rest.textContent = "";
    onDone?.();
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();

  el.classList.add("is-typing");
  const perLetter = Math.min(30, 1200 / letters.length); // long answers never take over 1.2s
  const start = performance.now();
  const step = (now: number) => {
    const count = Math.floor((now - start) / perLetter);
    if (count >= letters.length) return finish();
    done.textContent = letters.slice(0, count).join("");
    rest.textContent = letters.slice(count).join("");
    running.set(el, requestAnimationFrame(step));
  };
  running.set(el, requestAnimationFrame(step));
}
