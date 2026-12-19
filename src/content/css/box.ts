import { Box } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './box.md?raw';

const card = d`
  <div class="card">
    <h2>Latte</h2>
    <p>Espresso with silky steamed milk.</p>
  </div>
`;
const cardBase = '.card{background:#2a2420}.card h2{margin:0 0 6px}.card p{margin:0;color:#bbb}';

export const box: Skill = {
  id: 'css-box',
  name: 'The box model',
  summary: 'Control spacing with padding, borders, margins and box-sizing.',
  icon: Box,
  badge: 'Box Master',
  requires: ['css-selectors'],
  lesson,
  challenges: [
    {
      id: 'css-box-1',
      title: 'Pad the card',
      kind: 'recreate',
      runner: 'page',
      target: true,
      baseCss: cardBase,
      previewHeight: 200,
      prompt: md(
        'Make the menu card match the target. Give `.card`:',
        '',
        '- **24px** of padding on every side',
        '- a **2px solid** border in `#d97a3a`',
        '- **12px** rounded corners',
      ),
      files: {
        html: { starter: card, editable: false },
        css: { starter: d`
          .card {

          }
        ` },
      },
      solution: { css: d`
        .card {
          padding: 24px;
          border: 2px solid #d97a3a;
          border-radius: 12px;
        }
      ` },
      tests: [
        {
          name: '24px padding on all sides',
          run: (t) => {
            for (const side of ['top', 'right', 'bottom', 'left']) {
              const v = t.css('.card', 'padding-' + side);
              t.assert(v === '24px', 'The ' + side + ' padding is ' + v + '. Use `padding: 24px;` to set all four sides at once.');
            }
          },
        },
        {
          name: '2px solid #d97a3a border',
          run: (t) => {
            t.assert(t.css('.card', 'border-top-style') === 'solid', 'Add a border with the `solid` style, like `border: 2px solid #d97a3a;`.');
            t.assert(t.css('.card', 'border-top-width') === '2px', 'The border should be 2px wide. It is ' + t.css('.card', 'border-top-width') + '.');
            t.assert(t.sameColor(t.css('.card', 'border-top-color'), '#d97a3a'), 'The border color should be `#d97a3a`.');
          },
        },
        {
          name: '12px rounded corners',
          run: (t) => {
            const r = t.css('.card', 'border-top-left-radius');
            t.assert(r === '12px', 'The corner radius is ' + r + '. Add `border-radius: 12px;`.');
          },
        },
      ],
      hints: [
        'Padding: `padding: 24px;`. Border shorthand takes three values: width, style, color.',
        'Rounded corners come from `border-radius`.',
      ],
    },
    {
      id: 'css-box-2',
      title: 'Exactly 300px, centered',
      kind: 'recreate',
      runner: 'page',
      target: true,
      baseCss: cardBase,
      previewHeight: 200,
      prompt: md(
        'Make the card **exactly 300px wide — including its padding and border** — and center it horizontally on the page.',
      ),
      files: {
        html: { starter: card, editable: false },
        css: { starter: d`
          .card {
            padding: 24px;
            border: 2px solid #d97a3a;
            border-radius: 12px;
          }
        ` },
      },
      solution: { css: d`
        .card {
          box-sizing: border-box;
          width: 300px;
          margin: 0 auto;
          padding: 24px;
          border: 2px solid #d97a3a;
          border-radius: 12px;
        }
      ` },
      tests: [
        {
          name: 'The card is 300px wide in total',
          run: (t) => {
            const w = Math.round(t.rect('.card').width);
            t.assert(Math.abs(w - 300) <= 1, w === 352 ? 'The card is 352px wide: 300px of content plus 48px padding plus 4px border. Add `box-sizing: border-box;` so width includes them.' : 'The card is ' + w + 'px wide in total. It should be 300px including padding and border.');
          },
        },
        {
          name: 'The card is centered horizontally',
          run: (t) => {
            const c = t.rect('.card');
            const b = t.rect('body');
            const left = c.left - b.left;
            const right = b.right - c.right;
            t.assert(Math.abs(left - right) <= 2, 'The card has ' + Math.round(left) + 'px of space on the left and ' + Math.round(right) + 'px on the right. Use `margin: 0 auto;` to share it equally.');
          },
        },
      ],
      hints: [
        'Use `box-sizing: border-box;` so `width` includes padding and border.',
        'A block with a width can be centered with `margin: 0 auto;` (auto left and right margins).',
      ],
      explain: 'You could also set `width: 248px` and leave box-sizing alone — the result is the same 300px. Border-box is just easier to reason about.',
    },
    {
      id: 'css-box-3',
      title: 'Space between cards',
      kind: 'build',
      runner: 'page',
      baseCss: cardBase + '.card{padding:16px;border-radius:12px}',
      previewHeight: 300,
      prompt: md('The three cards are touching. Add **16px of space between** each card using margin.'),
      files: {
        html: { starter: d`
          <div class="card"><h2>Latte</h2><p>Espresso with steamed milk.</p></div>
          <div class="card"><h2>Mocha</h2><p>Latte with dark chocolate.</p></div>
          <div class="card"><h2>Cold brew</h2><p>Steeped for 18 hours.</p></div>
        `, editable: false },
        css: { starter: d`
          .card {

          }
        ` },
      },
      solution: { css: d`
        .card {
          margin-bottom: 16px;
        }
      ` },
      tests: [
        {
          name: '16px between card 1 and card 2',
          run: (t) => {
            const c = t.$$('.card').map((x) => x.getBoundingClientRect());
            const gap = Math.round(c[1].top - c[0].bottom);
            t.assert(Math.abs(gap - 16) <= 1, 'The gap between the first two cards is ' + gap + 'px. It should be 16px. Try `margin-bottom: 16px;` on `.card`.');
          },
        },
        {
          name: '16px between card 2 and card 3',
          run: (t) => {
            const c = t.$$('.card').map((x) => x.getBoundingClientRect());
            const gap = Math.round(c[2].top - c[1].bottom);
            t.assert(Math.abs(gap - 16) <= 1, 'The gap between cards 2 and 3 is ' + gap + 'px. Remember stacked margins collapse: 16px + 16px makes 16px, not 32px.');
          },
        },
      ],
      hints: ['Margin is space outside the border. One side is enough: `margin-bottom: 16px;`.'],
      explain: 'Another popular pattern is `.card + .card { margin-top: 16px; }` — "a card that comes right after a card". It adds space only between cards, never before the first or after the last.',
    },
  ],
};
