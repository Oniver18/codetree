import { SquareFunction } from 'lucide-react';
import type { Skill } from '../../types';
import { cases, d, md } from '../helpers';
import lesson from './functions.md?raw';

export const functions: Skill = {
  id: 'js-functions',
  name: 'Functions',
  summary: 'Package logic into reusable functions with parameters and return values.',
  icon: SquareFunction,
  badge: 'Function Forger',
  requires: ['js-strings'],
  lesson,
  challenges: [
    {
      id: 'js-functions-1',
      title: 'Price with tax',
      kind: 'function',
      runner: 'script',
      exports: ['withTax'],
      prompt: md('Finish `withTax(price)` so it **returns** the price plus 10% tax.', '', 'For example, `withTax(10)` returns `11`.'),
      files: { js: { starter: d`
        function withTax(price) {
          // return the price plus 10% tax
        }

        console.log(withTax(10)); // should print 11
      ` } },
      solution: { js: d`
        function withTax(price) {
          // return the price plus 10% tax
          return price * 1.1;
        }

        console.log(withTax(10)); // should print 11
      ` },
      tests: cases('withTax', [
        [[10], 11],
        [[4.5], 4.95],
        [[0], 0],
      ]),
      hints: ['Adding 10% is the same as multiplying by 1.1.', 'Use `return` to hand the result back: `return price * 1.1;`'],
      explain: 'You might see `11.000000000000002` in the console. Computers store decimals in binary, so tiny rounding errors happen. When showing money, format with `.toFixed(2)`.',
    },
    {
      id: 'js-functions-2',
      title: 'Welcome back',
      kind: 'function',
      runner: 'script',
      exports: ['greet'],
      prompt: md('Write a function `greet(name)` that returns a greeting like:', '', '`greet("Sam")` → **"Welcome back, Sam!"**'),
      files: { js: { starter: d`
        // Write greet(name) here


        console.log(greet("Sam"));
      ` } },
      solution: { js: d`
        // Write greet(name) here
        function greet(name) {
          return \`Welcome back, \${name}!\`;
        }

        console.log(greet("Sam"));
      ` },
      tests: cases('greet', [
        [['Sam'], 'Welcome back, Sam!'],
        [['Priya'], 'Welcome back, Priya!'],
        [['Mo'], 'Welcome back, Mo!'],
      ]),
      hints: ['Start with `function greet(name) { … }`.', 'Inside, return a template literal (backticks) with `${name}` between "Welcome back, " and "!".'],
    },
    {
      id: 'js-functions-3',
      title: 'Format the wait time',
      kind: 'function',
      runner: 'script',
      exports: ['formatTime'],
      prompt: md(
        'Write `formatTime` as an **arrow function**. It takes a number of minutes and returns hours and minutes:',
        '',
        '- `formatTime(90)` → `"1h 30m"`',
        '- `formatTime(45)` → `"0h 45m"`',
      ),
      files: { js: { starter: d`
        // Write formatTime as an arrow function


        console.log(formatTime(90));
      ` } },
      solution: { js: d`
        // Write formatTime as an arrow function
        const formatTime = (minutes) => {
          const hours = Math.floor(minutes / 60);
          const mins = minutes % 60;
          return \`\${hours}h \${mins}m\`;
        };

        console.log(formatTime(90));
      ` },
      tests: [
        ...cases('formatTime', [
          [[90], '1h 30m'],
          [[45], '0h 45m'],
          [[120], '2h 0m'],
          [[0], '0h 0m'],
        ]),
        {
          name: 'Written as an arrow function',
          run: (t) => {
            t.assert(/formatTime\s*=\s*(async\s*)?(\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/.test(t.strip(t.code.js || '')), 'Write it as `const formatTime = (minutes) => { … };`.');
          },
        },
      ],
      hints: [
        'Whole hours: `Math.floor(minutes / 60)`.',
        'Leftover minutes: the remainder operator, `minutes % 60`.',
        'Put them together in a template literal: hours, then `h`, a space, minutes, then `m`.',
      ],
    },
  ],
};
