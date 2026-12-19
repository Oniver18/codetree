**CSS Grid** lays things out in rows **and** columns at the same time. Flexbox is great for a single line of items; grid is great for whole layouts and galleries.

### Columns and gaps

```css
.gallery {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
```

- `grid-template-columns` defines the columns. Children fill them in order, wrapping to new rows automatically.
- `fr` means *fraction of the free space*. `1fr 1fr 1fr` is three equal columns; `2fr 1fr` makes the first twice as wide.
- `repeat(3, 1fr)` is a shortcut for `1fr 1fr 1fr`.
- You can mix units: `200px 1fr` is a fixed sidebar and a flexible main area.

### Spanning

An item can stretch across several columns or rows:

```css
.featured {
  grid-column: span 2;
}
```

### Named areas

For page layouts, `grid-template-areas` lets you draw the layout with words:

```css
.page {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-areas:
    "header header"
    "side   main"
    "footer footer";
}
.top    { grid-area: header; }
.side   { grid-area: side; }
.content { grid-area: main; }
.bottom { grid-area: footer; }
```

Each string is a row; each word is a cell. Repeating a name makes that area span those cells.

> `grid-template-rows` works the same way for rows. `auto` means "as tall as the content"; `1fr` takes the remaining height.
