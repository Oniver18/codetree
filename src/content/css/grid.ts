import { LayoutGrid } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './grid.md?raw';

const tileCss = '.tile{height:64px;background:#3a2f28;border-radius:10px;display:grid;place-items:center;color:#e8c8b0;font-weight:700}.featured{background:#d97a3a;color:#fff}';

export const grid: Skill = {
  id: 'css-grid',
  name: 'Grid',
  summary: 'Build two-dimensional layouts with rows, columns and areas.',
  icon: LayoutGrid,
  badge: 'Grid Runner',
  requires: ['css-flexbox'],
  lesson,
  challenges: [
    {
      id: 'css-grid-1',
      title: 'Photo grid',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 190,
      baseCss: tileCss,
      prompt: md('Make `.gallery` a grid of **3 equal columns** with **12px** gaps between rows and columns.'),
      files: {
        html: { starter: d`
          <div class="gallery">
            <div class="tile">1</div>
            <div class="tile">2</div>
            <div class="tile">3</div>
            <div class="tile">4</div>
            <div class="tile">5</div>
            <div class="tile">6</div>
          </div>
        `, editable: false },
        css: { starter: d`
          .gallery {

          }
        ` },
      },
      solution: { css: d`
        .gallery {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
      ` },
      tests: [
        {
          name: 'Three tiles per row',
          run: (t) => {
            const r = t.$$('.tile').map((x) => x.getBoundingClientRect());
            const perRow = r.filter((x) => Math.abs(x.top - r[0].top) < 1).length;
            t.assert(perRow === 3, 'There are ' + perRow + ' tile(s) in the first row. Use `grid-template-columns: repeat(3, 1fr);`.');
          },
        },
        {
          name: 'Columns are equal and fill the width',
          run: (t) => {
            const g = t.rect('.gallery');
            const r = t.$$('.tile').map((x) => x.getBoundingClientRect());
            t.assert(r.every((x) => Math.abs(x.width - r[0].width) <= 1), 'The columns aren\'t equal. Use `1fr` for each column.');
            t.assert(Math.abs(r[2].right - g.right) <= 1, 'The grid doesn\'t fill the width. Use `fr` units instead of fixed sizes.');
          },
        },
        {
          name: '12px gaps',
          run: (t) => {
            const r = t.$$('.tile').map((x) => x.getBoundingClientRect());
            const col = Math.round(r[1].left - r[0].right);
            const row = Math.round(r[3].top - r[0].bottom);
            t.assert(Math.abs(col - 12) <= 1, 'The gap between columns is ' + col + 'px. Add `gap: 12px;`.');
            t.assert(Math.abs(row - 12) <= 1, 'The gap between rows is ' + row + 'px. `gap: 12px;` sets both.');
          },
        },
      ],
      hints: ['`display: grid;` first, then `grid-template-columns`.', 'Three equal columns: `repeat(3, 1fr)`.'],
    },
    {
      id: 'css-grid-2',
      title: 'Featured tile',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 190,
      baseCss: tileCss,
      prompt: md('Make the orange `.featured` tile stretch across **two columns**, like the target.'),
      files: {
        html: { starter: d`
          <div class="gallery">
            <div class="tile featured">Today's pick</div>
            <div class="tile">2</div>
            <div class="tile">3</div>
            <div class="tile">4</div>
            <div class="tile">5</div>
          </div>
        `, editable: false },
        css: { starter: d`
          .gallery {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 12px;
          }

          .featured {

          }
        ` },
      },
      solution: { css: d`
        .gallery {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .featured {
          grid-column: span 2;
        }
      ` },
      tests: [
        {
          name: 'Featured tile spans two columns',
          run: (t) => {
            const f = t.rect('.featured');
            const n = t.$$('.tile:not(.featured)')[0].getBoundingClientRect();
            const expected = n.width * 2 + 12;
            t.assert(Math.abs(f.width - expected) <= 2, 'The featured tile is ' + Math.round(f.width) + 'px wide; two columns plus the gap is about ' + Math.round(expected) + 'px. Use `grid-column: span 2;`.');
          },
        },
        {
          name: 'Tile 2 sits next to it on the first row',
          run: (t) => {
            const f = t.rect('.featured');
            const second = t.$$('.tile')[1].getBoundingClientRect();
            t.assert(Math.abs(second.top - f.top) < 1, 'Tile 2 should fill the third column of the first row.');
          },
        },
        {
          name: 'Still three columns',
          run: (t) => {
            const r = t.$$('.tile').slice(2).map((x) => x.getBoundingClientRect());
            t.assert(r.length === 3 && r.every((x) => Math.abs(x.top - r[0].top) < 1), 'Keep the 3-column grid: tiles 3, 4 and 5 should share the second row.');
          },
        },
      ],
      hints: ['The property is `grid-column`, and the value says how many columns to span.'],
    },
    {
      id: 'css-grid-3',
      title: 'Page layout',
      kind: 'recreate',
      runner: 'page',
      target: true,
      previewHeight: 320,
      baseCss: 'body{margin:16px}.page{height:288px}.page>*{background:#2a2420;border-radius:10px;padding:10px;display:grid;place-items:center;color:#ccc}.top,.bottom{background:#3a2f28}',
      prompt: md(
        'Build this layout with grid, with a **12px** gap:',
        '',
        '- header across the top',
        '- a **160px** sidebar on the left',
        '- main content filling the rest',
        '- footer across the bottom',
        '',
        'The header and footer should only be as tall as their content; main gets the remaining height.',
      ),
      files: {
        html: { starter: d`
          <div class="page">
            <header class="top">Header</header>
            <aside class="side">Sidebar</aside>
            <main class="content">Main</main>
            <footer class="bottom">Footer</footer>
          </div>
        `, editable: false },
        css: { starter: d`
          .page {

          }
        ` },
      },
      solution: { css: d`
        .page {
          display: grid;
          grid-template-columns: 160px 1fr;
          grid-template-rows: auto 1fr auto;
          grid-template-areas:
            "header header"
            "side   main"
            "footer footer";
          gap: 12px;
        }

        .top { grid-area: header; }
        .side { grid-area: side; }
        .content { grid-area: main; }
        .bottom { grid-area: footer; }
      ` },
      tests: [
        {
          name: 'Header spans the full width',
          run: (t) => {
            const p = t.rect('.page');
            const h = t.rect('.top');
            t.assert(Math.abs(h.left - p.left) <= 1 && Math.abs(h.right - p.right) <= 1, 'The header should stretch across both columns. With areas: `"header header"` in the first row.');
          },
        },
        {
          name: '160px sidebar on the left',
          run: (t) => {
            const p = t.rect('.page');
            const s = t.rect('.side');
            const h = t.rect('.top');
            t.assert(Math.abs(s.width - 160) <= 1, 'The sidebar is ' + Math.round(s.width) + 'px wide. Make the first column `160px`.');
            t.assert(Math.abs(s.left - p.left) <= 1 && s.top > h.bottom, 'The sidebar should be on the left, below the header.');
          },
        },
        {
          name: 'Main fills the rest, beside the sidebar',
          run: (t) => {
            const p = t.rect('.page');
            const s = t.rect('.side');
            const m = t.rect('.content');
            t.assert(Math.abs(m.top - s.top) <= 1, 'Main should be on the same row as the sidebar.');
            t.assert(Math.abs(m.left - s.right - 12) <= 1, 'Leave a 12px gap between the sidebar and main.');
            t.assert(Math.abs(m.right - p.right) <= 1, 'Main should stretch to the right edge. Use `1fr` for the second column.');
          },
        },
        {
          name: 'Footer spans the bottom; main takes the leftover height',
          run: (t) => {
            const p = t.rect('.page');
            const f = t.rect('.bottom');
            const h = t.rect('.top');
            const m = t.rect('.content');
            t.assert(Math.abs(f.left - p.left) <= 1 && Math.abs(f.right - p.right) <= 1 && f.top > m.bottom, 'The footer should stretch across the bottom, below main.');
            t.assert(h.height < 80 && f.height < 80 && m.height > 100, 'Make the rows `auto 1fr auto` so the header and footer fit their content and main grows.');
          },
        },
      ],
      hints: [
        'Columns: `160px 1fr`. Rows: `auto 1fr auto`.',
        'Name each child with `grid-area`, then draw the layout with `grid-template-areas`, one quoted string per row.',
      ],
      explain: 'Without areas you could use `grid-column: 1 / -1` on the header and footer. Areas are just easier to read later.',
    },
  ],
};
