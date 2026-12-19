import { List } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './lists.md?raw';

export const lists: Skill = {
  id: 'html-lists',
  name: 'Lists',
  summary: 'Group items with bulleted, numbered and nested lists.',
  icon: List,
  badge: 'List Keeper',
  requires: ['html-elements'],
  lesson,
  challenges: [
    {
      id: 'html-lists-1',
      title: "Today's pastries",
      kind: 'build',
      runner: 'page',
      prompt: md('Under the heading, make a bulleted (unordered) list of **at least three** pastries the café sells.'),
      files: { html: { starter: d`
        <h2>Today's pastries</h2>
      ` } },
      solution: { html: d`
        <h2>Today's pastries</h2>
        <ul>
          <li>Croissant</li>
          <li>Banana bread</li>
          <li>Cinnamon roll</li>
        </ul>
      ` },
      tests: [
        {
          name: 'Has an unordered list (<ul>)',
          run: (t) => {
            t.assert(!t.$('ol') || t.$('ul'), 'You made an ordered list (`<ol>`). Order doesn\'t matter here, so use `<ul>`.');
            t.need('ul', 'Add a `<ul>` element to hold the list.');
          },
        },
        {
          name: 'Has at least 3 list items',
          run: (t) => {
            const items = t.$$('ul > li');
            t.assert(items.length >= 3, 'Your list has ' + items.length + ' item(s). Add at least 3 `<li>` items inside the `<ul>`.');
          },
        },
        {
          name: 'Every item has text',
          run: (t) => {
            const empty = t.$$('ul > li').filter((li) => !t.text(li));
            t.assert(!empty.length, 'One of your `<li>` items is empty. Put a pastry name in each.');
          },
        },
        {
          name: 'Only <li> elements directly inside the <ul>',
          run: (t) => {
            const ul = t.need('ul');
            const bad = Array.from(ul.children).filter((c) => c.tagName !== 'LI');
            t.assert(!bad.length, 'Only `<li>` can go directly inside a `<ul>`. Wrap the `<' + (bad[0] && bad[0].tagName.toLowerCase()) + '>` in an `<li>` or move it out.');
          },
        },
      ],
      hints: ['Start with `<ul>` and end with `</ul>`.', 'Each pastry goes in its own `<li>…</li>` between those tags.'],
    },
    {
      id: 'html-lists-2',
      title: 'Brewing steps',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'Pour-over coffee has to be made in a specific order. Make a numbered (ordered) list with these four steps, in this order:',
        '',
        '1. Heat water',
        '2. Grind beans',
        '3. Pour slowly',
        '4. Enjoy',
      ),
      files: { html: { starter: d`
        <h2>How we make pour-over</h2>
      ` } },
      solution: { html: d`
        <h2>How we make pour-over</h2>
        <ol>
          <li>Heat water</li>
          <li>Grind beans</li>
          <li>Pour slowly</li>
          <li>Enjoy</li>
        </ol>
      ` },
      tests: [
        {
          name: 'Uses an ordered list (<ol>)',
          run: (t) => {
            t.need('ol', t.$('ul') ? 'Steps have an order, so use `<ol>` instead of `<ul>`.' : 'Add an `<ol>` element.');
          },
        },
        {
          name: 'Has exactly 4 steps',
          run: (t) => {
            const n = t.$$('ol > li').length;
            t.assert(n === 4, 'Your list has ' + n + ' step(s). It needs exactly 4 `<li>` items.');
          },
        },
        {
          name: 'Steps are in the right order',
          run: (t) => {
            const words = ['heat', 'grind', 'pour', 'enjoy'];
            const items = t.$$('ol > li').map((li) => t.text(li).toLowerCase());
            words.forEach((w, i) => {
              t.assert(items[i] && items[i].includes(w), 'Step ' + (i + 1) + ' should be about "' + w + '". Yours says "' + (items[i] || 'nothing') + '".');
            });
          },
        },
        {
          name: 'Numbers come from the list, not typed by hand',
          run: (t) => {
            const typed = t.$$('ol > li').some((li) => /^\s*\d+[.)]/.test(li.textContent || ''));
            t.assert(!typed, 'Remove the numbers you typed. `<ol>` numbers the items automatically.');
          },
        },
      ],
      hints: ['It works just like `<ul>`, but the tag is `<ol>`.', 'Don\'t type the numbers yourself — the browser adds them.'],
      explain: 'If you later insert a step in the middle, `<ol>` renumbers everything automatically.',
    },
    {
      id: 'html-lists-3',
      title: 'Drinks menu',
      kind: 'build',
      runner: 'page',
      previewHeight: 280,
      prompt: md(
        'Build a menu as a nested list. The outer list has two items: **Hot drinks** and **Cold drinks**.',
        '',
        'Inside each of those items, nest another list with at least two drinks.',
      ),
      files: { html: { starter: d`
        <h2>Drinks</h2>
      ` } },
      solution: { html: d`
        <h2>Drinks</h2>
        <ul>
          <li>Hot drinks
            <ul>
              <li>Latte</li>
              <li>Mocha</li>
            </ul>
          </li>
          <li>Cold drinks
            <ul>
              <li>Cold brew</li>
              <li>Iced tea</li>
            </ul>
          </li>
        </ul>
      ` },
      tests: [
        {
          name: 'Outer list has two items',
          run: (t) => {
            const outer = t.$$('body > ul, body > ol')[0];
            t.assert(outer, 'Start with an outer `<ul>`.');
            const n = Array.from(outer.children).filter((c) => c.tagName === 'LI').length;
            t.assert(n === 2, 'The outer list should have 2 `<li>` items (Hot drinks and Cold drinks). It has ' + n + '.');
          },
        },
        {
          name: 'Items say “Hot drinks” and “Cold drinks”',
          run: (t) => {
            const outer = t.need('body > ul, body > ol');
            const lis = Array.from(outer.children).filter((c) => c.tagName === 'LI');
            const own = (li: Element) => Array.from(li.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').toLowerCase();
            t.assert(lis[0] && own(lis[0]).includes('hot'), 'The first outer item should start with **Hot drinks**.');
            t.assert(lis[1] && own(lis[1]).includes('cold'), 'The second outer item should start with **Cold drinks**.');
          },
        },
        {
          name: 'Nested lists are inside the <li> items',
          run: (t) => {
            const stray = t.$('ul > ul, ul > ol, ol > ul, ol > ol');
            t.assert(!stray, 'A nested list is sitting directly inside the outer list. Move it *inside* the `<li>`, before its closing `</li>`.');
            const outer = t.need('body > ul, body > ol');
            const lis = Array.from(outer.children).filter((c) => c.tagName === 'LI');
            lis.forEach((li, i) => {
              const inner = li.querySelector('ul, ol');
              t.assert(inner, 'Outer item ' + (i + 1) + ' needs its own nested `<ul>` inside it.');
            });
          },
        },
        {
          name: 'Each nested list has at least 2 drinks',
          run: (t) => {
            const outer = t.need('body > ul, body > ol');
            const lis = Array.from(outer.children).filter((c) => c.tagName === 'LI');
            lis.forEach((li, i) => {
              const inner = li.querySelector('ul, ol');
              const n = inner ? inner.querySelectorAll(':scope > li').length : 0;
              t.assert(n >= 2, 'The nested list in item ' + (i + 1) + ' has ' + n + ' drink(s). Add at least 2.');
            });
          },
        },
      ],
      hints: [
        'Write the outer list first with two `<li>` items, each with just its text.',
        'Then, inside the first `<li>`, after the words *Hot drinks*, add a new `<ul>` with its own `<li>` items. Close the inner `</ul>` before `</li>`.',
      ],
      explain: 'Indenting each level makes nested lists much easier to read and to debug.',
    },
  ],
};
