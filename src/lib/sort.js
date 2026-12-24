/**
 * Newest first, and the same order on every build and in every language.
 *
 * Entries that share a date fall back to their id: without that, their order
 * is whatever the content loader returned, which changed between Astro 5 and 7
 * and already differed between the English and Italian collections.
 */
export const byDateDesc = (a, b) => b.data.date - a.data.date || a.id.localeCompare(b.id);
