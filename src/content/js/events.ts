import { MousePointerClick } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './events.md?raw';
import { formCss } from '../html/forms';

export const events: Skill = {
  id: 'js-events',
  name: 'Events',
  summary: 'React to clicks, typing and form submissions.',
  icon: MousePointerClick,
  badge: 'Event Handler',
  requires: ['js-dom'],
  lesson,
  challenges: [
    {
      id: 'js-events-1',
      title: 'Like button',
      kind: 'component',
      runner: 'page',
      previewHeight: 140,
      baseCss: 'button{font:inherit;padding:10px 16px;border-radius:10px;border:0;background:#d97a3a;color:#fff;cursor:pointer}#count{font-weight:700;margin-left:10px}',
      prompt: md('Make the button work: each click adds 1 to `likes` and shows the new number in `#count`.', '', 'Try clicking it in the preview.'),
      files: {
        html: { starter: d`
          <p>How much do you love our maple latte?</p>
          <button id="like">♥ Like</button>
          <span id="count">0</span> likes
        `, editable: false },
        js: { starter: d`
          const button = document.querySelector("#like");
          const count = document.querySelector("#count");
          let likes = 0;

          // When the button is clicked, add 1 to likes and show it

        ` },
      },
      solution: { js: d`
        const button = document.querySelector("#like");
        const count = document.querySelector("#count");
        let likes = 0;

        // When the button is clicked, add 1 to likes and show it
        button.addEventListener("click", () => {
          likes++;
          count.textContent = likes;
        });
      ` },
      tests: [
        {
          name: 'Starts at 0',
          run: (t) => {
            t.assert(t.text('#count') === '0', 'Before any clicks the count should show 0. It shows "' + t.text('#count') + '".');
          },
        },
        {
          name: 'Each click adds 1',
          run: (t) => {
            t.click('#like');
            t.assert(t.text('#count') === '1', 'After one click the count shows "' + t.text('#count') + '". Add a click listener with `button.addEventListener("click", …)`.');
            t.click('#like');
            t.click('#like');
            t.assert(t.text('#count') === '3', 'After three clicks the count shows "' + t.text('#count') + '". Make sure `likes` is increased and written to `count.textContent` on every click.');
          },
        },
      ],
      hints: ['`button.addEventListener("click", () => { … });`', 'Inside the handler: `likes++;` then `count.textContent = likes;`.'],
    },
    {
      id: 'js-events-2',
      title: 'Characters left',
      kind: 'component',
      runner: 'page',
      previewHeight: 220,
      baseCss: formCss + 'textarea{width:100%;height:70px}#chars{color:#aaa;font-size:14px}',
      prompt: md(
        'The order note allows 100 characters. As the customer types, update `#chars` to show how many are left:',
        '',
        '**91 characters left** (after typing 9 characters)',
      ),
      files: {
        html: { starter: d`
          <label for="note">Order note</label>
          <textarea id="note" maxlength="100"></textarea>
          <p id="chars">100 characters left</p>
        `, editable: false },
        js: { starter: d`
          const note = document.querySelector("#note");
          const chars = document.querySelector("#chars");

          // Update the counter every time the note changes

        ` },
      },
      solution: { js: d`
        const note = document.querySelector("#note");
        const chars = document.querySelector("#chars");

        // Update the counter every time the note changes
        note.addEventListener("input", () => {
          const left = 100 - note.value.length;
          chars.textContent = \`\${left} characters left\`;
        });
      ` },
      tests: [
        {
          name: 'Typing “extra hot” shows 91 characters left',
          run: (t) => {
            t.type('#note', 'extra hot');
            const text = t.text('#chars');
            t.assert(text === '91 characters left', 'After typing "extra hot" (9 characters) the counter says "' + text + '". Listen for the `"input"` event and show `100 - note.value.length`.');
          },
        },
        {
          name: 'Clearing the note shows 100 characters left',
          run: (t) => {
            t.type('#note', 'oat milk');
            t.type('#note', '');
            const text = t.text('#chars');
            t.assert(text === '100 characters left', 'After clearing the note the counter says "' + text + '". It should update for every change, including deleting.');
          },
        },
      ],
      hints: ['Use the `"input"` event — it fires on every change, including deleting and pasting.', 'Characters left: `100 - note.value.length`.'],
    },
    {
      id: 'js-events-3',
      title: 'Order form',
      kind: 'component',
      runner: 'page',
      previewHeight: 280,
      baseCss: formCss + '#orders li{padding:4px 0}',
      prompt: md(
        'When the form is submitted:',
        '',
        '1. stop the page from reloading',
        '2. add the drink as a new `<li>` in `#orders`',
        '3. clear the input',
        '',
        'Ignore submissions where the input is empty or only spaces.',
      ),
      files: {
        html: { starter: d`
          <form id="order">
            <label for="drink">Drink</label>
            <input id="drink" name="drink" autocomplete="off">
            <button type="submit">Add</button>
          </form>
          <ul id="orders"></ul>
        `, editable: false },
        js: { starter: d`
          const form = document.querySelector("#order");
          const input = document.querySelector("#drink");
          const list = document.querySelector("#orders");

          // Handle the form's submit event

        ` },
      },
      solution: { js: d`
        const form = document.querySelector("#order");
        const input = document.querySelector("#drink");
        const list = document.querySelector("#orders");

        // Handle the form's submit event
        form.addEventListener("submit", (event) => {
          event.preventDefault();
          const drink = input.value.trim();
          if (drink === "") return;

          const li = document.createElement("li");
          li.textContent = drink;
          list.append(li);
          input.value = "";
        });
      ` },
      tests: [
        {
          name: 'Submitting doesn\'t reload the page',
          run: (t) => {
            t.type('#drink', 'latte');
            const ev = t.submit('#order');
            t.assert(ev.defaultPrevented, 'The form would reload the page. Listen for `"submit"` on the form and call `event.preventDefault()`.');
          },
        },
        {
          name: 'Adds the drink to the list',
          run: (t) => {
            const before = t.$$('#orders li').length;
            t.type('#drink', 'mocha');
            t.submit('#order');
            const items = t.$$('#orders li');
            t.assert(items.length === before + 1, 'Submitting didn\'t add a new `<li>` to `#orders`.');
            t.assert(t.text(items[items.length - 1]) === 'mocha', 'The new item says "' + t.text(items[items.length - 1]) + '"; it should say "mocha".');
          },
        },
        {
          name: 'Clears the input',
          run: (t) => {
            t.type('#drink', 'chai');
            t.submit('#order');
            const v = (t.need('#drink') as HTMLInputElement).value;
            t.assert(v === '', 'After adding, the input still contains "' + v + '". Set `input.value = ""`.');
          },
        },
        {
          name: 'Ignores empty submissions',
          run: (t) => {
            const before = t.$$('#orders li').length;
            t.type('#drink', '   ');
            t.submit('#order');
            t.assert(t.$$('#orders li').length === before, 'An empty (or spaces-only) drink was added. Use `.trim()` and stop if the result is `""`.');
          },
        },
      ],
      hints: [
        '`form.addEventListener("submit", (event) => { event.preventDefault(); … });`',
        'Read the value with `input.value.trim()`. If it\'s empty, `return` early.',
        'Create the `li`, set its text, `append` it, then clear the input.',
      ],
    },
  ],
};
