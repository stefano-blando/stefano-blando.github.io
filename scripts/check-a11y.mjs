/**
 * Accessibility of the built site: Lighthouse's accessibility audit (axe-core)
 * on one page of each kind, in both themes, must score 100.
 *
 * Serves dist/ on a local port, launches headless Chrome twice (system light,
 * then forced dark: the theme script follows prefers-color-scheme when the
 * reader has not chosen), and prints each failing audit with its elements.
 * Performance is not gated: it varies with the machine; accessibility does not.
 *
 * Run after `npm run build`: node scripts/check-a11y.mjs [dist]   (exit 1 on any failure)
 * Chrome: found by chrome-launcher, or set CHROME_PATH (and CHROME_PORT, for a wrapper such as
 * a Flatpak whose dynamic debugging port chrome-launcher cannot read).
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';

const DIST = process.argv[2] ?? 'dist';
const PAGES = [
  '/', '/research/', '/research/world/', '/projects/', '/projects/climx-climate-emulator/',
  '/publications/', '/publications/island-model-smc/', '/talks/', '/about/', '/blog/',
  '/blog/mars-etaps-2026-presentation/', '/it/', '/it/about/', '/it/blog/', '/404.html',
];
const THEMES = { light: [], dark: ['--force-dark-mode'] };
const TYPES = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.pdf': 'application/pdf',
};

const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(DIST, path);
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'content-type': 'text/html' });
    res.end(await readFile(join(DIST, '404.html')).catch(() => 'not found'));
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;

// The theme this Chrome actually renders: without this, a flag that stops
// working would audit the light theme twice and report the dark one as clean.
async function renderedTheme(port) {
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?${origin}/`, { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok) => ws.addEventListener('open', ok));
  await new Promise((ok) => setTimeout(ok, 1500));
  const value = await new Promise((ok) => {
    ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id === 1) ok(m.result.result.value); });
    ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: 'document.documentElement.dataset.theme' } }));
  });
  ws.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${tab.id}`);
  return value;
}

let failed = 0;
for (const [i, [theme, flags]] of Object.entries(THEMES).entries()) {
  const port = Number(process.env.CHROME_PORT) ? Number(process.env.CHROME_PORT) + i : undefined;
  const chrome = await launch({ chromeFlags: ['--headless=new', '--no-first-run', ...flags], port });
  try {
    const seen = await renderedTheme(chrome.port);
    if (seen !== theme) throw new Error(`Chrome rendered the ${seen} theme where ${theme} was expected`);
    for (const page of PAGES) {
      const { lhr } = await lighthouse(`${origin}${page}`, {
        port: chrome.port, onlyCategories: ['accessibility'], logLevel: 'error', output: 'json',
      });
      const score = Math.round(lhr.categories.accessibility.score * 100);
      const bad = lhr.categories.accessibility.auditRefs
        .map((ref) => lhr.audits[ref.id])
        .filter((a) => a.score !== null && a.score < 1);
      console.log(`${theme.padEnd(5)} ${String(score).padStart(3)}  ${page}`);
      for (const a of bad) {
        console.log(`        ✗ ${a.id}: ${a.title}`);
        for (const item of (a.details?.items ?? []).slice(0, 5)) console.log(`            ${item.node?.selector ?? ''}`);
      }
      if (score < 100) failed++;
    }
  } finally {
    await chrome.kill();
  }
}
server.close();
console.log(failed ? `\n${failed} page/theme pairs below 100` : `\n${PAGES.length} pages × 2 themes: accessibility 100`);
process.exit(failed ? 1 : 0);
