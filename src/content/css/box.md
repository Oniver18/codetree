Every element on a page is a rectangle. The **box model** describes the layers of that rectangle, from the inside out:

1. **Content** — the text or image itself
2. **Padding** — space *inside* the border, around the content
3. **Border** — a line around the padding
4. **Margin** — space *outside* the border, pushing other elements away

```css
.card {
  padding: 24px;              /* all four sides */
  border: 2px solid #d97a3a;  /* width, style, color */
  border-radius: 12px;        /* rounded corners */
  margin: 16px 0;             /* top & bottom 16px, left & right 0 */
}
```

### Shorthand

`padding` and `margin` accept 1 to 4 values, going clockwise from the top:

- `padding: 10px` — all sides
- `padding: 10px 20px` — top/bottom, left/right
- `padding: 10px 20px 30px 40px` — top, right, bottom, left

### How wide is a box?

By default, `width` sets the **content** width only, and padding and border are added on top. So `width: 300px` with `padding: 24px` and a `2px` border is really **352px** wide.

That's confusing, so most developers switch to:

```css
* {
  box-sizing: border-box;
}
```

Now `width` includes padding and border. `width: 300px` means 300px, full stop.

### Centering a block

A block with a set width can be centered horizontally with automatic side margins:

```css
.card {
  width: 300px;
  margin: 0 auto;
}
```

> Margins between two stacked blocks *collapse*: a 16px bottom margin above a 16px top margin makes a 16px gap, not 32px.
