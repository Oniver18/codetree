**HTML** (HyperText Markup Language) describes the *structure* of a web page: which part is a heading, which is a paragraph, which is a link. The browser reads your HTML and draws the page.

### Tags and elements

You mark up content with **tags**. Most tags come in pairs: an opening tag, and a closing tag that has a slash.

```html
<h1>Copper Kettle Café</h1>
<p>Small-batch coffee and fresh pastries.</p>
```

The opening tag, the content and the closing tag together make an **element**. `<h1>` is the main heading and `<p>` is a paragraph.

### Headings

There are six heading levels, from `<h1>` down to `<h6>`.

- `<h1>` is the page's main title. Use one per page.
- `<h2>` starts a section, `<h3>` a smaller section inside it, and so on.

Pick heading levels by **meaning**, not by how big they look. CSS controls the size later.

### Nesting

Elements can sit inside other elements. This is called **nesting**. Close them in the reverse order you opened them, like boxes inside boxes:

```html
<p>Open <strong>every day</strong> from <em>7am</em>.</p>
```

`<strong>` marks text as important (bold by default). `<em>` adds emphasis (italic by default).

### Comments

Anything between `<!--` and `-->` is a **comment**. The browser ignores it, so you can leave notes for yourself.

> Browsers ignore extra spaces and line breaks in HTML. Indent nested elements so the structure is easy to see.
