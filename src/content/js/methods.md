Arrays come with built-in methods that replace most hand-written loops. They all take a **callback** — a function you pass in, which the method calls once per item.

### map: transform every item

```js
const prices = [4, 5];
const withTax = prices.map((price) => price * 1.1);
// [4.4, 5.5]
```

`map` returns a **new** array of the same length.

### filter: keep some items

```js
const cheap = prices.filter((price) => price < 4.5);
// [4]
```

The callback returns `true` to keep an item and `false` to drop it.

### find: the first match

```js
const firstBig = prices.find((price) => price > 4);  // 5
```

Returns the item itself, or `undefined` if nothing matches.

### reduce: boil a list down to one value

```js
const total = prices.reduce((sum, price) => sum + price, 0);
// 9
```

`reduce` carries a running value (`sum`) from item to item. The `0` at the end is the starting value.

### They don't change the original

`map`, `filter`, `find` and `reduce` leave the original array alone and give you a new result. That makes code easier to trust.

### Chaining

```js
const total = prices
  .filter((p) => p < 5)
  .map((p) => p * 1.1)
  .reduce((sum, p) => sum + p, 0);
```

> Rounding to cents: `Math.round(x * 100) / 100`.
