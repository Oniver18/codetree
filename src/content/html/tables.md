Tables show **data in rows and columns** — opening hours, prices, schedules. (They are *not* for page layout; that's CSS's job.)

### The basic pieces

```html
<table>
  <tr>
    <th>Day</th>
    <th>Hours</th>
  </tr>
  <tr>
    <td>Monday</td>
    <td>7am – 6pm</td>
  </tr>
</table>
```

- `<table>` wraps everything.
- `<tr>` is a *table row*.
- `<th>` is a *header cell* (bold and centered by default).
- `<td>` is a *data cell*.

### Structure for clarity

Bigger tables use extra elements so browsers and screen readers understand them:

```html
<table>
  <caption>Opening hours</caption>
  <thead>
    <tr><th scope="col">Day</th><th scope="col">Hours</th></tr>
  </thead>
  <tbody>
    <tr><td>Monday</td><td>7am – 6pm</td></tr>
  </tbody>
</table>
```

- `<caption>` is the table's title. It must be the first thing inside `<table>`.
- `<thead>` holds the header row(s); `<tbody>` holds the data rows; `<tfoot>` holds summary rows.
- `scope="col"` says a header labels a column; `scope="row"` says it labels a row.

### Spanning cells

`colspan="2"` makes a cell stretch across two columns. `rowspan` does the same vertically.
