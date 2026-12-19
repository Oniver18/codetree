import { Repeat } from 'lucide-react';
import type { Skill } from '../../types';
import { cases, d, md } from '../helpers';
import lesson from './loops.md?raw';

export const loops: Skill = {
  id: 'js-loops',
  name: 'Loops',
  summary: 'Repeat work with for, while and for...of loops.',
  icon: Repeat,
  badge: 'Looper',
  requires: ['js-functions'],
  lesson,
  challenges: [
    {
      id: 'js-loops-1',
      title: 'Countdown',
      kind: 'console',
      runner: 'script',
      prompt: md('Use a **loop** to print `5`, `4`, `3`, `2`, `1` — each on its own line — and then print **Coffee\'s ready!**'),
      files: { js: { starter: d`
        // Count down from 5 to 1 with a loop


        // Then print the message

      ` } },
      solution: { js: d`
        // Count down from 5 to 1 with a loop
        for (let i = 5; i >= 1; i--) {
          console.log(i);
        }

        // Then print the message
        console.log("Coffee's ready!");
      ` },
      tests: [
        {
          name: 'Prints 5, 4, 3, 2, 1 in order',
          run: (t) => {
            const nums = t.logs.slice(0, 5).map((l) => l.trim());
            t.assert(nums.join(',') === '5,4,3,2,1', 'The first five lines should be 5, 4, 3, 2, 1. You printed: ' + (t.logs.slice(0, 6).join(', ') || 'nothing') + '.');
          },
        },
        {
          name: 'Then prints “Coffee\'s ready!”',
          run: (t) => {
            const last = t.logs[t.logs.length - 1] || '';
            t.assert(/coffee['’]?s ready/i.test(last), 'The last line should be **Coffee\'s ready!** It was "' + last + '".');
            t.assert(t.logs.length === 6, 'Print exactly 6 lines: five numbers and the message. You printed ' + t.logs.length + '.');
          },
        },
        {
          name: 'Uses a loop',
          run: (t) => {
            t.assert(/\b(for|while)\b/.test(t.strip(t.code.js || '')), 'Use a `for` or `while` loop for the numbers instead of five separate `console.log` lines.');
          },
        },
      ],
      hints: ['Start at 5 and count *down*: `for (let i = 5; i >= 1; i--)`.', 'The message goes after the loop\'s closing `}` so it prints once.'],
    },
    {
      id: 'js-loops-2',
      title: 'Add it all up',
      kind: 'function',
      runner: 'script',
      exports: ['sumTo'],
      prompt: md('Write `sumTo(n)` that returns the sum of every whole number from 1 to `n`.', '', '`sumTo(4)` → `1 + 2 + 3 + 4` → `10`'),
      files: { js: { starter: d`
        function sumTo(n) {

        }

        console.log(sumTo(4)); // 10
      ` } },
      solution: { js: d`
        function sumTo(n) {
          let total = 0;
          for (let i = 1; i <= n; i++) {
            total += i;
          }
          return total;
        }

        console.log(sumTo(4)); // 10
      ` },
      tests: cases('sumTo', [
        [[1], 1],
        [[4], 10],
        [[10], 55],
        [[100], 5050],
        [[0], 0],
      ]),
      hints: ['Use the accumulator pattern: start a `total` at 0 before the loop.', 'Loop from 1 up to and including n, adding each number to total. Return total after the loop.'],
      explain: 'There\'s also a formula: `n * (n + 1) / 2`. Legend says a young Carl Gauss worked it out in school. Both approaches pass.',
    },
    {
      id: 'js-loops-3',
      title: 'Count the vowels',
      kind: 'function',
      runner: 'script',
      exports: ['countVowels'],
      prompt: md('Write `countVowels(text)` that returns how many vowels (**a, e, i, o, u**) are in `text`. Count upper and lower case.'),
      files: { js: { starter: d`
        function countVowels(text) {

        }

        console.log(countVowels("latte")); // 2
      ` } },
      solution: { js: d`
        function countVowels(text) {
          let count = 0;
          for (const letter of text.toLowerCase()) {
            if ("aeiou".includes(letter)) {
              count++;
            }
          }
          return count;
        }

        console.log(countVowels("latte")); // 2
      ` },
      tests: cases('countVowels', [
        [['latte'], 2],
        [['ESPRESSO'], 3, 'Capital letters count too. Try converting with `.toLowerCase()` first.'],
        [['Iced tea'], 4],
        [['rhythm'], 0],
        [[''], 0],
      ]),
      hints: [
        'Loop over each letter with `for (const letter of text)`.',
        '`"aeiou".includes(letter)` is true when the letter is a vowel.',
        'Convert the text with `.toLowerCase()` so capitals match too.',
      ],
    },
  ],
};
