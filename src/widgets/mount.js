/**
 * Loads each interactive figure when it comes near the viewport.
 *
 * Markdown places a widget with `<div data-widget="name" data-src="…"></div>`;
 * this finds them and imports the named module only then, so a page pays for
 * a figure's code when the reader is about to see it, and pages without one
 * pay nothing. A module that fails leaves no broken box behind.
 */
const REGISTRY = {
  'climx-dial': () => import('./climx-dial.js'),
  'island-model': () => import('./island-model.js'),
  'pfse': () => import('./pfse.js'),
  'orchestration': () => import('./orchestration.js'),
  'contagion': () => import('./contagion.js'),
  'crash-network': () => import('./crash-network.js'),
};

const nodes = document.querySelectorAll('[data-widget]');
if (nodes.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const load = REGISTRY[e.target.dataset.widget];
        if (!load) { e.target.hidden = true; continue; }
        load()
          .then((m) => m.mount(e.target))
          .then(() => { e.target.dataset.ready = ''; })
          .catch((err) => { console.error(err); e.target.hidden = true; });
      }
    },
    { rootMargin: '500px 0px' },
  );
  nodes.forEach((n) => io.observe(n));
}
