An **event** is something that happens on the page: a click, a key press, typing in a field, submitting a form. JavaScript can *listen* for events and run a function when they happen.

### Listening for a click

```js
const button = document.querySelector("#like");

button.addEventListener("click", () => {
  console.log("Liked!");
});
```

`addEventListener` takes the event's name and a function to run — the **event handler**. Notice you pass the function itself; you don't call it.

### Keeping state

Variables outside the handler remember values between clicks:

```js
let likes = 0;
button.addEventListener("click", () => {
  likes++;
  count.textContent = likes;
});
```

### The event object

The handler receives an object with details about what happened:

```js
input.addEventListener("input", (event) => {
  console.log(event.target.value);   // what's in the field now
});
```

- `"input"` fires every time a field's value changes — perfect for live updates.
- `event.target` is the element the event happened on.
- `.value` is the current text in an input or textarea (always a string).

### Forms

When a form is submitted, the browser reloads the page by default. Stop that with `preventDefault()`:

```js
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const drink = input.value.trim();
  if (drink === "") return;   // ignore empty submissions
  // …use the value…
  input.value = "";            // clear the field
});
```

Listening to the form's `submit` (rather than the button's `click`) also catches people pressing Enter.
