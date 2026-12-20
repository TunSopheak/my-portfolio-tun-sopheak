// Vidū chat behaviour. Matching is in lib/vidu-match.ts, knowledge in lib/vidu.js.

import { match } from "../lib/vidu-match";

type Lang = "en" | "km";
type Link = { href: string; en: string; km: string };
type Answer = { en: string | string[]; km: string | string[]; link?: Link };
type Topic = Answer & { id: string; keys: string[]; phrases?: string[]; weight?: number; label?: { en: string; km: string } };
type Data = { topics: Topic[]; chips: { id: string; en: string; km: string }[]; fallback: Answer };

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
  el.textContent = text;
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
  const [{ text, link, near = [] }] = await Promise.all([work, new Promise((done) => setTimeout(done, 600))]);
  typing.remove();
  root.classList.remove("is-thinking");
  const el = bubble(text, "vidu", link, lang);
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

/** "Good morning / afternoon / evening" from the visitor's own clock. */
function welcome(): { en: string; km: string } {
  const hour = new Date().getHours();
  const [en, km] =
    hour >= 5 && hour < 12 ? ["Good morning", "អរុណសួស្តី"] : hour >= 12 && hour < 17 ? ["Good afternoon", "ទិវាសួស្តី"] : ["Good evening", "សាយ័ណ្ហសួស្តី"];
  return {
    en: `${en}! 👋 Welcome. I'm Vidū, ask me anything about Sopheak.`,
    km: `${km}! 👋 សូមស្វាគមន៍។ ខ្ញុំ Vidū អាចសួរខ្ញុំអំពីសុភ័ក្ខបាន។`,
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
hello.addEventListener("click", () => setOpen(true));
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

// Welcome: Vidū pops up (CSS), then waves and says hello. Once per visit.
let greeted = false;
try {
  greeted = sessionStorage.getItem("vidu-greeted") === "1";
} catch { /* storage blocked: greet anyway */ }
if (!greeted) {
  const text = welcome();
  hello.querySelector('[data-l="en"]')!.textContent = text.en;
  hello.querySelector('[data-l="km"]')!.textContent = text.km;
  setTimeout(() => {
    if (isOpen() || document.hidden) return;
    showHello(true);
    mood("is-waving", 2000);
    try { sessionStorage.setItem("vidu-greeted", "1"); } catch { /* ignore */ }
    setTimeout(() => showHello(false), 9000);
  }, 1800);
}
