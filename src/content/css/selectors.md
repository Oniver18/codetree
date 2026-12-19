**CSS** (Cascading Style Sheets) controls how HTML *looks*: colors, fonts, spacing, layout. HTML says what things are; CSS says how they appear.

### A rule

```css
h1 {
  color: #d97a3a;
}
```

- `h1` is the **selector** — which elements to style.
- `color` is a **property**; `#d97a3a` is its **value**.
- Each property–value pair is a **declaration** and ends with a semicolon `;`.

### Selectors

```css
p { }          /* type selector: every <p> */
.tagline { }   /* class selector: elements with class="tagline" */
#hero { }      /* id selector: the element with id="hero" */
```

Classes are the workhorse: reusable, and you can give an element several (`class="card featured"`). Note the **dot** before a class name and the **#** before an id in CSS — but not in the HTML attribute.

### Colors

```css
color: tomato;                  /* named color */
color: #d97a3a;                 /* hex: red, green, blue in pairs */
color: rgb(217 122 58);         /* red, green, blue from 0–255 */
background-color: hsl(25 66% 54%);  /* hue, saturation, lightness */
```

`color` sets the text color. `background-color` fills the element's background.

### The cascade

When two rules set the same property on the same element, the browser decides who wins:

1. **Specificity** — more specific selectors win: `#id` beats `.class` beats `p`.
2. **Order** — if specificity ties, the rule written *later* wins.

> A misspelled property or a missing dot doesn't cause an error — the browser just ignores that line. When a style "doesn't work", check spelling first.
