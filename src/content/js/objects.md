Arrays hold lists. **Objects** hold *named* pieces of information about one thing.

```js
const drink = {
  name: "latte",
  price: 4.5,
  sizes: ["small", "large"],
};
```

Each `key: value` pair is a **property**. Values can be anything — strings, numbers, arrays, even other objects.

### Reading and changing properties

```js
drink.name            // "latte"  (dot notation)
drink["price"]        // 4.5      (bracket notation)

drink.price = 5;      // change a property
drink.hot = true;     // add a new one
```

Use brackets when the key is in a variable: `drink[key]`.

### Arrays of objects

Real data usually looks like this:

```js
const menu = [
  { name: "latte", price: 4.5, vegan: false },
  { name: "oat flat white", price: 5, vegan: true },
];

for (const item of menu) {
  console.log(item.name, item.price);
}

const veganItems = menu.filter((item) => item.vegan);
const item = menu.find((item) => item.name === "latte");
```

### Destructuring

A shortcut for pulling properties into variables:

```js
const { name, price } = drink;
```

### Listing keys

```js
Object.keys(drink)    // ["name", "price", "sizes"]
```

> If you read a property that doesn't exist, you get `undefined` — not an error. Reading a property *of* `undefined`, though, crashes. That's the famous "Cannot read properties of undefined".
