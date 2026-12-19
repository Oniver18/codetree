import { Network } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './dom.md?raw';

export const dom: Skill = {
  id: 'js-dom',
  name: 'The DOM',
  summary: 'Select elements and change text, classes and content with JavaScript.',
  icon: Network,
  badge: 'DOM Tamer',
  requires: ['js-objects'],
  lesson,
  challenges: [
    {
      id: 'js-dom-1',
      title: 'Change the text',
      kind: 'build',
      runner: 'page',
      previewHeight: 180,
      prompt: md(
        'The page loads with placeholder text. Use JavaScript to:',
        '',
        '- set the `#title` heading to **Copper Kettle Café**',
        '- set the `.status` paragraph to **Open now**',
      ),
      files: {
        html: { starter: d`
          <h1 id="title">Loading…</h1>
          <p class="status">…</p>
        `, editable: false },
        js: { starter: d`
          // Select the two elements, then change their textContent

        ` },
      },
      solution: { js: d`
        // Select the two elements, then change their textContent
        const title = document.querySelector("#title");
        const status = document.querySelector(".status");

        title.textContent = "Copper Kettle Café";
        status.textContent = "Open now";
      ` },
      tests: [
        {
          name: 'Heading says “Copper Kettle Café”',
          run: (t) => {
            const text = t.text('#title');
            t.assert(/copper kettle/i.test(text), 'The heading still says "' + text + '". Select it with `document.querySelector("#title")` and set its `textContent`.');
          },
        },
        {
          name: 'Status says “Open now”',
          run: (t) => {
            const text = t.text('.status');
            t.assert(/open now/i.test(text), 'The status paragraph says "' + text + '". Its selector is `".status"` — classes need the dot.');
          },
        },
      ],
      hints: ['`document.querySelector("#title")` finds the heading. Store it in a variable.', 'Then: `title.textContent = "Copper Kettle Café";`'],
    },
    {
      id: 'js-dom-2',
      title: 'Highlight the pumpkin',
      kind: 'build',
      runner: 'page',
      previewHeight: 240,
      prompt: md('Add the class `highlight` to every menu item whose text includes the word **Pumpkin**. Leave the other items alone.'),
      files: {
        html: { starter: d`
          <h2>Fall menu</h2>
          <ul>
            <li class="item">Latte</li>
            <li class="item">Pumpkin spice latte</li>
            <li class="item">Mocha</li>
            <li class="item">Pumpkin bread</li>
            <li class="item">Croissant</li>
          </ul>
        `, editable: false },
        css: { starter: d`
          .item { padding: 6px 10px; border-radius: 8px; margin: 4px 0; list-style: none; }
          .highlight { background: #d97a3a; color: #fff; font-weight: 700; }
          ul { padding: 0; }
        `, editable: false },
        js: { starter: d`
          const items = document.querySelectorAll(".item");

          // Loop through the items and add "highlight" to the pumpkin ones

        ` },
      },
      solution: { js: d`
        const items = document.querySelectorAll(".item");

        // Loop through the items and add "highlight" to the pumpkin ones
        for (const item of items) {
          if (item.textContent.includes("Pumpkin")) {
            item.classList.add("highlight");
          }
        }
      ` },
      tests: [
        {
          name: 'Both pumpkin items are highlighted',
          run: (t) => {
            const pumpkin = t.$$('.item').filter((li) => /pumpkin/i.test(t.text(li)));
            const missing = pumpkin.filter((li) => !li.classList.contains('highlight'));
            t.assert(!missing.length, '"' + (missing[0] && t.text(missing[0])) + '" doesn\'t have the highlight class. Use `item.classList.add("highlight")`.');
          },
        },
        {
          name: 'Other items are not highlighted',
          run: (t) => {
            const wrong = t.$$('.item').filter((li) => !/pumpkin/i.test(t.text(li)) && li.classList.contains('highlight'));
            t.assert(!wrong.length, '"' + (wrong[0] && t.text(wrong[0])) + '" got highlighted too. Only add the class inside an `if` that checks for "Pumpkin".');
          },
        },
        {
          name: 'Items keep their original class',
          run: (t) => {
            t.assert(t.$$('.item').length === 5, 'Every list item should still have the `item` class — use `classList.add`, not `className =`.');
          },
        },
      ],
      hints: ['Loop with `for (const item of items)`.', 'Inside, check `item.textContent.includes("Pumpkin")` and add the class with `item.classList.add("highlight")`.'],
    },
    {
      id: 'js-dom-3',
      title: 'Build the pastry list',
      kind: 'build',
      runner: 'page',
      previewHeight: 200,
      prompt: md('For each pastry in the `pastries` array, create an `<li>` with its name and add it to `#pastry-list`, in order.'),
      files: {
        html: { starter: d`
          <h2>Today's pastries</h2>
          <ul id="pastry-list"></ul>
        `, editable: false },
        js: { starter: d`
          const pastries = ["Croissant", "Cinnamon roll", "Banana bread"];
          const list = document.querySelector("#pastry-list");

          // Create an <li> for each pastry and append it to the list

        ` },
      },
      solution: { js: d`
        const pastries = ["Croissant", "Cinnamon roll", "Banana bread"];
        const list = document.querySelector("#pastry-list");

        // Create an <li> for each pastry and append it to the list
        for (const pastry of pastries) {
          const li = document.createElement("li");
          li.textContent = pastry;
          list.append(li);
        }
      ` },
      tests: [
        {
          name: 'The list has 3 items',
          run: (t) => {
            const n = t.$$('#pastry-list > li').length;
            t.assert(n === 3, 'The list has ' + n + ' items. Create one `<li>` per pastry with `document.createElement("li")` and add it with `list.append(li)`.');
          },
        },
        {
          name: 'Items show the pastry names in order',
          run: (t) => {
            const names = t.$$('#pastry-list > li').map((li) => t.text(li));
            t.equal(names, ['Croissant', 'Cinnamon roll', 'Banana bread'], 'The list items should match the array, in order.');
          },
        },
      ],
      hints: ['Loop over the array. In each round: create an `li`, set its `textContent`, append it.'],
    },
  ],
};
