/**
 * The site's publications, the CV's BibTeX and ORCID list the same works.
 *
 * Compares titles (case, braces and punctuation ignored) across:
 *   - the site: `title:` of every src/content/publications/<slug>/index.md;
 *   - the CV: PROFILE/cv/publications.bib, the Better BibTeX export of the
 *     Zotero collection Profile/My work (local only; skipped when absent);
 *   - ORCID: the public works list of 0009-0007-0523-6855 (needs network;
 *     skipped with a note when unreachable).
 * Reports each title missing from a source. Exit 1 when any source that was
 * read disagrees with the site. A report, not a gate: ORCID and Zotero can
 * lag a new paper by days, so this is not in the deploy workflow.
 *
 * Run: node scripts/check-publications.mjs
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const ORCID = '0009-0007-0523-6855';
const BIB = process.env.PUBLICATIONS_BIB ?? join(ROOT, '..', 'cv', 'publications.bib');

const norm = (title) =>
  title.toLowerCase().replace(/[{}\\]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function siteTitles() {
  const dir = join(ROOT, 'src', 'content', 'publications');
  return readdirSync(dir)
    .filter((slug) => existsSync(join(dir, slug, 'index.md')))
    .map((slug) => {
      const front = readFileSync(join(dir, slug, 'index.md'), 'utf8').split('---')[1];
      const m = front.match(/^title:\s*(>-\n((?:\s{2}.*\n)+)|['"]?(.*?)['"]?\s*$)/m);
      const title = m[2] ? m[2].split('\n').map((l) => l.trim()).join(' ').trim() : m[3];
      return { slug, title };
    });
}

function bibTitles() {
  if (!existsSync(BIB)) return null;
  const text = readFileSync(BIB, 'utf8');
  return [...text.matchAll(/^\s*title\s*=\s*\{(.*)\},?\s*$/gim)].map((m) => m[1]);
}

async function orcidTitles() {
  try {
    const res = await fetch(`https://pub.orcid.org/v3.0/${ORCID}/works`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.group.map((g) => g['work-summary'][0].title.title.value);
  } catch (error) {
    console.log(`ORCID: not reachable (${error.message}), skipped`);
    return null;
  }
}

const site = siteTitles();
const siteSet = new Set(site.map((s) => norm(s.title)));
let disagreements = 0;

function compare(name, titles) {
  if (!titles) return;
  const theirs = new Set(titles.map(norm));
  const missingThere = site.filter((s) => !theirs.has(norm(s.title)));
  const missingHere = titles.filter((t) => !siteSet.has(norm(t)));
  console.log(`\n${name}: ${titles.length} works`);
  for (const s of missingThere) console.log(`  on the site, not in ${name}: ${s.title} (${s.slug})`);
  for (const t of missingHere) console.log(`  in ${name}, not on the site: ${t}`);
  if (!missingThere.length && !missingHere.length) console.log('  same titles as the site');
  disagreements += missingThere.length + missingHere.length;
}

console.log(`site: ${site.length} publications`);
compare('CV bib (Zotero My work)', bibTitles());
compare('ORCID', await orcidTitles());
process.exit(disagreements ? 1 : 0);
