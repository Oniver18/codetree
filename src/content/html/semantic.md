So far every element has had a clear job: heading, paragraph, list. HTML also has elements that describe the **regions** of a page. Using them is called *semantic HTML* — markup that says what things *are*.

### The page landmarks

```html
<header>  site name, logo, main navigation   </header>
<nav>     a group of navigation links        </nav>
<main>    the main content — one per page    </main>
<section> a themed group with its own heading </section>
<article> a self-contained piece, like a blog post </article>
<aside>   related extras, like a sidebar     </aside>
<footer>  contact info, copyright, small print </footer>
```

A typical page:

```html
<header>
  <h1>Copper Kettle Café</h1>
  <nav>
    <a href="#menu">Menu</a>
    <a href="#visit">Visit</a>
  </nav>
</header>
<main>
  <section id="menu">
    <h2>Menu</h2>
  </section>
</main>
<footer>
  <p>© Copper Kettle Café</p>
</footer>
```

### Why not just use `<div>`?

A `<div>` is a generic box with no meaning. It's fine for grouping things purely for styling. But screen readers let people jump straight to `<nav>` or `<main>`, and search engines understand semantic pages better. They're also easier for *you* to read.

> Rule of thumb: reach for a semantic element first, and use `<div>` only when nothing else fits.
