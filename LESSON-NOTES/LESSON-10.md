# 📦 Lesson 10: Sending JSON

**Level 5 · Reward: 300 XP**

You've been using `res.json()` for ten lessons. Today you learn **exactly** what it does, what JSON can and can't hold, and how to design responses that frontends love. 🔥

---

## 📝 Notes (copy into `lesson10.md`)

### What is JSON?
**JSON** (JavaScript Object Notation) is a **text format** for data. It looks like a JS object, but it's a **string** that travels over the network.

```json
{
  "name": "Bisrat",
  "age": 20,
  "skills": ["js", "react"],
  "active": true,
  "address": null
}
```

### JSON rules
- keys **must** be in **double quotes**
- strings use **double quotes** only
- **no** trailing commas
- **no** comments
- allowed values: string, number, boolean, `null`, array, object
- **not allowed:** `undefined`, functions, `NaN`, `Infinity`

### The two ways to send it

```js
res.json({ message: "Hi" });
res.send({ message: "Hi" });   // for objects/arrays, send() calls json() internally
```

Use `res.json()` when you mean JSON. It makes your intent clear, and it also works for values like `null`.

---

## 🔍 Under the hood

### What `res.json(obj)` really does
Three steps:

1. **Converts** the value with `JSON.stringify(obj)`. This turns it into a string.
2. **Sets the header** `Content-Type: application/json; charset=utf-8` (if you didn't set one).
3. **Sends** the string with `res.send()`, which ends the response.

So these two are almost the same:

```js
res.json({ a: 1 });

res.set("Content-Type", "application/json");
res.send(JSON.stringify({ a: 1 }));
```

The browser or frontend then sees the header, and `fetch(...).then(r => r.json())` runs `JSON.parse()` to rebuild the object. **Stringify on the server, parse on the client.** 🔁

### What `JSON.stringify` changes (surprises!)

| In your JS | In the JSON |
|---|---|
| `undefined` property | **removed** |
| `undefined` in an array | `null` |
| function property | **removed** |
| `NaN`, `Infinity` | `null` |
| `new Date()` | an ISO **string** (`"2026-11-20T10:00:00.000Z"`) |
| `Map`, `Set` | `{}` (empty!) |
| circular reference | **throws an error** |

> 🧠 Your frontend will **never** receive a real `Date`. It gets a string and has to convert it back.

---

## 🛠️ Step 1: See the conversion

Create `lesson10/json.js`:

```js
const express = require("express");
const app = express();

app.get("/demo", (req, res) => {
  res.json({
    name: "Bisrat",
    age: undefined,
    greet: () => "hi",
    score: NaN,
    joined: new Date(),
    tags: ["a", undefined, "c"],
    address: null,
  });
});

app.listen(3000, () => console.log("Running on 3000"));
```

Call `/demo` in Postman. Compare the output to the code.

### 🎯 Mini Challenge 1 (⚡ 20 XP)
In a comment, list **every property** that changed or disappeared, and why. Don't look at the table above. Check against the response first.

---

## 🛠️ Step 2: Headers and bodies

Check the **response headers** of `/demo` in Postman. Find `Content-Type`.

Now compare:

```js
app.get("/a", (req, res) => res.json({ ok: true }));
app.get("/b", (req, res) => res.send(JSON.stringify({ ok: true })));
```

### 🎯 Mini Challenge 2 (⚡ 20 XP)
Call `/a` and `/b`. Are the **bodies** identical? Are the **`Content-Type` headers** identical? Why does that matter to a frontend using `fetch`?

> 💡 Hint: `res.send` of a string guesses the type from the content.

---

## 🛠️ Step 3: Consistent response shape

A frontend developer loves **predictable** responses. Pick a shape and **use it everywhere**:

```js
// success
{ "success": true, "data": { ... } }

// list
{ "success": true, "count": 3, "data": [ ... ] }

// error
{ "success": false, "error": "Book not found" }
```

**Why?** The frontend can check `response.success` the same way for **every** endpoint, instead of guessing what each route returns.

```js
const getBook = (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) {
    return res.status(404).json({ success: false, error: "Book not found" });
  }
  res.json({ success: true, data: book });
};
```

### 🎯 Mini Challenge 3 (⚡ 30 XP)
Take your controller from Lesson 8 (books) and convert **all** responses to this shape. Include correct status codes: 200, 201, 400, 404.

---

## 🛠️ Step 4: Receiving JSON and bad JSON

You already use `app.use(express.json())` (Lesson 5). Now break it on purpose. In Postman send a **POST** with this **invalid** body (a trailing comma):

```json
{ "title": "Dune", }
```

Express answers with a **400** and an HTML error page. A frontend expecting JSON hates that. 😬

Fix it with an **error-handling middleware** (note the **4 parameters**, which is how Express recognizes it):

```js
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, error: "Invalid JSON" });
  }
  next(err);
});
```

Put it **after** all routes and middleware.

> 🧠 Express identifies an error handler by its **4 arguments**. If you write only 3, it becomes a normal middleware. We'll go deeper into errors in the middleware lesson.

### 🎯 Mini Challenge 4 (⚡ 30 XP)
Add this error handler to your app and test it with broken JSON. Then also test a **valid** JSON body. Does the valid one still reach your route?

### 🎯 Mini Challenge 5 (⚡ 30 XP)
`express.json()` only parses requests whose `Content-Type` is `application/json`. In Postman, send a POST with a JSON-looking body but choose **Text** as the content type. What is `req.body`? Explain why.

---

## 🛠️ Step 5: Calling your API from a real page

Open your browser DevTools **Console** on any page and run:

```js
fetch("http://localhost:3000/demo")
  .then((r) => r.json())
  .then((data) => console.log(data));
```

> ⚠️ If you see a **CORS** error, that's the browser protecting the user. We'll fix it later in the course. For now, test the same fetch from a page **served by your own Express app**, which we'll do in the static files lesson.

---

## 🧪 Quick Check

1. What three things does `res.json()` do?
2. What happens to `undefined` properties when sent as JSON?
3. Why will the frontend never receive a real `Date` object?
4. How does Express know a middleware is an error handler?

---

## 🏆 Main Challenges

In VS Code and Postman. Try for 20 minutes before asking for a hint. 🪜

### 🟢 Challenge 1: Foundation (40 XP)
Create `lesson10/challenge1.js`:
- `GET /profile` → your profile as JSON (name, skills array, `isStudent`, `address: null`)
- `GET /time` → `{ now: <current date> }`. Check what the type of `now` is in the response.
- Use the shape `{ success: true, data: ... }`.

### 🟡 Challenge 2: Real-world (100 XP)
Create `lesson10/challenge2/`: a **tasks API** (controllers + routes, Lessons 6 and 8) where **every** response uses your standard shape:
- `GET /tasks` → `{ success, count, data }`
- `GET /tasks/:id`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id`
- 400 for bad input, 404 for missing, 201 for created
- invalid JSON body → JSON 400 via an error handler
- unknown route → JSON 404 in the same shape

### 🔴 Challenge 3: Brain-stretcher (130 XP, stacks Lessons 1 to 10)
Create `lesson10/challenge3/`: a **response helper system**.

- a file `utils/response.js` exporting **two helpers**: `sendSuccess(res, data, status = 200)` and `sendError(res, message, status = 400)`
- an `articles` API (list with **query** filters and pagination from Lesson 9, `GET /:id` with **`router.param`**, create, delete)
- **no controller may call `res.json` directly**. They only use the helpers
- each article has a `createdAt` Date. In the response, send it as an ISO string, and add a computed `ageInDays` field
- `GET /articles/:id` must **never** include a field called `internalNotes` (it exists in your data but must not leak). Which tool could you use to hide it?
- a global error handler with 4 params that returns JSON for **any** thrown error, including invalid JSON, hiding the stack trace
- logger middleware, JSON 404 at the end

Before coding, answer in comments: **what is the benefit of having helpers instead of calling `res.json` in every controller?** Then think about what you'd change in **one** file if your frontend team asked you to rename `success` to `ok`.

> 💡 Hint for `internalNotes`: you could build a new object with only the allowed fields, or use `delete`/destructuring on a **copy**. Never modify the original data.

---

## 🧗 Final Steps

1. ✅ **Commit:** `git add . && git commit -m "lesson 10: sending json"`
2. 🗣️ **Explain back:** in 3 sentences, what is the path of an object from your server variable to the frontend's `data` variable?
3. 📊 Tell me how long each challenge took and where you got stuck.

---

Send me your code and explain-back. I'll review it, award XP, and unlock **Lesson 11: Express Middleware In Depth** 🔓

Go! 🔥