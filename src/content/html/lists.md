Lists group related items. HTML has two everyday kinds.

### Unordered lists

Use `<ul>` (*unordered list*) when order doesn't matter. Each item is an `<li>` (*list item*). Browsers show bullets.

```html
<ul>
  <li>Croissant</li>
  <li>Banana bread</li>
  <li>Cinnamon roll</li>
</ul>
```

### Ordered lists

Use `<ol>` (*ordered list*) when the sequence matters, like steps in a recipe. Browsers number the items for you.

```html
<ol>
  <li>Heat the water</li>
  <li>Grind the beans</li>
</ol>
```

### Rules

- The only thing allowed directly inside `<ul>` or `<ol>` is `<li>`.
- An `<li>` can hold anything: text, links, images, even another list.

### Nested lists

To put a list inside a list, place the inner list **inside an `<li>`**, before that item's closing tag:

```html
<ul>
  <li>Hot drinks
    <ul>
      <li>Latte</li>
      <li>Mocha</li>
    </ul>
  </li>
</ul>
```

> Navigation menus are usually lists of links, because they are a group of related items.
