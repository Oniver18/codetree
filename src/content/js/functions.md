A **function** is a reusable recipe: give it some inputs, it does some work, and it hands back a result.

### Declaring and calling

```js
function withTax(price) {
  return price * 1.1;
}

withTax(10);   // 11
withTax(4.5);  // 4.95
```

- `price` is a **parameter** — a variable that receives the input.
- `10` and `4.5` are **arguments** — the actual values passed in.
- `return` sends the result back to whoever called the function, and ends the function.

A function can take several parameters:

```js
function cupsNeeded(people, cupsEach) {
  return people * cupsEach;
}
```

### return vs console.log

`console.log` only *prints* a value for you to see. `return` *gives the value back* so other code can use it. A function without `return` gives back `undefined`.

```js
const price = withTax(10) + 2;   // works because withTax returns 11
```

### Arrow functions

A shorter way to write a function and store it in a variable:

```js
const withTax = (price) => {
  return price * 1.1;
};

// If the body is a single expression, you can drop the braces and "return":
const double = (n) => n * 2;
```

### Useful math

```js
Math.floor(7.8)    // 7   (round down)
Math.round(7.5)    // 8
Math.max(3, 9, 4)  // 9
```

> Name functions with a verb or a clear description of what they return: `greet`, `formatTime`, `isOpen`.
