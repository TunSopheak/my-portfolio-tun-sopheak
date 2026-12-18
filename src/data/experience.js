// Work experience, newest first. Last updated 18 Dec 2026.
// Change the numbers here only; the bullets below read from `figures`.
// `period` stays "Present" until the internship ends. No client or patient names on the site.

const figures = {
  tasks: "40+",
  sites: "10+",
};

/** @type {import('./types').Experience[]} */
export const experience = [
  {
    id: "udaya",
    active: true,
    badge: "Internship",
    role: "Backend Intern (EMR & CTR Team)",
    company: "UDAYA Technology",
    url: "https://www.udaya-tech.com/",
    logo: "/assets/images/udaya-logo.png",
    location: "Phnom Penh, Cambodia",
    period: "Sep 2026 – Present",
    schedule: "Full-time · Mon–Fri 8:00–17:30, Sat 8:00–12:00",
    highlights: [
      `Customize the EMR system to each client's requirements across ${figures.sites} clinics and laboratories (${figures.tasks} tasks completed so far)`,
      "Responsible for print forms such as medical reports, A4/A5 invoices, discharge/IPD forms, certificates, Echo and lab results, and report headers, footers and logos, built to match each client's format",
      "Develop OPD/IPD and billing features: prescriptions (edit, delete, repeat, print), OPD-to-IPD admission, SBAR, scan request form, vaccines, service packages and invoice/receipt discounts",
      "Fix bugs in live workflows, verify flows after changes (such as POS search and patient admission), review updated code and refactor complex logic",
      "Report daily tasks in the 8:30am team meeting and track work as Done / Pending / Todo",
    ],
    learning: "Learning Java Spring Boot to prepare for working on the next EMR version",
    tags: ["PHP", "CakePHP", "MySQL"],
    km: {
      badge: "កម្មសិក្សា",
      role: "និស្សិតកម្មសិក្សា Backend (ក្រុម EMR & CTR)",
      location: "ភ្នំពេញ ប្រទេសកម្ពុជា",
      period: "កញ្ញា 2026 – បច្ចុប្បន្ន",
      schedule: "ពេញម៉ោង · ច័ន្ទ–សុក្រ 8:00–17:30, សៅរ៍ 8:00–12:00",
      highlights: [
        `Customize ប្រព័ន្ធ EMR តាមតម្រូវការរបស់អតិថិជននីមួយៗ សម្រាប់គ្លីនិក និងមន្ទីរពិសោធន៍ ${figures.sites} កន្លែង (បានបញ្ចប់ ${figures.tasks} កិច្ចការរហូតមកដល់ពេលនេះ)`,
        "ទទួលខុសត្រូវលើទម្រង់បោះពុម្ព (print form) ដូចជា medical report, invoice A4/A5, discharge/IPD form, certificate, លទ្ធផល Echo និង Labo, header/footer និង logo របាយការណ៍ ឱ្យត្រូវតាមទម្រង់អតិថិជន",
        "អភិវឌ្ឍមុខងារក្នុង OPD/IPD និង billing៖ prescription (edit, delete, repeat, print), ការ admit អ្នកជំងឺ OPD ទៅ IPD, SBAR, Request scan form, vaccine, service package និង discount ក្នុង invoice/receipt",
        "ជួសជុល bug លើ workflow ពិតប្រាកដ ពិនិត្យលំហូរការងារ (ដូច POS search និងការ admit) ក្រោយកែ review កូដដែលបានកែ និង refactor កូដដែលស្មុគស្មាញ",
        "រាយការណ៍ការងារប្រចាំថ្ងៃក្នុង Daily meeting ម៉ោង 8:30 ព្រឹក ហើយតាមដានការងារដោយ Done / Pending / Todo",
      ],
      learning: "កំពុងរៀន Java Spring Boot ដើម្បីត្រៀមធ្វើការលើ EMR version ថ្មី",
    },
  },
];
