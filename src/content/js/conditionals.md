Programs constantly make decisions: is the café open? Does this customer get a discount? **Conditionals** run code only when something is true.

### Comparisons give booleans

```js
hour >= 7      // greater than or equal
hour < 18      // less than
size === "large"
size !== "small"
```

### if, else if, else

```js
if (ounces <= 8) {
  return "small";
} else if (ounces <= 12) {
  return "medium";
} else {
  return "large";
}
```

JavaScript checks each condition top to bottom and runs the **first** block that matches. The `else` runs if nothing above it matched.

### Combining conditions

```js
hour >= 7 && hour < 18   // AND: both must be true
day === "Sat" || day === "Sun"   // OR: at least one must be true
!isClosed                 // NOT: flips true and false
```

### Returning a boolean directly

These two functions do the same thing:

```js
function isOpen(hour) {
  if (hour >= 7 && hour < 18) {
    return true;
  } else {
    return false;
  }
}

function isOpen(hour) {
  return hour >= 7 && hour < 18;
}
```

### The ternary operator

A compact if/else that produces a value:

```js
const label = isMember ? "Member price" : "Regular price";
```

> Watch your boundaries. "Open until 6pm" usually means 18:00 is *closed* — so the check is `< 18`, not `<= 18`.
