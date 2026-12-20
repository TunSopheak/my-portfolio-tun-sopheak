// Train Vidū here.
//
// phrases   → more ways people ask about a topic. Add the sentence that Vidū got wrong
//             to the right topic (topic ids are in src/lib/vidu.js).
// facts     → extra questions with their own answer. Only write things that are true.
// smallTalk → everyday chat. Several answers = Vidū picks one, so it does not repeat itself.
//
// Spelling does not have to be exact: Vidū also matches sentences that are close.
// ្ដ and ្ត (សួស្ដី / សួស្តី) are treated as the same.

export const phrases = {
  cv: ["send me his resume", "can i download the cv", "សុំ CV", "មាន CV អត់", "ផ្ញើ CV មក"],
  achievements: ["did he win anything", "any awards", "គាត់ធ្លាប់ឈ្នះរង្វាន់អត់", "ទទួលបានអាហារូបករណ៍អត់"],
  activities: ["volunteer work", "leadership experience", "គាត់ធ្លាប់ចូលរួមសកម្មភាពអី", "ធ្លាប់ធ្វើប្រធានអត់"],
  vidu: ["អ្នកជាអ្នកណា", "អ្នកជានរណា", "ឯងជាអ្នកណា", "វិទូជានរណា", "វិទូជាអ្នកណា", "វិទូមានន័យថាម៉េច", "ន័យរបស់វិទូ", "what does vidu mean", "who is vidu"],
  about: ["tell me about him", "tell me about yourself", "what do you know", "គាត់ជាអ្នកណា", "ប្រាប់ពីគាត់បន្តិច", "ចង់ស្គាល់គាត់", "tell me more about sopheak", "give me a summary", "introduce him", "who is the owner", "who made this portfolio", "ម្ចាស់គេហទំព័រជានរណា", "ណែនាំខ្លួនបន្តិច", "ប្រវត្តិរបស់គាត់", "សង្ខេបពីគាត់"],
  skills: ["what can he do", "what does he know", "what is he good at", "គាត់ចេះអ្វីខ្លះ", "គាត់ពូកែអ្វី", "ប្រើភាសាអី", "ចេះសរសេរកូដអី", "which programming languages", "what technologies does he use", "his strengths", "what tools does he use", "គាត់ចេះភាសាអ្វី", "គាត់ប្រើបច្ចេកវិទ្យាអី", "ចំណុចខ្លាំងរបស់គាត់", "គាត់មានសមត្ថភាពអី"],
  projects: ["what has he done", "show me his work", "គាត់ធ្លាប់ធ្វើអ្វី", "មានស្នាដៃអី", "សុំមើលការងារដែលធ្លាប់ធ្វើ", "show me the projects", "latest work", "best project", "what apps did he build", "មានគម្រោងអ្វីខ្លះ", "គាត់ធ្លាប់បង្កើតអី", "ស្នាដៃថ្មីៗ", "គាត់ធ្វើ website អីខ្លះ"],
  experience: ["where does he work", "current position", "គាត់ធ្វើការនៅណា", "គាត់ធ្វើអីសព្វថ្ងៃ", "មានបទពិសោធន៍អត់", "years of experience", "has he worked before", "internship", "which company", "គាត់ធ្វើការក្រុមហ៊ុនណា", "គាត់ធ្លាប់ធ្វើការអត់", "ការងារបច្ចុប្បន្ន", "តួនាទីអ្វី"],
  education: ["where does he study", "what is his major", "គាត់រៀននៅណា", "រៀនជំនាញអី", "រៀនឆ្នាំទីប៉ុន្មាន", "which university", "what is his gpa", "high school", "did he graduate", "គាត់រៀនសាលាណា", "និទ្ទេសប៉ុន្មាន", "គាត់រៀនចប់នៅ", "រៀនមុខវិជ្ជាអី"],
  location: ["where does he live", "where is he from", "គាត់នៅណា", "គាត់មកពីណា", "ស្រុកនៅណា"],
  contact: ["how to talk to him", "can i message him", "ចង់ជជែកជាមួយគាត់", "ទាក់ទងគាត់យ៉ាងម៉េច", "សុំលេខទំនាក់ទំនង", "give me his email", "his telegram", "his facebook", "social media", "សុំអ៊ីមែល", "សុំ telegram", "មានហ្វេសប៊ុកអត់", "ចង់ផ្ញើសារទៅគាត់"],
  hire: ["can he work for us", "are you looking for a job", "ចង់ឱ្យគាត់ធ្វើការជាមួយ", "គាត់រកការងារអត់", "មានការងារឱ្យធ្វើ", "is he looking for work", "can he do freelance", "គាត់ទទួលការងារ freelance អត់", "អាចជួលគាត់បានទេ"],
  goal: ["what does he want to be", "គាត់ចង់ក្លាយជាអ្វី", "ថ្ងៃមុខចង់ធ្វើអី"],
};

// Things Vidū knows that are not shown on the site (from the CV). The AI reads all of it.
export const background = [
  "Full 4-year scholarship (2023-2027) from Child's Dream Cambodia (អង្គការសម្រេចសុបិនកុមារកម្ពុជា).",
  "Training: CCNA Introduction to Networks, Cisco Networking Academy (August 2025).",
  "Training: Web Design Junior at ISTAD: HTML, CSS, Tailwind CSS, JavaScript (2025).",
  "Peer tutor for C programming at RUPP (September 2024): helped beginners with syntax, logic and debugging.",
  "Languages spoken: Khmer (native), English (good).",
  "Smart Classroom was a 10-member team project; Sopheak contributed to the backend (FastAPI, SQLAlchemy, SQLite).",
  "PhsarKhmer was a course team project; Sopheak worked on the responsive front-end pages.",
  "Relevant study areas: web development, database systems, software engineering, object-oriented programming.",
];

export const facts = [
  {
    id: "scholarship",
    phrases: ["which organization", "who gave the scholarship", "child's dream", "scholarship organization", "អង្គការណា", "អាហារូបករណ៍ពីណា", "អាហារូបករណ៍របស់អង្គការអ្វី", "ទទួលអាហារូបករណ៍ពីអ្នកណា", "អង្គការសម្រេចសុបិន"],
    en: "Sopheak has a full 4-year scholarship (2023–2027) from Child's Dream Cambodia to study Computer Science at RUPP.",
    km: "សុភ័ក្ខទទួលបានអាហារូបករណ៍ពេញលេញ 4 ឆ្នាំ (2023–2027) ពីអង្គការសម្រេចសុបិនកុមារកម្ពុជា (Child's Dream Cambodia) ដើម្បីសិក្សាវិទ្យាសាស្ត្រកុំព្យូទ័រ នៅ RUPP។",
  },
  {
    id: "training",
    phrases: ["any training", "certifications", "ccna", "istad", "short course", "វគ្គបណ្ដុះបណ្ដាល", "រៀនវគ្គខ្លីអត់", "មាន certificate អីខ្លះ"],
    en: "Besides university: CCNA Introduction to Networks (Cisco Networking Academy, 2025) and Web Design Junior at ISTAD (2025).",
    km: "ក្រៅពីសាកលវិទ្យាល័យ គាត់បានរៀន CCNA: Introduction to Networks (Cisco, 2025) និង Web Design Junior នៅ ISTAD (2025)។",
  },
  {
    id: "spoken",
    phrases: ["spoken languages", "does he speak english", "english level", "និយាយអង់គ្លេសបានអត់", "ចេះភាសាបរទេសអត់", "ភាសាអង់គ្លេស"],
    en: "Sopheak speaks Khmer (native) and English (good).",
    km: "សុភ័ក្ខនិយាយភាសាខ្មែរ (ភាសាកំណើត) និងភាសាអង់គ្លេស (កម្រិតល្អ)។",
  },
  {
    id: "tutor",
    phrases: ["has he taught", "tutor", "teaching experience", "គាត់ធ្លាប់បង្រៀនអត់", "បង្រៀនអី"],
    en: "Yes. In 2024 Sopheak was a peer tutor for C programming at RUPP, helping beginners with syntax, logic and debugging.",
    km: "ធ្លាប់បាទ។ ឆ្នាំ 2024 គាត់ជាអ្នកជួយបង្រៀន C Programming នៅ RUPP ដោយជួយនិស្សិតថ្មីផ្នែក syntax, logic និង debugging។",
  },
  {
    id: "name",
    phrases: ["what is his name", "full name", "his name", "គាត់ឈ្មោះអ្វី", "ម្ចាស់ឈ្មោះអី", "ឈ្មោះពេញ"],
    en: "The full name is TUN Sopheak (ទុន សុភ័ក្ខ), nickname Vidū.",
    km: "ឈ្មោះពេញគឺ ទុន សុភ័ក្ខ (TUN Sopheak) ឈ្មោះក្រៅ វិទូ។",
  },
  {
    id: "mobile",
    phrases: ["mobile app", "flutter app", "android app", "can he build mobile apps", "app ទូរសព្ទ", "កម្មវិធីទូរសព្ទ", "ធ្វើ app បានអត់"],
    en: "Yes! Sopheak works with Flutter and Dart. JulNow, a team rental app still in development, is built with Flutter and Spring Boot.",
    km: "បាទ! សុភ័ក្ខប្រើ Flutter និង Dart។ JulNow ជាកម្មវិធីជួលដែលកំពុងអភិវឌ្ឍជាក្រុម ដោយប្រើ Flutter និង Spring Boot។",
  },
  {
    id: "website",
    phrases: ["how was this website made", "who built this website", "what is this site built with", "គេហទំព័រនេះធ្វើពីអី", "អ្នកណាធ្វើ website នេះ", "វេបសាយនេះសរសេរដោយអី"],
    en: "Sopheak built this portfolio with Astro and Tailwind CSS. It is hosted on Vercel.",
    km: "សុភ័ក្ខបង្កើត portfolio នេះដោយ Astro និង Tailwind CSS ហើយដាក់ដំណើរការលើ Vercel។",
  },
  {
    id: "whyhire",
    phrases: ["why should we hire him", "why hire sopheak", "what makes him special", "ហេតុអ្វីគួរជ្រើសរើសគាត់", "គាត់ពិសេសត្រង់ណា"],
    en: "Sopheak has hands-on backend internship work on a real EMR system, a range of personal and team projects, and keeps learning: Java and Spring Boot now.",
    km: "សុភ័ក្ខមានបទពិសោធន៍កម្មសិក្សា Backend លើប្រព័ន្ធ EMR ពិតប្រាកដ មានគម្រោងផ្ទាល់ខ្លួន និងគម្រោងក្រុម ហើយបន្តរៀនជានិច្ច ជាពិសេស Java និង Spring Boot។",
  },
  {
    id: "cambodia",
    phrases: ["where is cambodia", "cambodia", "កម្ពុជានៅឯណា", "ប្រទេសកម្ពុជានៅឯណា", "ស្រុកខ្មែរនៅណា"],
    en: "Cambodia is in Southeast Asia 🇰🇭 It is Sopheak's homeland: born in Siem Reap, now living in Phnom Penh.",
    km: "ប្រទេសកម្ពុជាស្ថិតនៅអាស៊ីអាគ្នេយ៍ 🇰🇭 ជាទឹកដីកំណើតរបស់សុភ័ក្ខ ដែលមកពីសៀមរាប ហើយឥឡូវរស់នៅភ្នំពេញ។",
  },
  {
    id: "hobby",
    phrases: ["hobby", "hobbies", "what does he like", "favorite food", "favorite color", "ចំណូលចិត្ត", "គាត់ចូលចិត្តអ្វី", "ពេលទំនេរធ្វើអី"],
    en: "I haven't learned Sopheak's hobbies yet 😄 What I do know: Sopheak loves to keep learning. You can ask the rest directly.",
    km: "ចំណូលចិត្តរបស់សុភ័ក្ខ ខ្ញុំមិនទាន់បានរៀនទេ 😄 ដឹងតែថាគាត់ចូលចិត្តរៀនសូត្រឥតឈប់ឈរ។ អាចសួរគាត់ផ្ទាល់បានបាទ។",
  },
  {
    id: "offtopic",
    phrases: ["write code for me", "do my homework", "what is the weather", "tell me a joke", "សរសេរកូដឱ្យផង", "ធ្វើលំហាត់ឱ្យផង", "អាកាសធាតុថ្ងៃនេះ", "និយាយរឿងកំប្លែង"],
    en: "That's outside my job 😅 I'm here to tell you about Sopheak.",
    km: "រឿងនេះហួសពីតួនាទីខ្ញុំហើយ 😅 ខ្ញុំនៅទីនេះដើម្បីប្រាប់ពីសុភ័ក្ខបាទ។",
  },
];

export const smallTalk = [
  {
    id: "greet",
    phrases: ["hi", "hello", "hey", "yo", "helo", "halo", "សួស្តី", "ជម្រាបសួរ", "ជំរាបសួរ", "សួរស្ដី", "សួស្ដីបង", "ហាយ", "hello there", "hi vidu", "សួស្តីវិទូ", "ជម្រាបសួរបង", "សួស្តីបាទ", "សួស្តីចាស"],
    en: ["Hello! 👋 What would you like to know about Sopheak?", "Hi there! Great to see you. Ask me anything about Sopheak."],
    km: ["សួស្តីបាទ! 👋 ចង់ដឹងអ្វីពីសុភ័ក្ខ សួរខ្ញុំមក។", "ជម្រាបសួរ! រីករាយដែលបានជួបបាទ។ អាចសួរខ្ញុំពីសុភ័ក្ខបានណា។"],
  },
  {
    id: "morning",
    phrases: ["good morning", "good afternoon", "good evening", "អរុណសួស្តី", "ទិវាសួស្តី", "សាយ័ណ្ហសួស្តី"],
    en: ["And a good day to you! 😊 How can I help?"],
    km: ["សួស្តីបាទ សូមឱ្យថ្ងៃនេះជាថ្ងៃល្អ 😊 ចង់ដឹងអ្វីដែរ?"],
  },
  {
    id: "howareyou",
    phrases: ["how are you", "how are you doing", "whats up", "how is it going", "សុខសប្បាយទេ", "សុខសប្បាយជាទេ", "យ៉ាងម៉េចហើយ", "ធ្វើអីហ្នឹង", "ញ៉ាំបាយនៅ", "are you ok", "how is your day", "សុខទុក្ខយ៉ាងម៉េច", "សុខសប្បាយអត់"],
    en: ["I'm doing great, thanks for asking! 🤖✨ And you? Ask me anything about Sopheak."],
    km: ["ខ្ញុំសុខសប្បាយបាទ អរគុណដែលសួរ 🤖✨ ចុះអ្នកវិញ? មានអ្វីចង់ដឹងពីសុភ័ក្ខទេ?"],
  },
  {
    id: "help",
    phrases: ["help", "what can you do", "what can i ask", "ជួយផង", "អាចសួរអីបាន", "ចេះធ្វើអីខ្លះ", "ឯងចេះអី", "i need help", "what do you know", "មានអីអាចជួយ", "ខ្ញុំចង់សួរ", "សួរបានអត់"],
    en: ["I can tell you about Sopheak's skills, projects, study, work, goals, CV and contacts. Just ask, or tap a button below."],
    km: ["ខ្ញុំអាចប្រាប់ពីជំនាញ គម្រោង ការសិក្សា ការងារ គោលដៅ CV និងទំនាក់ទំនងរបស់សុភ័ក្ខ។ សួរមក ឬចុចប៊ូតុងខាងក្រោមបាទ។"],
  },
  {
    id: "praise",
    phrases: ["cool", "nice", "great", "awesome", "good job", "you are cute", "amazing", "ល្អណាស់", "ស្អាតណាស់", "ពូកែណាស់", "ឡូយ", "គួរឱ្យស្រឡាញ់", "i like it", "beautiful website", "ចូលចិត្តណាស់", "គេហទំព័រស្អាត", "អស្ចារ្យ"],
    en: ["Aw, thank you! 😄 Sopheak will be happy to hear that."],
    km: ["អរគុណច្រើនបាទ 😄 សុភ័ក្ខឮច្បាស់ជាសប្បាយចិត្ត។"],
  },
  {
    id: "laugh",
    phrases: ["haha", "hehe", "lol", "ហាហា", "ហិហិ", "អូខេ", "ok", "okay", "yes", "បាទ", "ចាស", "អូ"],
    en: ["😄 Anything else you'd like to know?"],
    km: ["😄 មានអ្វីចង់ដឹងទៀតទេបាទ?"],
  },
  {
    id: "thanks",
    phrases: ["thank you", "thanks", "thx", "អរគុណ", "អរគុណច្រើន", "thanks a lot", "អរគុណបាទ", "អរគុណចាស"],
    en: ["You're welcome! 🙏", "My pleasure! Ask me anytime."],
    km: ["មិនអីទេបាទ 🙏", "ដោយក្តីរីករាយបាទ! សួរមកពេលណាក៏បាន។"],
  },
  {
    id: "bye",
    phrases: ["bye", "goodbye", "see you", "good night", "លាហើយ", "ជួបគ្នាពេលក្រោយ", "រាត្រីសួស្តី", "see you later", "ទៅសិនហើយ", "បាយបាយ"],
    en: ["Goodbye! 👋 Thanks for visiting."],
    km: ["លាហើយបាទ 👋 អរគុណដែលបានចូលមើល។"],
  },
  {
    id: "private",
    phrases: ["how old are you", "what is his age", "is he single", "does he have a girlfriend", "salary", "អាយុប៉ុន្មាន", "មានសង្សារនៅ", "មានគ្រួសារនៅ", "ប្រាក់ខែប៉ុន្មាន", "his phone number", "is he married", "លេខទូរសព្ទគាត់", "រៀបការនៅ"],
    en: ["That one is for Sopheak to answer 😄 You can ask directly from the Contact section."],
    km: ["រឿងនេះទុកឱ្យសុភ័ក្ខឆ្លើយផ្ទាល់ល្អជាង 😄 អាចសួរតាមផ្នែកទំនាក់ទំនងបាទ។"],
  },
];
