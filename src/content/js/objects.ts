import { Braces } from 'lucide-react';
import type { Skill } from '../../types';
import { cases, d, md } from '../helpers';
import lesson from './objects.md?raw';

const menu = [
  { name: 'latte', price: 4.5, vegan: false },
  { name: 'oat flat white', price: 5, vegan: true },
  { name: 'croissant', price: 3.5, vegan: false },
  { name: 'fruit cup', price: 4, vegan: true },
];

export const objects: Skill = {
  id: 'js-objects',
  name: 'Objects',
  summary: 'Describe things with properties, and work with lists of objects.',
  icon: Braces,
  badge: 'Object Oracle',
  requires: ['js-arrays'],
  lesson,
  challenges: [
    {
      id: 'js-objects-1',
      title: 'Describe a drink',
      kind: 'build',
      runner: 'script',
      exports: ['drink'],
      prompt: md(
        '1. Create an object `drink` with `name: "latte"`, `price: 4.5` and `sizes: ["small", "large"]`',
        '2. On a separate line, change the price to `5`',
        '3. Then add a new property `hot` with the value `true`',
      ),
      files: { js: { starter: d`
        // 1. Create the drink object


        // 2. Change the price


        // 3. Add the hot property


        console.log(drink);
      ` } },
      solution: { js: d`
        // 1. Create the drink object
        const drink = {
          name: "latte",
          price: 4.5,
          sizes: ["small", "large"],
        };

        // 2. Change the price
        drink.price = 5;

        // 3. Add the hot property
        drink.hot = true;

        console.log(drink);
      ` },
      tests: [
        {
          name: 'drink has name "latte" and sizes ["small", "large"]',
          run: (t) => {
            const v = t.value('drink');
            t.assert(v && typeof v === 'object' && !Array.isArray(v), 'drink should be an object, written with curly braces `{ }`.');
            t.assert(v.name === 'latte', 'drink.name should be "latte". It is ' + t.fmt(v.name) + '.');
            t.equal(v.sizes, ['small', 'large'], 'drink.sizes should be the array ["small", "large"].');
          },
        },
        {
          name: 'The price is changed to 5',
          run: (t) => {
            const v = t.value('drink');
            t.assert(v.price === 5, 'drink.price should end up as 5. It is ' + t.fmt(v.price) + '.');
            t.assert(/drink\s*(\.price|\[\s*["']price["']\s*\])\s*=[^=]/.test(t.strip(t.code.js || '')), 'Create the object with price 4.5, then change it on its own line: `drink.price = 5;`.');
          },
        },
        {
          name: 'Has a new property hot: true',
          run: (t) => {
            t.assert(t.value('drink').hot === true, 'Add `drink.hot = true;` after creating the object.');
          },
        },
      ],
      hints: ['Properties go inside `{ }`, written `key: value`, separated by commas.', 'Change or add properties with dot notation: `drink.price = 5;`.'],
    },
    {
      id: 'js-objects-2',
      title: 'Price lookup',
      kind: 'function',
      runner: 'script',
      exports: ['priceOf'],
      prompt: md(
        '`menu` is an array of objects like `{ name: "latte", price: 4.5 }`.',
        '',
        'Write `priceOf(menu, name)` that returns the price of the item with that name, or `null` if it isn\'t on the menu.',
      ),
      files: { js: { starter: d`
        const menu = [
          { name: "latte", price: 4.5 },
          { name: "mocha", price: 5 },
          { name: "croissant", price: 3.5 },
        ];

        function priceOf(menu, name) {

        }

        console.log(priceOf(menu, "mocha")); // 5
      ` } },
      solution: { js: d`
        const menu = [
          { name: "latte", price: 4.5 },
          { name: "mocha", price: 5 },
          { name: "croissant", price: 3.5 },
        ];

        function priceOf(menu, name) {
          const item = menu.find((item) => item.name === name);
          return item ? item.price : null;
        }

        console.log(priceOf(menu, "mocha")); // 5
      ` },
      tests: cases('priceOf', [
        [[menu, 'latte'], 4.5],
        [[menu, 'croissant'], 3.5],
        [[menu, 'tea'], null, 'When nothing matches, return `null`.'],
        [[[], 'latte'], null],
      ]),
      hints: ['`find` returns the first item whose callback returns true — or `undefined` if none does.', 'Check whether you found something before reading `.price`.'],
    },
    {
      id: 'js-objects-3',
      title: 'Vegan options',
      kind: 'function',
      runner: 'script',
      exports: ['veganNames'],
      prompt: md('Write `veganNames(menu)` that returns an array of the **names** of the items where `vegan` is `true`.'),
      files: { js: { starter: d`
        const menu = [
          { name: "latte", price: 4.5, vegan: false },
          { name: "oat flat white", price: 5, vegan: true },
          { name: "fruit cup", price: 4, vegan: true },
        ];

        function veganNames(menu) {

        }

        console.log(veganNames(menu)); // ["oat flat white", "fruit cup"]
      ` } },
      solution: { js: d`
        const menu = [
          { name: "latte", price: 4.5, vegan: false },
          { name: "oat flat white", price: 5, vegan: true },
          { name: "fruit cup", price: 4, vegan: true },
        ];

        function veganNames(menu) {
          return menu.filter((item) => item.vegan).map((item) => item.name);
        }

        console.log(veganNames(menu)); // ["oat flat white", "fruit cup"]
      ` },
      tests: cases('veganNames', [
        [[menu], ['oat flat white', 'fruit cup']],
        [[[{ name: 'latte', price: 4.5, vegan: false }]], []],
        [[[]], []],
      ]),
      hints: ['Two steps: keep the vegan items, then turn each item into its name.', '`filter` then `map` — or a loop that pushes `item.name` when `item.vegan` is true.'],
    },
  ],
};
