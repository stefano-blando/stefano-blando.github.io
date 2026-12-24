import { byDateDesc } from '../lib/sort.js';
import { getCollection } from 'astro:content';
import { citationFor } from '../lib/citation.js';

/**
 * Every publication as one BibTeX file, newest first: the same entries the
 * pages offer one at a time (a bundled `cite.bib` verbatim, else generated
 * from the frontmatter). English only: a citation is not translated.
 */
const BIBS = import.meta.glob('../content/publications/*/cite.bib', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export async function GET() {
  const entries = (await getCollection('publications')).sort(byDateDesc);
  const body = entries
    .map((entry) => citationFor(entry.data, BIBS[`../content/publications/${entry.id}/cite.bib`] ?? null))
    .filter(Boolean)
    .map((cite) => cite.bibtex.trim())
    .join('\n\n');
  return new Response(`% Stefano Blando — publications (https://stefano-blando.github.io/publications/)\n\n${body}\n`, {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
}
