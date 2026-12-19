import { Variable } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './variables.md?raw';

export const variables: Skill = {
  id: 'js-variables',
  name: 'Variables & types',
  summary: 'Store values in variables and tell strings, numbers and booleans apart.',
  icon: Variable,
  badge: 'Keeper',
  requires: [],
  lesson,
  challenges: [
    {
      id: 'js-variables-1',
      title: 'Hello, console',
      kind: 'console',
      runner: 'script',
      prompt: md('Use `console.log()` to print exactly:', '', '**Hello, Copper Kettle!**', '', 'Watch the console panel below the editor — it updates as you type.'),
      files: { js: { starter: d`
        // Print the greeting below this line

      ` } },
      solution: { js: d`
        // Print the greeting below this line
        console.log("Hello, Copper Kettle!");
      ` },
      tests: [
        {
          name: 'Prints “Hello, Copper Kettle!”',
          run: (t) => {
            t.assert(t.logs.length > 0, 'Nothing was printed yet. Write `console.log("Hello, Copper Kettle!");`.');
            t.assert(t.logs.some((l) => /^hello,? copper kettle!?$/i.test(l.trim())), 'You printed "' + t.logs[0] + '". Print exactly **Hello, Copper Kettle!**');
          },
        },
      ],
      hints: ['Text must go inside quotes, inside the parentheses: `console.log("…")`.'],
    },
    {
      id: 'js-variables-2',
      title: 'Store an order',
      kind: 'build',
      runner: 'script',
      exports: ['drink', 'cups', 'isToGo'],
      prompt: md(
        'Create three variables for a customer\'s order:',
        '',
        '- a `const` named `drink` holding the text `"latte"`',
        '- a `let` named `cups` holding the number `2`',
        '- a `const` named `isToGo` holding the boolean `true`',
        '',
        'Then print them with `console.log()`.',
      ),
      files: { js: { starter: d`
        // 1. Create the three variables


        // 2. Print them

      ` } },
      solution: { js: d`
        // 1. Create the three variables
        const drink = "latte";
        let cups = 2;
        const isToGo = true;

        // 2. Print them
        console.log(drink, cups, isToGo);
      ` },
      tests: [
        {
          name: 'drink is the string "latte", declared with const',
          run: (t) => {
            const v = t.value('drink');
            t.assert(v === 'latte', typeof v === 'string' ? 'drink is "' + v + '". It should be "latte".' : 'drink should be the text "latte", in quotes. It is ' + t.fmt(v) + '.');
            t.assert(/\bconst\s+drink\b/.test(t.strip(t.code.js || '')), 'Declare `drink` with `const`, since it won\'t change.');
          },
        },
        {
          name: 'cups is the number 2, declared with let',
          run: (t) => {
            const v = t.value('cups');
            t.assert(v !== '2', 'cups is the text "2" because of the quotes. Remove the quotes so it\'s the number 2.');
            t.assert(v === 2, 'cups should be the number 2. It is ' + t.fmt(v) + '.');
            t.assert(/\blet\s+cups\b/.test(t.strip(t.code.js || '')), 'Declare `cups` with `let` — the customer might add another cup.');
          },
        },
        {
          name: 'isToGo is the boolean true',
          run: (t) => {
            const v = t.value('isToGo');
            t.assert(v !== 'true', 'isToGo is the text "true". Booleans don\'t use quotes: `true`.');
            t.assert(v === true, 'isToGo should be `true`. It is ' + t.fmt(v) + '.');
          },
        },
        {
          name: 'Prints something to the console',
          run: (t) => {
            t.assert(t.logs.length > 0, 'Print the variables with `console.log(drink, cups, isToGo);`.');
          },
        },
      ],
      hints: [
        'The pattern is `keyword name = value;` — for example `const drink = "latte";`.',
        'Numbers and booleans don\'t get quotes. Only text does.',
      ],
    },
    {
      id: 'js-variables-3',
      title: '32 items?!',
      kind: 'debug',
      runner: 'script',
      exports: ['items'],
      prompt: md(
        'The receipt says the order has **32** items, but it should be **5** (3 pastries + 2 coffees).',
        '',
        'Run it, read the console, figure out why, and fix it so `items` is the number `5`.',
      ),
      files: { js: { starter: d`
        const pastries = "3";
        const coffees = 2;

        const items = pastries + coffees;
        console.log("Items in the order:", items);
      ` } },
      solution: { js: d`
        const pastries = 3;
        const coffees = 2;

        const items = pastries + coffees;
        console.log("Items in the order:", items);
      ` },
      tests: [
        {
          name: 'items is the number 5',
          run: (t) => {
            const v = t.value('items');
            t.assert(v !== '32', 'items is still "32". When one side of `+` is a string, JavaScript joins them as text: "3" + 2 → "32". Make `pastries` a number.');
            t.assert(v === 5, 'items should be the number 5. It is ' + t.fmt(v) + '.');
          },
        },
      ],
      hints: ['Look at how `pastries` is written. What type is it?', 'Remove the quotes around 3 (or convert it with `Number(pastries)`).'],
      explain: '`+` means "add" for numbers but "join" for strings. Values typed into forms always arrive as strings, so you\'ll meet this bug again — now you know the fix.',
    },
  ],
};
