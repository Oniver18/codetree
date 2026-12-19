Most of the web is text, so typography — how text is set — makes the biggest difference to how a page feels.

### Font family

```css
body {
  font-family: "Inter", system-ui, sans-serif;
}
```

This is a **font stack**: the browser uses the first font it has. Always end with a *generic family* (`sans-serif`, `serif` or `monospace`) as the safety net.

### Size, weight and line height

```css
p {
  font-size: 18px;
  font-weight: 400;   /* 400 = normal, 700 = bold */
  line-height: 1.6;   /* 1.6 × the font size */
}
```

Give `line-height` a number with **no unit**. It then scales with the text size. Body text reads best around 1.5–1.7.

### Alignment and decoration

```css
h1 { text-align: center; }
.label {
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
```

### Units: px, rem and em

- `px` — fixed pixels.
- `rem` — relative to the **root** font size (the `<html>` element), 16px by default. `1.5rem` = 24px.
- `em` — relative to the **current element's** font size.

Many people set a larger default font size in their browser because they need it. Text sized in `rem` respects that setting; text sized in `px` ignores it. So use `rem` for font sizes.

> A comfortable line length is about 60–75 characters. `max-width: 65ch` on a paragraph does that — `ch` is the width of the "0" character.
