When the browser loads HTML, it builds the **DOM** (Document Object Model): a tree of objects, one per element. JavaScript can read and change that tree, and the page updates instantly.

### Selecting elements

```js
const title = document.querySelector("#title");     // first match, by CSS selector
const items = document.querySelectorAll(".item");    // all matches (a list)
```

`querySelector` uses the same selectors as CSS: `"h1"`, `".class"`, `"#id"`. It returns `null` if nothing matches.

### Changing content

```js
title.textContent = "Copper Kettle Café";
```

`textContent` sets plain text. There's also `innerHTML`, which parses HTML — avoid it with anything a user typed, because it can run malicious code.

### Changing classes and styles

```js
title.classList.add("highlight");
title.classList.remove("highlight");
title.classList.toggle("open");
title.classList.contains("open");   // true or false

title.style.color = "orange";       // inline style (prefer classes)
```

### Looping over many elements

```js
for (const item of document.querySelectorAll(".item")) {
  if (item.textContent.includes("Pumpkin")) {
    item.classList.add("highlight");
  }
}
```

### Creating elements

```js
const li = document.createElement("li");
li.textContent = "Croissant";
document.querySelector("#list").append(li);
```

> Your script runs after the HTML above it has loaded, so the elements already exist when you select them.
