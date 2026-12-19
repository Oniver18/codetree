import type { TestOut } from '../../types';
import { cases, d, md } from '../helpers';

export const jsTestOut: TestOut = {
  intro: 'Prove you know JavaScript fundamentals — variables, strings, functions, conditionals, loops, arrays, array methods and objects — with three function challenges. DOM, events, debugging and the project stay to be earned.',
  grants: ['js-variables', 'js-strings', 'js-functions', 'js-conditionals', 'js-loops', 'js-arrays', 'js-array-methods', 'js-objects'],
  challenges: [
    {
      id: 'js-testout-1',
      title: 'Coffee & Cake',
      kind: 'function',
      runner: 'script',
      exports: ['label', 'labels'],
      prompt: md(
        'Write two functions:',
        '',
        '- `label(n)` returns `"Coffee"` if `n` is divisible by 3, `"Cake"` if divisible by 5, `"Coffee & Cake"` if divisible by both, and otherwise `n` as a string',
        '- `labels(n)` returns an array of `label(i)` for every `i` from 1 to `n`',
      ),
      files: { js: { starter: d`
        function label(n) {

        }

        function labels(n) {

        }

        console.log(labels(15));
      ` } },
      solution: { js: d`
        function label(n) {
          if (n % 15 === 0) return "Coffee & Cake";
          if (n % 3 === 0) return "Coffee";
          if (n % 5 === 0) return "Cake";
          return String(n);
        }

        function labels(n) {
          const out = [];
          for (let i = 1; i <= n; i++) out.push(label(i));
          return out;
        }

        console.log(labels(15));
      ` },
      tests: [
        ...cases('label', [
          [[3], 'Coffee'],
          [[10], 'Cake'],
          [[30], 'Coffee & Cake'],
          [[7], '7'],
        ]),
        ...cases('labels', [
          [[5], ['1', '2', 'Coffee', '4', 'Cake']],
          [[0], []],
        ]),
      ],
      hints: ['Check the "both" case first.', '`n % 3 === 0` means n divides evenly by 3.'],
    },
    {
      id: 'js-testout-2',
      title: 'Summarize orders',
      kind: 'function',
      runner: 'script',
      exports: ['summarize'],
      prompt: md(
        '`orders` is an array like `[{ drink: "latte", price: 4.5 }, …]`.',
        '',
        'Write `summarize(orders)` that returns an object with:',
        '',
        '- `count` — the number of orders',
        '- `total` — the sum of the prices',
        '- `top` — the drink name of the most expensive order (`null` if there are none)',
      ),
      files: { js: { starter: d`
        function summarize(orders) {

        }

        console.log(summarize([{ drink: "latte", price: 4.5 }, { drink: "mocha", price: 5 }]));
      ` } },
      solution: { js: d`
        function summarize(orders) {
          const total = orders.reduce((sum, o) => sum + o.price, 0);
          let top = null;
          let best = -Infinity;
          for (const o of orders) {
            if (o.price > best) {
              best = o.price;
              top = o.drink;
            }
          }
          return { count: orders.length, total, top };
        }

        console.log(summarize([{ drink: "latte", price: 4.5 }, { drink: "mocha", price: 5 }]));
      ` },
      tests: cases('summarize', [
        [[[{ drink: 'latte', price: 4.5 }, { drink: 'mocha', price: 5 }, { drink: 'chai', price: 4 }]], { count: 3, total: 13.5, top: 'mocha' }],
        [[[{ drink: 'tea', price: 3 }]], { count: 1, total: 3, top: 'tea' }],
        [[[]], { count: 0, total: 0, top: null }],
      ]),
      hints: ['Return an object literal: `{ count: …, total: …, top: … }`.'],
    },
    {
      id: 'js-testout-3',
      title: 'Receipts',
      kind: 'function',
      runner: 'script',
      exports: ['receiptLine', 'initials'],
      prompt: md(
        '- `receiptLine(name, prices)` returns a string like **Sam: 2 items, $9.50** (use "item" for exactly one)',
        '- `initials(fullName)` returns the capitalized first letter of each word: `initials("sam lee")` → **"SL"**',
      ),
      files: { js: { starter: d`
        function receiptLine(name, prices) {

        }

        function initials(fullName) {

        }

        console.log(receiptLine("Sam", [4.5, 5]));
        console.log(initials("sam lee"));
      ` } },
      solution: { js: d`
        function receiptLine(name, prices) {
          const total = prices.reduce((sum, p) => sum + p, 0);
          const word = prices.length === 1 ? "item" : "items";
          return \`\${name}: \${prices.length} \${word}, $\${total.toFixed(2)}\`;
        }

        function initials(fullName) {
          return fullName
            .split(" ")
            .filter((w) => w)
            .map((w) => w[0].toUpperCase())
            .join("");
        }

        console.log(receiptLine("Sam", [4.5, 5]));
        console.log(initials("sam lee"));
      ` },
      tests: [
        ...cases('receiptLine', [
          [['Sam', [4.5, 5]], 'Sam: 2 items, $9.50'],
          [['Ana', [3]], 'Ana: 1 item, $3.00'],
          [['Lee', []], 'Lee: 0 items, $0.00'],
        ]),
        ...cases('initials', [
          [['sam lee'], 'SL'],
          [['Ana Maria Lopez'], 'AML'],
          [['priya'], 'P'],
        ]),
      ],
      hints: ['`"sam lee".split(" ")` → `["sam", "lee"]`.', 'Join an array of letters with `.join("")`.'],
    },
  ],
};
