// src/data/stats.js
// The numbers row in the About section.
//   value: text { en, km } is shown as it is.
//   from:  name of a list ("projects", "skills", "activities", "achievements"); the number is
//          counted from the data and counts up on screen. Add or hide an item and it updates.
//   show:  false hides the stat but keeps it here.

export const stats = [
  {
    id: "year",
    label: { en: "CS Student", km: "និស្សិត CS" },
    value: { en: "4th Year", km: "ឆ្នាំទី 4" },
  },
  {
    id: "projects",
    label: { en: "Projects", km: "គម្រោង" },
    from: "projects",
  },
  {
    id: "skills",
    label: { en: "Skills", km: "ជំនាញ" },
    from: "skills",
  },
  {
    id: "focus",
    label: { en: "Backend Focus", km: "ផ្តោតលើ Backend" },
    value: { en: "Java", km: "Java" },
  },
  // Only one item each today, so they are hidden. Set show: true when there are more.
  {
    id: "activities",
    label: { en: "Activities", km: "សកម្មភាព" },
    from: "activities",
    show: false,
  },
  {
    id: "achievements",
    label: { en: "Achievements", km: "សមិទ្ធផល" },
    from: "achievements",
    show: false,
  },
];
