import { Split } from 'lucide-react';
import type { Skill } from '../../types';
import { cases, d, md } from '../helpers';
import lesson from './conditionals.md?raw';

export const conditionals: Skill = {
  id: 'js-conditionals',
  name: 'Conditionals',
  summary: 'Make decisions with if/else, comparisons and logical operators.',
  icon: Split,
  badge: 'Decider',
  requires: ['js-functions'],
  lesson,
  challenges: [
    {
      id: 'js-conditionals-1',
      title: 'Open or closed?',
      kind: 'function',
      runner: 'script',
      exports: ['isOpen'],
      prompt: md(
        'The café is open from **7:00** until **18:00** (6pm). Finish `isOpen(hour)` so it returns `true` when the café is open and `false` when it\'s closed.',
        '',
        '`hour` is a whole number from 0 to 23. At 18 the café is already closed.',
      ),
      files: { js: { starter: d`
        function isOpen(hour) {

        }

        console.log(isOpen(9));  // true
        console.log(isOpen(20)); // false
      ` } },
      solution: { js: d`
        function isOpen(hour) {
          return hour >= 7 && hour < 18;
        }

        console.log(isOpen(9));  // true
        console.log(isOpen(20)); // false
      ` },
      tests: cases('isOpen', [
        [[6], false],
        [[7], true, 'At 7:00 the café has just opened.'],
        [[12], true],
        [[17], true],
        [[18], false, 'At 18:00 the café has just closed — use `<` rather than `<=`.'],
        [[23], false],
      ]),
      hints: ['Two things must both be true: the hour is at least 7, and less than 18.', 'Combine them with `&&`.'],
    },
    {
      id: 'js-conditionals-2',
      title: 'Cup sizes',
      kind: 'function',
      runner: 'script',
      exports: ['sizeFor'],
      prompt: md(
        'Write `sizeFor(ounces)` that returns:',
        '',
        '- `"small"` for 8 ounces or less',
        '- `"medium"` for more than 8, up to 12',
        '- `"large"` for anything bigger',
      ),
      files: { js: { starter: d`
        function sizeFor(ounces) {

        }

        console.log(sizeFor(10)); // "medium"
      ` } },
      solution: { js: d`
        function sizeFor(ounces) {
          if (ounces <= 8) {
            return "small";
          } else if (ounces <= 12) {
            return "medium";
          } else {
            return "large";
          }
        }

        console.log(sizeFor(10)); // "medium"
      ` },
      tests: cases('sizeFor', [
        [[4], 'small'],
        [[8], 'small', 'Exactly 8 ounces counts as small.'],
        [[9], 'medium'],
        [[12], 'medium', 'Exactly 12 ounces counts as medium.'],
        [[13], 'large'],
        [[20], 'large'],
      ]),
      hints: ['Use `if`, `else if` and `else`.', 'Check the smallest size first: once a condition matches, the rest are skipped.'],
    },
    {
      id: 'js-conditionals-3',
      title: 'Member discount',
      kind: 'function',
      runner: 'script',
      exports: ['price'],
      prompt: md(
        'Members get **10% off orders over $20**. Everyone else — and members with orders of $20 or less — pays full price.',
        '',
        'Write `price(total, isMember)` that returns the amount to pay.',
      ),
      files: { js: { starter: d`
        function price(total, isMember) {

        }

        console.log(price(25, true));  // 22.5
        console.log(price(25, false)); // 25
      ` } },
      solution: { js: d`
        function price(total, isMember) {
          if (isMember && total > 20) {
            return total * 0.9;
          }
          return total;
        }

        console.log(price(25, true));  // 22.5
        console.log(price(25, false)); // 25
      ` },
      tests: cases('price', [
        [[25, true], 22.5],
        [[25, false], 25],
        [[20, true], 20, 'An order of exactly $20 is not *over* $20.'],
        [[10, true], 10],
        [[40, true], 36],
      ]),
      hints: ['The discount needs two things to be true at once.', '10% off means paying 90%: `total * 0.9`.'],
    },
  ],
};
