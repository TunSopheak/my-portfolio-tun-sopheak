// src/lib/visible.js
// Any item in src/data can have `show: false`. It stays in the file, it is just not shown.

/** Keep only the items that are not hidden. */
export const visible = (list = []) => list.filter((item) => item.show !== false);
