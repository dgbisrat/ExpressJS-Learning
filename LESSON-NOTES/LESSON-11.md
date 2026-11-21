# 🧅 Lesson 11: Express Middleware In Depth

**Level 6 · Reward: 400 XP**

This is the **heart of Express**. You've already used middleware (`express.json()`, `logger`, `router.param`). Today you finally see **how it all works**. 🔥

---

## 📝 Notes (copy into `lesson11.md`)

### What is middleware?
A **middleware** is a function with access to `req`, `res`, and `next`:

```js
function myMiddleware(req, res, next) {
  // do something
  next(); // pass control forward
}
```

It can do four things:
1. run any code
2. **change** `req` and `res`
3. **end** the request by sending a response
4. **pass control** by calling `next()`

> 🧠 A route handler is also a middleware. It's just the one that usually ends the chain.

### Where to attach it

| Level | Code | Runs for |
|---|---|---|
| Global | `app.use(fn)` | **every** request |
| Path-scoped | `app.use("/api", fn)` | requests starting with `/api` |
| Route-level | `app.get("/x", fn, handler)` | only that route |
| Router-level | `router.use(fn)` | requests entering that router |
| Error-handling | `app.use((err, req, res, next) => {})` | only when an error happens |

### The 5 kinds of middleware
1. **Application-level** (`app.use`, `app.get`...)
2. **Router-level** (`router.use`...)
3. **Error-handling** (4 parameters)
4. **Built-in**: `express.json()`, `express.urlencoded()`, `express.static()`
5. **Third-party**: `morgan` (logging), `cors`, `helmet`, `cookie-parser`...

---

## 🔍 Under the hood: the stack

Express keeps your middleware and routes in an **ordered list** (a stack). Each item is a **layer**: a path, a method (or all), and a function.

When a request arrives, Express does roughly this:

```js
let index = 0;

function next(err) {
  const layer = stack[index++];
  if (!layer) return finalHandler();       // nothing left → 404 or error page
  if (!layer.matches(req)) return next(err); // skip non-matching layers
  layer.fn(req, res, next);                // run it, and give it `next`
}

next();
```

That's the whole idea. `next()` means **"run the next matching layer in the list"**.

### Consequences
1. **Order is everything.** Layers run in the order you wrote them.
2. **If a layer neither calls `next()` nor responds, the request hangs.**
3. **If a layer responds and also calls `next()`**, the next layer may respond again and cause the "headers already sent" error (Lesson 4).
4. **`next(err)` jumps to error handlers.** With an argument, Express skips all normal layers and runs only layers with **4 parameters**.
5. **`next("route")`** skips the remaining handlers of the **current route** and continues to the next matching route.

---

## 🛠️ Step 1: Your first middleware

Create `lesson11/app.js`:

```js
const express = require("express");
const app = express();

app.use((req, res, next) => {
  console.log("1️⃣ first");
  next();
});

app.use((req, res, next) => {
  console.log("2️⃣ second");
  next();
});

app.get("/", (req, res) => {
  console.log("3️⃣ route handler");
  res.send("Done");
});

app.use((req, res) => {
  console.log("4️⃣ 404 handler");
  res.status(404).send("Not found");
});

app.listen(3000, () => console.log("Running on 3000"));
```

Visit `/` and watch the terminal. Then visit `/nope`.

### 🎯 Mini Challenge 1 (⚡ 20 XP)
Predict the exact terminal output for `/` and for `/nope` **before** running. Then check. Which layers ran for each?

### 🎯 Mini Challenge 2 (⚡ 20 XP)
Move the **second** middleware **below** the route. Visit `/`. Does "2️⃣ second" print? Explain in one sentence using the **stack** idea.

---

## 🛠️ Step 2: Changing `req` and `res`

Middleware can **attach data** for later layers:

```js
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

app.get("/time", (req, res) => {
  res.json({ time: req.requestTime });
});
```

You did this in Lesson 7 with `req.student`. It's the standard way to pass data **down the chain**.

### 🎯 Mini Challenge 3 (⚡ 30 XP)
Write a `timer` middleware that records the start time and, when the response finishes, prints `GET /books took 12ms`.

> 💡 Hint: the `res` object is an event emitter. Look up the `"finish"` event. Start time is saved **before** calling `next()`.

---

## 🛠️ Step 3: Scoped and route-level middleware

```js
// only for /admin and everything under it
app.use("/admin", (req, res, next) => {
  if (req.get("x-role") !== "admin") {
    return res.status(403).json({ error: "Admins only" });
  }
  next();
});

app.get("/admin/dashboard", (req, res) => res.send("Secret dashboard"));
app.get("/public", (req, res) => res.send("Everyone can see this"));
```

And a **reusable** middleware on specific routes:

```js
const requireJson = (req, res, next) => {
  if (!req.is("application/json")) {
    return res.status(415).json({ error: "Send JSON" });
  }
  next();
};

app.post("/data", requireJson, (req, res) => res.json({ ok: true }));
```

### 🎯 Mini Challenge 4 (⚡ 30 XP)
Make `requireAuth` a **factory** that takes a role: `requireRole("admin")` returns a middleware. Use it on two routes with different roles.

> 💡 Hint: a function that **returns** a function. The inner function keeps access to `role` (a closure).

---

## 🛠️ Step 4: Error-handling middleware

Errors flow through `next(err)`:

```js
app.get("/boom", (req, res, next) => {
  next(new Error("Something broke"));
});

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ success: false, error: "Server error" });
});
```

Rules:
- it **must have 4 parameters**, even if you don't use `next`
- it goes **after** the routes
- throwing inside a **synchronous** handler also reaches it

### Async code ⚠️

| Express version | Rejected promise in an `async` handler |
|---|---|
| **5** | handled automatically, goes to the error handler |
| **4** | **not** handled. The request hangs. You need `try/catch` + `next(err)` |

Check with `npm ls express`. A safe habit that works on both:

```js
app.get("/data", async (req, res, next) => {
  try {
    // await something that may fail
  } catch (err) {
    next(err);
  }
});
```

### 🎯 Mini Challenge 5 (⚡ 30 XP)
Create an error with a custom status:

```js
const err = new Error("Book not found");
err.status = 404;
next(err);
```

Make your error handler use `err.status || 500` for the response code. Test with a 404 error and a normal crash.

---

## 🛠️ Step 5: Third-party middleware (optional taste)

```bash
npm install morgan
```

```js
const morgan = require("morgan");
app.use(morgan("dev"));
```

It prints a line like `GET /books 200 3.2 ms` for each request. It's just a middleware that does what your logger and timer did, but polished.

### 🎯 Mini Challenge 6 (⚡ 20 XP)
Open `node_modules/morgan/index.js` and find where it returns a function with `(req, res, next)`. You've just proved that **third-party middleware = a function with three parameters**. No magic. ✨

---

## 🧪 Quick Check

1. What are the four things a middleware can do?
2. What happens if a middleware neither responds nor calls `next()`?
3. What does `next(err)` do differently from `next()`?
4. How does Express recognize an error-handling middleware?
5. Why does the order of `app.use` and routes matter?

---

## 🏆 Main Challenges

In VS Code and Postman. Try for 20 minutes before asking for a hint. 🪜

### 🟢 Challenge 1: Foundation (50 XP)
Create `lesson11/challenge1.js`:
- global `logger` middleware: `[time] METHOD originalUrl`
- global `addRequestId` middleware: attaches an increasing `req.id`, and prints it in the logger
- `GET /` → returns `{ requestId: req.id }`
- JSON 404 at the end

### 🟡 Challenge 2: Real-world (110 XP)
Create `lesson11/challenge2/`: a **secured API**.

- `logger` and `timer` (prints duration) global middleware
- `requireKey` middleware (`x-api-key`), applied **only** to routes under `/api/admin`
- `requireRole(role)` factory (header `x-role`) used on specific routes
- `GET /api/public/info` is open, `GET /api/admin/stats` needs a key, `DELETE /api/admin/users/:id` needs key **and** role `"superadmin"`
- **error handler** returning JSON with `err.status || 500` and hiding the stack
- routes can call `next(err)` with custom statuses
- JSON 404 for unknown routes (as a normal middleware **before** the error handler)

### 🔴 Challenge 3: Brain-stretcher (140 XP, stacks Lessons 1 to 11)
Create `lesson11/challenge3/`: build **your own rate limiter and mini framework pieces**.

1. **`rateLimiter(maxRequests, windowMs)`**: a factory returning a middleware. It counts requests **per IP** (use `req.ip`) in a time window and returns **429** `{ error: "Too many requests" }` when over the limit. Use it on `/api` with 5 requests per 10 seconds.
2. **`validateBody(fields)`**: a factory that returns a middleware checking that `req.body` contains all the listed fields (400 with the missing field names). Use it on POST routes.
3. A **`asyncHandler(fn)`** wrapper: takes an async controller and returns a middleware that catches rejected promises and calls `next(err)`.
4. A **products API** (controllers, routes, `router.param`, query filters, standard response shape from Lessons 6 to 10) using all three of the above.
5. A global error handler for **everything**, including invalid JSON.

> 💡 Hint for the limiter: keep a plain object like `{ "127.0.0.1": { count, firstRequestAt } }` outside the returned function. Think about when to **reset** the window.

> 💡 Hint for `asyncHandler`: it's a function that returns `(req, res, next) => ...` and uses `Promise.resolve(...).catch(next)`.

Before coding, **draw the full stack** for `POST /api/products` as a numbered list: every middleware layer that runs, in order, from first to last. Then add numbered logs and compare.

---

## 🧗 Final Steps

1. ✅ **Commit:** `git add . && git commit -m "lesson 11: middleware"`
2. 🗣️ **Explain back:** in 3 sentences, what is `next()` and how does the stack use it?
3. 📊 Tell me how long each challenge took and where you got stuck.

---

Send me your code and explain-back. I'll review it, award XP, and unlock **Lesson 12: Serving Static Files** 🔓

Go! 🔥