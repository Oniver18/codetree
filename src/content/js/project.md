Time to build a real interactive feature: an order panel for the café's website. Customers tap menu items to add them, see a running total, remove things they changed their mind about, and clear the order.

### A pattern worth learning: state → render

Instead of editing the page bit by bit, keep your data in one place (the **state**) and write one function that redraws the page from it:

```js
const order = [];          // the state

function render() {
  // 1. clear the list
  // 2. create an <li> for every item in order
  // 3. recalculate and show the total
}
```

Every time something changes — add, remove, clear — update `order`, then call `render()`. The page can never get out of sync with your data.

### Reading data from HTML

The menu buttons carry their details in **data attributes**:

```html
<button class="add" data-name="Latte" data-price="4.50">Latte · $4.50</button>
```

JavaScript reads them through `dataset`:

```js
button.dataset.name           // "Latte"
Number(button.dataset.price)  // 4.5 — attributes are always strings, so convert
```

### Two parts

- **Part 1:** add items and show the total.
- **Part 2:** remove single items and clear the whole order.
