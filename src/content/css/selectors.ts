import { Palette } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './selectors.md?raw';

const page = d`
  <h1>Copper Kettle Café</h1>
  <p class="tagline">Small-batch coffee, roasted in-house.</p>
  <p>Open every day from 7am.</p>
`;

export const selectors: Skill = {
  id: 'css-selectors',
  name: 'Selectors & colors',
  summary: 'Target elements with selectors and paint them with color.',
  icon: Palette,
  badge: 'Colorist',
  requires: [],
  lesson,
  challenges: [
    {
      id: 'css-selectors-1',
      title: 'Brand colors',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'The HTML is ready (see the locked tab). Now add the café\'s brand colors in `styles.css`:',
        '',
        '- make the `<h1>` text copper: `#d97a3a`',
        '- give the whole page (`body`) a dark espresso background: `#1f1a17`',
      ),
      files: {
        html: { starter: page, editable: false },
        css: { starter: d`
          /* Write your CSS rules here */
        ` },
      },
      solution: { css: d`
        body {
          background-color: #1f1a17;
        }

        h1 {
          color: #d97a3a;
        }
      ` },
      tests: [
        {
          name: 'The <h1> is copper (#d97a3a)',
          run: (t) => {
            const c = t.css('h1', 'color');
            t.assert(t.sameColor(c, '#d97a3a'), 'The `<h1>` color is `' + c + '`. Add a rule for `h1` with `color: #d97a3a;`.');
          },
        },
        {
          name: 'The page background is #1f1a17',
          run: (t) => {
            const c = t.css('body', 'background-color');
            t.assert(t.sameColor(c, '#1f1a17'), 'The body background is `' + c + '`. Add a rule for `body` with `background-color: #1f1a17;`.');
          },
        },
      ],
      hints: [
        'A rule looks like: `selector { property: value; }`. You need two rules: one for `h1`, one for `body`.',
        'Text color is `color`. Background color is `background-color`.',
      ],
    },
    {
      id: 'css-selectors-2',
      title: 'Style just the tagline',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'The tagline paragraph has `class="tagline"`. Style **only** that paragraph:',
        '',
        '- italic text (`font-style`)',
        '- the muted color `#a89a8f`',
        '',
        'The other paragraph must not change.',
      ),
      files: {
        html: { starter: page, editable: false },
        css: { starter: d`
          body {
            background-color: #1f1a17;
          }

          h1 {
            color: #d97a3a;
          }

          /* Style the tagline below */
        ` },
      },
      solution: { css: d`
        body {
          background-color: #1f1a17;
        }

        h1 {
          color: #d97a3a;
        }

        .tagline {
          font-style: italic;
          color: #a89a8f;
        }
      ` },
      tests: [
        {
          name: 'The tagline is italic',
          run: (t) => {
            t.assert(t.css('.tagline', 'font-style') === 'italic', 'Add `font-style: italic;` to a rule with the selector `.tagline` (note the dot).');
          },
        },
        {
          name: 'The tagline is #a89a8f',
          run: (t) => {
            const c = t.css('.tagline', 'color');
            t.assert(t.sameColor(c, '#a89a8f'), 'The tagline color is `' + c + '`. Set `color: #a89a8f;` in the `.tagline` rule.');
          },
        },
        {
          name: 'The other paragraph is unchanged',
          run: (t) => {
            const p = t.need('p:not(.tagline)');
            const changed = t.css(p, 'font-style') === 'italic' || t.sameColor(t.css(p, 'color'), '#a89a8f');
            t.assert(!changed, 'Both paragraphs changed. Use the class selector `.tagline` instead of `p`, so only the tagline is styled.');
          },
        },
      ],
      hints: [
        'A class selector starts with a dot: `.tagline { … }`.',
        'Inside it, add two declarations: `font-style: italic;` and `color: #a89a8f;`.',
      ],
    },
    {
      id: 'css-selectors-3',
      title: 'Fix the banner',
      kind: 'debug',
      runner: 'page',
      prompt: md(
        'The sale banner should have **dark red text** (`#b3261e`) that is **bold** — but neither style is working.',
        '',
        'There are two small mistakes in the CSS. Find and fix them. (Hint: the editor underlines one of them.)',
      ),
      files: {
        html: { starter: d`
          <div class="banner">Fall special: maple oat latte</div>
          <p>Ask at the counter.</p>
        `, editable: false },
        css: { starter: d`
          .banner {
            background-color: #ffd84d;
            colour: #b3261e;
            padding: 12px 16px;
            border-radius: 10px;
          }

          banner {
            font-weight: bold;
          }
        ` },
      },
      solution: { css: d`
        .banner {
          background-color: #ffd84d;
          color: #b3261e;
          padding: 12px 16px;
          border-radius: 10px;
        }

        .banner {
          font-weight: bold;
        }
      ` },
      tests: [
        {
          name: 'Banner text is dark red (#b3261e)',
          run: (t) => {
            const c = t.css('.banner', 'color');
            t.assert(t.sameColor(c, '#b3261e'), 'The banner text is still `' + c + '`. Look closely at how `color` is spelled — CSS uses American spelling.');
          },
        },
        {
          name: 'Banner text is bold',
          run: (t) => {
            const w = parseInt(t.css('.banner', 'font-weight'), 10);
            t.assert(w >= 700, 'The banner isn\'t bold yet. Check the second rule\'s selector: a class selector needs something in front of the name.');
          },
        },
        {
          name: 'Banner keeps its yellow background',
          run: (t) => {
            t.assert(t.sameColor(t.css('.banner', 'background-color'), '#ffd84d'), 'Keep `background-color: #ffd84d;` on the banner.');
          },
        },
      ],
      hints: ['One property name is misspelled.', 'One selector is missing the dot that makes it a class selector.'],
      explain: 'Neither mistake caused an error — CSS silently skips what it doesn\'t understand. That\'s why the editor\'s warnings and your browser\'s DevTools are so useful.',
    },
  ],
};
