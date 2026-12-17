// src/data/activities.js
// Newest first. Every activity is a card on the 3D helix on the home page (no separate page).

/**
 * @typedef {import('./types').Activity} Activity
 * @type {Activity[]}
 */
export const activities = [
  {
    id: "student-council-president-2023",
    show: true,
    title: "President of the Youth Council at Svay Leu High School",
    description:
      "During Grade 12, I was chosen as President of the Youth Council at Svay Leu High School, representing the students, working with class presidents, vice presidents and teachers, and supporting school activities through leadership, teamwork, and active student participation.",
    year: "2023-2024",
    type: "Leadership & Volunteering",
    image: "/assets/images/activities/student-council/main.jpg",
    // images: [
    //   "/assets/images/activities/student-council/main.jpg",
    //   "/assets/images/activities/student-council/main.jpg",
    //   "/assets/images/activities/student-council/team.jpg",
    // ],
    tags: ["Leadership", "Youth Council", "Teamwork", "Communication"],
    km: {
      title: "ប្រធានក្រុមប្រឹក្សាយុវជន នៃវិទ្យាល័យស្វាយលើ",
      description:
        "កំឡុងពេលរៀនថ្នាក់ទី១២ ខ្ញុំត្រូវបានជ្រើសរើសជាប្រធានក្រុមប្រឹក្សាយុវជននៃវិទ្យាល័យស្វាយលើ ដោយតំណាងឱ្យសិស្សានុសិស្ស សម្របសម្រួលជាមួយប្រធាន អនុប្រធានថ្នាក់ និងលោកគ្រូអ្នកគ្រូ ព្រមទាំងគាំទ្រសកម្មភាពរបស់សាលា តាមរយៈភាពជាអ្នកដឹកនាំ ការធ្វើការជាក្រុម និងការចូលរួមយ៉ាងសកម្មរបស់សិស្ស។",
      type: "ភាពជាអ្នកដឹកនាំ និងការងារស្ម័គ្រចិត្ត",
      tags: ["ភាពជាអ្នកដឹកនាំ", "ក្រុមប្រឹក្សាយុវជន", "ការងារជាក្រុម", "ទំនាក់ទំនង"],
    },
  },
];
