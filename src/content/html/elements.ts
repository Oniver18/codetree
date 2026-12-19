import { Code } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './elements.md?raw';

export const elements: Skill = {
  id: 'html-elements',
  name: 'Elements & tags',
  summary: 'Write headings and paragraphs, the building blocks of every page.',
  icon: Code,
  badge: 'Tag Smith',
  requires: [],
  lesson,
  challenges: [
    {
      id: 'html-elements-1',
      title: 'Your first heading',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'The Copper Kettle Café needs a homepage, and every page starts with a main heading.',
        '',
        'Add an `<h1>` heading that says **Copper Kettle Café**.',
      ),
      files: { html: { starter: d`
        <!-- Write your heading below this line -->
      ` } },
      solution: { html: d`
        <!-- Write your heading below this line -->
        <h1>Copper Kettle Café</h1>
      ` },
      tests: [
        {
          name: 'Has an <h1> element',
          run: (t) => {
            t.need('h1', 'There is no `<h1>` yet. Type `<h1>`, then the text, then close it with `</h1>`.');
          },
        },
        {
          name: 'The heading says “Copper Kettle Café”',
          run: (t) => {
            const text = t.text(t.need('h1', 'Add the `<h1>` first.'));
            t.assert(text.length > 0, 'Your `<h1>` is empty. Put the café name between `<h1>` and `</h1>`.');
            t.assert(/copper\s+kettle/i.test(text), 'Your heading says "' + text + '". Make it say **Copper Kettle Café**.');
          },
        },
      ],
      hints: [
        'A heading uses a pair of tags: an opening `<h1>` and a closing `</h1>`. The closing tag has a slash.',
        'The text goes between the two tags, like `<h1>Your text</h1>`.',
      ],
      explain:
        'The browser shows `<h1>` text large and bold because it is the most important heading on the page. Screen readers and search engines also use it to understand what the page is about.',
    },
    {
      id: 'html-elements-2',
      title: 'Add a tagline',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'Under the heading, add a paragraph (`<p>`) that describes the café.',
        '',
        'Somewhere in that sentence, use the words **every day**, and mark them as important with `<strong>`.',
      ),
      files: { html: { starter: d`
        <h1>Copper Kettle Café</h1>
      ` } },
      solution: { html: d`
        <h1>Copper Kettle Café</h1>
        <p>Small-batch coffee and pastries, baked <strong>every day</strong>.</p>
      ` },
      tests: [
        {
          name: 'Keeps the <h1> heading',
          run: (t) => {
            t.need('h1', 'Keep the `<h1>` heading at the top.');
          },
        },
        {
          name: 'Has a paragraph with a sentence in it',
          run: (t) => {
            const p = t.need('p', 'Add a paragraph: `<p>` … `</p>`.');
            t.assert(t.text(p).length >= 10, 'Your paragraph is very short. Write a full sentence about the café.');
          },
        },
        {
          name: 'The paragraph comes after the heading',
          run: (t) => {
            const h1 = t.need('h1');
            const p = t.need('p');
            t.assert(h1.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING, 'Move the paragraph below the `<h1>`.');
          },
        },
        {
          name: '“every day” is wrapped in <strong> inside the paragraph',
          run: (t) => {
            const strong = t.$('strong');
            t.assert(strong, 'Wrap the words **every day** in `<strong>` and `</strong>`.');
            t.assert(strong.closest('p'), 'Your `<strong>` is outside the paragraph. Move it inside `<p>` … `</p>`.');
            t.assert(/every\s+day/i.test(t.text(strong)), 'Your `<strong>` contains "' + t.text(strong) + '". It should contain the words **every day**.');
          },
        },
      ],
      hints: [
        'A paragraph is written `<p>Your sentence here.</p>` on a new line under the heading.',
        'Put `<strong>` right before the word *every* and `</strong>` right after *day*, all inside the paragraph.',
        'For example: `<p>Coffee roasted <strong>every day</strong>.</p>`',
      ],
      explain:
        '`<strong>` is nested inside `<p>`, so it is closed before the paragraph closes. Use `<strong>` for importance, not just to make text bold. For purely visual bold text, you will use CSS.',
    },
    {
      id: 'html-elements-3',
      title: 'Outline the page',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'Good pages have a clear outline, like a table of contents. Add two sections below the tagline:',
        '',
        '- an `<h2>` that says **Menu**, followed by a paragraph',
        '- an `<h2>` that says **Visit us**, followed by a paragraph',
        '',
        'Keep just one `<h1>` on the page.',
      ),
      files: { html: { starter: d`
        <h1>Copper Kettle Café</h1>
        <p>Small-batch coffee and pastries, baked <strong>every day</strong>.</p>

        <!-- Add the two sections here -->
      ` } },
      solution: { html: d`
        <h1>Copper Kettle Café</h1>
        <p>Small-batch coffee and pastries, baked <strong>every day</strong>.</p>

        <h2>Menu</h2>
        <p>Espresso, lattes, cold brew and seasonal specials.</p>

        <h2>Visit us</h2>
        <p>12 Harbor Street. Open 7am to 6pm.</p>
      ` },
      tests: [
        {
          name: 'Exactly one <h1>',
          run: (t) => {
            const n = t.$$('h1').length;
            t.assert(n === 1, n === 0 ? 'Keep the `<h1>` with the café name.' : 'There are ' + n + ' `<h1>` headings. Use one `<h1>` for the page title and `<h2>` for sections.');
          },
        },
        {
          name: 'An <h2> that says “Menu”',
          run: (t) => {
            t.assert(t.$$('h2').some((h) => /menu/i.test(t.text(h))), 'Add an `<h2>` section heading with the text **Menu**.');
          },
        },
        {
          name: 'An <h2> that says “Visit us”',
          run: (t) => {
            t.assert(t.$$('h2').some((h) => /visit/i.test(t.text(h))), 'Add an `<h2>` section heading with the text **Visit us**.');
          },
        },
        {
          name: 'Each <h2> has a paragraph right after it',
          run: (t) => {
            const hs = t.$$('h2');
            t.assert(hs.length >= 2, 'Add both `<h2>` headings first.');
            for (const h of hs) {
              const next = h.nextElementSibling;
              t.assert(next && next.tagName === 'P' && t.text(next).length > 0, 'The "' + t.text(h) + '" heading needs a `<p>` with some text directly after it.');
            }
          },
        },
        {
          name: '“Menu” comes before “Visit us”',
          run: (t) => {
            const hs = t.$$('h2').map((h) => t.text(h).toLowerCase());
            const m = hs.findIndex((x) => x.includes('menu'));
            const v = hs.findIndex((x) => x.includes('visit'));
            t.assert(m !== -1 && v !== -1 && m < v, 'Put the **Menu** section first, then **Visit us**.');
          },
        },
      ],
      hints: [
        'Each section is a heading plus a paragraph: `<h2>Menu</h2>` then `<p>…</p>`.',
        'Sections use `<h2>` because they sit one level below the page title (`<h1>`).',
      ],
      explain:
        'Screen reader users often jump between headings to skim a page, the same way you skim visually. A clean `h1` → `h2` outline makes that work.',
    },
  ],
};
