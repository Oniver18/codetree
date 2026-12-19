Every developer writes bugs, all the time. What separates beginners from pros is a calm, repeatable way of finding them.

### Read the error message

An error has three useful parts:

```
TypeError: Cannot read properties of null (reading 'textContent')   — line 8
```

1. **The type** — `TypeError`, `ReferenceError`, `SyntaxError`…
2. **The message** — what went wrong, in (somewhat) plain English
3. **The line** — where it happened

Common ones:

- `ReferenceError: x is not defined` — a typo in a name, or using something before creating it.
- `TypeError: Cannot read properties of null` — something you expected to exist doesn't. With the DOM, usually a selector that matched nothing.
- `TypeError: x is not a function` — calling something that isn't a function, often a misspelled method name.
- `SyntaxError` — the code can't even be read: a missing bracket, quote or comma.

### When there's no error, but the result is wrong

That's a **logic bug**. Classic ones:

- `=` (assign) where you meant `===` (compare)
- off-by-one: `i <= arr.length` instead of `i < arr.length`
- a missing `return`
- a string where you expected a number
- comparing text with different capitalization: `"staff" !== "STAFF"`

### The process

1. **Reproduce** — find an input that shows the bug.
2. **Inspect** — add `console.log()` to see the real values, step by step.
3. **Hypothesize** — "I think `i` goes one too far."
4. **Fix one thing**, then re-run.

> The bug is almost never where you first look. `console.log` is the fastest way to stop guessing.
