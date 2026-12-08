# `app.param()` in Express.js

I'll assume you mean `app.param()` (the method), since `app.params` isn't a real thing in Express. There's also `req.params`, which is related, so I'll cover both.

## What is it?

`app.param()` lets you register a **callback that runs automatically whenever a specific route parameter appears in a URL**. Think of it as middleware that is triggered by a parameter name, such as `:id` or `:username`.

Without it, you'd repeat the same lookup or validation code in every route that uses that parameter. With it, you write the logic once.

## Syntax

```js
app.param('paramName', (req, res, next, value) => {
  // runs before any route handler that has :paramName in its path
  next();
});
```

- `req, res, next`: the usual middleware arguments
- `value`: the actual value from the URL (e.g. `42` for `/users/42`)
- You must call `next()` to continue, or send a response to stop.

## Example: Without `app.param()` (repetitive)

```js
const express = require('express');
const app = express();

const users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];

app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.delete('/users/:id', (req, res) => {
  const user = users.find(u => u.id === Number(req.params.id)); // repeated!
  if (!user) return res.status(404).json({ error: 'User not found' }); // repeated!
  res.json({ message: `Deleted ${user.name}` });
});
```

## Example: With `app.param()` (clean)

```js
const express = require('express');
const app = express();

const users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];

// Runs once for ANY route containing :id
app.param('id', (req, res, next, id) => {
  const user = users.find(u => u.id === Number(id));

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  req.user = user; // attach for the route handlers to use
  next();
});

app.get('/users/:id', (req, res) => {
  res.json(req.user);
});

app.delete('/users/:id', (req, res) => {
  res.json({ message: `Deleted ${req.user.name}` });
});

app.get('/users/:id/profile', (req, res) => {
  res.json({ profile: `Profile of ${req.user.name}` });
});

app.listen(3000, () => console.log('Running on port 3000'));
```

Now all three routes get user lookup and the 404 handling for free.

## `req.params` vs `app.param()`

| | `req.params` | `app.param()` |
|---|---|---|
| What it is | An object holding URL parameter values | A method that registers a callback for a parameter |
| Example | `req.params.id` → `"42"` | `app.param('id', fn)` |
| Purpose | Read the value | Run logic when the parameter appears |

## Important things to know

1. **It runs once per request**, even if the parameter appears in multiple matching routes.
2. **Values are strings.** Convert with `Number(id)` when needed.
3. **It only applies to routes defined on that app or router.** Use `router.param()` for routers.
4. **Order matters.** Define `app.param()` before the routes that rely on it.
5. **Note:** `app.param(fn)` (the version that takes only a function) was deprecated, so always pass the parameter name.

## Challenge 🎯

Build a small **Products API** with these requirements:

1. Create an array of at least 3 products, each with `id`, `name`, and `price`.
2. Use `app.param('productId', ...)` to:
   - Validate that `productId` is a number. If not, respond with `400` and `{ error: 'Invalid ID' }`.
   - Look up the product. If it doesn't exist, respond with `404`.
   - Attach the product to `req.product`.
3. Create these routes that all use `:productId`:
   - `GET /products/:productId` returns the product
   - `PUT /products/:productId/price/:newPrice` updates the price
   - `DELETE /products/:productId` removes it from the array
4. **Bonus:** Add a second `app.param('newPrice', ...)` that rejects negative or non-numeric values with a `400`.

Test it with curl or Postman, for example:

```bash
curl localhost:3000/products/abc      # 400
curl localhost:3000/products/99       # 404
curl localhost:3000/products/1        # 200
curl -X PUT localhost:3000/products/1/price/-5   # 400 (bonus)
```

Share your solution when you're done and I'll review it and give feedback. 🚀