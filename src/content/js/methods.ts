import { WandSparkles } from 'lucide-react';
import type { Skill } from '../../types';
import { cases, d, md } from '../helpers';
import lesson from './methods.md?raw';

export const methods: Skill = {
  id: 'js-array-methods',
  name: 'Array methods',
  summary: 'Transform lists with map, filter, find and reduce.',
  icon: WandSparkles,
  badge: 'Transformer',
  requires: ['js-arrays'],
  lesson,
  challenges: [
    {
      id: 'js-methods-1',
      title: 'Add tax to every price',
      kind: 'function',
      runner: 'script',
      exports: ['addTax'],
      prompt: md(
        'Write `addTax(prices)` that returns a **new array** with 10% added to each price, rounded to the nearest cent.',
        '',
        'Don\'t change the original array.',
      ),
      files: { js: { starter: d`
        function addTax(prices) {

        }

        console.log(addTax([10, 4.5])); // [11, 4.95]
      ` } },
      solution: { js: d`
        function addTax(prices) {
          return prices.map((price) => Math.round(price * 1.1 * 100) / 100);
        }

        console.log(addTax([10, 4.5])); // [11, 4.95]
      ` },
      tests: [
        ...cases('addTax', [
          [[[10, 4.5]], [11, 4.95]],
          [[[2.5]], [2.75]],
          [[[]], []],
        ]),
        {
          name: 'Leaves the original array unchanged',
          run: (t) => {
            const input = [10, 20];
            t.fn('addTax')(input);
            t.equal(input, [10, 20], 'addTax changed the array it was given. Use `map`, which builds a new array.');
          },
        },
      ],
      hints: ['`map` calls your function on each price and collects the results in a new array.', 'Round to cents with `Math.round(x * 100) / 100`.'],
    },
    {
      id: 'js-methods-2',
      title: 'Within budget',
      kind: 'function',
      runner: 'script',
      exports: ['underBudget'],
      prompt: md('Write `underBudget(prices, budget)` that returns only the prices that are **less than or equal to** `budget`, in their original order.'),
      files: { js: { starter: d`
        function underBudget(prices, budget) {

        }

        console.log(underBudget([4.5, 3, 6, 5], 5)); // [4.5, 3, 5]
      ` } },
      solution: { js: d`
        function underBudget(prices, budget) {
          return prices.filter((price) => price <= budget);
        }

        console.log(underBudget([4.5, 3, 6, 5], 5)); // [4.5, 3, 5]
      ` },
      tests: cases('underBudget', [
        [[[4.5, 3, 6, 5], 5], [4.5, 3, 5]],
        [[[8, 9], 5], []],
        [[[1, 2, 3], 10], [1, 2, 3]],
      ]),
      hints: ['`filter` keeps the items where your callback returns `true`.', 'Your callback can just return the comparison: `(price) => price <= budget`.'],
    },
    {
      id: 'js-methods-3',
      title: 'Order total with reduce',
      kind: 'function',
      runner: 'script',
      exports: ['orderTotal'],
      prompt: md('Write `orderTotal(prices)` that returns the sum of all the prices. An empty order totals `0`.'),
      files: { js: { starter: d`
        function orderTotal(prices) {

        }

        console.log(orderTotal([4.5, 3, 2.25])); // 9.75
      ` } },
      solution: { js: d`
        function orderTotal(prices) {
          return prices.reduce((sum, price) => sum + price, 0);
        }

        console.log(orderTotal([4.5, 3, 2.25])); // 9.75
      ` },
      tests: cases('orderTotal', [
        [[[4.5, 3, 2.25]], 9.75],
        [[[5]], 5],
        [[[]], 0, 'An empty array should give 0. Pass 0 as reduce\'s starting value.'],
      ]),
      hints: ['`reduce((sum, price) => …, 0)` — return the new running sum from the callback.'],
      explain: 'Without the starting value `0`, `reduce` on an empty array throws an error. Always give it one.',
    },
  ],
};
