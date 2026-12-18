//
// Single source of truth for the Skills section (and the hero "solar system").
// To add a skill: append `{ name, icon }` to a group. The count badge is automatic.
//
// - `icon`  → file name (without .svg) inside /public/assets/icons/tech/
// - `mono`  → true for black-only logos that need inverting on dark backgrounds
// - `show`  → false hides a skill (or a whole group) but keeps it here

/**
 * @typedef {{ name: string, icon: string, mono?: boolean, show?: boolean }} Skill
 * @typedef {{ id: string, en: string, km: string, accent?: 'primary' | 'gold', items: Skill[], show?: boolean }} SkillGroup
 * @type {SkillGroup[]}
 */
export const skillGroups = [
  {
    id: "languages",
    en: "Programming Languages",
    km: "ភាសាសរសេរកូដ",
    items: [
      { name: "Java", icon: "java" },
      { name: "Python", icon: "python" },
      { name: "C", icon: "c" },
      { name: "C++", icon: "cplusplus" },
      { name: "C#", icon: "csharp" },
      { name: "PHP", icon: "php" },
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Dart", icon: "dart" },
    ],
  },
  {
    id: "backend",
    en: "Backend",
    km: "Backend",
    items: [
      { name: "Spring Boot", icon: "springboot" },
      { name: "CakePHP", icon: "cakephp" },
      { name: "Laravel", icon: "laravel" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "Node.js", icon: "nodejs" },
      { name: "REST APIs", icon: "rest-api" },
    ],
  },
  {
    id: "database",
    en: "Database",
    km: "មូលដ្ឋានទិន្នន័យ",
    items: [
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "MySQL", icon: "mysql" },
      { name: "SQL Server", icon: "microsoftsqlserver" },
      { name: "Prisma", icon: "prisma" },
    ],
  },
  {
    id: "frontend",
    en: "Frontend",
    km: "Frontend",
    items: [
      { name: "HTML", icon: "html5" },
      { name: "CSS", icon: "css3" },
      { name: "React", icon: "react" },
      { name: "Bootstrap", icon: "bootstrap" },
      { name: "Tailwind", icon: "tailwindcss" },
      { name: "Astro", icon: "astro" },
    ],
  },
  {
    id: "tools",
    en: "Tools",
    km: "ឧបករណ៍",
    items: [
      { name: "Git", icon: "git" },
      { name: "Docker", icon: "docker-v2" },
      { name: "GitHub", icon: "github", mono: true },
      { name: "Figma", icon: "figma" },
      { name: "VS Code", icon: "vscode" },
      { name: "Postman", icon: "postman" },
      { name: "Vercel", icon: "vercel", mono: true },
      { name: "Netlify", icon: "netlify" },
      { name: "Render", icon: "render", mono: true },
    ],
  },
  {
    id: "mobile",
    en: "Mobile",
    km: "កម្មវិធីទូរសព្ទ",
    items: [
      { name: "Flutter", icon: "flutter" },
    ],
  },
];

/**
 * Icons orbiting the profile photo in the hero: the "Core Stack" from the GitHub profile.
 * `ring` 0 = outer (slow), 1 = inner (fast). Angles are spread evenly per ring. Six logos fit the atom best (two on each ellipse).
 * `fit` makes a logo look the same size as the others: some drawings fill their box, some (the whale) are low and wide, so they get a number above 1.
 */
export const orbitSkills = [
  { name: "PostgreSQL", icon: "postgresql", ring: 0, fit: 1 },
  { name: "Git", icon: "git", ring: 0, fit: 0.96 },
  { name: "Docker", icon: "docker-v2", ring: 0, fit: 1.24 },
  { name: "Java", icon: "java", ring: 1, fit: 1.13 },
  { name: "Spring Boot", icon: "springboot", ring: 1, fit: 1 },
  { name: "Python", icon: "python", ring: 1, fit: 1.13 },
  // kept here in case it comes back (the atom fits six logos: two on each ellipse)
  { name: "Node.js", icon: "nodejs", ring: 1, show: false },
];
