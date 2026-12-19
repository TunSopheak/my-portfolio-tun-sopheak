// Contact details used by the hero, contact section and footer.
// Change a link here and it updates everywhere.

import { visible } from "../lib/visible";

export const email = "sopheaktun.tsp@gmail.com";

export const cvFile = "/assets/files/Tun_Sopheak - Curriculum_Vitae - Full_Stack_Developer.pdf";
/** Picture of the CV shown in the viewer. Make a new one whenever the PDF changes. */
export const cvPreview = "/assets/images/cv-preview.jpg";

/** `label` is a product name and stays English; `labelKm` is set only when it needs Khmer.
 *  `featured` links also appear as icon buttons in the hero and contact section. */
export const socials = [
  { id: "github", label: "GitHub", href: "https://github.com/TunSopheak", icon: "github", featured: true },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/tun-sopheak", icon: "linkedin", featured: true },
  { id: "email", label: "Email", labelKm: "អ៊ីមែល", href: `mailto:${email}`, icon: "mail", featured: true },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/Mr.TunSopheak", icon: "facebook" },
  { id: "telegram", label: "Telegram", href: "https://t.me/TUN_SOPHEAK", icon: "telegram" },
];

/** The small badge on the About photo (owner can change the words here) */
export const photoBadge = { en: "Mr. Vidū", km: "Mr. Vidū" };

export const location = {
  en: "Phnom Penh, Cambodia",
  km: "ភ្នំពេញ ប្រទេសកម្ពុជា",
  href: "https://www.google.com/maps/search/Phnom+Penh,+Cambodia",
};

/** Footer "Tech Stack": same as the "Core Stack" on the GitHub profile */
export const footerTech = ["Java", "Spring Boot", "PostgreSQL", "Docker", "Git"];

/** Icon buttons shown in the hero and the contact section */
export const featuredSocials = visible(socials).filter((s) => s.featured);
