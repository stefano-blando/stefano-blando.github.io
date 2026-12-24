/**
 * The CV on the site is the current polished CV.
 *
 * `public/uploads/resume.pdf` is a copy of `PROFILE/cv/polished/resume.pdf`
 * (cv/README.md). This fails when the two differ, or when the LaTeX source is
 * newer than its PDF (edited, not rebuilt). Local only: the CV folder is not
 * in this repository, so on CI the check says so and passes.
 *
 * Run: node scripts/check-cv.mjs   (CV_DIR=… to point elsewhere)
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';

const CV_DIR = resolve(process.env.CV_DIR ?? join(import.meta.dirname, '..', '..', 'cv', 'polished'));
const SITE_PDF = join(import.meta.dirname, '..', 'public', 'uploads', 'resume.pdf');
const SRC_PDF = join(CV_DIR, 'resume.pdf');
const SRC_TEX = join(CV_DIR, 'resume.tex');

if (!existsSync(SRC_PDF)) {
  console.log(`check-cv: ${SRC_PDF} not found, skipped (expected on CI)`);
  process.exit(0);
}
const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const problems = [];
if (existsSync(SRC_TEX) && statSync(SRC_TEX).mtimeMs > statSync(SRC_PDF).mtimeMs + 1000) {
  problems.push('resume.tex is newer than resume.pdf: rebuild it (latexmk -pdf resume.tex)');
}
if (hash(SRC_PDF) !== hash(SITE_PDF)) {
  problems.push(`public/uploads/resume.pdf differs from ${SRC_PDF}: cp it over`);
}
console.log(problems.length ? `check-cv: ${problems.length} problem(s)` : 'check-cv: site CV is the current polished CV');
for (const p of problems) console.log(`  ${p}`);
process.exit(problems.length ? 1 : 0);
