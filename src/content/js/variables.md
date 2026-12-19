HTML gives a page structure and CSS gives it style. **JavaScript** gives it behavior: it can calculate, make decisions, remember things and react when people click or type.

### The console

`console.log()` prints a value to the **console** — a panel developers use to see what their code is doing. In Codetree it's under the editor.

```js
console.log("Hello!");
console.log(2 + 3);   // prints 5
```

Text after `//` is a **comment**; JavaScript ignores it.

### Variables

A **variable** is a named box that holds a value.

```js
const drink = "latte";
let cups = 2;
cups = 3;   // let can be changed
```

- `const` — the box can't be given a new value. Use it by default.
- `let` — use it when the value needs to change later.
- (You'll see `var` in older code. Avoid it.)

Names are usually written in **camelCase**: `cupsOrdered`, `isToGo`. They're case-sensitive — `drink` and `Drink` are different.

### Types of values

```js
"latte"      // string: text, in quotes (" " or ' ')
2            // number: no quotes
4.5          // also a number
true         // boolean: true or false, no quotes
```

`typeof` tells you a value's type:

```js
typeof "2";   // "string"
typeof 2;     // "number"
```

> `"2"` (with quotes) is text, not a number. Mixing them up is one of the most common beginner bugs.
