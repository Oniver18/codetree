import { Coffee } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './project.md?raw';
import { formCss } from './forms';

const css = formCss + 'table{border-collapse:collapse}th,td{border:1px solid #444;padding:6px 12px;text-align:left}img{max-width:220px;display:block}nav a{margin-right:12px}';

const part1 = d`
  <header>
    <h1>Copper Kettle Café</h1>
    <nav>
      <a href="#menu">Menu</a>
      <a href="#pastries">Pastries</a>
      <a href="#visit">Visit</a>
    </nav>
  </header>
  <main>
    <section id="menu">
      <h2>Menu</h2>
      <p>Small-batch espresso, lattes and cold brew.</p>
      <img src="img/latte.svg" alt="A latte with a leaf drawn in the foam">
    </section>
    <section id="pastries">
      <h2>Today's pastries</h2>
      <ul>
        <li>Croissant</li>
        <li>Banana bread</li>
        <li>Cinnamon roll</li>
      </ul>
    </section>
    <section id="visit">
      <h2>Visit us</h2>
      <p>12 Harbor Street. <a href="mailto:hello@copperkettle.cafe">Email us</a>.</p>
    </section>
  </main>
`;

const part2 = part1.replace(
  '</main>\n',
  d`
    <section id="hours">
      <h2>Opening hours</h2>
      <table>
        <thead><tr><th scope="col">Day</th><th scope="col">Hours</th></tr></thead>
        <tbody>
          <tr><td>Mon–Fri</td><td>7am – 6pm</td></tr>
          <tr><td>Sat–Sun</td><td>8am – 4pm</td></tr>
        </tbody>
      </table>
    </section>
    <section id="newsletter">
      <h2>Newsletter</h2>
      <form>
        <label for="email">Email</label>
        <input type="email" id="email" name="email" required>
        <button type="submit">Subscribe</button>
      </form>
    </section>
  `.replace(/^(?=.)/gm, '  ') +
    d`
    </main>
    <footer>
      <p>© Copper Kettle Café</p>
    </footer>
  `,
);

export const project: Skill = {
  id: 'html-project',
  name: 'Project: Café homepage',
  summary: 'Build a complete, accessible homepage from scratch.',
  icon: Coffee,
  badge: 'HTML Hero',
  project: true,
  requires: ['html-a11y'],
  lesson,
  challenges: [
    {
      id: 'html-project-1',
      title: 'Part 1: Structure and content',
      kind: 'project',
      runner: 'page',
      baseCss: css,
      previewHeight: 420,
      prompt: md(
        'Build the top and middle of the homepage:',
        '',
        '- a `<header>` with the café name in an `<h1>` and a `<nav>` of at least 3 links',
        '- a `<main>` with at least **3 sections**, each with an `<h2>`',
        '- somewhere in main: an image with good alt text, and a list of at least 3 items',
        '- at least one link to another page or site',
      ),
      files: { html: { starter: d`
        <!-- Part 1: header and main content -->

      ` } },
      solution: { html: part1 },
      tests: [
        {
          name: 'Header with an <h1> and a <nav> of 3+ links',
          run: (t) => {
            t.need('header', 'Start with a `<header>`.');
            t.assert(t.$('header h1'), 'Put an `<h1>` with the café name inside the header.');
            t.assert(t.$$('header nav a').length >= 3, 'Add a `<nav>` inside the header with at least 3 links.');
          },
        },
        {
          name: '<main> with 3+ sections, each with an <h2>',
          run: (t) => {
            t.need('main', 'Add a `<main>` element after the header.');
            const secs = t.$$('main section');
            t.assert(secs.length >= 3, 'Add at least 3 `<section>`s inside main. You have ' + secs.length + '.');
            secs.forEach((s, i) => t.assert(s.querySelector('h2'), 'Section ' + (i + 1) + ' needs an `<h2>`.'));
          },
        },
        {
          name: 'An image with descriptive alt text',
          run: (t) => {
            const img = t.$('main img');
            t.assert(img, 'Add an image inside `<main>`, for example `img/latte.svg` or `img/pastries.svg`.');
            const alt = (img.getAttribute('alt') || '').trim();
            t.assert(alt.length >= 8, 'Give the image alt text that describes it.');
          },
        },
        {
          name: 'A list with 3+ items',
          run: (t) => {
            const list = t.$$('main ul, main ol').find((l) => l.querySelectorAll(':scope > li').length >= 3);
            t.assert(list, 'Add a `<ul>` or `<ol>` with at least 3 `<li>` items inside main.');
          },
        },
        {
          name: 'Exactly one <h1>, and headings never skip levels',
          run: (t) => {
            t.assert(t.$$('h1').length === 1, 'Use exactly one `<h1>`.');
            let prev = 0;
            for (const h of t.$$('h1, h2, h3, h4, h5, h6')) {
              const lvl = +h.tagName[1];
              t.assert(lvl <= prev + 1, '"' + t.text(h) + '" jumps from h' + prev + ' to h' + lvl + '.');
              prev = lvl;
            }
          },
        },
      ],
      hints: [
        'Start with the skeleton: `<header>`, then `<main>` holding three empty `<section>`s.',
        'Give each section an `<h2>` first, then add content: a paragraph, an image, a list.',
        'Images available: `img/latte.svg`, `img/pastries.svg`, `img/logo.svg`.',
      ],
    },
    {
      id: 'html-project-2',
      title: 'Part 2: Hours, signup and footer',
      kind: 'project',
      runner: 'page',
      carry: 'html-project-1',
      baseCss: css,
      previewHeight: 420,
      prompt: md(
        'Your Part 1 code is loaded. Finish the page:',
        '',
        '- a section with an **opening hours** `<table>` using `<th>` header cells',
        '- a **newsletter** `<form>` with a labeled, required email field and a submit button',
        '- a `<footer>` after `<main>`',
        '- every image has alt text and every form field has a label',
      ),
      files: { html: { starter: part1 } },
      solution: { html: part2 },
      tests: [
        {
          name: 'An opening-hours table with header cells',
          run: (t) => {
            const table = t.$('main table');
            t.assert(table, 'Add a `<table>` of opening hours inside a section in main.');
            t.assert(table.querySelectorAll('th').length >= 2, 'Use `<th>` cells for the table\'s column headers.');
            t.assert(table.querySelectorAll('td').length >= 2, 'Add at least one row of hours in `<td>` cells.');
          },
        },
        {
          name: 'A newsletter form with a required email field',
          run: (t) => {
            const input = t.$('form input[type="email"]') as HTMLInputElement;
            t.assert(input, 'Add a `<form>` with an `<input type="email">`.');
            t.assert(input.required, 'Make the email field `required`.');
            const btn = t.$('form button, form input[type="submit"]') as HTMLButtonElement;
            t.assert(btn && btn.type === 'submit', 'Add a submit button to the form.');
          },
        },
        {
          name: 'Every form field has a label',
          run: (t) => {
            const fields = t.$$('input, select, textarea') as HTMLInputElement[];
            t.assert(fields.length, 'Add the newsletter form first.');
            fields.forEach((f) => t.assert(f.type === 'submit' || (f.labels && f.labels.length), 'The ' + f.type + ' field has no connected label.'));
          },
        },
        {
          name: 'A footer after <main>',
          run: (t) => {
            const footer = t.need('footer', 'Add a `<footer>` at the end of the page.');
            const main = t.need('main');
            t.assert(!main.contains(footer) && main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING, 'Place the footer after the closing `</main>`.');
          },
        },
        {
          name: 'Every image has alt text',
          run: (t) => {
            const bad = t.$$('img').filter((i) => !i.hasAttribute('alt'));
            t.assert(!bad.length, 'Add an `alt` attribute to every image.');
          },
        },
        {
          name: 'Still has the Part 1 structure',
          run: (t) => {
            t.assert(t.$('header h1') && t.$$('header nav a').length >= 3, 'Keep your header with the `<h1>` and nav links.');
            t.assert(t.$$('main section').length >= 4, 'Main should now have at least 4 sections (your 3 plus the new ones).');
          },
        },
      ],
      hints: [
        'Add new `<section>`s inside `<main>` — before the closing `</main>` tag.',
        'The footer goes after `</main>`, at the very end.',
        'Look back at the Tables and Forms skills if you need a refresher on the exact tags.',
      ],
      explain: 'You just built a complete, semantic, accessible page. Next up: CSS, to make it look as good as it reads.',
    },
  ],
};
