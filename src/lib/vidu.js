// What Vidū knows. Built at build time from src/data and src/i18n, so editing the
// portfolio also updates the answers. No AI service and no API key.
// New ways of asking and small talk go in data/vidu-training.js.
// A new subject goes in `topics` below.
//
// topic = { id, keys: words to look for, en: answer, km: answer, link?: { href, en, km } }

import { t } from "../i18n";
import { visible } from "./visible";
import { email, cvFile, location, socials } from "../data/profile";
import { projects } from "../data/projects";
import { experience } from "../data/experience";
import { education } from "../data/education";
import { skillGroups } from "../data/skills";
import { activities } from "../data/activities";
import { achievements } from "../data/achievements";
import { facts, idleTips, phrases, robotTips, sectionTips, smallTalk } from "../data/vidu-training";

/** The English or Khmer value of a data field (Khmer falls back to English). */
const pick = (item, lang, field) => (lang === "km" && item.km?.[field]) || item[field];
const both = (make) => ({ en: make("en"), km: make("km") });
const list = (items) => items.map((line) => `• ${line}`).join("\n");
/** A spoken first line, then the list. */
const intro = (l, en, km, items) => `${l === "km" ? km : en}\n${list(items)}`;
const to = (id) => ({ href: `/#${id}`, ...both((l) => (l === "km" ? `មើលផ្នែក${t(`nav.${id}`).km}` : `Go to ${t(`nav.${id}`).en}`)) });

const jobs = visible(experience);
const schools = visible(education);
const work = visible(projects);
const groups = visible(skillGroups).map((g) => ({ ...g, items: visible(g.items) }));
const contacts = socials.filter((s) => s.id !== "email");

const topics = [
  {
    id: "vidu",
    weight: 2,
    keys: ["vidu", "vidū", "who are you", "your name", "are you ai", "are you a bot", "វិទូ", "អ្នកជានរណា", "អ្នកជាអ្នកណា", "ឈ្មោះអ្វី", "ឈ្មោះអី"],
    en: "I'm Vidū, Sopheak's avatar 🤖\n“Vidū” (វិទូ) comes from Pali and means one who knows: a learned, wise and skilful person. It is also Sopheak's nickname.",
    km: "ខ្ញុំឈ្មោះ Vidū ជាអវតាររបស់សុភ័ក្ខ 🤖\nពាក្យ «វិទូ» មកពីភាសាបាលី មានន័យថា អ្នកចេះដឹង ឬអ្នកប្រាជ្ញ ដែលឈ្លាសវៃ និងមានជំនាញ។ វាក៏ជាឈ្មោះក្រៅរបស់សុភ័ក្ខដែរ។",
  },
  {
    id: "about",
    keys: ["about", "who is", "introduce", "sopheak", "background", "អំពី", "ប្រវត្តិរូប", "ណែនាំខ្លួន", "សុភ័ក្ខ", "នរណា"],
    en: "TUN Sopheak is a 4th-year Computer Science student at RUPP, originally from Siem Reap and now living in Phnom Penh. Sopheak works on backend development with PHP and is moving to Java and Spring Boot.",
    km: "ទុន សុភ័ក្ខ ជានិស្សិតវិទ្យាសាស្ត្រកុំព្យូទ័រ ឆ្នាំទី 4 នៅ RUPP។ គាត់មកពីសៀមរាប ហើយឥឡូវរស់នៅភ្នំពេញ។ ការងារបច្ចុប្បន្នគឺផ្នែក Backend ដោយប្រើ PHP ហើយកំពុងរៀនបន្តទៅ Java និង Spring Boot។",
    link: to("about"),
  },
  {
    id: "goal",
    keys: ["goal", "future", "plan", "dream", "ambition", "គោលដៅ", "អនាគត", "គម្រោងអនាគត", "ក្តីស្រមៃ", "បំណង"],
    en: "Sopheak wants to go deeper into Java and Spring Boot, explore system design, microservices and cloud deployment, and learn Python for Data Science and Machine Learning.",
    km: "គាត់ចង់ពូកែ Java និង Spring Boot ឱ្យស៊ីជម្រៅ ហើយរៀនបន្ថែមពី System Design, Microservices និង Cloud។ ទន្ទឹមនឹងនោះ ក៏កំពុងរៀន Python ដើម្បីឈានទៅ Data Science និង Machine Learning ដែរ។ 🎯",
    link: to("about"),
  },
  {
    id: "skills",
    keys: ["skill", "tech", "stack", "programming", "language", "framework", "database", "tool", "ជំនាញ", "បច្ចេកវិទ្យា", "ភាសាសរសេរកូដ", "ចេះអ្វី"],
    ...both((l) => intro(l, "Here is what Sopheak works with:", "នេះជាជំនាញដែលសុភ័ក្ខចេះ 👇", groups.map((g) => `${g[l]}: ${g.items.map((s) => s.name).join(", ")}`))),
    link: to("skills"),
  },
  {
    id: "projects",
    keys: ["project", "projects", "portfolio work", "built", "made", "app", "គម្រោង", "ស្នាដៃ"],
    ...both((l) => intro(l, `There are ${work.length} projects so far:`, `គាត់មានគម្រោងចំនួន ${work.length} 🚀`, work.map((p) => `${pick(p, l, "title")} (${p.year})`))),
    link: to("projects"),
  },
  {
    id: "experience",
    keys: ["experience", "work", "job", "intern", "company", "career", "udaya", "បទពិសោធន៍", "ការងារ", "ធ្វើការ", "កម្មសិក្សា", "ក្រុមហ៊ុន"],
    ...both((l) => intro(l, "Work experience:", "បទពិសោធន៍ការងាររបស់គាត់ 💼", jobs.map((j) => `${pick(j, l, "role")} — ${j.company} (${pick(j, l, "period")})`))),
    link: to("experience"),
  },
  {
    id: "education",
    keys: ["education", "study", "studying", "university", "school", "rupp", "gpa", "degree", "ការសិក្សា", "រៀន", "សាកលវិទ្យាល័យ", "វិទ្យាល័យ", "សាលា", "និទ្ទេស"],
    ...both((l) => intro(l, "Sopheak's study path:", "ផ្លូវសិក្សារបស់គាត់ 🎓", schools.map((s) => `${pick(s, l, "title")} — ${pick(s, l, "school")} (${s.years})${s.active ? ` · ${pick(s, l, "tags").join(", ")}` : ""}`))),
    link: to("education"),
  },
  {
    id: "activities",
    keys: ["activity", "activities", "volunteer", "leadership", "council", "សកម្មភាព", "ស្ម័គ្រចិត្ត", "ក្រុមប្រឹក្សា", "ដឹកនាំ"],
    ...both((l) => intro(l, "Activities:", "សកម្មភាពដែលគាត់ធ្លាប់ចូលរួម 🤝", visible(activities).map((a) => `${pick(a, l, "title")} (${a.year})`))),
    link: to("activities"),
  },
  {
    id: "achievements",
    keys: ["achievement", "award", "certificate", "scholarship", "prize", "សមិទ្ធផល", "ពានរង្វាន់", "វិញ្ញាបនបត្រ", "អាហារូបករណ៍"],
    ...both((l) => intro(l, "Achievements:", "សមិទ្ធផលរបស់គាត់ 🏆", visible(achievements).map((a) => `${pick(a, l, "title")} (${a.year})`))),
    link: to("achievements"),
  },
  {
    id: "hire",
    keys: ["hire", "hiring", "available", "open to work", "freelance", "opportunity", "collaborate", "ជួល", "ជ្រើសរើស", "ទំនេរ", "ឱកាស", "សហការ"],
    en: "Yes! Sopheak is open to Java Spring Boot backend roles, freelance contracts and SaaS collaborations.",
    km: "បាទ/ចាស! សុភ័ក្ខកំពុងរកឱកាសការងារ Backend (Java Spring Boot) ការងារ Freelance និងសហការលើគម្រោង SaaS។",
    link: to("contact"),
  },
  {
    id: "contact",
    keys: ["contact", "email", "reach", "message", "phone", "telegram", "facebook", "github", "linkedin", "ទំនាក់ទំនង", "ទាក់ទង", "អ៊ីមែល", "លេខទូរសព្ទ", "ផ្ញើសារ"],
    ...both((l) => intro(l, "You can reach Sopheak here:", "អ្នកអាចទាក់ទងគាត់តាមនេះ 👇", [`${l === "km" ? "អ៊ីមែល" : "Email"}: ${email}`, ...contacts.map((s) => `${s.label}: ${s.href.replace("https://", "")}`)])),
    link: to("contact"),
  },
  {
    id: "location",
    keys: ["where", "live", "location", "from", "hometown", "city", "នៅឯណា", "នៅណា", "ស្រុកកំណើត", "រស់នៅ", "ទីតាំង"],
    en: `Sopheak is originally from Siem Reap and now lives in ${location.en}.`,
    km: `សុភ័ក្ខមកពីខេត្តសៀមរាប ហើយឥឡូវរស់នៅ${location.km}។`,
  },
  {
    id: "cv",
    keys: ["cv", "resume", "curriculum", "download", "ប្រវត្តិរូបសង្ខេប", "ទាញយក"],
    en: "Here is Sopheak's CV:",
    km: "នេះជា CV របស់សុភ័ក្ខ 📄",
    link: { href: cvFile, en: "Open CV (PDF)", km: "បើក CV (PDF)" },
  },
  // One topic per project, so asking by name gives its description
  ...work.map((p) => ({
    id: `project-${p.id}`,
    keys: [p.title.toLowerCase(), p.id],
    weight: 3,
    ...both((l) => `${pick(p, l, "title")} — ${pick(p, l, "description")}\n${p.tags.join(" · ")}`),
    link:
      p.status === "coming-soon"
        ? to("projects")
        : { href: `/projects/${p.id}`, en: "View project", km: "មើលគម្រោង" },
  })),
  // One topic per skill: "do you know Java?"
  ...groups.flatMap((g) =>
    g.items.map((s) => ({
      id: `skill-${s.icon}`,
      keys: [s.name.toLowerCase()],
      weight: 2,
      en: `Yes, ${s.name} is one of Sopheak's skills (${g.en}).`,
      km: `ចេះ! ${s.name} ជាជំនាញមួយរបស់សុភ័ក្ខ ក្នុងក្រុម ${g.km}។`,
      link: to("skills"),
    })),
  ),
];

/** The quick-question buttons under the chat */
const chips = [
  { id: "about", en: "About", km: "អំពី" },
  { id: "skills", en: "Skills", km: "ជំនាញ" },
  { id: "projects", en: "Projects", km: "គម្រោង" },
  { id: "experience", en: "Experience", km: "បទពិសោធន៍" },
  { id: "education", en: "Education", km: "ការសិក្សា" },
  { id: "cv", en: "CV", km: "CV" },
  { id: "contact", en: "Contact", km: "ទំនាក់ទំនង" },
];

const fallback = {
  en: `Hmm, I haven't learned that yet 😅 Try one of the buttons below, or ask Sopheak directly at ${email}.`,
  km: `អូ! រឿងនេះខ្ញុំមិនទាន់ដឹងទេ 😅 សាកចុចប៊ូតុងខាងក្រោម ឬសួរសុភ័ក្ខផ្ទាល់តាម ${email} ក៏បាន។`,
  link: to("contact"),
};

// short names for the "did you mean" buttons
const label = (id) => chips.find((c) => c.id === id);

export const vidu = {
  topics: [
    ...topics.map((topic) => ({ ...topic, phrases: phrases[topic.id], label: label(topic.id) })),
    ...facts.map((fact) => ({ ...fact, keys: fact.phrases.filter((p) => p.length > 5), weight: 1.5 })),
    // small talk has a low weight, so "hi, what are his skills" is answered about skills
    ...smallTalk.map((talk) => ({ ...talk, keys: talk.phrases.filter((p) => p.length > 2), weight: 0.4 })),
  ],
  // only offer a button when its list has something to show
  chips: chips.filter((c) => !({ projects: !work.length, experience: !jobs.length, education: !schools.length })[c.id]),
  fallback,
  tips: sectionTips,
  robot: robotTips,
  idle: idleTips,
};
