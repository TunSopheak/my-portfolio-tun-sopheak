// Turns **phrase** into a highlighted <strong>. Used for the About paragraphs.
// The text comes from src/i18n, so it is not user input.

export const highlight = (text) => text.replace(/\*\*(.+?)\*\*/g, '<strong class="hl">$1</strong>');
