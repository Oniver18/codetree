import { PanelsTopLeft } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './project.md?raw';

const html = d`
  <header class="site-header">
    <a class="logo" href="#">Copper Kettle</a>
    <nav class="nav">
      <a href="#menu">Menu</a>
      <a href="#visit">Visit</a>
      <a href="#order">Order</a>
    </nav>
  </header>

  <section class="hero">
    <h1>Coffee worth slowing down for</h1>
    <p>Small-batch roasts and fresh pastries on Harbor Street.</p>
    <a class="button" href="#order">Order ahead</a>
  </section>

  <section id="menu" class="menu">
    <h2>Menu</h2>
    <div class="menu-grid">
      <article class="item"><h3>Latte</h3><p>Espresso, steamed milk. $4.50</p></article>
      <article class="item"><h3>Mocha</h3><p>Latte with dark chocolate. $5.00</p></article>
      <article class="item"><h3>Cold brew</h3><p>Steeped 18 hours. $4.25</p></article>
      <article class="item"><h3>Chai</h3><p>Spiced black tea. $4.00</p></article>
      <article class="item"><h3>Croissant</h3><p>Butter, baked at dawn. $3.50</p></article>
      <article class="item"><h3>Banana bread</h3><p>Walnuts, brown sugar. $3.25</p></article>
    </div>
  </section>

  <footer class="site-footer">© Copper Kettle Café · 12 Harbor Street</footer>
`;

const part1 = d`
  body {
    margin: 0;
    background: #1b1613;
    color: #f3ebe3;
    font-family: system-ui, sans-serif;
    line-height: 1.6;
  }

  .site-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
  }

  .logo {
    color: #d97a3a;
    font-weight: 700;
    font-size: 1.25rem;
    text-decoration: none;
  }

  .nav {
    display: flex;
    gap: 20px;
  }

  .nav a {
    color: #f3ebe3;
    text-decoration: none;
  }

  .hero {
    padding: 64px 24px;
    text-align: center;
  }

  .hero h1 {
    font-size: 2.75rem;
    line-height: 1.1;
    margin: 0 0 12px;
  }

  .button {
    display: inline-block;
    margin-top: 16px;
    padding: 12px 22px;
    border-radius: 999px;
    background: #d97a3a;
    color: #fff;
    font-weight: 700;
    text-decoration: none;
  }
`;

const part2 = part1 + d`

  .menu {
    padding: 24px;
  }

  .menu-grid {
    display: grid;
    gap: 16px;
  }

  @media (min-width: 900px) {
    .menu-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .item {
    background: #2a2420;
    padding: 16px 18px;
    border-radius: 14px;
  }

  .item h3 {
    margin: 0 0 4px;
    color: #d97a3a;
  }

  .item p {
    margin: 0;
  }

  .site-footer {
    padding: 24px;
    text-align: center;
    color: #a89a8f;
  }
`;

/** Shared test: text contrast against the body background. */
const contrastTest = {
  name: 'Body text has at least 4.5:1 contrast with the background',
  run: (t: any) => {
    const parse = (c: string) => (c.match(/[\d.]+/g) || []).map(Number);
    const lum = (c: string) => {
      const [r, g, b] = parse(c).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const bg = t.css('body', 'background-color');
    const fg = t.css('body', 'color');
    const a = parse(bg)[3];
    t.assert(a === undefined || a > 0.9, 'Give `body` a solid `background-color`.');
    const [l1, l2] = [lum(bg), lum(fg)].sort((x, y) => y - x);
    const ratio = (l1 + 0.05) / (l2 + 0.05);
    t.assert(ratio >= 4.5, 'Text and background contrast is only ' + ratio.toFixed(1) + ':1. Make the text lighter or the background darker (or the other way round).');
  },
};

export const project: Skill = {
  id: 'css-project',
  name: 'Project: Café landing page',
  summary: 'Style a complete, responsive landing page from locked HTML.',
  icon: PanelsTopLeft,
  badge: 'Style Hero',
  project: true,
  requires: ['css-responsive', 'css-position'],
  lesson,
  challenges: [
    {
      id: 'css-project-1',
      title: 'Part 1: Header and hero',
      kind: 'project',
      runner: 'page',
      target: true,
      viewports: [900, 375],
      previewHeight: 420,
      prompt: md(
        'Style the top of the page. The target is one example — your colors and fonts can differ.',
        '',
        '- **Base**: a solid page background with high-contrast text',
        '- **Header**: logo at the left, nav links at the right, on one line and vertically centered',
        '- **Hero**: a headline at least **36px** tall',
        '- **Order ahead** looks like a button: padding, rounded corners, a background color, no underline',
      ),
      files: {
        html: { starter: html, editable: false },
        css: { starter: d`
          /* Base */
          body {

          }

          /* Header */

          /* Hero */

        ` },
      },
      solution: { css: part1 },
      tests: [
        contrastTest,
        {
          name: 'Header: logo left, nav right, one line',
          viewport: 900,
          run: (t) => {
            const h = t.rect('.site-header');
            const logo = t.rect('.logo');
            const links = t.$$('.nav a').map((a) => a.getBoundingClientRect());
            const last = links[links.length - 1];
            t.assert(logo.left - h.left <= 48, 'Keep the logo near the left edge of the header.');
            t.assert(h.right - last.right <= 48, 'Push the nav to the right edge. Make `.site-header` a flex container with `justify-content: space-between;`.');
            const cy = (r: DOMRect) => r.top + r.height / 2;
            t.assert(links.every((r) => Math.abs(cy(r) - cy(logo)) <= 3), 'The logo and nav links should be on one line, vertically centered (`align-items: center;`).');
          },
        },
        {
          name: 'Hero headline is at least 36px',
          viewport: 900,
          run: (t) => {
            const s = t.px('.hero h1', 'font-size');
            t.assert(s >= 36, 'The headline is ' + s + 'px. Make it at least 36px — try `font-size: 2.75rem;`.');
          },
        },
        {
          name: '“Order ahead” is styled as a button',
          viewport: 900,
          run: (t) => {
            const b = '.button';
            const parse = (c: string) => (c.match(/[\d.]+/g) || []).map(Number);
            const bg = parse(t.css(b, 'background-color'));
            t.assert(bg.length && (bg[3] === undefined || bg[3] > 0.5), 'Give the button a `background-color`.');
            t.assert(!t.sameColor(t.css(b, 'background-color'), t.css('body', 'background-color')), 'The button background matches the page. Pick a color that stands out.');
            t.assert(t.px(b, 'padding-top') >= 8 && t.px(b, 'padding-left') >= 12, 'Add padding so the button has room around its text, like `padding: 12px 22px;`.');
            t.assert(t.px(b, 'border-top-left-radius') >= 4, 'Round the corners with `border-radius`.');
            t.assert(!/underline/.test(t.css(b, 'text-decoration-line')), 'Remove the underline with `text-decoration: none;`.');
            t.assert(t.css(b, 'display') !== 'inline', 'Set `display: inline-block;` so the vertical padding takes up space.');
          },
        },
      ],
      hints: [
        'Start with `body`: background, color, font-family, line-height.',
        'The header is a flex container: `display: flex; justify-content: space-between; align-items: center;`.',
        'For the button: `display: inline-block`, padding, border-radius, background, `text-decoration: none`.',
      ],
    },
    {
      id: 'css-project-2',
      title: 'Part 2: Menu grid and mobile',
      kind: 'project',
      runner: 'page',
      target: true,
      carry: 'css-project-1',
      viewports: [1000, 375],
      previewHeight: 520,
      prompt: md(
        'Your Part 1 CSS is loaded. Finish the page:',
        '',
        '- the menu items are **cards**: padding of at least 12px, rounded corners, and a background or border that sets them apart',
        '- the menu grid has **3 columns at 1000px** and **1 column at 375px**',
        '- at 375px nothing causes sideways scrolling, and the nav fits on screen',
      ),
      files: {
        html: { starter: html, editable: false },
        css: { starter: part1 + '\n/* Menu */\n' },
      },
      solution: { css: part2 },
      tests: [
        {
          name: 'Menu items look like cards',
          viewport: 1000,
          run: (t) => {
            const i = t.need('.item');
            t.assert(t.px(i, 'padding-top') >= 12 && t.px(i, 'padding-left') >= 12, 'Give `.item` at least 12px of padding.');
            t.assert(t.px(i, 'border-top-left-radius') >= 4, 'Round the cards\' corners with `border-radius`.');
            const bgDiff = !t.sameColor(t.css(i, 'background-color'), t.css('body', 'background-color')) && !/rgba\(0, 0, 0, 0\)/.test(t.css(i, 'background-color'));
            t.assert(bgDiff || t.px(i, 'border-top-width') >= 1, 'Set the cards apart with a `background` color or a `border`.');
          },
        },
        {
          name: '3 columns at 1000px',
          viewport: 1000,
          run: (t) => {
            const r = t.$$('.item').map((el) => el.getBoundingClientRect());
            const n = r.filter((x) => Math.abs(x.top - r[0].top) < 1).length;
            t.assert(n === 3, 'At 1000px there are ' + n + ' column(s). Use a grid with 3 columns on wide screens.');
          },
        },
        {
          name: '1 column at 375px',
          viewport: 375,
          run: (t) => {
            const r = t.$$('.item').map((el) => el.getBoundingClientRect());
            const n = r.filter((x) => Math.abs(x.top - r[0].top) < 1).length;
            t.assert(n === 1, 'At 375px there are ' + n + ' columns. Phones should get a single column — put the 3 columns inside a `min-width` media query.');
          },
        },
        {
          name: 'No sideways scrolling at 375px',
          viewport: 375,
          run: (t) => {
            const w = document.documentElement.scrollWidth;
            t.assert(w <= 376, 'At 375px the page is ' + w + 'px wide, so it scrolls sideways. Look for fixed widths or a nav that doesn\'t fit.');
            const links = t.$$('.nav a').map((a) => a.getBoundingClientRect());
            t.assert(links.every((r) => r.right <= 376), 'A nav link runs off the screen at 375px. Reduce the gaps or padding on small screens.');
          },
        },
        contrastTest,
      ],
      hints: [
        'Mobile-first grid: `.menu-grid { display: grid; gap: 16px; }`, then 3 columns inside `@media (min-width: 900px)`.',
        'Cards: padding, border-radius and a background slightly lighter than the page.',
      ],
      explain: 'That\'s a complete, responsive landing page. Compare it at both widths — it\'s the same HTML, reshaped entirely by CSS.',
    },
  ],
};
