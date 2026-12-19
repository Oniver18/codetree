import type { TestOut } from '../../types';
import { d, md } from '../helpers';

export const cssTestOut: TestOut = {
  intro: 'Prove you already know CSS by styling a card, laying out a nav and gallery, and making a page responsive.',
  grants: ['css-selectors', 'css-box', 'css-type', 'css-flexbox', 'css-grid', 'css-position', 'css-responsive', 'css-project'],
  challenges: [
    {
      id: 'css-testout-1',
      title: 'Style a card',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 230,
      prompt: md(
        'Style `.card`:',
        '',
        '- exactly **320px** wide including padding, centered horizontally',
        '- **20px** padding and at least **8px** rounded corners',
        '- the `<h2>` in copper `#d97a3a`; the `.price` bold',
        '- the `.badge` pinned **8px** from the card\'s top-right corner',
      ),
      files: {
        html: { starter: d`
          <div class="card">
            <span class="badge">NEW</span>
            <h2>Maple oat latte</h2>
            <p>Espresso, oat milk and real maple.</p>
            <p class="price">$5.25</p>
          </div>
        `, editable: false },
        css: { starter: d`
          .card {
            background: #2a2420;
          }
          .badge {
            background: #d97a3a;
            color: #fff;
            font-size: 12px;
            padding: 3px 8px;
            border-radius: 6px;
          }
        ` },
      },
      solution: { css: d`
        .card {
          position: relative;
          box-sizing: border-box;
          width: 320px;
          margin: 0 auto;
          padding: 20px;
          border-radius: 12px;
          background: #2a2420;
        }
        .card h2 { color: #d97a3a; margin-top: 0; }
        .price { font-weight: 700; }
        .badge {
          position: absolute;
          top: 8px;
          right: 8px;
          background: #d97a3a;
          color: #fff;
          font-size: 12px;
          padding: 3px 8px;
          border-radius: 6px;
        }
      ` },
      tests: [
        {
          name: '320px wide and centered',
          run: (t) => {
            const c = t.rect('.card');
            const b = t.rect('body');
            t.assert(Math.abs(c.width - 320) <= 1, 'The card is ' + Math.round(c.width) + 'px wide; make it 320px including padding.');
            t.assert(Math.abs(c.left - b.left - (b.right - c.right)) <= 2, 'Center the card horizontally.');
          },
        },
        {
          name: '20px padding and rounded corners',
          run: (t) => {
            t.assert(t.css('.card', 'padding-top') === '20px' && t.css('.card', 'padding-left') === '20px', 'Give the card 20px of padding.');
            t.assert(t.px('.card', 'border-top-left-radius') >= 8, 'Round the corners by at least 8px.');
          },
        },
        {
          name: 'Copper heading and bold price',
          run: (t) => {
            t.assert(t.sameColor(t.css('.card h2', 'color'), '#d97a3a'), 'Make the heading `#d97a3a`.');
            t.assert(parseInt(t.css('.price', 'font-weight'), 10) >= 700, 'Make `.price` bold.');
          },
        },
        {
          name: 'Badge pinned 8px from the top-right',
          run: (t) => {
            const c = t.rect('.card');
            const g = t.rect('.badge');
            t.assert(Math.abs(g.top - c.top - 8) <= 1 && Math.abs(c.right - g.right - 8) <= 1, 'Pin the badge 8px from the card\'s top and right edges (the card needs `position: relative`).');
          },
        },
      ],
      hints: ['Use `box-sizing: border-box` for the exact width.', 'Absolute positioning needs a positioned parent.'],
    },
    {
      id: 'css-testout-2',
      title: 'Nav and gallery',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 260,
      baseCss: '.bar{background:#241e1a;padding:12px 16px;border-radius:12px;margin-bottom:16px}.bar a{color:#eee;text-decoration:none}.logo{font-weight:700;color:#d97a3a!important}.tile{height:56px;background:#3a2f28;border-radius:8px}',
      prompt: md(
        '- **Nav**: logo left, links right, vertically centered, **16px** between links',
        '- **Gallery**: a grid of **4 equal columns** with **10px** gaps',
      ),
      files: {
        html: { starter: d`
          <nav class="bar">
            <a class="logo" href="#">Copper Kettle</a>
            <div class="links"><a href="#">Menu</a><a href="#">Visit</a></div>
          </nav>
          <div class="gallery">
            <div class="tile"></div><div class="tile"></div><div class="tile"></div><div class="tile"></div>
            <div class="tile"></div><div class="tile"></div><div class="tile"></div><div class="tile"></div>
          </div>
        `, editable: false },
        css: { starter: d`
          /* Your CSS */
        ` },
      },
      solution: { css: d`
        .bar { display: flex; justify-content: space-between; align-items: center; }
        .links { display: flex; gap: 16px; }
        .gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
      ` },
      tests: [
        {
          name: 'Nav: logo left, links right, centered',
          run: (t) => {
            const bar = t.rect('.bar');
            const logo = t.rect('.logo');
            const links = t.$$('.links a').map((a) => a.getBoundingClientRect());
            t.assert(bar.right - links[links.length - 1].right <= 18, 'Push the links to the right edge.');
            t.assert(Math.abs(logo.top + logo.height / 2 - (links[0].top + links[0].height / 2)) <= 1.5, 'Vertically center the logo and links.');
          },
        },
        {
          name: '16px between nav links',
          run: (t) => {
            const r = t.$$('.links a').map((a) => a.getBoundingClientRect());
            t.assert(Math.abs(r[1].left - r[0].right - 16) <= 1, 'Space the links 16px apart.');
          },
        },
        {
          name: 'Gallery: 4 equal columns, 10px gaps',
          run: (t) => {
            const r = t.$$('.tile').map((x) => x.getBoundingClientRect());
            const n = r.filter((x) => Math.abs(x.top - r[0].top) < 1).length;
            t.assert(n === 4, 'Put 4 tiles in each row.');
            t.assert(Math.abs(r[1].left - r[0].right - 10) <= 1 && Math.abs(r[4].top - r[0].bottom - 10) <= 1, 'Use 10px gaps between rows and columns.');
            t.assert(r.every((x) => Math.abs(x.width - r[0].width) <= 1), 'Make the columns equal.');
          },
        },
      ],
      hints: ['Two flex containers for the nav; one grid for the gallery.'],
    },
    {
      id: 'css-testout-3',
      title: 'Responsive page',
      kind: 'build',
      runner: 'page',
      viewports: [375, 1000],
      previewHeight: 300,
      baseCss: 'body{margin:0}.col{background:#2a2420;border-radius:12px;padding:16px}',
      prompt: md(
        '- `.wrap`: at most **800px** wide in total, centered, with **16px** side padding',
        '- `.cols`: the three columns **stack** below 600px and sit **side by side** at 600px and wider, with 16px gaps',
        '- `h1`: **2rem**, so it scales with the reader\'s settings',
      ),
      files: {
        html: { starter: d`
          <div class="wrap">
            <h1>Visit Copper Kettle</h1>
            <div class="cols">
              <div class="col">Hours</div>
              <div class="col">Address</div>
              <div class="col">Parking</div>
            </div>
          </div>
        `, editable: false },
        css: { starter: d`
          /* Your CSS */
        ` },
      },
      solution: { css: d`
        .wrap { box-sizing: border-box; max-width: 800px; margin: 0 auto; padding: 0 16px; }
        h1 { font-size: 2rem; }
        .cols { display: grid; gap: 16px; }
        @media (min-width: 600px) {
          .cols { grid-template-columns: repeat(3, 1fr); }
        }
      ` },
      tests: [
        {
          name: 'Wrapper: max 800px, centered, 16px padding',
          viewport: 1000,
          run: (t) => {
            const r = t.rect('.wrap');
            t.assert(r.width <= 801 && r.width >= 780, 'At 1000px the wrapper should be 800px wide in total. It is ' + Math.round(r.width) + 'px.');
            t.assert(Math.abs(r.left - (1000 - r.right)) <= 2, 'Center the wrapper.');
            t.assert(t.css('.wrap', 'padding-left') === '16px', 'Give the wrapper 16px of side padding.');
          },
        },
        {
          name: 'Columns stack at 375px',
          viewport: 375,
          run: (t) => {
            const r = t.$$('.col').map((c) => c.getBoundingClientRect());
            t.assert(r[1].top >= r[0].bottom - 1 && r[2].top >= r[1].bottom - 1, 'Stack the columns on small screens.');
          },
        },
        {
          name: 'Columns side by side at 1000px with 16px gaps',
          viewport: 1000,
          run: (t) => {
            const r = t.$$('.col').map((c) => c.getBoundingClientRect());
            t.assert(r.every((x) => Math.abs(x.top - r[0].top) < 1), 'Put the columns in a row at 600px and wider.');
            t.assert(Math.abs(r[1].left - r[0].right - 16) <= 1, 'Use a 16px gap.');
          },
        },
        {
          name: 'Heading is 2rem',
          viewport: 1000,
          run: (t) => {
            const root = document.documentElement;
            const a = t.px('h1', 'font-size');
            root.style.fontSize = '20px';
            const b = t.px('h1', 'font-size');
            root.style.fontSize = '';
            t.assert(Math.abs(a - 32) < 0.5 && Math.abs(b - 40) < 0.5, 'Set the heading to `2rem` (it should be 32px by default and grow with the root size).');
          },
        },
      ],
      hints: ['Mobile-first: one column by default, three inside `@media (min-width: 600px)`.'],
    },
  ],
};
