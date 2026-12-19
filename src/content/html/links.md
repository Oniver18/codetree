Links are what make the web a *web*. Images make it come alive.

### Attributes

Tags can carry extra information called **attributes**. They go inside the opening tag as `name="value"`:

```html
<a href="menu.html">See our menu</a>
```

Here `href` (short for *hypertext reference*) is the attribute that says where the link goes.

### Links

The `<a>` element (*anchor*) creates a link. Its `href` can be:

- a **relative URL** to another page on the same site: `menu.html`
- an **absolute URL** to anywhere on the web: `https://example.com`
- a spot on the same page: `#hours` jumps to the element with `id="hours"`
- an email address: `mailto:hello@example.com`

To open a link in a new tab, add `target="_blank"`. Do this sparingly — it takes control away from the visitor.

### Images

`<img>` shows a picture. It is a **void element**: it has no content and no closing tag.

```html
<img src="img/latte.svg" alt="A latte with a leaf drawn in the foam">
```

- `src` (*source*) is the image file's location.
- `alt` (*alternative text*) describes the image for people using screen readers, and appears if the image fails to load.

Good alt text describes what matters in the picture, in a short sentence. Don't start it with "image of" — screen readers already announce that it's an image.
