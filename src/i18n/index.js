// Texts for both languages. en.js and km.js share the same keys.
//
// Add or change a text:
//   1. put the key in en.js and the same key in km.js
//   2. use it:  <T k="group.name" />   or in a script  const { en, km } = t("group.name")
//   An icon-only button:  <button {...aria("aria.close")}>
//
// A wrong key stops the build, so typos are caught early. A missing Khmer text falls back to English.

import en from "./en";
import km from "./km";

const read = (dict, key) => key.split(".").reduce((node, part) => node?.[part], dict);

export const has = (key) => read(en, key) !== undefined;

export function t(key) {
  const english = read(en, key);
  if (english === undefined) throw new Error(`i18n: no text for "${key}" in en.js`);
  return { en: english, km: read(km, key) ?? english };
}

/** Attributes for a button or link that only has an icon: spread it with {...aria("aria.close")} */
export function aria(key) {
  const text = t(key);
  return { "aria-label": text.en, "data-aria-en": text.en, "data-aria-km": text.km };
}
