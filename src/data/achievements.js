/**
 * @typedef {import('./types').Achievement} Achievement
 * @type {Achievement[]}
 */
const list = [
  // Set show: true to put it on the site.
  {
    id: "childs-dream-scholarship",
    show: true,
    title: "Full Scholarship",
    description:
      "Awarded a full 4-year scholarship to pursue a Bachelor of Science in Computer Science at the Royal University of Phnom Penh (RUPP), funded by Child's Dream Cambodia Organisation.",
    year: "2023-2027",
    type: "Scholarship",
    image: "/assets/images/achievements/scholarship.jpg",
    // No certificate → hovering shows "Certificate Pending"
    tags: ["Scholarship", "Education", "RUPP"],
    km: {
      title: "អាហារូបករណ៍ថ្នាក់បរិញ្ញាបត្រ",
      description:
        "ទទួលបានអាហារូបករណ៍ពេញលេញរយៈពេល 4 ឆ្នាំ ដើម្បីបន្តការសិក្សាថ្នាក់បរិញ្ញាបត្រវិទ្យាសាស្ត្រកុំព្យូទ័រ នៅសាកលវិទ្យាល័យភូមិន្ទភ្នំពេញ (RUPP) ឧបត្ថម្ភដោយអង្គការសម្រេចសុបិនកុមារកម្ពុជា។",
      type: "អាហារូបករណ៍",
      tags: ["អាហារូបករណ៍", "ការសិក្សា", "RUPP"],
    },
  },
  {
    id: "video-competition-2026",
    show: true,
    title: "Video Competition Award",
    description:
      "Placed in the Top 3 in a video contest on scholarship opportunities hosted by Child's Dream Cambodia Organisation.",
    year: "2026",
    type: "Competition",
    image: "/assets/images/achievements/video-competition.png",
    certificate: "/assets/images/achievements/Video Competition.jpg",
    tags: ["Video", "Creativity", "Competition"],
    km: {
      title: "ពានរង្វាន់ប្រកួតវីដេអូ",
      description:
        "ទទួលបាន Top 3 ចំពោះការចូលរួមក្នុងការប្រកួតវីដេអូអំពីឱកាសអាហារូបករណ៍របស់អង្គការសម្រេចសុបិនកុមារកម្ពុជា។",
      type: "ការប្រកួត",
      tags: ["វីដេអូ", "ភាពច្នៃប្រឌិត", "ការប្រកួត"],
    },
  },
  {
    id: "student-council-president-2023",
    show: true,
    title: "President of Student Council",
    description:
      "President of the Student Council at Svay Leu High School. Coordinated with class monitors and supported student activities under the “Three Goods” movement (Good Child, Good Student, Good Friend).",
    year: "2022-2023",
    type: "Leadership & Recognition",
    image: "/assets/images/achievements/student_council.webp",
    certificate: "/assets/files/student-council-certificate.pdf",
    certificatePreview: "/assets/images/achievements/student-council-certificate.jpg",
    tags: ["Leadership", "Student Council", "Community"],
    km: {
      title: "ប្រធានក្រុមប្រឹក្សាយុវជន",
      description:
        "ត្រូវបានជ្រើសរើសជាប្រធានក្រុមប្រឹក្សាយុវជននៃវិទ្យាល័យស្វាយលើ ទទួលបន្ទុកដឹកនាំ និងសម្របសម្រួលការងារជាមួយប្រធានថ្នាក់ ព្រមទាំងចូលរួមរៀបចំ និងគាំទ្រសកម្មភាពសិស្សនានា។ ក្រោមចលនា “៣ ល្អ” (កូនល្អ សិស្សល្អ មិត្តល្អ) បានលើកទឹកចិត្តសិស្សានុសិស្សឱ្យខិតខំសិក្សា គោរពវិន័យ និងចេះជួយគ្នាទៅវិញទៅមក។",
      type: "ភាពជាអ្នកដឹកនាំ និងការទទួលស្គាល់",
      tags: ["ភាពជាអ្នកដឹកនាំ", "ក្រុមប្រឹក្សាសិស្ស", "សហគមន៍"],
    },
  },
];

// Newest first, by the starting year ("2023-2027" counts as 2023).
export const achievements = [...list].sort((a, b) => parseInt(b.year) - parseInt(a.year));
