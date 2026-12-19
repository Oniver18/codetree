import { ListTodo } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './project.md?raw';

const html = d`
  <h2>Menu</h2>
  <div class="menu">
    <button class="add" data-name="Latte" data-price="4.50">Latte · $4.50</button>
    <button class="add" data-name="Mocha" data-price="5.00">Mocha · $5.00</button>
    <button class="add" data-name="Croissant" data-price="3.50">Croissant · $3.50</button>
  </div>

  <h2>Your order</h2>
  <ul id="order-list"></ul>
  <p class="total">Total: <span id="total">$0.00</span></p>
  <button id="clear">Clear order</button>
`;

const css = d`
  h2 { font-size: 16px; color: #a89a8f; margin: 12px 0 8px; }
  .menu { display: flex; gap: 8px; flex-wrap: wrap; }
  button { font: inherit; border-radius: 10px; border: 1px solid #4a3a30; background: #2a2420; color: #f3ebe3; padding: 8px 12px; cursor: pointer; }
  .add:hover { border-color: #d97a3a; }
  #order-list { padding: 0; list-style: none; }
  #order-list li { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid #333; }
  #order-list li button { padding: 2px 8px; font-size: 13px; }
  .total { font-weight: 700; font-size: 18px; }
  #total { color: #d97a3a; }
`;

const part1 = d`
  const list = document.querySelector("#order-list");
  const totalEl = document.querySelector("#total");
  const order = [];

  function render() {
    list.innerHTML = "";
    for (const item of order) {
      const li = document.createElement("li");
      li.textContent = item.name + " – $" + item.price.toFixed(2);
      list.append(li);
    }
    const total = order.reduce((sum, item) => sum + item.price, 0);
    totalEl.textContent = "$" + total.toFixed(2);
  }

  for (const button of document.querySelectorAll(".add")) {
    button.addEventListener("click", () => {
      order.push({ name: button.dataset.name, price: Number(button.dataset.price) });
      render();
    });
  }
`;

const part2 = d`
  const list = document.querySelector("#order-list");
  const totalEl = document.querySelector("#total");
  const order = [];

  function render() {
    list.innerHTML = "";
    order.forEach((item, index) => {
      const li = document.createElement("li");
      li.textContent = item.name + " – $" + item.price.toFixed(2);

      const remove = document.createElement("button");
      remove.textContent = "Remove";
      remove.addEventListener("click", () => {
        order.splice(index, 1);
        render();
      });

      li.append(remove);
      list.append(li);
    });
    const total = order.reduce((sum, item) => sum + item.price, 0);
    totalEl.textContent = "$" + total.toFixed(2);
  }

  for (const button of document.querySelectorAll(".add")) {
    button.addEventListener("click", () => {
      order.push({ name: button.dataset.name, price: Number(button.dataset.price) });
      render();
    });
  }

  document.querySelector("#clear").addEventListener("click", () => {
    order.length = 0;
    render();
  });
`;

export const project: Skill = {
  id: 'js-project',
  name: 'Project: Order panel',
  summary: 'Build an interactive order panel with add, remove, clear and a live total.',
  icon: ListTodo,
  badge: 'JS Hero',
  project: true,
  requires: ['js-events', 'js-debugging'],
  lesson,
  challenges: [
    {
      id: 'js-project-1',
      title: 'Part 1: Add items',
      kind: 'project',
      runner: 'page',
      previewHeight: 360,
      prompt: md(
        'When a menu button is clicked:',
        '',
        '- add a line to `#order-list` with the item\'s name and price, like **Latte – $4.50**',
        '- update `#total` to the sum of the order, with two decimals, like **$9.50**',
        '',
        'Each button has `data-name` and `data-price` attributes. Read the lesson for the state → render pattern.',
      ),
      files: {
        html: { starter: html, editable: false },
        css: { starter: css, editable: false },
        js: { starter: d`
          const list = document.querySelector("#order-list");
          const totalEl = document.querySelector("#total");
          const order = [];

          function render() {
            // redraw the list and the total from the order array
          }

          // Listen for clicks on every .add button

        ` },
      },
      solution: { js: part1 },
      tests: [
        {
          name: 'Clicking an item adds a line with its name and price',
          run: (t) => {
            const before = t.$$('#order-list li').length;
            t.click('.add[data-name="Latte"]');
            const items = t.$$('#order-list li');
            t.assert(items.length === before + 1, 'Clicking Latte didn\'t add a line to `#order-list`.');
            const text = t.text(items[items.length - 1]);
            t.assert(/latte/i.test(text) && /4\.50/.test(text), 'The new line says "' + text + '". It should show the name and price, like "Latte – $4.50".');
          },
        },
        {
          name: 'Every click adds another line',
          run: (t) => {
            const before = t.$$('#order-list li').length;
            t.click('.add[data-name="Mocha"]');
            t.click('.add[data-name="Croissant"]');
            t.assert(t.$$('#order-list li').length === before + 2, 'Two more clicks should add two more lines.');
          },
        },
        {
          name: 'The total updates with two decimals',
          run: (t) => {
            const read = () => parseFloat(t.text('#total').replace(/[^0-9.]/g, '')) || 0;
            const before = read();
            t.click('.add[data-name="Latte"]');
            t.click('.add[data-name="Croissant"]');
            const after = read();
            t.assert(Math.abs(after - before - 8) < 0.001, 'Adding a Latte ($4.50) and a Croissant ($3.50) should raise the total by $8.00. It went from ' + before + ' to ' + after + '.');
            t.assert(/^\$\d+\.\d{2}$/.test(t.text('#total')), 'Show the total like "$12.00" — a dollar sign and two decimals (`toFixed(2)`).');
          },
        },
      ],
      hints: [
        'Loop over `document.querySelectorAll(".add")` and add a click listener to each button.',
        'In the listener: `order.push({ name: button.dataset.name, price: Number(button.dataset.price) });` then `render();`.',
        'In `render`: clear the list (`list.innerHTML = ""`), create an `li` per item, then use `reduce` for the total.',
      ],
    },
    {
      id: 'js-project-2',
      title: 'Part 2: Remove and clear',
      kind: 'project',
      runner: 'page',
      carry: 'js-project-1',
      previewHeight: 380,
      prompt: md(
        'Your Part 1 code is loaded. Now:',
        '',
        '- give every order line a **Remove** button that deletes that line and updates the total',
        '- make **Clear order** empty the list and reset the total to **$0.00**',
      ),
      files: {
        html: { starter: html, editable: false },
        css: { starter: css, editable: false },
        js: { starter: part1 },
      },
      solution: { js: part2 },
      tests: [
        {
          name: 'Each line has a Remove button',
          run: (t) => {
            t.click('.add[data-name="Latte"]');
            const items = t.$$('#order-list li');
            t.assert(items.length, 'Adding items has to keep working.');
            t.assert(items[items.length - 1].querySelector('button'), 'Put a `<button>` inside each order line (create it in `render`).');
          },
        },
        {
          name: 'Remove deletes that line and lowers the total',
          run: (t) => {
            const read = () => parseFloat(t.text('#total').replace(/[^0-9.]/g, '')) || 0;
            t.click('.add[data-name="Mocha"]');
            const before = t.$$('#order-list li').length;
            const totalBefore = read();
            const items = t.$$('#order-list li');
            const btn = items[items.length - 1].querySelector('button');
            t.assert(btn, 'Each line needs a Remove button.');
            (btn as HTMLButtonElement).click();
            t.assert(t.$$('#order-list li').length === before - 1, 'Clicking Remove should delete one line.');
            t.assert(Math.abs(totalBefore - read() - 5) < 0.001, 'Removing the Mocha ($5.00) should lower the total by $5.00.');
          },
        },
        {
          name: 'Clear empties the order and resets the total',
          run: (t) => {
            t.click('.add[data-name="Croissant"]');
            t.click('#clear');
            t.assert(t.$$('#order-list li').length === 0, 'Clicking "Clear order" should remove every line.');
            t.assert(t.text('#total') === '$0.00', 'After clearing, the total should read "$0.00". It reads "' + t.text('#total') + '".');
          },
        },
        {
          name: 'Adding works again after clearing',
          run: (t) => {
            t.click('#clear');
            t.click('.add[data-name="Croissant"]');
            t.assert(t.$$('#order-list li').length === 1 && t.text('#total') === '$3.50', 'After clearing, adding a Croissant should show one line and a total of $3.50.');
          },
        },
      ],
      hints: [
        'Use `order.forEach((item, index) => { … })` in `render` so each Remove button knows its index.',
        '`order.splice(index, 1)` removes one item at that index. Then call `render()`.',
        'To clear: `order.length = 0;` (or remove everything with splice), then `render()`.',
      ],
      explain: 'Notice that remove and clear only touch the `order` array — `render()` handles the page. That\'s the same idea frameworks like React are built on, and it\'s where the map goes next.',
    },
  ],
};
