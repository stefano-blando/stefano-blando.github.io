/**
 * Covers, in both themes.
 *
 * Every bundle may carry `featured.png` (the dark cover) and, when the cover is
 * a generated figure, `featured-light.png` beside it (`npm run figures` writes
 * both from the same seed). Photos and slides have no light twin and show the
 * same in both themes.
 */
const dark = import.meta.glob('../content/*/*/featured.{png,jpg,jpeg,webp}', { eager: true });
const light = import.meta.glob('../content/*/*/featured-light.png', { eager: true });

const find = (set, collection, slug) =>
  Object.entries(set).find(([path]) => path.includes(`/content/${collection}/${slug}/`))?.[1]?.default;

/** `{ dark, light }` for one entry; either may be undefined. */
export function coverFor(collection, slug) {
  return { dark: find(dark, collection, slug), light: find(light, collection, slug) };
}
