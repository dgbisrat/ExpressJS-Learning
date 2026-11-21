# 🖼️ Lesson 12: Serving Static Files

**Level 6 · Reward: 300 XP**

So far your server only sends **data**. Today it serves **real web pages**: HTML, CSS, JavaScript, images. Your Express app becomes a full website. 🌐

---

## 📝 Notes (copy into `lesson12.md`)

### What are static files?
Files that are sent **exactly as they are**, with no processing: `.html`, `.css`, `.js`, `.png`, `.jpg`, `.ico`, `.pdf`...

The opposite is **dynamic** content, which your code builds for each request (like your JSON responses).

### The built-in middleware

```js
const path = require("path");

app.use(express.static(path.join(__dirname, "public")));
```

Now every file inside `public/` is available as a URL:

| File on disk | URL |
|---|---|
| `public/index.html` | `/` and `/index.html` |
| `public/style.css` | `/style.css` |
| `public/img/logo.png` | `/img/logo.png` |

> ⚠️ The folder name `public` is **not** part of the URL. It's the **root** that Express serves from.

### Mounting under a prefix

```js
app.use("/assets", express.static(path.join(__dirname, "public")));
```

Now `public/style.css` is at `/assets/style.css`.

---

## 🔍 Under the hood

`express.static` is just a **middleware** (Lesson 11) that does this for each request:

1. Only **GET** and **HEAD** requests continue. Others call `next()`.
2. It joins the root folder with `req.path`. For `/img/logo.png`: `public` + `/img/logo.png`.
3. It checks the disk (`fs.stat`). Is there a file there?
4. **If yes:** it sets headers and **streams** the file to the client (it does not load it fully into memory):
   - `Content-Type` guessed from the **extension** (`.css` → `text/css`)
   - `Content-Length`, `Last-Modified`, `ETag`
   - `Cache-Control`
5. **If no:** it calls `next()` and the request moves on to your other routes (and finally your 404).
6. If the path is a **folder**, it looks for `index.html` inside it.

That last point is why `/` shows your homepage. 🏠

### Security built in 🔒
- Paths like `/../server.js` (**path traversal**) are blocked. It won't leave the root folder.
- **Dotfiles** (`.env`, `.git`) are **ignored** by default.

> ⚠️ **Never** serve your project root: `express.static(__dirname)` would expose `app.js`, `package.json`, and more. Always use a dedicated `public/` folder.

### The classic bug: relative paths
```js
app.use(express.static("public"));   // ⚠️ relative to where you START node
```

A relative path is resolved from the **current working directory** (`process.cwd()`), not from the file. If you run `node lesson12/app.js` from the parent folder, it looks for the wrong `public`. Using `path.join(__dirname, "public")` always works. (You met this with `sendFile` in Lesson 4.)

---

## 🛠️ Step 1: Your first website

Create this structure in `lesson12/`:

```
lesson12/
├── app.js
└── public/
    ├── index.html
    ├── about.html
    ├── css/
    │   └── style.css
    ├── js/
    │   └── main.js
    └── img/
        └── (any image you like)
```

**`app.js`**
```js
const express = require("express");
const path = require("path");
const app = express();

app.use(express.static(path.join(__dirname, "public")));

app.listen(3000, () => console.log("Running on 3000"));
```

**`public/index.html`**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>My Express Site</title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body>
  <h1>Hello from Express 🚀</h1>
  <p id="msg">Loading...</p>
  <script src="/js/main.js"></script>
</body>
</html>
```

**`public/css/style.css`**
```css
body { font-family: sans-serif; background: #0f172a; color: white; text-align: center; }
```

**`public/js/main.js`**
```js
document.getElementById("msg").textContent = "JavaScript loaded from Express!";
```

Visit `http://localhost:3000`, `/about.html`, `/css/style.css`.

> 🧠 Open DevTools → **Network**. You'll see **three** requests: the HTML, the CSS, and the JS. The browser asked for each one after reading the HTML. Express served each one through `express.static`.

### 🎯 Mini Challenge 1 (⚡ 20 XP)
Check the **response headers** of `style.css` in the Network tab. Find `Content-Type`, `ETag`, and `Last-Modified`. Reload the page. What **status code** does the CSS get the second time? Why?

> 💡 Hint: look up status code `304`. The browser sends the `ETag` back and asks "has it changed?"

### 🎯 Mini Challenge 2 (⚡ 20 XP)
Start the server from the **parent folder**: `node lesson12/app.js`. It works because of `path.join(__dirname, ...)`. Now **temporarily** change the code to `express.static("public")` and run it again from the parent folder. What happens? Explain in a comment, then revert.

---

## 🛠️ Step 2: Order matters (again!)

```js
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.send("Route homepage");
});
```

Visit `/`. Which one answers: the file or the route? Why?

Now **swap the order** and test again.

> 🧠 Static middleware is in the stack like any other layer. The first layer that responds wins. If `public/index.html` exists and static comes first, the route never runs.

### 🎯 Mini Challenge 3 (⚡ 30 XP)
Predict, then test: with `static` **first**, `GET /` returns the file. Now delete (rename) `index.html`. What does `GET /` return, and which layer answered?

---

## 🛠️ Step 3: Prefix, multiple folders, and options

```js
// two folders, checked in order
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// cache for 1 day
app.use(
  "/assets",
  express.static(path.join(__dirname, "public"), { maxAge: "1d" })
);
```

Useful options:

| Option | Effect |
|---|---|
| `maxAge` | sets `Cache-Control` max-age |
| `index: false` | don't serve `index.html` for folders |
| `extensions: ["html"]` | `/about` serves `about.html` |
| `dotfiles` | `"ignore"` (default), `"allow"`, `"deny"` |

### 🎯 Mini Challenge 4 (⚡ 30 XP)
Use `extensions: ["html"]` so that `/about` shows `about.html` **without** the `.html`. Test `/about` and `/about.html`.

---

## 🛠️ Step 4: Static page + your API (full-stack moment 🤯)

Remember Lesson 10, when `fetch` from DevTools hit a CORS wall? When the page is **served by the same server**, the origin is the same, so there's **no CORS problem**.

Add to `app.js`:

```js
app.get("/api/quote", (req, res) => {
  res.json({ success: true, data: { text: "Keep building.", author: "You" } });
});
```

Update `public/js/main.js`:

```js
fetch("/api/quote")
  .then((res) => res.json())
  .then((json) => {
    document.getElementById("msg").textContent = json.data.text;
  });
```

Reload `/`. Your frontend now talks to your backend. 🎉

> 🧠 `fetch("/api/quote")` with a **relative** URL uses the same origin the page came from.

### 🎯 Mini Challenge 5 (⚡ 30 XP)
Add a button on the page that, when clicked, fetches `/api/quote` again and shows a **different** random quote (store 5 quotes in your server array and send one at random).

---

## 🧪 Quick Check

1. Why isn't `public` part of the URL?
2. What does `express.static` do when it doesn't find a file?
3. Why use `path.join(__dirname, "public")` instead of `"public"`?
4. Why does the 304 status appear on the second load?
5. Why is `express.static(__dirname)` a **bad idea**?

---

## 🏆 Main Challenges

In VS Code (and the browser DevTools). Try for 20 minutes before asking for a hint. 🪜

### 🟢 Challenge 1: Foundation (50 XP)
Create `lesson12/challenge1/`: a **personal landing page**.
- `public/index.html`, `public/css/style.css`, `public/js/main.js`, one image
- shows your name, a short bio, and your image
- JS changes something on the page (e.g., greeting by time of day)
- served with `express.static`, from `app.js`

### 🟡 Challenge 2: Real-world (110 XP)
Create `lesson12/challenge2/`: a **todo app (frontend + backend)**.
- `public/index.html` with an input, an add button, and a list
- `public/js/main.js` uses `fetch` to talk to your API
- API (controllers + router, Lessons 6 to 10): `GET /api/todos`, `POST /api/todos`, `DELETE /api/todos/:id`, in your standard response shape
- the list updates on the page after add and delete
- JSON 404 for unknown `/api/*` routes, plain 404 for unknown pages

> 💡 Hint: `fetch` with `POST` needs `method`, `headers: { "Content-Type": "application/json" }`, and `body: JSON.stringify(...)`. Why does the header matter? (Lesson 10, Step 4)

### 🔴 Challenge 3: Brain-stretcher (140 XP, stacks Lessons 1 to 12)
Create `lesson12/challenge3/`: a **mini website with its own middleware setup**.

- `public/` has a homepage, an about page, and a 404 page (`404.html`)
- two static roots: `public/` at `/`, and `uploads/` at `/files`
- `extensions: ["html"]` so `/about` works
- a custom **logger** that prints the type of each request: `STATIC` (served a file) or `ROUTE` (handled by your code). Hint: think about what a middleware can check **after** the response finishes (Lesson 11, `"finish"` event) and which header a static file response has.
- `/api/stats` route (query filters, JSON shape) that returns how many requests were served, counted by your own middleware
- unknown **page** requests (path without `/api`) send `404.html` with status **404**
- unknown `/api/...` requests return a JSON 404
- a global error handler

Before coding, answer in comments: **in what order should these layers sit in your file, and what breaks if you swap the static middleware and your `/api/stats` route?** Test your answer by swapping.

---

## 🧗 Final Steps

1. ✅ **Commit:** `git add . && git commit -m "lesson 12: static files"`
2. 🗣️ **Explain back:** in 3 sentences, what happens inside Express when the browser asks for `/css/style.css`?
3. 📊 Tell me how long each challenge took and where you got stuck.

---

Send me your code and explain-back. I'll review it, award XP, and unlock **Lesson 13: Template Engine Setup** 🔓

Go! 🔥