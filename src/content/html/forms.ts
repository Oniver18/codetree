import { TextCursorInput } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './forms.md?raw';

export const formCss = 'label{display:block;margin:12px 0 4px;font-size:14px;color:#ccc}input,select,textarea,button{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid #444;background:#222;color:#eee}button{margin-top:14px;background:#d97a3a;border-color:#d97a3a;color:#fff;cursor:pointer}';

export const forms: Skill = {
  id: 'html-forms',
  name: 'Forms',
  summary: 'Collect input with labeled fields, the right types and validation.',
  icon: TextCursorInput,
  badge: 'Form Builder',
  requires: ['html-semantic'],
  lesson,
  challenges: [
    {
      id: 'html-forms-1',
      title: 'Newsletter signup',
      kind: 'build',
      runner: 'page',
      baseCss: formCss,
      prompt: md(
        'Build a newsletter form with:',
        '',
        '- an **email** field (use the email input type) that is **required**',
        '- a `<label>` connected to that field',
        '- a **Subscribe** button that submits the form',
      ),
      files: { html: { starter: d`
        <h2>Get our weekly specials</h2>
      ` } },
      solution: { html: d`
        <h2>Get our weekly specials</h2>
        <form>
          <label for="email">Email</label>
          <input type="email" id="email" name="email" required>
          <button type="submit">Subscribe</button>
        </form>
      ` },
      tests: [
        {
          name: 'Has a <form>',
          run: (t) => {
            t.need('form', 'Wrap your field and button in a `<form>` element.');
          },
        },
        {
          name: 'Has an email input inside the form',
          run: (t) => {
            const input = t.$('form input');
            t.assert(input, 'Add an `<input>` inside the form.');
            t.assert((input as HTMLInputElement).type === 'email', 'Set `type="email"` on the input so the browser checks it looks like an email address.');
          },
        },
        {
          name: 'The email field has a connected label',
          run: (t) => {
            const input = t.need('input[type="email"]', 'Add the email input first.') as HTMLInputElement;
            const labels = input.labels ? Array.from(input.labels) : [];
            if (!labels.length) {
              const lab = t.$('label');
              const id = input.id;
              t.assert(lab, 'Add a `<label>` for the email field.');
              const f = lab.getAttribute('for');
              t.assert(false, f ? 'The label\'s `for="' + f + '"` doesn\'t match the input\'s id' + (id ? ' "' + id + '"' : ' (the input has no id)') + '. They must be identical.' : 'Connect the label: give the input an `id` and the label a matching `for` attribute.');
            }
            t.assert(t.text(labels[0]).length > 0, 'The label is empty. Give it text like **Email**.');
          },
        },
        {
          name: 'The email field is required',
          run: (t) => {
            const input = t.need('input[type="email"]', 'Add the email input first.') as HTMLInputElement;
            t.assert(input.required, 'Add the `required` attribute to the email input.');
          },
        },
        {
          name: 'A Subscribe button submits the form',
          run: (t) => {
            const btn = t.$('form button, form input[type="submit"]') as HTMLButtonElement;
            t.assert(btn, 'Add a `<button>` inside the form.');
            t.assert(btn.type === 'submit', 'The button has `type="' + btn.type + '"`. Use `type="submit"` (or leave the type out) so it submits the form.');
            t.assert(/subscribe/i.test(t.text(btn) || btn.value || ''), 'The button should say **Subscribe**.');
          },
        },
      ],
      hints: [
        'Inside `<form>`: a `<label>`, an `<input>`, and a `<button>`.',
        'Connect them with matching values: `<label for="email">` and `<input id="email">`.',
        'The input needs `type="email"` and the word `required` inside its tag.',
      ],
      explain: 'Try clicking the label in the preview: the field gets focus. That\'s the connection working — and it gives everyone a bigger click target.',
    },
    {
      id: 'html-forms-2',
      title: 'Table booking',
      kind: 'build',
      runner: 'page',
      baseCss: formCss,
      previewHeight: 360,
      prompt: md(
        'Build a booking form with three **required** fields, each with a connected label:',
        '',
        '- **Name** — a text input',
        '- **Party size** — a number input that only allows 1 to 8 people (`min` and `max`)',
        '- **Date** — a date input',
        '',
        'Finish with a **Book a table** submit button.',
      ),
      files: { html: { starter: d`
        <h2>Book a table</h2>
        <form>

        </form>
      ` } },
      solution: { html: d`
        <h2>Book a table</h2>
        <form>
          <label for="name">Name</label>
          <input type="text" id="name" name="name" required>

          <label for="party">Party size</label>
          <input type="number" id="party" name="party" min="1" max="8" required>

          <label for="date">Date</label>
          <input type="date" id="date" name="date" required>

          <button type="submit">Book a table</button>
        </form>
      ` },
      tests: [
        {
          name: 'Has a text input for the name',
          run: (t) => {
            const ok = t.$$('form input').some((i) => (i as HTMLInputElement).type === 'text' && /name/i.test(((i as HTMLInputElement).labels?.[0]?.textContent || '') + i.id + (i.getAttribute('name') || '')));
            t.assert(ok, 'Add a text input for the name, with a label that says **Name**.');
          },
        },
        {
          name: 'Party size is a number from 1 to 8',
          run: (t) => {
            const n = t.$('form input[type="number"]') as HTMLInputElement;
            t.assert(n, 'Add an input with `type="number"` for the party size.');
            t.assert(n.min === '1', 'Set `min="1"` on the party size field. Right now min is "' + n.min + '".');
            t.assert(n.max === '8', 'Set `max="8"` on the party size field. Right now max is "' + n.max + '".');
          },
        },
        {
          name: 'Has a date input',
          run: (t) => {
            t.need('form input[type="date"]', 'Add an input with `type="date"`.');
          },
        },
        {
          name: 'Every field has a connected label',
          run: (t) => {
            const fields = t.$$('form input, form select, form textarea') as HTMLInputElement[];
            t.assert(fields.length >= 3, 'You need three fields: name, party size and date.');
            fields.forEach((f) => t.assert(f.labels && f.labels.length > 0, 'The ' + (f.type || 'field') + ' input' + (f.id ? ' #' + f.id : '') + ' has no connected label. Match a label\'s `for` to the input\'s `id`.'));
          },
        },
        {
          name: 'Every field is required',
          run: (t) => {
            const fields = t.$$('form input') as HTMLInputElement[];
            const missing = fields.filter((f) => !f.required);
            t.assert(fields.length && !missing.length, 'Add `required` to every field. Missing on: ' + missing.map((f) => f.type).join(', ') + '.');
          },
        },
        {
          name: 'Has a “Book a table” submit button',
          run: (t) => {
            const b = t.$('form button') as HTMLButtonElement;
            t.assert(b, 'Add a `<button>` at the end of the form.');
            t.assert(b.type === 'submit', 'The button needs `type="submit"`.');
            t.assert(/book/i.test(t.text(b)), 'The button should say **Book a table**.');
          },
        },
      ],
      hints: [
        'Each field is a pair: `<label for="x">…</label>` and `<input id="x" …>`. Make three pairs.',
        'Limits go on the number input: `<input type="number" min="1" max="8" …>`.',
        'Try submitting the form in the preview with an empty field — the browser stops you because of `required`.',
      ],
    },
    {
      id: 'html-forms-3',
      title: 'Fix the contact form',
      kind: 'debug',
      runner: 'page',
      baseCss: formCss,
      previewHeight: 360,
      prompt: md(
        'Customers say this contact form is broken. Find and fix:',
        '',
        '- labels that aren\'t connected to their fields',
        '- a field with the wrong `type`',
        '- a button that doesn\'t submit',
        '- fields with no `name`, so their values would never be sent',
      ),
      files: { html: { starter: d`
        <h2>Contact us</h2>
        <form>
          <label for="fullname">Your name</label>
          <input id="name" type="text">

          <label for="mail">Email</label>
          <input id="email" type="text">

          <label for="msg">Message</label>
          <textarea id="msg"></textarea>

          <button type="button">Send</button>
        </form>
      ` } },
      solution: { html: d`
        <h2>Contact us</h2>
        <form>
          <label for="name">Your name</label>
          <input id="name" name="name" type="text">

          <label for="email">Email</label>
          <input id="email" name="email" type="email">

          <label for="msg">Message</label>
          <textarea id="msg" name="message"></textarea>

          <button type="submit">Send</button>
        </form>
      ` },
      tests: [
        {
          name: 'Every field has a connected label',
          run: (t) => {
            const fields = t.$$('form input, form textarea') as HTMLInputElement[];
            fields.forEach((f) => {
              t.assert(f.labels && f.labels.length > 0, 'The field with id="' + f.id + '" has no connected label. Its label\'s `for` must equal "' + f.id + '".');
            });
          },
        },
        {
          name: 'The email field uses type="email"',
          run: (t) => {
            const f = t.$('#email, input[name="email"]') as HTMLInputElement;
            t.assert(f, 'Keep the email input.');
            t.assert(f.type === 'email', 'The email field has `type="' + f.type + '"`. Change it to `type="email"`.');
          },
        },
        {
          name: 'Every field has a name',
          run: (t) => {
            const missing = (t.$$('form input, form textarea') as HTMLInputElement[]).filter((f) => !f.getAttribute('name'));
            t.assert(!missing.length, 'Add a `name` attribute to: ' + missing.map((f) => '#' + f.id).join(', ') + '.');
          },
        },
        {
          name: 'The button submits the form',
          run: (t) => {
            const b = t.need('form button') as HTMLButtonElement;
            t.assert(b.type === 'submit', 'This button has `type="button"`, which does nothing by itself. Change it to `type="submit"`.');
          },
        },
      ],
      hints: [
        'A label\'s `for` must match its input\'s `id` exactly. You can change either one.',
        'Look at the email input\'s `type`. Then give every input and the textarea a `name`, like `name="email"`.',
      ],
      explain: 'When a form submits, the browser sends `name=value` pairs. A field with no name is silently left out — a sneaky bug that tests catch but eyes miss.',
    },
  ],
};
