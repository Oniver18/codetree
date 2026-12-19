import { Bug } from 'lucide-react';
import type { Skill } from '../../types';
import { cases, d, md } from '../helpers';
import lesson from './debugging.md?raw';

export const debugging: Skill = {
  id: 'js-debugging',
  name: 'Debugging',
  summary: 'Read errors, find logic bugs and fix them methodically.',
  icon: Bug,
  badge: 'Bug Hunter',
  requires: ['js-array-methods', 'js-objects'],
  lesson,
  challenges: [
    {
      id: 'js-debugging-1',
      title: 'The average is NaN',
      kind: 'debug',
      runner: 'script',
      exports: ['average'],
      prompt: md(
        '`average([2, 4, 6])` should return `4`, but it returns `NaN` (*Not a Number*).',
        '',
        'Use `console.log` inside the loop to see what\'s happening, then fix the bug.',
      ),
      files: { js: { starter: d`
        function average(nums) {
          let sum = 0;
          for (let i = 0; i <= nums.length; i++) {
            sum += nums[i];
          }
          return sum / nums.length;
        }

        console.log(average([2, 4, 6])); // should be 4
      ` } },
      solution: { js: d`
        function average(nums) {
          let sum = 0;
          for (let i = 0; i < nums.length; i++) {
            sum += nums[i];
          }
          return sum / nums.length;
        }

        console.log(average([2, 4, 6])); // should be 4
      ` },
      tests: cases('average', [
        [[[2, 4, 6]], 4, 'Log `i` and `nums[i]` inside the loop. What happens on the last round?'],
        [[[5]], 5],
        [[[1, 2]], 1.5],
      ]),
      hints: ['Log `nums[i]` inside the loop. One of the values is `undefined`.', 'Arrays end at index `length - 1`. Look at the loop condition.'],
      explain: 'Adding `undefined` to a number gives `NaN`, and `NaN` spreads through every calculation after it. When you see NaN, look for an `undefined` sneaking in.',
    },
    {
      id: 'js-debugging-2',
      title: 'Wrong discounts',
      kind: 'debug',
      runner: 'script',
      exports: ['discountFor'],
      prompt: md(
        '`discountFor(code)` should return:',
        '',
        '- `0.2` for `"STUDENT"`',
        '- `0.5` for `"STAFF"`',
        '- `0` for anything else',
        '',
        'It\'s giving everyone the student discount. There are **three** bugs — find them all.',
      ),
      files: { js: { starter: d`
        function discountFor(code) {
          if (code = "STUDENT") {
            return 0.2;
          } else if (code === "staff") {
            return 0.5;
          }
        }

        console.log(discountFor("STUDENT")); // 0.2
        console.log(discountFor("STAFF"));   // 0.5
        console.log(discountFor("VIP"));     // 0
      ` } },
      solution: { js: d`
        function discountFor(code) {
          if (code === "STUDENT") {
            return 0.2;
          } else if (code === "STAFF") {
            return 0.5;
          }
          return 0;
        }

        console.log(discountFor("STUDENT")); // 0.2
        console.log(discountFor("STAFF"));   // 0.5
        console.log(discountFor("VIP"));     // 0
      ` },
      tests: cases('discountFor', [
        [['STUDENT'], 0.2],
        [['STAFF'], 0.5, 'Is the first condition really *comparing*? And does the second one match the capitals?'],
        [['VIP'], 0, 'What does the function return when no condition matches?'],
        [[''], 0],
      ]),
      hints: [
        'One `=` assigns a value. Comparing needs `===`.',
        'String comparisons are case-sensitive.',
        'A function that reaches its end without `return` gives back `undefined`.',
      ],
    },
    {
      id: 'js-debugging-3',
      title: 'Read the error',
      kind: 'debug',
      runner: 'page',
      previewHeight: 140,
      baseCss: 'p{font-size:22px}#order-total{color:#d97a3a;font-weight:700}',
      prompt: md(
        'This page should show the order total, **$9.75**. Instead the console shows an error.',
        '',
        'Read the error message and line number, fix it, and repeat until the total appears. (There are two errors, revealed one at a time.)',
      ),
      files: {
        html: { starter: d`
          <p>Total: <span id="order-total"></span></p>
        `, editable: false },
        js: { starter: d`
          const prices = [4.5, 3, 2.25];
          let total = 0;

          for (const price of prices) {
            total += price;
          }

          const output = document.querySelector("#total");
          output.textContent = "$" + totl.toFixed(2);
        ` },
      },
      solution: { js: d`
        const prices = [4.5, 3, 2.25];
        let total = 0;

        for (const price of prices) {
          total += price;
        }

        const output = document.querySelector("#order-total");
        output.textContent = "$" + total.toFixed(2);
      ` },
      tests: [
        {
          name: 'Shows the total: $9.75',
          run: (t) => {
            const text = t.text('#order-total');
            t.assert(text === '$9.75', text ? 'The total shows "' + text + '" instead of "$9.75".' : 'The total is still empty. Check the error in the console — it tells you the line.');
          },
        },
      ],
      hints: [
        'The first error says a name "is not defined". Compare its spelling with the variable you created at the top.',
        'The next error says something is `null`. Which selector is on that line? Does an element with that id exist in the HTML tab?',
      ],
      explain: 'Errors stop the script at the line where they happen, so fixing one can reveal the next. That\'s normal — work through them top to bottom.',
    },
  ],
};
