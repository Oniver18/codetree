A **loop** repeats code — for every item in a list, every number in a range, or until something changes.

### The for loop

```js
for (let i = 1; i <= 3; i++) {
  console.log(i);
}
// prints 1, 2, 3
```

It has three parts, separated by semicolons:

1. **Start**: `let i = 1` — runs once, before the loop.
2. **Condition**: `i <= 3` — checked before every round; the loop stops when it's false.
3. **Update**: `i++` — runs after every round (`i++` adds 1; `i--` subtracts 1).

### The while loop

Repeats as long as a condition is true. Useful when you don't know how many rounds you'll need:

```js
let cups = 0;
while (cups < 3) {
  cups++;
}
```

### for...of

Goes through each item of a string (or, soon, an array):

```js
for (const letter of "latte") {
  console.log(letter);
}
```

### The accumulator pattern

Start a variable before the loop, and update it inside:

```js
let total = 0;
for (let i = 1; i <= 4; i++) {
  total += i;      // same as total = total + i
}
// total is 10
```

### Infinite loops

If the condition never becomes false, the loop never ends and the page freezes. Codetree stops runaway loops after a moment and tells you — but always check that something in your loop moves it toward the finish.
