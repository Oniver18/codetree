import { Brackets } from 'lucide-react';
import type { Skill } from '../../types';
import { cases, d, md } from '../helpers';
import lesson from './arrays.md?raw';

export const arrays: Skill = {
  id: 'js-arrays',
  name: 'Arrays',
  summary: 'Keep lists of values, read them by index and loop through them.',
  icon: Brackets,
  badge: 'Collector',
  requires: ['js-conditionals', 'js-loops'],
  lesson,
  challenges: [
    {
      id: 'js-arrays-1',
      title: 'The menu list',
      kind: 'build',
      runner: 'script',
      exports: ['menu', 'count'],
      prompt: md(
        '1. Create an array `menu` with `"espresso"`, `"latte"` and `"mocha"`',
        '2. Add `"cold brew"` to the end using `push()`',
        '3. Store the number of drinks in `count`, using the array\'s `length`',
      ),
      files: { js: { starter: d`
        // 1. Create the menu array


        // 2. Add "cold brew" to the end


        // 3. Count the drinks


        console.log(menu, count);
      ` } },
      solution: { js: d`
        // 1. Create the menu array
        const menu = ["espresso", "latte", "mocha"];

        // 2. Add "cold brew" to the end
        menu.push("cold brew");

        // 3. Count the drinks
        const count = menu.length;

        console.log(menu, count);
      ` },
      tests: [
        {
          name: 'menu has the four drinks in order',
          run: (t) => {
            t.equal(t.value('menu'), ['espresso', 'latte', 'mocha', 'cold brew'], 'menu should be ["espresso", "latte", "mocha", "cold brew"].');
          },
        },
        {
          name: 'Adds "cold brew" with push()',
          run: (t) => {
            t.assert(/menu\.push\(/.test(t.strip(t.code.js || '')), 'Add the fourth drink with `menu.push("cold brew");` instead of writing it in the array.');
          },
        },
        {
          name: 'count is 4, from menu.length',
          run: (t) => {
            t.assert(t.value('count') === 4, 'count should be 4. It is ' + t.fmt(t.value('count')) + '.');
            t.assert(/count\s*=\s*menu\.length/.test(t.strip(t.code.js || '')), 'Set count from the array: `const count = menu.length;`.');
          },
        },
      ],
      hints: ['Arrays use square brackets with commas between items.', '`length` is a property, not a method — no parentheses.'],
    },
    {
      id: 'js-arrays-2',
      title: 'Find the cheapest',
      kind: 'function',
      runner: 'script',
      exports: ['cheapest'],
      prompt: md('Write `cheapest(prices)` that returns the **smallest** number in the array `prices`. The array always has at least one price.'),
      files: { js: { starter: d`
        function cheapest(prices) {

        }

        console.log(cheapest([4.5, 3, 5])); // 3
      ` } },
      solution: { js: d`
        function cheapest(prices) {
          let lowest = prices[0];
          for (const price of prices) {
            if (price < lowest) {
              lowest = price;
            }
          }
          return lowest;
        }

        console.log(cheapest([4.5, 3, 5])); // 3
      ` },
      tests: cases('cheapest', [
        [[[4.5, 3, 5]], 3],
        [[[2]], 2],
        [[[7, 7, 1, 9]], 1],
        [[[3.25, 4, 2.75, 6]], 2.75],
      ]),
      hints: [
        'Start by assuming the first price is the lowest: `let lowest = prices[0];`.',
        'Loop through the prices. Whenever one is smaller than `lowest`, replace `lowest` with it.',
      ],
      explain: 'A one-line alternative is `Math.min(...prices)` — the `...` spreads the array into separate arguments. Writing the loop yourself first is how you learn the pattern behind it.',
    },
    {
      id: 'js-arrays-3',
      title: 'Next order, please',
      kind: 'function',
      runner: 'script',
      exports: ['nextOrder'],
      prompt: md(
        'Orders wait in a queue (an array). Write `nextOrder(queue)` that **removes** the first order from the queue and **returns** it.',
        '',
        'If the queue is empty, return `"No orders"`.',
      ),
      files: { js: { starter: d`
        function nextOrder(queue) {

        }

        const queue = ["latte", "mocha"];
        console.log(nextOrder(queue)); // "latte"
        console.log(queue);            // ["mocha"]
      ` } },
      solution: { js: d`
        function nextOrder(queue) {
          if (queue.length === 0) {
            return "No orders";
          }
          return queue.shift();
        }

        const queue = ["latte", "mocha"];
        console.log(nextOrder(queue)); // "latte"
        console.log(queue);            // ["mocha"]
      ` },
      tests: [
        {
          name: 'Returns the first order',
          run: (t) => {
            const q = ['latte', 'mocha'];
            const r = t.fn('nextOrder')(q);
            t.assert(r === 'latte', 'nextOrder(["latte", "mocha"]) returned ' + t.fmt(r) + '. It should return "latte".');
          },
        },
        {
          name: 'Removes it from the queue',
          run: (t) => {
            const q = ['latte', 'mocha', 'chai'];
            t.fn('nextOrder')(q);
            t.equal(q, ['mocha', 'chai'], 'After the call, the queue should no longer contain the first order — `shift()` removes and returns it.');
          },
        },
        {
          name: 'Returns "No orders" for an empty queue',
          run: (t) => {
            const r = t.fn('nextOrder')([]);
            t.assert(r === 'No orders', 'nextOrder([]) returned ' + t.fmt(r) + '. Check for an empty queue first and return "No orders".');
          },
        },
      ],
      hints: ['`shift()` removes the first item *and* returns it.', 'An empty array has `length` 0.'],
    },
  ],
};
