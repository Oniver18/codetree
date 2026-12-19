import type { TestOut } from '../../types';
import { d, md } from '../helpers';
import { formCss } from './forms';

export const htmlTestOut: TestOut = {
  intro: 'Prove you already know HTML by building three small pages from scratch: a blog post, a data table and an accessible form.',
  grants: ['html-elements', 'html-links', 'html-lists', 'html-semantic', 'html-tables', 'html-forms', 'html-a11y', 'html-project'],
  challenges: [
    {
      id: 'html-testout-1',
      title: 'A blog post',
      kind: 'build',
      runner: 'page',
      previewHeight: 340,
      prompt: md(
        'Mark up a short blog post for the café\'s website:',
        '',
        '- an `<article>` containing an `<h2>` title and at least two paragraphs',
        '- one word or phrase marked as important with `<strong>`',
        '- an image with descriptive alt text (`img/pastries.svg`)',
        '- an ordered list of at least 3 steps',
        '- a link to `recipes.html`',
      ),
      files: { html: { starter: d`
        <h1>Copper Kettle Journal</h1>

      ` } },
      solution: { html: d`
        <h1>Copper Kettle Journal</h1>
        <article>
          <h2>How we bake our croissants</h2>
          <p>Every croissant starts the night before, and the butter is <strong>always cold</strong>.</p>
          <img src="img/pastries.svg" alt="A tray of golden croissants">
          <ol>
            <li>Laminate the dough</li>
            <li>Rest overnight</li>
            <li>Bake at dawn</li>
          </ol>
          <p>Want to try at home? Read our <a href="recipes.html">recipes</a>.</p>
        </article>
      ` },
      tests: [
        {
          name: 'An <article> with an <h2> and 2+ paragraphs',
          run: (t) => {
            const a = t.need('article', 'Wrap the post in an `<article>`.');
            t.assert(a.querySelector('h2'), 'Give the article an `<h2>` title.');
            t.assert(a.querySelectorAll('p').length >= 2, 'Write at least two paragraphs inside the article.');
          },
        },
        {
          name: 'Uses <strong> inside a paragraph',
          run: (t) => {
            t.assert(t.$('article p strong'), 'Mark something as important with `<strong>` inside a paragraph.');
          },
        },
        {
          name: 'Image with descriptive alt text',
          run: (t) => {
            const img = t.$('article img');
            t.assert(img, 'Add `img/pastries.svg` inside the article.');
            t.assert((img.getAttribute('alt') || '').trim().length >= 8, 'Describe the image in its alt text.');
          },
        },
        {
          name: 'An ordered list of 3+ steps',
          run: (t) => {
            t.assert(t.$$('article ol > li').length >= 3, 'Add an `<ol>` with at least 3 `<li>` steps.');
          },
        },
        {
          name: 'A link to recipes.html',
          run: (t) => {
            t.assert(t.$$('a').some((a) => /(^|\/)recipes\.html$/.test((a.getAttribute('href') || '').trim())), 'Add a link with `href="recipes.html"`.');
          },
        },
      ],
      hints: ['Everything goes inside one `<article>`.', 'An ordered list is `<ol>` with `<li>` items.'],
    },
    {
      id: 'html-testout-2',
      title: 'A data table',
      kind: 'build',
      runner: 'page',
      baseCss: 'table{border-collapse:collapse}th,td{border:1px solid #444;padding:6px 12px;text-align:left}',
      previewHeight: 280,
      prompt: md(
        'Build an accessible table of the week\'s coffee beans with:',
        '',
        '- a `<caption>`',
        '- a `<thead>` with column headers **Bean**, **Origin** and **Roast**, each with `scope="col"`',
        '- a `<tbody>` with at least 3 rows of 3 cells',
      ),
      files: { html: { starter: d`
        <h1>This week's beans</h1>

      ` } },
      solution: { html: d`
        <h1>This week's beans</h1>
        <table>
          <caption>Single-origin beans</caption>
          <thead>
            <tr><th scope="col">Bean</th><th scope="col">Origin</th><th scope="col">Roast</th></tr>
          </thead>
          <tbody>
            <tr><td>Yirgacheffe</td><td>Ethiopia</td><td>Light</td></tr>
            <tr><td>Huila</td><td>Colombia</td><td>Medium</td></tr>
            <tr><td>Sumatra</td><td>Indonesia</td><td>Dark</td></tr>
          </tbody>
        </table>
      ` },
      tests: [
        {
          name: 'Table starts with a caption',
          run: (t) => {
            const table = t.need('table', 'Add a `<table>`.');
            const first = table.firstElementChild;
            t.assert(first && first.tagName === 'CAPTION' && t.text(first), 'The first element inside the table should be a `<caption>` with text.');
          },
        },
        {
          name: 'Header cells Bean, Origin, Roast with scope="col"',
          run: (t) => {
            const ths = t.$$('thead th');
            t.assert(ths.length === 3, 'Put exactly 3 `<th>` cells in the `<thead>`.');
            ['bean', 'origin', 'roast'].forEach((w, i) => t.assert(t.text(ths[i]).toLowerCase().includes(w), 'Header ' + (i + 1) + ' should be **' + w + '**.'));
            t.assert(ths.every((th) => th.getAttribute('scope') === 'col'), 'Add `scope="col"` to every header cell.');
          },
        },
        {
          name: 'Body has 3+ rows of 3 cells',
          run: (t) => {
            const rows = t.$$('tbody tr');
            t.assert(rows.length >= 3, 'Add at least 3 rows inside `<tbody>`.');
            rows.forEach((r, i) => t.assert(r.children.length === 3, 'Row ' + (i + 1) + ' needs 3 cells.'));
            t.assert(t.$$('thead').length === 1, 'Use a `<thead>` for the header row.');
          },
        },
      ],
      hints: ['Order inside the table: caption, thead, tbody.'],
    },
    {
      id: 'html-testout-3',
      title: 'An accessible form',
      kind: 'build',
      runner: 'page',
      baseCss: formCss,
      previewHeight: 400,
      prompt: md(
        'Build a catering request form. Every field needs a connected label and a `name`:',
        '',
        '- **Name**: text, required',
        '- **Email**: email, required',
        '- **Phone**: telephone input',
        '- **Guests**: number between 10 and 200',
        '- **Details**: a multi-line `<textarea>`',
        '- a submit button',
      ),
      files: { html: { starter: d`
        <h1>Catering request</h1>

      ` } },
      solution: { html: d`
        <h1>Catering request</h1>
        <form>
          <label for="name">Name</label>
          <input id="name" name="name" type="text" required>
          <label for="email">Email</label>
          <input id="email" name="email" type="email" required>
          <label for="phone">Phone</label>
          <input id="phone" name="phone" type="tel">
          <label for="guests">Guests</label>
          <input id="guests" name="guests" type="number" min="10" max="200">
          <label for="details">Details</label>
          <textarea id="details" name="details"></textarea>
          <button type="submit">Send request</button>
        </form>
      ` },
      tests: [
        {
          name: 'Has the right field types',
          run: (t) => {
            const types = (t.$$('form input') as HTMLInputElement[]).map((i) => i.type);
            for (const ty of ['text', 'email', 'tel', 'number']) t.assert(types.includes(ty), 'Add an input with `type="' + ty + '"`.');
            t.assert(t.$('form textarea'), 'Add a `<textarea>` for the details.');
          },
        },
        {
          name: 'Name and email are required',
          run: (t) => {
            const text = t.$('form input[type="text"]') as HTMLInputElement;
            const email = t.$('form input[type="email"]') as HTMLInputElement;
            t.assert(text && text.required, 'Make the name field `required`.');
            t.assert(email && email.required, 'Make the email field `required`.');
          },
        },
        {
          name: 'Guests limited to 10–200',
          run: (t) => {
            const n = t.$('form input[type="number"]') as HTMLInputElement;
            t.assert(n && n.min === '10' && n.max === '200', 'Give the guests field `min="10"` and `max="200"`.');
          },
        },
        {
          name: 'Every field has a label and a name',
          run: (t) => {
            const fields = t.$$('form input, form textarea, form select') as HTMLInputElement[];
            fields.forEach((f) => {
              t.assert(f.labels && f.labels.length, 'The ' + f.type + ' field needs a connected label.');
              t.assert(f.getAttribute('name'), 'The ' + f.type + ' field needs a `name`.');
            });
          },
        },
        {
          name: 'Has a submit button',
          run: (t) => {
            const b = t.$('form button') as HTMLButtonElement;
            t.assert(b && b.type === 'submit', 'Add a `<button type="submit">`.');
          },
        },
      ],
      hints: ['Phone uses `type="tel"`.', 'Connect each label with matching `for` and `id` values.'],
    },
  ],
};
