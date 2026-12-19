import { Accessibility } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './a11y.md?raw';

export const a11y: Skill = {
  id: 'html-a11y',
  name: 'Accessible HTML',
  summary: 'Make pages that work for screen readers, keyboards and everyone.',
  icon: Accessibility,
  badge: 'Inclusive Builder',
  requires: ['html-tables', 'html-forms'],
  lesson,
  challenges: [
    {
      id: 'html-a11y-1',
      title: 'Alt text audit',
      kind: 'debug',
      runner: 'page',
      previewHeight: 330,
      baseCss: 'img{display:block;margin:8px 0}.logo{width:64px}.divider{width:240px}.photo{width:240px}',
      prompt: md(
        'Fix the alt text on all three images:',
        '',
        '- the **logo** is informative: describe it',
        '- the **divider** is purely decorative: give it an empty alt (`alt=""`)',
        '- the **photo** has useless alt text: describe what it shows',
      ),
      files: { html: { starter: d`
        <img class="logo" src="img/logo.svg">
        <h1>Copper Kettle Café</h1>
        <img class="divider" src="img/divider.svg" alt="divider image">
        <p>Fresh from the oven this morning:</p>
        <img class="photo" src="img/pastries.svg" alt="image">
      ` } },
      solution: { html: d`
        <img class="logo" src="img/logo.svg" alt="Copper Kettle Café logo">
        <h1>Copper Kettle Café</h1>
        <img class="divider" src="img/divider.svg" alt="">
        <p>Fresh from the oven this morning:</p>
        <img class="photo" src="img/pastries.svg" alt="A tray of golden croissants and a chocolate donut">
      ` },
      tests: [
        {
          name: 'Every image has an alt attribute',
          run: (t) => {
            const missing = t.$$('img').filter((i) => !i.hasAttribute('alt'));
            t.assert(!missing.length, 'The ' + (missing[0] && missing[0].className) + ' image has no `alt` attribute at all. Add one.');
          },
        },
        {
          name: 'The logo has a description',
          run: (t) => {
            const alt = (t.need('img.logo').getAttribute('alt') || '').trim();
            t.assert(alt.length >= 4, 'Describe the logo, for example `alt="Copper Kettle Café logo"`.');
            t.assert(/logo|copper|kettle/i.test(alt), 'Say what the logo is — mention the café or that it\'s a logo.');
          },
        },
        {
          name: 'The decorative divider has an empty alt',
          run: (t) => {
            const alt = t.need('img.divider').getAttribute('alt');
            t.assert(alt === '', 'The divider is decoration. Use `alt=""` (nothing between the quotes) so screen readers skip it. Right now it\'s "' + alt + '".');
          },
        },
        {
          name: 'The photo has a useful description',
          run: (t) => {
            const alt = (t.need('img.photo').getAttribute('alt') || '').trim();
            t.assert(alt.length >= 10 && !/^(image|photo|picture|img)$/i.test(alt), 'Describe what\'s in the photo, like the pastries you see in it.');
          },
        },
      ],
      hints: [
        'Ask for each image: would someone who can\'t see it miss information? If yes, describe it. If no, `alt=""`.',
        'Empty alt means the attribute is there with nothing inside: `alt=""`.',
      ],
    },
    {
      id: 'html-a11y-2',
      title: 'Real buttons, clear links',
      kind: 'debug',
      runner: 'page',
      baseCss: '.btn,button{display:inline-block;padding:10px 16px;border-radius:8px;background:#d97a3a;color:#fff;border:0;font:inherit;cursor:pointer}',
      prompt: md(
        'Two problems on this page:',
        '',
        '1. The **Order now** "button" is a `<div>`, so keyboard users can\'t reach it. Make it a real `<button>`.',
        '2. The **click here** link means nothing on its own. Rewrite the link text so it says where it goes (it goes to the menu).',
      ),
      files: { html: { starter: d`
        <h1>Copper Kettle Café</h1>
        <div class="btn">Order now</div>
        <p>To see what we serve, <a href="menu.html">click here</a>.</p>
      ` } },
      solution: { html: d`
        <h1>Copper Kettle Café</h1>
        <button class="btn" type="button">Order now</button>
        <p><a href="menu.html">See what we serve on our menu</a>.</p>
      ` },
      tests: [
        {
          name: 'No clickable <div> left',
          run: (t) => {
            t.assert(!t.$('div.btn'), 'Replace `<div class="btn">` with `<button>` (and the closing `</div>` with `</button>`).');
          },
        },
        {
          name: 'Order now is a <button>',
          run: (t) => {
            const b = t.$$('button').find((x) => /order/i.test(t.text(x)));
            t.assert(b, 'Add a `<button>` that says **Order now**.');
          },
        },
        {
          name: 'The menu link has descriptive text',
          run: (t) => {
            const a = t.$('a[href="menu.html"]');
            t.assert(a, 'Keep the link to `menu.html`.');
            const text = t.text(a).toLowerCase();
            t.assert(!/^(click )?here$|^click$|^link$|^read more$/.test(text), '"' + text + '" still doesn\'t say where the link goes.');
            t.assert(/menu/.test(text), 'Make the link text mention the menu, like **See our menu**.');
          },
        },
      ],
      hints: [
        '`<button>` gets keyboard focus, Enter/Space activation and a screen reader announcement for free.',
        'Move the meaningful words *inside* the link: `<a href="menu.html">See our menu</a>`.',
      ],
      explain: 'Press Tab in the preview: focus now lands on the button. A `<div>` would have been skipped completely.',
    },
    {
      id: 'html-a11y-3',
      title: 'Icon buttons and headings',
      kind: 'debug',
      runner: 'page',
      previewHeight: 300,
      baseCss: 'button{background:#2a2a2a;border:1px solid #444;border-radius:8px;padding:8px;color:#eee}',
      prompt: md(
        'Fix two more issues:',
        '',
        '1. The search button only contains an icon, so a screen reader announces just "button". Give it an `aria-label` of **Search**.',
        '2. The headings jump from `<h1>` to `<h4>`. Change the section headings to `<h2>`.',
      ),
      files: { html: { starter: d`
        <header>
          <h1>Copper Kettle Café</h1>
          <button>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>
          </button>
        </header>
        <main>
          <h4>Menu</h4>
          <p>Coffee, tea and pastries.</p>
          <h4>Visit</h4>
          <p>12 Harbor Street.</p>
        </main>
      ` } },
      solution: { html: d`
        <header>
          <h1>Copper Kettle Café</h1>
          <button aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>
          </button>
        </header>
        <main>
          <h2>Menu</h2>
          <p>Coffee, tea and pastries.</p>
          <h2>Visit</h2>
          <p>12 Harbor Street.</p>
        </main>
      ` },
      tests: [
        {
          name: 'The icon button has an accessible name',
          run: (t) => {
            const b = t.need('button');
            const name = (b.getAttribute('aria-label') || '').trim() || t.text(b);
            t.assert(name, 'Add `aria-label="Search"` to the `<button>` tag.');
            t.assert(/search/i.test(name), 'The button\'s label should say **Search**.');
          },
        },
        {
          name: 'No <h4> headings left',
          run: (t) => {
            t.assert(!t.$('h4'), 'Change each `<h4>` (and its closing `</h4>`) to `<h2>`.');
          },
        },
        {
          name: 'Heading levels never skip',
          run: (t) => {
            let prev = 0;
            for (const h of t.$$('h1, h2, h3, h4, h5, h6')) {
              const lvl = +h.tagName[1];
              t.assert(lvl <= prev + 1, '"' + t.text(h) + '" is an h' + lvl + ' right after an h' + prev + '. Don\'t skip levels.');
              prev = lvl;
            }
          },
        },
      ],
      hints: ['Attributes go in the opening tag: `<button aria-label="Search">`.', 'Rename both the opening and closing tags of each section heading.'],
    },
  ],
};
