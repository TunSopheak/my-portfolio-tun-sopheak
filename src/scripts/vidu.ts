// Vidū chat behaviour. Matching is in lib/vidu-match.ts, knowledge in lib/vidu.js.

import { match } from "../lib/vidu-match";
import { typeText } from "../lib/vidu-type";

type Lang = "en" | "km";
type Link = { href: string; en: string; km: string };
type Answer = { en: string | string[]; km: string | string[]; link?: Link };
type Topic = Answer & { id: string; keys: string[]; phrases?: string[]; weight?: number; label?: { en: string; km: string } };
type Text = { en: string; km: string };
type Lines = { en: string | string[]; km: string | string[] };
type Data = { topics: Topic[]; chips: (Text & { id: string })[]; fallback: Answer; tips: Record<string, Lines>; robot: { hover: Lines; reload: Lines }; idle: Record<string, Lines> };

const data: Data = JSON.parse(document.getElementById("vidu-data")!.textContent!);
const root = document.getElementById("vidu")!;
const panel = document.getElementById("vidu-panel")!;
const toggle = document.getElementById("vidu-toggle")!;
const hello = document.getElementById("vidu-hello")!;
const log = document.getElementById("vidu-log")!;
const form = document.getElementById("vidu-form") as HTMLFormElement;
const input = document.getElementById("vidu-input") as HTMLInputElement;

let busy = false; // one question at a time
let aiOff = false;
const history: { role: "user" | "model"; text: string }[] = [];

const uiLang = (): Lang => (document.documentElement.lang === "km" ? "km" : "en");

/** Khmer text gets a Khmer answer, an English sentence an English one, else the page language. */
function answerLang(question: string): Lang {
  if (/[\u1780-\u17ff]/.test(question)) return "km";
  return question.trim().split(/\s+/).length > 1 ? "en" : uiLang();
}

/** Several answers = pick one. */
const say = (value: string | string[]): string => (Array.isArray(value) ? value[Math.floor(Math.random() * value.length)] : value);

/** textContent only: what a visitor types is never treated as HTML. */
function bubble(text: string, from: "me" | "vidu", link?: Link, lang: Lang = uiLang()): HTMLElement {
  const el = document.createElement("div");
  el.className = `vidu-msg vidu-msg--${from}`;
  const words = document.createElement("span");
  words.className = "vidu-text";
  words.textContent = text;
  el.append(words);
  if (link) {
    const a = document.createElement("a");
    a.href = link.href;
    a.textContent = `${link[lang]} →`;
    if (link.href.endsWith(".pdf")) [a.target, a.rel] = ["_blank", "noopener"];
    el.append(a);
  }
  log.append(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

function mood(name: "is-thinking" | "is-waving", ms: number): void {
  root.classList.add(name);
  setTimeout(() => root.classList.remove(name), ms);
}

/** Buttons under a reply when Vidū only has a guess. */
function suggest(topics: Topic[], lang: Lang): void {
  const row = document.createElement("div");
  row.className = "vidu-suggest";
  for (const topic of topics) {
    if (!topic.label) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.viduAsk = topic.id;
    button.textContent = topic.label[lang];
    row.append(button);
  }
  if (!row.childElementCount) return;
  const title = document.createElement("span");
  title.textContent = lang === "km" ? "តើអ្នកចង់សួរពី៖" : "Did you mean:";
  row.prepend(title);
  log.append(row);
}

/** Shows the typing dots while `work` runs, then the answer it returns. */
async function reply(work: Promise<{ text: string; link?: Link; near?: Topic[] }>, lang: Lang): Promise<void> {
  busy = true;
  root.classList.add("is-thinking");
  const typing = bubble("", "vidu");
  typing.classList.add("vidu-typing");
  typing.append(...[0, 1, 2].map(() => document.createElement("i")));
  // a short pause even for instant answers, so it feels like a conversation
  const [{ text, link, near = [] }] = await Promise.all([work, new Promise((done) => setTimeout(done, 300))]);
  typing.remove();
  root.classList.remove("is-thinking");
  const el = bubble(text, "vidu", link, lang);
  typeText(el.querySelector<HTMLElement>(".vidu-text")!, text);
  suggest(near, lang);
  // show a long answer from its first line
  log.scrollTop = el.offsetTop - 12;
  busy = false;
}

/** The AI answer, or null when it is unavailable (no key, quota used up, offline…). */
async function askAI(question: string): Promise<string | null> {
  if (aiOff) return null;
  try {
    const response = await fetch("/api/vidu", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, history }),
      signal: AbortSignal.timeout(10000),
    });
    // no key or no server function at all: stop asking for the rest of this page
    if (response.status === 503 || response.status === 404) aiOff = true;
    if (!response.ok) return null;
    const { answer } = await response.json();
    return answer;
  } catch {
    return null;
  }
}

/** Keep the last few turns, so the AI understands follow-up questions. */
function remember(question: string, answer: string): void {
  history.push({ role: "user", text: question }, { role: "model", text: answer });
  history.splice(0, history.length - 6);
}

/** Built-in answers first; the AI only for what they can't handle, to save its quota. */
function ask(question: string): void {
  const lang = answerLang(question);
  const { sure, near, confident } = match(question, data.topics);
  const local = () => {
    const answer = sure ?? data.fallback;
    return { text: say(answer[lang]), link: answer.link, near };
  };
  bubble(question, "me");
  reply(
    (confident ? Promise.resolve(null) : askAI(question)).then((ai) => {
      const result = ai ? { text: ai, link: sure?.link } : local();
      remember(question, result.text);
      return result;
    }),
    lang,
  );
}

const isOpen = () => panel.dataset.open === "true";
const showHello = (show: boolean) => (hello.dataset.open = String(show));

// sessionStorage can be blocked: then Vidū simply forgets on reload
const recall = (key: string): string => {
  try { return sessionStorage.getItem(key) ?? ""; } catch { return ""; }
};
const keep = (key: string, value: string): void => {
  try { sessionStorage.setItem(key, value); } catch { /* ignore */ }
};

// How often and how long Vidū speaks on its own. Change the numbers here.
const WELCOME_STAYS = 5000; // ms on screen after it has finished typing
const TIP_STAYS = 3000;
const SCROLL_GAP = 20000; // at least this long between two tips while scrolling
const IDLE_WAIT = 20000; // quiet this long = comment on the section being read
/** Phones and tablets: little room, so Vidū only greets on load and then waits to be tapped. */
const onTouch = matchMedia("(max-width: 639px), (pointer: coarse)").matches;

let helloTimer = 0;
let helloTopic = ""; // what tapping the message asks about

/**
 * A small message beside the robot. Silent while the chat is open, and after the visitor
 * hushed it, unless they asked for it by pointing at the robot (`asked`).
 */
function notify(text: Lines, stays: number, topic = "", asked = false): boolean {
  if (isOpen() || document.hidden || (!asked && recall("vidu-hush"))) return false;
  clearTimeout(helloTimer);
  for (const lang of ["en", "km"] as const) {
    // the time on screen starts when the typing is done
    typeText(hello.querySelector<HTMLElement>(`[data-l="${lang}"]`)!, say(text[lang]), () => {
      clearTimeout(helloTimer);
      helloTimer = window.setTimeout(() => showHello(false), stays);
    });
  }
  helloTopic = topic;
  showHello(true);
  mood("is-waving", 2000);
  return true;
}

/** "Good morning / afternoon / evening" from the visitor's own clock. */
function welcome(): { en: string; km: string } {
  const hour = new Date().getHours();
  const [en, km] =
    hour >= 5 && hour < 12 ? ["Good morning", "អរុណសួស្ដី"] : hour >= 12 && hour < 17 ? ["Good afternoon", "ទិវាសួស្ដី"] : ["Good evening", "សាយ័ណ្ហសួស្ដី"];
  return {
    en: `${en}! 👋 Welcome. I'm Vidū, ask me anything about Sopheak.`,
    km: `${km}! 👋 សូមស្វាគមន៍។ ខ្ញុំឈ្មោះ Vidū ចង់ដឹងអ្វីអំពីសុភ័ក្ខ សួរខ្ញុំបានណា។`,
  };
}

function setOpen(open: boolean): void {
  panel.dataset.open = String(open);
  toggle.setAttribute("aria-expanded", String(open));
  root.classList.toggle("is-open", open);
  showHello(false);
  if (!open) return;
  if (!log.childElementCount) {
    bubble(welcome()[uiLang()], "vidu");
    mood("is-waving", 2000);
  }
  // on touch screens don't open the keyboard straight away
  (matchMedia("(pointer: fine)").matches ? input : panel).focus({ preventScroll: true });
}

function close(): void {
  setOpen(false);
  toggle.focus({ preventScroll: true });
}

toggle.addEventListener("click", () => setOpen(!isOpen()));
hello.querySelector(".vidu-hello-text")!.addEventListener("click", () => {
  setOpen(true);
  const topic = data.topics.find((t) => t.id === helloTopic);
  if (!topic || busy) return;
  const lang = uiLang();
  reply(Promise.resolve({ text: say(topic[lang]), link: topic.link }), lang);
});
hello.querySelector(".vidu-hush")!.addEventListener("click", (event) => {
  event.stopPropagation();
  keep("vidu-hush", "1");
  showHello(false);
});
root.addEventListener("click", (event) => {
  const target = event.target as Element;
  if (target.closest("[data-vidu-close]")) return close();
  const id = target.closest<HTMLElement>("[data-vidu-ask]")?.dataset.viduAsk;
  const chip = data.chips.find((c) => c.id === id);
  const topic = data.topics.find((t) => t.id === id);
  // the buttons have ready answers, so they don't use the AI quota
  if (chip && topic) {
    if (busy) return;
    const lang = uiLang();
    bubble(chip[lang], "me");
    reply(Promise.resolve({ text: say(topic[lang]), link: topic.link }), lang);
  }
  // on a phone the panel covers the page, so get out of the way after following a link
  else if (target.closest(".vidu-msg a") && matchMedia("(max-width: 639px)").matches) setOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isOpen()) close();
});
// a click or tap anywhere else closes the chat (scrolling the page does not)
document.addEventListener("click", (event) => {
  if (isOpen() && !event.composedPath().includes(root)) setOpen(false);
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question || busy) return;
  input.value = "";
  ask(question);
});

// Phones: keep the chat above the on-screen keyboard (iOS does not resize the page for it)
const view = window.visualViewport;
function fitKeyboard(): void {
  if (!view) return;
  root.style.setProperty("--vidu-vh", `${view.height}px`);
  root.style.setProperty("--vidu-kb", `${Math.max(0, window.innerHeight - view.height - view.offsetTop)}px`);
}
view?.addEventListener("resize", fitKeyboard);
view?.addEventListener("scroll", fitKeyboard);
fitKeyboard();

// Welcome: Vidū pops up (CSS), then says hello. A reload in the same tab gets a short line.
setTimeout(() => {
  if (!recall("vidu-greeted")) {
    if (notify(welcome(), WELCOME_STAYS)) keep("vidu-greeted", "1");
  } else notify(data.robot.reload, TIP_STAYS);
}, 700);

// When the visitor has been still for a while, look where they are and say something about it.
// Once per section, and only one message until they move again.
const idleTold = new Set<string>();
let idleTimer = 0;
function wakeUp(): void {
  // not while they are filling in the contact form
  if (document.activeElement?.matches("input, textarea")) return;
  const middle = window.innerHeight / 2;
  const id = Object.keys(data.idle).find((key) => {
    const box = document.getElementById(key)?.getBoundingClientRect();
    return box && box.top <= middle && box.bottom >= middle;
  });
  if (id && !idleTold.has(id) && notify(data.idle[id], TIP_STAYS + 1000, id === "hero" ? "" : id)) idleTold.add(id);
}
function waitForQuiet(): void {
  clearTimeout(idleTimer);
  idleTimer = window.setTimeout(wakeUp, IDLE_WAIT);
}
for (const type of ["scroll", "pointerdown", "pointermove", "keydown"]) {
  window.addEventListener(type, waitForQuiet, { passive: true });
}
waitForQuiet();

// scrolling on a phone puts the message away
if (onTouch) window.addEventListener("touchmove", () => showHello(false), { passive: true });

/** Everything below is for computers only. */
function reactToPage(): void {
  // Language switched: answer in the new one straight away
  document.addEventListener("langchange", () => {
    notify({ en: "Sure, English it is! 🇬🇧", km: "បានហើយ! ឥឡូវនិយាយខ្មែរវិញ 🇰🇭" }, TIP_STAYS);
  });

  // Pointing at the robot with a mouse
  toggle.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") notify(data.robot.hover, TIP_STAYS, "", true);
  });

  // Sections: one line each per visit, when picked in the menu or scrolled to
  let current = "hero";
  let quietUntil = Date.now() + 8000; // leaves the welcome alone
  let lastTip = 0;
  let dwell = 0;
  function tell(id: string): void {
    const told = recall("vidu-told").split(",");
    const tip = data.tips[id];
    if (!tip || told.includes(id) || !notify(tip, TIP_STAYS, id === "hero" ? "" : id)) return;
    lastTip = Date.now();
    keep("vidu-told", [...told, id].join(","));
  }

  document.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
    if (!link || root.contains(link) || link.pathname !== location.pathname) return;
    const id = link.hash.slice(1);
    if (!data.tips[id]) return;
    current = id;
    quietUntil = Date.now() + 1500; // don't comment on the sections passed on the way
    clearTimeout(dwell);
    tell(id);
  });

  const sections = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.target.id === current || Date.now() < quietUntil) continue;
        current = entry.target.id;
        clearTimeout(dwell);
        // only when the visitor stays there, and not soon after the last one
        dwell = window.setTimeout(() => {
          if (Date.now() - lastTip > SCROLL_GAP) tell(current);
        }, 900);
      }
    },
    { rootMargin: "-45% 0px -45% 0px" }, // the section crossing the middle of the screen
  );
  Object.keys(data.tips).forEach((id) => {
    const section = document.getElementById(id);
    if (section) sections.observe(section);
  });
}
if (!onTouch) reactToPage();

// The eyes follow the mouse a little
if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  let frame = 0;
  window.addEventListener("pointermove", ({ clientX, clientY }) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = toggle.getBoundingClientRect();
      const dx = clientX - (box.left + box.width / 2);
      const dy = clientY - (box.top + box.height / 2);
      const far = Math.max(Math.hypot(dx, dy), 200);
      root.style.setProperty("--look-x", `${(dx / far) * 4}px`);
      root.style.setProperty("--look-y", `${(dy / far) * 3}px`);
    });
  }, { passive: true });
}
