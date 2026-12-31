import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const tokensCss = readFileSync('src/styles/tokens.css', 'utf8');

function token(name) {
  const m = tokensCss.match(new RegExp(`--${name}:\\s*([^;]+);`));
  return m?.[1]?.trim();
}

/* WCAG 2.x relative luminance + contrast ratio */
function luminance(hex) {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  const lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

describe('design tokens — structural integrity', () => {
  it('exposes every required token group', () => {
    const required = [
      'color-ink-900', 'color-linen-50', 'color-brass-500', 'color-sage-500',
      'font-display', 'font-ui', 'font-mono',
      'text-display-1', 'text-body', 'text-eyebrow',
      'radius-card', 'shadow-raise-2',
      'z-header', 'z-modal',
      'duration-fast', 'duration-base', 'duration-scene',
      'duration-loop-fast', 'duration-loop-slow',
      'ease-out-soft', 'ease-in-out',
    ];
    const missing = required.filter((t) => !token(t));
    expect(missing, `missing tokens: ${missing.join(', ')}`).toEqual([]);
  });

  it('durations form an ascending, millisecond-ordered scale', () => {
    const d = ['duration-micro', 'duration-fast', 'duration-base', 'duration-emphatic', 'duration-scene']
      .map((t) => parseInt(token(t), 10));
    expect(d).toEqual([...d].sort((a, b) => a - b));
    d.forEach((ms) => expect(ms).toBeGreaterThan(0));
  });

  it('z-index scale is strictly ascending', () => {
    const z = ['z-base', 'z-sticky', 'z-header', 'z-overlay', 'z-modal', 'z-toast']
      .map((t) => parseInt(token(t), 10));
    expect(z).toEqual([...z].sort((a, b) => a - b));
  });

  it('easings are valid cubic-bezier curves', () => {
    for (const e of ['ease-out-soft', 'ease-out', 'ease-in-out']) {
      const v = token(e);
      expect(v).toMatch(/^cubic-bezier\(\s*-?\d(\.\d+)?,\s*-?\d(\.\d+)?,\s*-?\d(\.\d+)?,\s*-?\d(\.\d+)?\s*\)$/);
    }
    expect(token('ease-linear')).toBe('linear');
  });

  it('motion contract honours prefers-reduced-motion with a real kill-switch', () => {
    expect(tokensCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(tokensCss).toMatch(/animation-duration:\s*0\.001ms\s*!important/);
  });
});

describe('design tokens — WCAG contrast (AA, against page bg ink-900)', () => {
  const bg = token('color-ink-900');

  const textPairs = [
    ['color-linen-50', 'primary text'],
    ['color-linen-100', 'headings alt'],
    ['color-linen-200', 'secondary text'],
    ['color-linen-300', 'muted text'],
    ['color-brass-300', 'highlight text'],
    ['color-brass-500', 'accent / links'],
    ['color-sage-500', 'verified badge text'],
    ['color-info-400', 'status text'],
    ['color-warning-400', 'status text'],
    ['color-danger-400', 'status / error text'],
  ];

  for (const [name, use] of textPairs) {
    it(`${name} (${use}) passes AA ≥ 4.5:1 on ink-900`, () => {
      const ratio = contrast(token(name), bg);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('primary button text passes AA on the brass gradient start (brass-500)', () => {
    const ratio = contrast(token('color-ink-900'), token('color-brass-500'));
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
