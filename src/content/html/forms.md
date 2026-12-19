Forms let visitors send you information: a newsletter signup, a table booking, a contact message.

### The form and its fields

```html
<form>
  <label for="email">Email</label>
  <input type="email" id="email" name="email" required>

  <button type="submit">Subscribe</button>
</form>
```

- `<form>` wraps all the fields.
- `<input>` is a field. It's a void element (no closing tag).
- `<button type="submit">` sends the form.

### Labels

Every field needs a **label** — the text that says what to type. Connect them by giving the input an `id` and the label a matching `for`:

```html
<label for="party">Party size</label>
<input id="party" type="number">
```

Now clicking the label focuses the field, and screen readers read the label aloud. A `placeholder` is **not** a replacement for a label: it disappears as soon as you type.

### Input types

The `type` attribute changes the keyboard on phones and adds free checking:

- `text` — anything
- `email` — must look like an email address
- `tel` — phone number keypad
- `number` — digits only; add `min` and `max` to set limits
- `date` — a date picker

### More fields

- `<textarea>` for long messages (it has a closing tag)
- `<select>` with `<option>`s for a dropdown

### Attributes that matter

- `name` — the key the value is sent under. Without it, the field's value isn't submitted.
- `required` — the browser won't submit until the field is filled in.

> `type="button"` makes a button that does nothing by itself. Use `type="submit"` for the button that sends the form.
