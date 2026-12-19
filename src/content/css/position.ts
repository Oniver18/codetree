import { Layers } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './position.md?raw';

export const position: Skill = {
  id: 'css-position',
  name: 'Positioning',
  summary: 'Pin, layer and stick elements exactly where you want them.',
  icon: Layers,
  badge: 'Pinpoint',
  requires: ['css-box'],
  lesson,
  challenges: [
    {
      id: 'css-position-1',
      title: 'Pin the tag',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 190,
      baseCss: '.card{background:#2a2420;padding:24px;border-radius:12px;width:280px;margin:20px auto}.card h2{margin:0 0 6px}.card p{margin:0;color:#bbb}.tag{background:#d97a3a;color:#fff;font-size:12px;font-weight:700;padding:4px 8px;border-radius:6px}',
      prompt: md('Pin the **NEW** tag to the card\'s top-right corner: **10px** from the top edge and **10px** from the right edge.'),
      files: {
        html: { starter: d`
          <div class="card">
            <span class="tag">NEW</span>
            <h2>Maple oat latte</h2>
            <p>Our fall special is back.</p>
          </div>
        `, editable: false },
        css: { starter: d`
          .card {

          }

          .tag {

          }
        ` },
      },
      solution: { css: d`
        .card {
          position: relative;
        }

        .tag {
          position: absolute;
          top: 10px;
          right: 10px;
        }
      ` },
      tests: [
        {
          name: 'Tag is 10px from the card\'s top',
          run: (t) => {
            const c = t.rect('.card');
            const g = t.rect('.tag');
            t.assert(t.css('.tag', 'position') === 'absolute', 'Give `.tag` `position: absolute;` so you can place it with `top` and `right`.');
            t.assert(Math.abs(g.top - c.top - 10) <= 1, Math.abs(g.top - 10) <= 1 ? 'The tag is pinned to the top of the page, not the card. Add `position: relative;` to `.card`.' : 'The tag is ' + Math.round(g.top - c.top) + 'px from the card\'s top. Use `top: 10px;`.');
          },
        },
        {
          name: 'Tag is 10px from the card\'s right edge',
          run: (t) => {
            const c = t.rect('.card');
            const g = t.rect('.tag');
            t.assert(Math.abs(c.right - g.right - 10) <= 1, 'The tag is ' + Math.round(c.right - g.right) + 'px from the card\'s right edge. Use `right: 10px;`' + (t.css('.card', 'position') === 'static' ? ' and give `.card` `position: relative;`.' : '.'));
          },
        },
      ],
      hints: [
        'The tag needs `position: absolute` with `top` and `right`.',
        'Absolute elements position themselves against the nearest *positioned* ancestor. Make the card that ancestor.',
      ],
    },
    {
      id: 'css-position-2',
      title: 'Dropdown behind the hero',
      kind: 'debug',
      runner: 'page',
      previewHeight: 240,
      baseCss: '.toggle{background:#2a2a2a;border:1px solid #444;color:#eee;border-radius:8px;padding:8px 12px;font:inherit}.dropdown li{padding:4px 0}',
      prompt: md(
        'The dropdown menu opens **behind** the orange hero banner, so customers can\'t see it.',
        '',
        'Fix the CSS so the dropdown appears on top. Don\'t move the hero.',
      ),
      files: {
        html: { starter: d`
          <div class="nav">
            <button class="toggle">Menu ▾</button>
            <ul class="dropdown">
              <li>Coffee</li>
              <li>Tea</li>
              <li>Pastries</li>
            </ul>
          </div>
          <div class="hero">Fall specials are here</div>
        `, editable: false },
        css: { starter: d`
          .nav {
            position: relative;
          }

          .dropdown {
            position: absolute;
            top: 44px;
            left: 0;
            margin: 0;
            padding: 8px 16px;
            list-style: none;
            background: #2f2620;
            border-radius: 10px;
          }

          .hero {
            position: relative;
            z-index: 1;
            height: 160px;
            margin-top: 8px;
            background: #d97a3a;
            border-radius: 12px;
            display: grid;
            place-items: center;
            font-weight: 700;
          }
        ` },
      },
      solution: { css: d`
        .nav {
          position: relative;
          z-index: 2;
        }

        .dropdown {
          position: absolute;
          top: 44px;
          left: 0;
          margin: 0;
          padding: 8px 16px;
          list-style: none;
          background: #2f2620;
          border-radius: 10px;
        }

        .hero {
          position: relative;
          z-index: 1;
          height: 160px;
          margin-top: 8px;
          background: #d97a3a;
          border-radius: 12px;
          display: grid;
          place-items: center;
          font-weight: 700;
        }
      ` },
      tests: [
        {
          name: 'The dropdown is on top of the hero',
          run: (t) => {
            const r = t.rect('.dropdown');
            const hit = document.elementFromPoint(r.left + r.width / 2, r.bottom - 6);
            const dd = t.need('.dropdown');
            t.assert(hit && dd.contains(hit), 'The hero still covers the dropdown. The hero has `z-index: 1`, so the dropdown (or the `.nav` that contains it) needs a higher `z-index`.');
          },
        },
        {
          name: 'The hero stays in place',
          run: (t) => {
            const h = t.rect('.hero');
            const n = t.rect('.nav');
            t.assert(Math.abs(h.top - n.bottom - 8) <= 1 && h.height === 160, 'Keep the hero where it was: just below the nav, 160px tall.');
          },
        },
      ],
      hints: [
        'Which element has a `z-index` right now? Which one needs to beat it?',
        'Give `.dropdown` (or `.nav`) `z-index: 2;` or higher.',
      ],
      explain: 'Bigger z-index wins, but only between elements in the same *stacking context*. That\'s why sometimes you need to raise the parent (`.nav`) rather than the child.',
    },
    {
      id: 'css-position-3',
      title: 'Sticky header',
      kind: 'build',
      runner: 'page',
      previewHeight: 260,
      baseCss: 'body{margin:0 16px}header{background:#241e1a;padding:14px 16px;border-radius:0 0 12px 12px;font-weight:700;color:#d97a3a}.long p{color:#aaa;margin:16px 0}.long{height:1400px}',
      prompt: md('Scroll the preview: the header disappears. Make the `header` **stick to the top** of the screen while the page scrolls.'),
      files: {
        html: { starter: d`
          <header>Copper Kettle Café</header>
          <div class="long">
            <p>Scroll down…</p>
            <p>Our espresso blend is roasted every Tuesday.</p>
            <p>Pastries come out of the oven at 6:30am.</p>
            <p>Keep scrolling — the header should stay with you.</p>
          </div>
        `, editable: false },
        css: { starter: d`
          header {

          }
        ` },
      },
      solution: { css: d`
        header {
          position: sticky;
          top: 0;
        }
      ` },
      tests: [
        {
          name: 'Header stays at the top after scrolling',
          run: async (t) => {
            window.scrollTo(0, 500);
            await t.wait(60);
            const scrolled = (document.scrollingElement || document.documentElement).scrollTop;
            const top = t.rect('header').top;
            window.scrollTo(0, 0);
            t.assert(scrolled > 100, 'The page could not scroll — make sure the header doesn\'t cover everything.');
            t.assert(Math.abs(top) <= 1, 'After scrolling, the header is at ' + Math.round(top) + 'px (off screen). Use `position: sticky;` with `top: 0;`.');
          },
        },
      ],
      hints: ['`position: sticky` needs a threshold to stick at, like `top: 0`.'],
      explain: '`position: fixed; top: 0;` also keeps the header visible, but it covers the start of the page because it leaves the flow. Sticky keeps its space.',
    },
  ],
};
