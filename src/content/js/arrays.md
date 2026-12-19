An **array** is an ordered list of values, stored in one variable.

```js
const menu = ["espresso", "latte", "mocha"];
```

### Reading items

Each item has an **index** — its position, counting from **0**:

```js
menu[0]               // "espresso"
menu[2]               // "mocha"
menu.length           // 3
menu[menu.length - 1] // "mocha" — always the last item
```

### Changing arrays

```js
menu.push("cold brew");   // add to the end
menu.pop();               // remove from the end (and return it)
menu.unshift("chai");     // add to the start
menu.shift();             // remove from the start (and return it)
menu[1] = "flat white";   // replace an item
```

Even a `const` array can be changed this way — `const` only stops you from assigning a whole new array.

### Searching

```js
menu.includes("latte")   // true
menu.indexOf("mocha")    // 2  (or -1 if not found)
```

### Looping through an array

```js
for (const drink of menu) {
  console.log(drink);
}

// When you need the index too:
for (let i = 0; i < menu.length; i++) {
  console.log(i, menu[i]);
}
```

> Notice the loop condition is `i < menu.length`, not `<=`. The last index is `length - 1`. Going one step too far is called an *off-by-one error*.
