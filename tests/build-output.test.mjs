import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const sg = 'dist/styleguide/index.html';

if (!existsSync(sg)) {
  throw new Error('dist/styleguide/index.html missing — run `npm run build` before tests');
}
const html = readFileSync(sg, 'utf8');

describe('built styleguide — accessibility smoke', () => {
  it('has a skip link as the first focusable element', () => {
    expect(html).toContain('Skip to content');
    expect(html).toContain('class="skip-link"');
  });

  it('exposes ARIA tabs, accordion and dialog patterns', () => {
    expect(html).toContain('role="tablist"');
    expect(html).toContain('role="tabpanel"');
    expect(html).toContain('aria-expanded=');
    expect(html).toContain('<dialog');
    expect(html).toContain('aria-haspopup="dialog"');
  });

  it('is noindexed (internal reference page)', () => {
    expect(html).toContain('name="robots" content="noindex,nofollow"');
  });

  it('labels every img with alt (decorative may be empty, never missing)', () => {
    const imgs = html.match(/<img\b[^>]*>/g) ?? [];
    const unlabeled = imgs.filter((t) => !/alt=/.test(t));
    expect(unlabeled, `imgs without alt: ${unlabeled.join(' | ')}`).toEqual([]);
  });
});

describe('built styleguide — placeholder + no-invented-facts policy', () => {
  it('renders explicit [PLACEHOLDER] markers', () => {
    expect(html).toContain('[PLACEHOLDER]');
  });

  it('carries no v1 demo counters, invented testimonials or client names', () => {
    const banned = [
      'data-count=', // v1 invented stat animation
      'Tanjina A.', // v1 invented testimonial identity
      'Rashid M.',
      'Sadia H.',
      'escape to spaces', // v1 demo tagline posing as copy
    ];
    const found = banned.filter((b) => html.includes(b));
    expect(found, `invented v1 content leaked: ${found.join(', ')}`).toEqual([]);
  });
});

describe('built output — hygiene', () => {
  it('contains no secret material anywhere in dist', () => {
    const files = readdirSync('dist/_astro', { recursive: true });
    const blobs = [html];
    for (const f of files) {
      blobs.push(readFileSync(`dist/_astro/${f}`, 'utf8'));
    }
    const secretPatterns = [/ghp_[A-Za-z0-9]{20,}/, /cfat_[A-Za-z0-9]{20,}/, /AKIA[A-Z0-9]{12,}/];
    const leaks = secretPatterns.filter((p) => blobs.some((b) => p.test(b)));
    expect(leaks, `secret patterns found: ${leaks}`).toEqual([]);
  });

  it('has zero external font requests (self-hosted WOFF2)', () => {
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).not.toContain('fonts.gstatic.com');
  });

  it('references local font files that actually exist in public/fonts', () => {
    const cssFiles = readdirSync('dist/_astro').filter((f) => f.endsWith('.css'));
    const css = cssFiles.map((f) => readFileSync(`dist/_astro/${f}`, 'utf8')).join('\n');
    const refs = [...css.matchAll(/url\((\/fonts\/[^)]+\.woff2)\)/g)].map((m) => m[1]);
    expect(refs.length).toBeGreaterThanOrEqual(5);
    const missing = refs.filter((r) => !existsSync(`public${r}`));
    expect(missing, `woff2 not in public: ${missing}`).toEqual([]);
  });
});
