import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * Dev-only diagnostic sink.
 *
 * Browser-side failures are invisible from the terminal, so the page posts its
 * errors here and they surface in the dev server output. Remove once the
 * prototype is stable.
 */
function diagnosticsSink() {
  return {
    name: 'universe-diagnostics',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__diag', (req, res) => {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          console.log(`\n===== BROWSER DIAG =====\n${body}\n========================\n`);
          res.statusCode = 204;
          res.end();
        });
      });
    },
  };
}

import fs from 'node:fs';
import path from 'node:path';

/**
 * Maps legacy Hugo URLs (which lived under `/en/` and had taxonomy/event routes)
 * to their current Astro destinations. In static output mode, Astro emits HTML
 * redirect stubs containing meta refresh and canonical links so GitHub Pages
 * answers crawlers with HTTP 200 rather than 404.
 */
function getLegacyRedirects() {
  const redirects = {
    '/en': '/',
    '/en/blog': '/blog/',
    '/en/experience': '/experience/',
    '/en/network': '/network/',
    '/en/projects': '/projects/',
    '/en/publications': '/publications/',
    '/en/research': '/research/',
    '/en/search': '/search/',
    '/en/events/compass-workshop': '/blog/compass-workshop-2026/',
    '/events/compass-workshop': '/blog/compass-workshop-2026/',
    '/it/events/compass-workshop': '/it/blog/compass-workshop-2026/',
    '/en/tags': '/',
    '/tags': '/',
    '/en/categories': '/',
    '/categories': '/',
    // The standalone apps (until 24 Dec 2026), now figures on their project pages.
    '/island-model-app': '/projects/island-model-smc/#interactive-explorer',
    '/pfse-app': '/projects/robust-portfolio-optimization/#interactive-explorer',
    '/multi-agent-orchestration-app': '/projects/multi-agent-orchestration/#interactive-explorer',
  };

  const pillars = ['agents', 'world', 'flows', 'rules', 'trust', 'purpose'];
  for (const pillar of pillars) {
    redirects[`/en/research/${pillar}`] = `/research/${pillar}/`;
  }

  // The four pillars before the six-pillar framing (29 Oct 2026), sent to
  // the pillar that took over most of their work.
  const retiredPillars = {
    'multi-agent': 'agents',
    'statistical-verification': 'trust',
    'robust-quant': 'trust',
    'text-analytics': 'flows',
  };
  for (const [old, current] of Object.entries(retiredPillars)) {
    redirects[`/research/${old}`] = `/research/${current}/`;
    redirects[`/en/research/${old}`] = `/research/${current}/`;
    redirects[`/it/research/${old}`] = `/it/research/${current}/`;
  }

  const collections = ['blog', 'projects', 'publications'];
  for (const collection of collections) {
    const dir = path.join(process.cwd(), 'src/content', collection);
    if (fs.existsSync(dir)) {
      const items = fs.readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name);
      for (const item of items) {
        redirects[`/en/${collection}/${item}`] = `/${collection}/${item}/`;
      }
    }
  }

  return redirects;
}

export default defineConfig({
  /*
   * Where the site will be served from. Every absolute URL the build emits —
   * canonical, Open Graph, sitemap, RSS — is resolved against this, so a wrong
   * value here is a wrong value in the metadata of every page.
   *
   * The default is GitHub Pages, where the site lives. SITE_URL overrides it,
   * so a build served anywhere else does not advertise the production URL as
   * its canonical.
   */
  site: process.env.SITE_URL ?? 'https://stefano-blando.github.io',
  output: 'static',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'auto' },
  integrations: [sitemap()],
  redirects: getLegacyRedirects(),
  /*
   * The browser floor Astro 5 built for (Vite 6's default). Vite 8 raised it
   * to Safari 16.4 and, among other things, minifies `max-width` media queries
   * into range syntax that Safari 15 ignores: phones still on iOS 15 would get
   * the desktop layout. Raise this deliberately, not as a side effect.
   */
  vite: {
    plugins: [diagnosticsSink()],
    build: {
      target: ['edge88', 'firefox78', 'chrome87', 'safari14'],
      cssTarget: ['edge88', 'firefox78', 'chrome87', 'safari14'],
    },
  },
});
