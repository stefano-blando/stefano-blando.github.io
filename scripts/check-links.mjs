/**
 * Every internal link and asset in the built site resolves.
 *
 * Reads the HTML in dist/ after `npm run build`; for each href/src that points
 * inside the site, checks the file exists (a path ending in / means its
 * index.html) and, for `#fragment` links, that the target page has that id.
 * External links are not fetched here: they fail for reasons that have
 * nothing to do with the site, and a deploy should not wait on them.
 *
 * Run: node scripts/check-links.mjs [dist]   (exit 1 on any broken link)
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname, posix } from 'node:path';

const DIST = process.argv[2] ?? 'dist';
const SITE = 'https://stefano-blando.github.io';

const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.html')) pages.push(path);
  }
})(DIST);

const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file)) {
    const html = readFileSync(file, 'utf8');
    ids.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return ids.get(file);
};

/** The file a site path is served from, or null. */
function target(path) {
  const clean = decodeURIComponent(path);
  const candidates = clean.endsWith('/')
    ? [join(DIST, clean, 'index.html')]
    : [join(DIST, clean), join(DIST, clean, 'index.html'), join(DIST, `${clean}.html`)];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
}

const broken = [];
let checked = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const here = '/' + relative(DIST, dirname(page)).split('\\').join('/') + '/';
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    let url = raw.replace(/&amp;/g, '&');
    if (url.startsWith(SITE)) url = url.slice(SITE.length) || '/';
    if (!url || /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/.test(url)) continue;
    const [pathPart, fragment] = url.split('#');
    const path = (pathPart.split('?')[0] || (fragment !== undefined ? '' : here));
    const resolved = path === '' ? here.replace(/^\/\//, '/') : path.startsWith('/') ? path : posix.normalize(posix.join(here, path));
    checked += 1;
    const file = path === '' ? page : target(resolved);
    if (!file) {
      broken.push(`${relative(DIST, page)}: ${attr}="${raw}" → missing`);
      continue;
    }
    if (fragment && file.endsWith('.html') && !idsOf(file).has(decodeURIComponent(fragment))) {
      broken.push(`${relative(DIST, page)}: ${attr}="${raw}" → no id "${fragment}"`);
    }
  }
}

console.log(`${pages.length} pages, ${checked} internal links checked, ${broken.length} broken`);
for (const line of broken) console.log(`  ${line}`);
process.exit(broken.length ? 1 : 0);
