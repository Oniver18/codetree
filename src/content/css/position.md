Normally elements flow down the page one after another. The `position` property lets you take an element out of that flow and place it precisely.

### The values

- `static` — the default: normal flow.
- `relative` — stays in the flow, but can be nudged with `top`/`left`. More importantly, it becomes the **reference box** for absolutely positioned children.
- `absolute` — removed from the flow and placed relative to the nearest **positioned** ancestor (anything that isn't static).
- `fixed` — placed relative to the browser window. Stays put when you scroll.
- `sticky` — scrolls normally until it reaches a threshold, then sticks.

### Pinning something to a corner

```css
.card {
  position: relative;      /* the reference box */
}
.tag {
  position: absolute;
  top: 10px;
  right: 10px;             /* 10px from the card's top-right corner */
}
```

Forget `position: relative` on the parent and the tag flies off to the corner of the *page*.

### Sticky headers

```css
header {
  position: sticky;
  top: 0;
}
```

### Stacking with z-index

When positioned elements overlap, `z-index` decides which is on top. Higher numbers win:

```css
.dropdown {
  position: absolute;
  z-index: 10;
}
```

`z-index` only works on positioned elements (and flex/grid items).

> Use positioning for small things — badges, tooltips, dropdowns, sticky bars. For page layout, flexbox and grid are better tools.
