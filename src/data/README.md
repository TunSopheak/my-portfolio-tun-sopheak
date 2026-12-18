# Where to edit

| I want to…                                   | Edit                                      |
|----------------------------------------------|-------------------------------------------|
| Change site words (hero, About, menu, titles, buttons) | `src/i18n/en.js` + `km.js` (same key in both) |
| Add / change a project                       | `projects.js`                             |
| Add / change a job                           | `experience.js`                           |
| Add / change a school                        | `education.js`                            |
| Add / change a skill                         | `skills.js` (SVG goes in `public/assets/icons/tech/`) |
| Add / change an activity or achievement      | `activities.js` / `achievements.js`       |
| Change links, email, CV, photo badge         | `profile.js`                              |
| Reorder or remove a home-page section        | `nav.js`                                  |
| Change the numbers in the About card         | `stats.js`                                |

## Rules for every list

- Newest first. Copy an existing object and change it.
- Write English in the main fields; put Khmer in the `km` block. A missing `km` field shows the English text.
- `show: false` on an object hides it without deleting it.
- A list with nothing to show disappears from the page and the menu by itself.
- Field names and types: `types.ts`.
