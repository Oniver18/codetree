People will visit your site on phones, tablets, laptops and giant monitors. **Responsive design** means one page that adapts to all of them.

### Start mobile-first

Write the base styles for small screens first (usually a single column), then add rules for wider screens. Small screens get the simplest CSS, and you only *add* complexity as space allows.

### Media queries

A **media query** applies CSS only when a condition is true:

```css
.cards {
  display: flex;
  flex-direction: column;   /* phones: stacked */
  gap: 16px;
}

@media (min-width: 600px) {
  .cards {
    flex-direction: row;    /* 600px and wider: side by side */
  }
}
```

`min-width: 600px` means "when the screen is at least 600px wide". The width where your layout changes is called a **breakpoint**.

### Fluid sizes

- Use `%`, `fr` and `max-width` instead of fixed widths.
- `max-width: 720px` lets a container shrink on phones but stop growing on big screens.
- `img { max-width: 100%; }` stops images overflowing their containers.

```css
.container {
  max-width: 720px;
  margin: 0 auto;     /* centered when there's extra room */
  padding: 0 16px;    /* breathing room on phones */
}
```

### Grids that adapt by themselves

```css
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
```

This fits as many 220px-or-wider columns as the space allows — no media query needed.

> Use the width buttons above the preview to check your page at different sizes.
