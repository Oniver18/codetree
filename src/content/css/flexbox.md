**Flexbox** lays out items in a row or a column, and makes aligning and spacing them easy. It's the tool for nav bars, button groups, card rows and centering.

### Turn it on

```css
.container {
  display: flex;
}
```

The element with `display: flex` is the **flex container**. Its direct children become **flex items** and line up in a row.

### Two axes

- The **main axis** runs in the direction items flow — left to right by default.
- The **cross axis** runs across it — top to bottom by default.

```css
.container {
  display: flex;
  justify-content: center;   /* along the main axis */
  align-items: center;       /* along the cross axis */
}
```

`justify-content` values: `flex-start`, `center`, `flex-end`, `space-between` (first and last items at the edges, the rest spread out), `space-around`, `space-evenly`.

`align-items` values: `stretch` (default), `flex-start`, `center`, `flex-end`.

### Gaps and direction

```css
.links {
  display: flex;
  gap: 20px;               /* space between items */
  flex-direction: column;  /* stack instead of row: swaps the axes */
}
```

### Growing and shrinking

`flex: 1` on items tells them to share the leftover space equally:

```css
.card { flex: 1; }
```

> Flexbox only affects direct children. To lay out the children of a child, make that child a flex container too.
