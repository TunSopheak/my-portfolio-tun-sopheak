// src/lib/visible.js
// Any item in src/data can have `show: false`. It stays in the file, it is just not shown.

/**
 * Keep only the items that are not hidden.
 * The type comment keeps the item type, so the editor still knows what is in the list.
 * @template T
 * @param {T[]} [list]
 * @returns {T[]}
 */
export const visible = (list = []) => list.filter((item) => /** @type {{ show?: boolean }} */ (item).show !== false);
