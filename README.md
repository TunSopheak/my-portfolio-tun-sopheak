# Tun Sopheak — Portfolio

A bilingual (English / ខ្មែរ) developer portfolio built with Astro and Tailwind CSS.
Live: [tun-sopheak-portfolio.vercel.app](https://tun-sopheak-portfolio.vercel.app/)

## Features

- English / ខ្មែរ switch, dark / light mode, responsive and accessible
- Every list (projects, jobs, skills…) is plain data, so pages build themselves from it
- Vidū, a chat avatar that answers from built-in knowledge and asks Gemini for the rest
- Contact form with EmailJS, no backend needed
- Optional extras you can switch off: Vidū, the 3D sword in About, the night sky in the hero

## Quick start

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # production build
```

Copy `.env.example` to `.env` for the contact form and Vidū's AI answers. Both are optional while developing.

## Where to edit

| I want to change…                          | File                                  |
|--------------------------------------------|---------------------------------------|
| Name, site URL, images, extras on/off      | `src/data/site.js`                    |
| Email, CV, social links                    | `src/data/profile.js`                 |
| Projects, jobs, schools, skills, activities| `src/data/*.js`                       |
| Menu and section order                     | `src/data/nav.js`                     |
| Any visible text (EN + ខ្មែរ)              | `src/i18n/en.js` and `km.js`          |
| Colours, fonts, spacing                    | `src/styles/global.css`               |
| What Vidū knows                            | `src/data/vidu-training.js`           |

More detail and the list rules are in [`src/data/README.md`](src/data/README.md).

## Make it your own

1. Clone it and run `npm install`.
2. Fill in `src/data/site.js`, then `profile.js`.
3. Replace the pictures in `public/assets/images/` and the CV in `public/assets/files/`.
4. Rewrite the texts in `src/i18n/` and the lists in `src/data/`. Delete what you don't need, or set `show: false`.
5. Empty out `vidu-training.js` (or set `features.vidu` to `false`), then build.

## Structure

```text
src/
├── data/        content and settings (edit here)
├── i18n/        texts in both languages
├── sections/    one file per home-page section
├── components/  shared pieces (header, cards, form, Vidū…)
├── layouts/     page shell, SEO, theme and language start-up
├── pages/       home, project pages, Vidū API route
├── scripts/     browser code (language, motion, 3D scenes, Vidū)
├── lib/         small helpers
└── styles/      global.css
public/assets/   images, icons, CV
```

## Environment variables

| Name                                     | For                              |
|------------------------------------------|----------------------------------|
| `PUBLIC_EMAILJS_SERVICE_ID`, `_TEMPLATE_ID`, `_PUBLIC_KEY` | Contact form (EmailJS) |
| `GEMINI_API_KEY`                         | Vidū AI answers (server only)    |
| `GEMINI_MODEL`                           | Optional model override          |

## Deploy

Push to GitHub and import the repo in Vercel. Add the variables above in Project Settings → Environment Variables. Every push to `main` deploys automatically.

## License

[MIT](LICENSE)
