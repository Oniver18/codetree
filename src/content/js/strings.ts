import { Quote } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './strings.md?raw';

export const strings: Skill = {
  id: 'js-strings',
  name: 'Strings & operators',
  summary: 'Do math, build text with template literals and format prices.',
  icon: Quote,
  badge: 'Wordsmith',
  requires: ['js-variables'],
  lesson,
  challenges: [
    {
      id: 'js-strings-1',
      title: 'Order total',
      kind: 'build',
      runner: 'script',
      exports: ['total'],
      prompt: md(
        'Lattes cost `4.5` and muffins cost `3`. A customer orders **2 lattes and 3 muffins**.',
        '',
        'Calculate `total` using the price variables — don\'t type the answer in directly.',
      ),
      files: { js: { starter: d`
        const lattePrice = 4.5;
        const muffinPrice = 3;

        // 2 lattes and 3 muffins
        const total = 0;

        console.log(total);
      ` } },
      solution: { js: d`
        const lattePrice = 4.5;
        const muffinPrice = 3;

        // 2 lattes and 3 muffins
        const total = lattePrice * 2 + muffinPrice * 3;

        console.log(total);
      ` },
      tests: [
        {
          name: 'total is 18',
          run: (t) => {
            const v = t.value('total');
            t.assert(v === 18, 'total is ' + t.fmt(v) + '. 2 × 4.5 plus 3 × 3 should be 18.');
          },
        },
        {
          name: 'Uses the price variables',
          run: (t) => {
            const line = (t.strip(t.code.js || '').match(/total\s*=([^;\n]*)/) || [])[1] || '';
            t.assert(/lattePrice/.test(line) && /muffinPrice/.test(line), 'Build total from `lattePrice` and `muffinPrice`, so it stays right if prices change.');
          },
        },
      ],
      hints: ['Multiply each price by how many were ordered, then add them.', '`lattePrice * 2 + muffinPrice * 3`'],
    },
    {
      id: 'js-strings-2',
      title: 'Ready message',
      kind: 'build',
      runner: 'script',
      exports: ['name', 'drink', 'message'],
      prompt: md(
        'Build `message` with a **template literal** so it reads:',
        '',
        '**Hi Sam, your mocha is ready!**',
        '',
        'Use the `name` and `drink` variables inside it.',
      ),
      files: { js: { starter: d`
        const name = "Sam";
        const drink = "mocha";

        // Build the message with a template literal (backticks)
        const message = "";

        console.log(message);
      ` } },
      solution: { js: d`
        const name = "Sam";
        const drink = "mocha";

        // Build the message with a template literal (backticks)
        const message = \`Hi \${name}, your \${drink} is ready!\`;

        console.log(message);
      ` },
      tests: [
        {
          name: 'message reads “Hi Sam, your mocha is ready!”',
          run: (t) => {
            const expected = 'Hi ' + t.value('name') + ', your ' + t.value('drink') + ' is ready!';
            const m = t.value('message');
            t.assert(m === expected, 'message is ' + t.fmt(m) + '. It should be "' + expected + '" — check spaces, the comma and the exclamation mark.');
          },
        },
        {
          name: 'Uses a template literal with ${}',
          run: (t) => {
            const src = t.strip(t.code.js || '');
            t.assert(src.includes('`') && /\$\{\s*name\s*\}/.test(src) && /\$\{\s*drink\s*\}/.test(src), 'Use backticks and put the variables in with `${name}` and `${drink}`.');
          },
        },
      ],
      hints: ['Template literals use backticks (the key left of 1), not quotes.', 'Inside backticks, `${name}` drops in the value of `name`.'],
    },
    {
      id: 'js-strings-3',
      title: 'Receipt formatting',
      kind: 'build',
      runner: 'script',
      exports: ['receipt', 'clean'],
      prompt: md(
        'Two formatting jobs:',
        '',
        '1. `receipt` should be **Total: $18.00**, built from `total` using `.toFixed(2)`',
        '2. `clean` should be the promo code with the spaces removed and in capitals: **COFFEE10**, built from `promo`',
      ),
      files: { js: { starter: d`
        const total = 18;
        const promo = "  coffee10  ";

        const receipt = "";
        const clean = "";

        console.log(receipt);
        console.log(clean);
      ` } },
      solution: { js: d`
        const total = 18;
        const promo = "  coffee10  ";

        const receipt = "Total: $" + total.toFixed(2);
        const clean = promo.trim().toUpperCase();

        console.log(receipt);
        console.log(clean);
      ` },
      tests: [
        {
          name: 'receipt is “Total: $18.00”',
          run: (t) => {
            const r = t.value('receipt');
            t.assert(r === 'Total: $18.00', 'receipt is ' + t.fmt(r) + '. It should be "Total: $18.00".');
            const line = (t.strip(t.code.js || '').match(/receipt\s*=([^;\n]*)/) || [])[1] || '';
            t.assert(/total/.test(line), 'Build receipt from the `total` variable, e.g. with `total.toFixed(2)`.');
          },
        },
        {
          name: 'clean is “COFFEE10”',
          run: (t) => {
            const c = t.value('clean');
            t.assert(c === 'COFFEE10', 'clean is ' + t.fmt(c) + '. It should be "COFFEE10" — no spaces, all capitals.');
            const line = (t.strip(t.code.js || '').match(/clean\s*=([^;\n]*)/) || [])[1] || '';
            t.assert(/promo/.test(line), 'Build clean from the `promo` variable.');
          },
        },
      ],
      hints: ['`.toFixed(2)` turns 18 into "18.00".', 'Methods can be chained: `promo.trim().toUpperCase()`.'],
    },
  ],
};
