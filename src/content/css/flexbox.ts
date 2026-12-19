import { Columns3 } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './flexbox.md?raw';

export const flexbox: Skill = {
  id: 'css-flexbox',
  name: 'Flexbox',
  summary: 'Align and space items in rows and columns.',
  icon: Columns3,
  badge: 'Flex Master',
  requires: ['css-box'],
  lesson,
  challenges: [
    {
      id: 'css-flexbox-1',
      title: 'Flexbox challenge',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 222,
      baseCss: 'body{margin:16px}.box{height:188px;border:1px solid #3a3a3a;border-radius:14px}.square{width:56px;height:56px;background:#6366f1;border-radius:10px}',
      prompt: md('Center the square horizontally and vertically.', '', 'Complete the CSS properties — replace each `...` with the right value.'),
      files: {
        html: { starter: d`
          <div class="box">
            <div class="square"></div>
          </div>
        `, editable: false },
        css: { starter: d`
          .box {
            display: flex;
            justify-content: ...;
            align-items: ...;
          }
        ` },
      },
      solution: { css: d`
        .box {
          display: flex;
          justify-content: center;
          align-items: center;
        }
      ` },
      tests: [
        {
          name: 'Centered horizontally',
          run: (t) => {
            const b = t.rect('.box');
            const s = t.rect('.square');
            const dx = Math.round(s.left + s.width / 2 - (b.left + b.width / 2));
            t.assert(Math.abs(dx) <= 1, 'The square is ' + Math.abs(dx) + 'px ' + (dx < 0 ? 'left' : 'right') + ' of center. `justify-content` places items along the main axis (left to right).');
          },
        },
        {
          name: 'Centered vertically',
          run: (t) => {
            const b = t.rect('.box');
            const s = t.rect('.square');
            const dy = Math.round(s.top + s.height / 2 - (b.top + b.height / 2));
            t.assert(Math.abs(dy) <= 1, 'The square is ' + Math.abs(dy) + 'px ' + (dy < 0 ? 'above' : 'below') + ' center. `align-items` places items along the cross axis (top to bottom).');
          },
        },
      ],
      hints: [
        'Both properties take the same value here.',
        'The value that puts things in the middle is `center`.',
      ],
      explain: '`justify-content` works along the main axis and `align-items` along the cross axis. CSS Grid can do this too: `display: grid; place-items: center;`.',
    },
    {
      id: 'css-flexbox-2',
      title: 'Navigation bar',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 120,
      baseCss: '.bar{background:#241e1a;padding:14px 18px;border-radius:12px}.logo{font-weight:700;font-size:20px;color:#d97a3a;text-decoration:none}.links a{color:#eee;text-decoration:none}',
      prompt: md(
        'Lay out the nav bar with flexbox to match the target:',
        '',
        '- logo on the far left, links on the far right',
        '- everything vertically centered',
        '- **20px** of space between the links',
      ),
      files: {
        html: { starter: d`
          <nav class="bar">
            <a class="logo" href="#">Copper Kettle</a>
            <div class="links">
              <a href="#">Menu</a>
              <a href="#">Visit</a>
              <a href="#">Order</a>
            </div>
          </nav>
        `, editable: false },
        css: { starter: d`
          .bar {

          }

          .links {

          }
        ` },
      },
      solution: { css: d`
        .bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .links {
          display: flex;
          gap: 20px;
        }
      ` },
      tests: [
        {
          name: 'Logo on the left, links on the right',
          run: (t) => {
            const bar = t.rect('.bar');
            const logo = t.rect('.logo');
            const links = t.$$('.links a').map((a) => a.getBoundingClientRect());
            t.assert(logo.left - bar.left <= 20, 'Keep the logo at the left edge.');
            const last = links[links.length - 1];
            t.assert(bar.right - last.right <= 20, 'The links should sit at the right edge of the bar. Make `.bar` a flex container and push its items apart with `justify-content: space-between;`.');
            t.assert(Math.abs(logo.top - links[0].top) < logo.height, 'The logo and links should be on the same line. Make `.bar` a flex container.');
          },
        },
        {
          name: 'Logo and links are vertically centered',
          run: (t) => {
            const logo = t.rect('.logo');
            const link = t.rect('.links a');
            const dy = Math.abs(logo.top + logo.height / 2 - (link.top + link.height / 2));
            t.assert(dy <= 1.5, 'The logo and links are ' + Math.round(dy) + 'px out of line. Add `align-items: center;` to `.bar`.');
          },
        },
        {
          name: '20px between the links',
          run: (t) => {
            const r = t.$$('.links a').map((a) => a.getBoundingClientRect());
            for (let i = 1; i < r.length; i++) {
              const gap = Math.round(r[i].left - r[i - 1].right);
              t.assert(Math.abs(gap - 20) <= 1, 'The gap between links is ' + gap + 'px. Make `.links` a flex container too and add `gap: 20px;`.');
            }
          },
        },
      ],
      hints: [
        'You need two flex containers: `.bar` (logo + links group) and `.links` (the three links).',
        'On `.bar`: `justify-content: space-between;` pushes the two children to opposite ends.',
        'On `.links`: `gap: 20px;` spaces the links evenly.',
      ],
    },
    {
      id: 'css-flexbox-3',
      title: 'Cards in a row',
      kind: 'build',
      runner: 'page',
      previewHeight: 160,
      baseCss: '.card{background:#2a2420;padding:16px;border-radius:12px;text-align:center}',
      prompt: md('Put the three cards **side by side** with **16px** gaps. They should share the width **equally** and fill the whole row.'),
      files: {
        html: { starter: d`
          <div class="cards">
            <div class="card">Latte</div>
            <div class="card">Mocha</div>
            <div class="card">Cold brew</div>
          </div>
        `, editable: false },
        css: { starter: d`
          .cards {

          }

          .card {

          }
        ` },
      },
      solution: { css: d`
        .cards {
          display: flex;
          gap: 16px;
        }

        .card {
          flex: 1;
        }
      ` },
      tests: [
        {
          name: 'Cards are in one row',
          run: (t) => {
            const r = t.$$('.card').map((c) => c.getBoundingClientRect());
            t.assert(r.every((x) => Math.abs(x.top - r[0].top) < 1), 'The cards are stacked. Make `.cards` a flex container.');
          },
        },
        {
          name: '16px gaps',
          run: (t) => {
            const r = t.$$('.card').map((c) => c.getBoundingClientRect());
            for (let i = 1; i < r.length; i++) {
              const gap = Math.round(r[i].left - r[i - 1].right);
              t.assert(Math.abs(gap - 16) <= 1, 'The gap between cards is ' + gap + 'px. Use `gap: 16px;` on the container.');
            }
          },
        },
        {
          name: 'Equal widths that fill the row',
          run: (t) => {
            const box = t.rect('.cards');
            const r = t.$$('.card').map((c) => c.getBoundingClientRect());
            t.assert(r.every((x) => Math.abs(x.width - r[0].width) <= 1), 'The cards have different widths (' + r.map((x) => Math.round(x.width)).join(', ') + 'px). Give each `.card` `flex: 1;`.');
            t.assert(Math.abs(r[r.length - 1].right - box.right) <= 1, 'The cards don\'t reach the right edge. `flex: 1` on each card makes them grow to fill the space.');
          },
        },
      ],
      hints: ['Container: `display: flex; gap: 16px;`', 'Items: `flex: 1;` makes each card take an equal share.'],
      explain: 'Grid works here too: `display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;`. The checks look at the result, so either passes.',
    },
  ],
};
