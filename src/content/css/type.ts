import { Type } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './type.md?raw';

export const type: Skill = {
  id: 'css-type',
  name: 'Typography',
  summary: 'Set fonts, sizes and spacing that make text a pleasure to read.',
  icon: Type,
  badge: 'Typesetter',
  requires: ['css-selectors'],
  lesson,
  challenges: [
    {
      id: 'css-type-1',
      title: 'Readable paragraph',
      kind: 'build',
      runner: 'page',
      previewHeight: 280,
      prompt: md(
        'The story paragraph is cramped. Make it easier to read:',
        '',
        '- font size **18px**',
        '- line height **1.6**',
        '- a font stack that ends with the generic `sans-serif`',
      ),
      files: {
        html: { starter: d`
          <h1>Our story</h1>
          <p>Copper Kettle started in 2019 with one secondhand espresso machine and a lot of stubbornness. We roast in small batches every Tuesday, bake before sunrise, and know most of our regulars by their order.</p>
        `, editable: false },
        css: { starter: d`
          p {

          }
        ` },
      },
      solution: { css: d`
        p {
          font-family: system-ui, sans-serif;
          font-size: 18px;
          line-height: 1.6;
        }
      ` },
      tests: [
        {
          name: 'Font size is 18px',
          run: (t) => {
            const s = t.css('p', 'font-size');
            t.assert(s === '18px', 'The paragraph\'s font size is ' + s + '. Set `font-size: 18px;`.');
          },
        },
        {
          name: 'Line height is 1.6',
          run: (t) => {
            const lh = t.px('p', 'line-height');
            t.near(lh, 28.8, 0.6, 'The line height works out to ' + lh + 'px. With 18px text, `line-height: 1.6` gives 28.8px.');
          },
        },
        {
          name: 'Font stack ends with sans-serif',
          run: (t) => {
            const f = t.css('p', 'font-family');
            t.assert(/(^|,)\s*sans-serif\s*$/.test(f), 'The font-family is `' + f + '`. End the list with `sans-serif`, like `font-family: system-ui, sans-serif;`.');
          },
        },
      ],
      hints: ['Three declarations inside the `p` rule.', 'Line height takes a plain number: `line-height: 1.6;`.'],
    },
    {
      id: 'css-type-2',
      title: 'Section label',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 160,
      prompt: md(
        'Recreate the target heading:',
        '',
        '- style `.eyebrow` as a small label: **uppercase**, **12px**, **bold** (700), `letter-spacing: 0.1em`, color `#d97a3a`',
        '- center both the label and the `<h1>`',
      ),
      files: {
        html: { starter: d`
          <p class="eyebrow">Seasonal menu</p>
          <h1>Fall favorites</h1>
        `, editable: false },
        css: { starter: d`
          .eyebrow {

          }
        ` },
      },
      solution: { css: d`
        .eyebrow {
          text-transform: uppercase;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #d97a3a;
          margin: 0;
        }

        .eyebrow,
        h1 {
          text-align: center;
        }
      ` },
      tests: [
        {
          name: 'Label is uppercase',
          run: (t) => {
            t.assert(t.css('.eyebrow', 'text-transform') === 'uppercase', 'Add `text-transform: uppercase;` — don\'t retype the text in capitals.');
          },
        },
        {
          name: 'Label is 12px and bold',
          run: (t) => {
            t.assert(t.css('.eyebrow', 'font-size') === '12px', 'Set the label\'s `font-size` to 12px.');
            t.assert(parseInt(t.css('.eyebrow', 'font-weight'), 10) >= 700, 'Set `font-weight: 700;` on the label.');
          },
        },
        {
          name: 'Letter spacing is 0.1em',
          run: (t) => {
            t.near(t.px('.eyebrow', 'letter-spacing'), 1.2, 0.15, 'Add `letter-spacing: 0.1em;` (that\'s 1.2px at 12px).');
          },
        },
        {
          name: 'Label color is #d97a3a',
          run: (t) => {
            t.assert(t.sameColor(t.css('.eyebrow', 'color'), '#d97a3a'), 'Set the label\'s `color` to `#d97a3a`.');
          },
        },
        {
          name: 'Label and heading are centered',
          run: (t) => {
            t.assert(t.css('.eyebrow', 'text-align') === 'center', 'Center the label with `text-align: center;`.');
            t.assert(t.css('h1', 'text-align') === 'center', 'Center the `<h1>` too.');
          },
        },
      ],
      hints: [
        'You can style two selectors at once with a comma: `.eyebrow, h1 { text-align: center; }`.',
        'Letter spacing in `em` scales with the font size: `letter-spacing: 0.1em;`.',
      ],
    },
    {
      id: 'css-type-3',
      title: 'Text that scales',
      kind: 'build',
      runner: 'page',
      previewHeight: 180,
      prompt: md(
        'Some visitors set a bigger default text size in their browser. Size the text in **rem** so it respects that:',
        '',
        '- `h1`: 2.5rem (40px at the default size)',
        '- `p`: 1.125rem (18px at the default size)',
      ),
      files: {
        html: { starter: d`
          <h1>Copper Kettle</h1>
          <p>Text that grows with the reader's settings.</p>
        `, editable: false },
        css: { starter: d`
          h1 {
            font-size: 40px;
          }

          p {
            font-size: 18px;
          }
        ` },
      },
      solution: { css: d`
        h1 {
          font-size: 2.5rem;
        }

        p {
          font-size: 1.125rem;
        }
      ` },
      tests: [
        {
          name: 'h1 is 40px and p is 18px at the default size',
          run: (t) => {
            t.assert(t.css('h1', 'font-size') === '40px', 'At the default root size the h1 should be 40px. It is ' + t.css('h1', 'font-size') + '.');
            t.assert(t.css('p', 'font-size') === '18px', 'At the default root size the paragraph should be 18px. It is ' + t.css('p', 'font-size') + '.');
          },
        },
        {
          name: 'Text grows when the root font size grows',
          run: (t) => {
            const root = document.documentElement;
            root.style.fontSize = '20px';
            const h = t.px('h1', 'font-size');
            const p = t.px('p', 'font-size');
            root.style.fontSize = '';
            t.assert(Math.abs(h - 50) < 0.5 && Math.abs(p - 22.5) < 0.5, 'When the root size went from 16px to 20px your text stayed ' + h + 'px / ' + p + 'px. Replace the px values with `rem`.');
          },
        },
      ],
      hints: ['1rem equals the root font size, 16px by default. So 40px is 40 ÷ 16 = 2.5rem.'],
    },
  ],
};
