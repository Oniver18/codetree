### Arithmetic

```js
4.5 + 3      // 7.5
10 - 4       // 6
2 * 4.5      // 9
9 / 2        // 4.5
9 % 2        // 1   (remainder after dividing)
2 ** 3       // 8   (power)
```

Multiplication and division happen before addition and subtraction, just like in math. Use parentheses to be explicit: `(2 + 3) * 4`.

### Strings

Join strings with `+`:

```js
const name = "Sam";
"Hi " + name + "!"   // "Hi Sam!"
```

**Template literals** are easier to read. They use backticks and `${}` to drop values in:

```js
`Hi ${name}, your order is ready!`
```

### Useful string tools

```js
"latte".length          // 5
"latte".toUpperCase()   // "LATTE"
"  hi  ".trim()         // "hi"  (removes spaces at both ends)
"oat latte".includes("oat")  // true
```

A **method** is a function that belongs to a value; you call it with a dot and parentheses.

### Money formatting

```js
const total = 18;
total.toFixed(2)   // "18.00" — always two decimal places, as a string
```

### Comparing

```js
3 === 3      // true  (same value and same type)
"3" === 3    // false (string vs number)
3 !== 4      // true
```

Always use `===` and `!==`. The older `==` converts types first and causes surprises.
