import { Table } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './tables.md?raw';

const tableCss = 'table{border-collapse:collapse;margin-top:8px}th,td{border:1px solid #444;padding:6px 12px;text-align:left}caption{text-align:left;font-weight:700;padding-bottom:6px}tfoot td{color:#bbb;font-size:14px}';

export const tables: Skill = {
  id: 'html-tables',
  name: 'Tables',
  summary: 'Present data in rows and columns that everyone can read.',
  icon: Table,
  badge: 'Data Keeper',
  requires: ['html-semantic'],
  lesson,
  challenges: [
    {
      id: 'html-tables-1',
      title: 'Opening hours',
      kind: 'build',
      runner: 'page',
      baseCss: tableCss,
      previewHeight: 260,
      prompt: md(
        'Make a table of opening hours with two columns, **Day** and **Hours**.',
        '',
        'Use header cells (`<th>`) for the column titles, and add at least three rows of data, for example *Mon–Fri*, *Saturday* and *Sunday*.',
      ),
      files: { html: { starter: d`
        <h2>Opening hours</h2>
      ` } },
      solution: { html: d`
        <h2>Opening hours</h2>
        <table>
          <tr>
            <th>Day</th>
            <th>Hours</th>
          </tr>
          <tr>
            <td>Mon–Fri</td>
            <td>7am – 6pm</td>
          </tr>
          <tr>
            <td>Saturday</td>
            <td>8am – 5pm</td>
          </tr>
          <tr>
            <td>Sunday</td>
            <td>9am – 3pm</td>
          </tr>
        </table>
      ` },
      tests: [
        {
          name: 'Has a <table>',
          run: (t) => {
            t.need('table', 'Add a `<table>` element.');
          },
        },
        {
          name: 'Header cells say “Day” and “Hours”',
          run: (t) => {
            const ths = t.$$('th').map((x) => t.text(x).toLowerCase());
            t.assert(ths.length >= 2, 'Use `<th>` for the two column titles.');
            t.assert(ths.some((x) => x.includes('day')), 'Add a `<th>` that says **Day**.');
            t.assert(ths.some((x) => x.includes('hour')), 'Add a `<th>` that says **Hours**.');
          },
        },
        {
          name: 'At least 3 data rows with 2 cells each',
          run: (t) => {
            const rows = t.$$('tr').filter((r) => r.querySelector('td'));
            t.assert(rows.length >= 3, 'Add at least 3 rows of data. Each row is a `<tr>` with `<td>` cells. You have ' + rows.length + '.');
            rows.forEach((r, i) => t.assert(r.children.length === 2, 'Row ' + (i + 1) + ' has ' + r.children.length + ' cells. Each row needs exactly 2: the day and the hours.'));
          },
        },
      ],
      hints: [
        'Every row is a `<tr>`. The first row holds two `<th>` cells; the others hold two `<td>` cells.',
        'Check that each `<tr>` is closed with `</tr>` before the next one starts.',
      ],
    },
    {
      id: 'html-tables-2',
      title: 'Proper table structure',
      kind: 'build',
      runner: 'page',
      baseCss: tableCss,
      previewHeight: 260,
      prompt: md(
        'Make this table easier for screen readers to understand:',
        '',
        '1. Add a `<caption>` that says **Opening hours**',
        '2. Wrap the header row in `<thead>` and the data rows in `<tbody>`',
        '3. Add `scope="col"` to both header cells',
      ),
      files: { html: { starter: d`
        <table>
          <tr>
            <th>Day</th>
            <th>Hours</th>
          </tr>
          <tr>
            <td>Mon–Fri</td>
            <td>7am – 6pm</td>
          </tr>
          <tr>
            <td>Saturday</td>
            <td>8am – 5pm</td>
          </tr>
          <tr>
            <td>Sunday</td>
            <td>9am – 3pm</td>
          </tr>
        </table>
      ` } },
      solution: { html: d`
        <table>
          <caption>Opening hours</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Hours</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Mon–Fri</td>
              <td>7am – 6pm</td>
            </tr>
            <tr>
              <td>Saturday</td>
              <td>8am – 5pm</td>
            </tr>
            <tr>
              <td>Sunday</td>
              <td>9am – 3pm</td>
            </tr>
          </tbody>
        </table>
      ` },
      tests: [
        {
          name: 'Has a caption saying “Opening hours”',
          run: (t) => {
            const cap = t.need('caption', 'Add `<caption>Opening hours</caption>` as the first thing inside `<table>`.');
            t.assert(/opening hours/i.test(t.text(cap)), 'The caption should say **Opening hours**.');
            const table = t.need('table');
            t.assert(table.firstElementChild === cap, 'The `<caption>` must be the very first element inside `<table>`.');
          },
        },
        {
          name: 'Header row is inside <thead>',
          run: (t) => {
            t.need('thead', 'Wrap the header row (the `<tr>` with the `<th>` cells) in `<thead>`.');
            t.assert(t.$$('thead th').length === 2, 'Both `<th>` cells should be inside `<thead>`.');
          },
        },
        {
          name: 'Data rows are inside <tbody>',
          run: (t) => {
            t.need('tbody', 'Wrap the three data rows in `<tbody>`.');
            t.assert(t.$$('tbody tr').length === 3, 'All three data rows belong in `<tbody>`. Found ' + t.$$('tbody tr').length + ' there.');
            t.assert(!t.$('tbody th[scope="col"]'), 'The header row should be in `<thead>`, not `<tbody>`.');
          },
        },
        {
          name: 'Header cells have scope="col"',
          run: (t) => {
            const ths = t.$$('thead th');
            t.assert(ths.length && ths.every((th) => th.getAttribute('scope') === 'col'), 'Add `scope="col"` to each `<th>` in the header row.');
          },
        },
      ],
      hints: [
        'Order inside `<table>`: `<caption>`, then `<thead>`, then `<tbody>`.',
        'You might notice the browser already adds a hidden `<tbody>` for you — writing it yourself makes the structure explicit.',
      ],
      explain: 'With `scope="col"`, a screen reader announces "Hours" before each time in that column, so the numbers make sense out of context.',
    },
    {
      id: 'html-tables-3',
      title: 'Price list',
      kind: 'recreate',
      runner: 'page',
      target: true,
      baseCss: tableCss,
      previewHeight: 250,
      prompt: md(
        'Recreate the target price table:',
        '',
        '- three columns: **Drink**, **Small**, **Large** in a `<thead>`',
        '- at least three drinks in the `<tbody>`, each with two prices',
        '- a `<tfoot>` row with a single cell that spans all three columns (`colspan`), saying **Oat milk +$0.50**',
      ),
      files: { html: { starter: d`
        <table>
          <caption>Coffee prices</caption>
          <!-- Build the rest here -->
        </table>
      ` } },
      solution: { html: d`
        <table>
          <caption>Coffee prices</caption>
          <thead>
            <tr>
              <th scope="col">Drink</th>
              <th scope="col">Small</th>
              <th scope="col">Large</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Latte</td><td>$4.00</td><td>$5.00</td></tr>
            <tr><td>Mocha</td><td>$4.50</td><td>$5.50</td></tr>
            <tr><td>Cold brew</td><td>$4.00</td><td>$4.75</td></tr>
          </tbody>
          <tfoot>
            <tr><td colspan="3">Oat milk +$0.50</td></tr>
          </tfoot>
        </table>
      ` },
      tests: [
        {
          name: 'Header row has Drink, Small and Large',
          run: (t) => {
            const ths = t.$$('thead th').map((x) => t.text(x).toLowerCase());
            t.assert(ths.length === 3, 'Put three `<th>` cells in a row inside `<thead>`. Found ' + ths.length + '.');
            ['drink', 'small', 'large'].forEach((w, i) => t.assert(ths[i] && ths[i].includes(w), 'Header cell ' + (i + 1) + ' should say **' + w[0].toUpperCase() + w.slice(1) + '**.'));
          },
        },
        {
          name: 'At least 3 drinks, each with 3 cells',
          run: (t) => {
            const rows = t.$$('tbody tr');
            t.assert(rows.length >= 3, 'Add at least 3 drink rows inside `<tbody>`.');
            rows.forEach((r, i) => t.assert(r.children.length === 3, 'Drink row ' + (i + 1) + ' should have 3 cells: name, small price, large price.'));
          },
        },
        {
          name: 'Footer cell spans all three columns',
          run: (t) => {
            const cell = t.need('tfoot td, tfoot th', 'Add a `<tfoot>` with one row and one cell.');
            t.assert(cell.getAttribute('colspan') === '3', 'Add `colspan="3"` to the footer cell so it stretches across all columns.');
            t.assert(/oat/i.test(t.text(cell)), 'The footer cell should say **Oat milk +$0.50**.');
          },
        },
      ],
      hints: [
        'Build it in order: `<thead>` with one row, `<tbody>` with three rows, `<tfoot>` with one row.',
        'The footer row has just one `<td>`. Give it `colspan="3"`.',
      ],
    },
  ],
};
