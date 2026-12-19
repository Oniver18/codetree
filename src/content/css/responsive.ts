import { MonitorSmartphone } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './responsive.md?raw';

export const responsive: Skill = {
  id: 'css-responsive',
  name: 'Responsive design',
  summary: 'Layouts that adapt from phones to big screens with media queries.',
  icon: MonitorSmartphone,
  badge: 'Shape Shifter',
  requires: ['css-type', 'css-grid'],
  lesson,
  challenges: [
    {
      id: 'css-responsive-1',
      title: 'Stack on phones',
      kind: 'build',
      runner: 'page',
      viewports: [375, 800],
      previewHeight: 340,
      baseCss: '.card{background:#2a2420;padding:16px;border-radius:12px;flex:1}.card h3{margin:0 0 4px;color:#d97a3a}.card p{margin:0;color:#bbb}',
      prompt: md(
        'On a phone these cards get squished. Using a media query:',
        '',
        '- **below 600px**: stack the cards in one column',
        '- **600px and wider**: keep them in a row',
        '',
        'Use the width buttons above the preview to check both.',
      ),
      files: {
        html: { starter: d`
          <div class="cards">
            <div class="card"><h3>Order ahead</h3><p>Skip the line from your phone.</p></div>
            <div class="card"><h3>Loyalty</h3><p>Every tenth drink is on us.</p></div>
            <div class="card"><h3>Catering</h3><p>Coffee for your whole office.</p></div>
          </div>
        `, editable: false },
        css: { starter: d`
          .cards {
            display: flex;
            gap: 16px;
          }
        ` },
      },
      solution: { css: d`
        .cards {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        @media (min-width: 600px) {
          .cards {
            flex-direction: row;
          }
        }
      ` },
      tests: [
        {
          name: 'At 375px the cards are stacked',
          viewport: 375,
          run: (t) => {
            const r = t.$$('.card').map((c) => c.getBoundingClientRect());
            for (let i = 1; i < r.length; i++)
              t.assert(r[i].top >= r[i - 1].bottom - 1, 'At 375px wide the cards are still side by side. Stack them with `flex-direction: column` on small screens.');
          },
        },
        {
          name: 'At 800px the cards are in a row',
          viewport: 800,
          run: (t) => {
            const r = t.$$('.card').map((c) => c.getBoundingClientRect());
            t.assert(r.every((x) => Math.abs(x.top - r[0].top) < 1), 'At 800px wide the cards should sit in one row. Check that your media query uses `min-width: 600px` and switches back to `row`.');
          },
        },
      ],
      hints: [
        'Mobile-first: make the base `.cards` rule a column, then switch to a row inside `@media (min-width: 600px) { … }`.',
        'The property that switches between row and column is `flex-direction`.',
      ],
      explain: 'The opposite also works: keep the row as the base and use `@media (max-width: 599px)` to stack. Mobile-first is the common convention because phone CSS stays simplest.',
    },
    {
      id: 'css-responsive-2',
      title: 'Fluid container',
      kind: 'build',
      runner: 'page',
      viewports: [375, 1100],
      previewHeight: 240,
      baseCss: 'body{margin:0}.container{background:#241e1a;border-radius:0 0 14px 14px}h1{margin:0;padding-top:16px}p{margin:8px 0 0;padding-bottom:16px;color:#bbb}',
      prompt: md(
        'Make `.container` behave well at every width:',
        '',
        '- on phones: full width with **16px** of padding on the left and right',
        '- on big screens: never wider than **720px in total** (including padding), and centered',
      ),
      files: {
        html: { starter: d`
          <div class="container">
            <h1>Copper Kettle Café</h1>
            <p>Small-batch coffee and fresh pastries on Harbor Street. Order ahead, or stay a while — the window seats are the best in town.</p>
          </div>
        `, editable: false },
        css: { starter: d`
          .container {

          }
        ` },
      },
      solution: { css: d`
        .container {
          box-sizing: border-box;
          max-width: 720px;
          margin: 0 auto;
          padding: 0 16px;
        }
      ` },
      tests: [
        {
          name: 'At 375px: full width with 16px side padding',
          viewport: 375,
          run: (t) => {
            const r = t.rect('.container');
            t.assert(Math.abs(r.width - 375) <= 1, 'At 375px the container is ' + Math.round(r.width) + 'px wide. On phones it should fill the screen — avoid a fixed `width`.');
            t.assert(t.css('.container', 'padding-left') === '16px' && t.css('.container', 'padding-right') === '16px', 'Give the container 16px of padding on the left and right.');
          },
        },
        {
          name: 'At 1100px: at most 720px wide in total',
          viewport: 1100,
          run: (t) => {
            const w = Math.round(t.rect('.container').width);
            t.assert(w <= 721, 'At 1100px the container is ' + w + 'px wide. Use `max-width: 720px;`' + (w === 752 ? ' — and `box-sizing: border-box;` so the padding counts toward the 720px.' : '.'));
            t.assert(w >= 690, 'The container is only ' + w + 'px wide on a big screen. It should grow up to 720px.');
          },
        },
        {
          name: 'At 1100px: centered',
          viewport: 1100,
          run: (t) => {
            const r = t.rect('.container');
            const left = r.left;
            const right = 1100 - r.right;
            t.assert(Math.abs(left - right) <= 2, 'The container has ' + Math.round(left) + 'px on the left and ' + Math.round(right) + 'px on the right. Center it with `margin: 0 auto;`.');
          },
        },
      ],
      hints: [
        '`max-width` lets an element shrink but caps how big it gets.',
        'Center with `margin: 0 auto;`. Make the padding count toward the max with `box-sizing: border-box;`.',
      ],
    },
    {
      id: 'css-responsive-3',
      title: 'Responsive menu grid',
      kind: 'build',
      runner: 'page',
      viewports: [375, 700, 1000],
      previewHeight: 330,
      baseCss: '.item{background:#2a2420;border-radius:12px;padding:14px;color:#ddd}.item b{color:#d97a3a;display:block}',
      prompt: md(
        'Make the menu grid show:',
        '',
        '- **1 column** on phones (375px)',
        '- **2 columns** from 600px',
        '- **3 columns** from 900px',
        '',
        'Keep a 12px gap. Media queries or `auto-fit` both work — the checks look at the result.',
      ),
      files: {
        html: { starter: d`
          <div class="grid">
            <div class="item"><b>Latte</b>$4.50</div>
            <div class="item"><b>Mocha</b>$5.00</div>
            <div class="item"><b>Cold brew</b>$4.25</div>
            <div class="item"><b>Chai</b>$4.00</div>
            <div class="item"><b>Croissant</b>$3.50</div>
            <div class="item"><b>Banana bread</b>$3.25</div>
          </div>
        `, editable: false },
        css: { starter: d`
          .grid {
            display: grid;
            gap: 12px;
          }
        ` },
      },
      solution: { css: d`
        .grid {
          display: grid;
          gap: 12px;
        }

        @media (min-width: 600px) {
          .grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 900px) {
          .grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      ` },
      tests: [375, 700, 1000].map((w, i) => ({
        name: `${i + 1} column${i ? 's' : ''} at ${w}px`,
        viewport: w,
        data: { cols: i + 1, w },
        run: (t, x) => {
          const r = t.$$('.item').map((el) => el.getBoundingClientRect());
          const n = r.filter((el) => Math.abs(el.top - r[0].top) < 1).length;
          t.assert(n === x.cols, 'At ' + x.w + 'px there ' + (n === 1 ? 'is 1 column' : 'are ' + n + ' columns') + '; there should be ' + x.cols + '.');
        },
      })),
      hints: [
        'Base rule: one column (the grid default). Then `@media (min-width: 600px)` → 2 columns, `@media (min-width: 900px)` → 3 columns.',
        'Inside each media query, set `grid-template-columns: repeat(N, 1fr);`.',
      ],
    },
  ],
};
