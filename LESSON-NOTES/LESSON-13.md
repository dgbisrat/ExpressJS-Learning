# 🧩 Lesson 13: Template Engine Setup

**Level 7 · Reward: 300 XP**

Static HTML is the **same for everyone**. Real websites show **your name, your orders, your data**. Today you learn how Express builds **personalized HTML pages** on the server. 🔥

---

## 📝 Notes (copy into `lesson13.md`)

### The problem
With `express.static`, `index.html` is sent exactly as it is. You can't write "Hello, Abel" for Abel and "Hello, Sara" for Sara.

You could build HTML in JS strings:

```js
res.send("<h1>Hello " + name + "</h1><ul>" + items.map(i => "<li>" + i + "</li>").join("") + "</ul>");
```

This is **ugly, error-prone, and impossible to maintain**. 😵

### The solution: a template engine
A **template engine** lets you write **normal HTML with placeholders**. At request time, the engine **fills in** the placeholders with your data and produces final HTML.

```
Template (views/index.ejs)  +  Data ({ name: "Abel" })  →  Final HTML  →  Browser
```

### Popular engines
| Engine | File extension | Style |
|---|---|---|
| **EJS** | `.ejs` | HTML + JS tags (what we'll use) |
| Pug | `.pug` | indentation, no tags |
| Handlebars | `.hbs` | `{{ }}` placeholders |

### The 3 steps of setup

```bash
npm install ejs
```

```js
app.set("view engine", "ejs");                    // 1. which engine
app.set("views", path.join(__dirname, "views"));  // 2. where the templates live
// 3. in a route:
res.render("index", { name: "Abel" });
```

---

## 🔍 Under the hood

### 1. `app.set()` just stores settings
`app.set("view engine", "ejs")` saves a key/value in your app. Later, `res.render` **reads** those settings. Nothing else happens at this moment.

### 2. What `res.render("index", data)` does
Step by step:

1. Reads `app.get("views")` → the folder (default is `./views` from `process.cwd()`).
2. Reads `app.get("view engine")` → `"ejs"`.
3. Builds the file path: `views/index.ejs`.
4. **Automatically `require("ejs")`** (that's why you install it but never import it).
5. Calls the engine: it reads the file, **fills in the data**, and returns an HTML **string**.
6. Calls `res.send(html)`.

So `res.render` = **"run the engine, then `res.send`"**. The browser only ever receives plain HTML. It never sees your template. ✅

### 3. Where the data comes from
The second argument is an object. Each key becomes a **variable** inside the template:

```js
res.render("index", { name: "Abel", age: 20 });
// inside index.ejs: name and age exist
```

Two more places feed data into templates:

| Source | Scope |
|---|---|
| `res.render(view, data)` | this one render |
| `res.locals.x = ...` | this request (set in middleware, Lesson 11!) |
| `app.locals.x = ...` | the whole app, every render |

### 4. Why the default `views` path is risky
Like `express.static("public")` (Lesson 12), the default `./views` is resolved from the **working directory**. Always set it with `path.join(__dirname, "views")`.

### 5. Server-side rendering (SSR)
Rendering HTML on the **server** per request is called **SSR**. Your React knowledge was **client-side rendering** (the browser builds the page). Both are valid. SSR sends **ready HTML**, which is great for SEO and fast first load.

---

## 🛠️ Step 1: Setup

Create this structure in `lesson13/`:

```
lesson13/
├── app.js
├── public/
│   └── css/
│       └── style.css
└── views/
    └── index.ejs
```

Install:
```bash
npm init -y
npm install express ejs
```

**`app.js`**
```js
const express = require("express");
const path = require("path");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index", { name: "Bisrat", skills: ["HTML", "CSS", "JS"] });
});

app.listen(3000, () => console.log("Running on 3000"));
```

**`views/index.ejs`**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Hello <%= name %></title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body>
  <h1>Hello, <%= name %> 👋</h1>
  <p>You know <%= skills.length %> skills.</p>
</body>
</html>
```

Visit `/`, then **View Page Source** in the browser. You'll see **final HTML**, with no `<%= %>` tags left. The engine replaced them before the browser got anything.

> 🧠 `<%= expression %>` means *"evaluate this JS and print the result here."* We'll cover all EJS tags in the next lesson.

### 🎯 Mini Challenge 1 (⚡ 20 XP)
Change the data in `app.js` (different name, more skills) and refresh. Did you need to restart the server? Why or why not? Then change the **template** and refresh. Is restart needed now? (Test it, then explain in a comment.)

> 💡 Hint: in development, Express re-reads templates each time. In production, view caching is on.

---

## 🛠️ Step 2: Break it on purpose

### 🎯 Mini Challenge 2 (⚡ 20 XP)
Trigger each error, read the message, and write in a comment **what caused it**:
1. Rename `views/index.ejs` to `views/home.ejs` and visit `/`.
2. Put the file back. In the template, use `<%= age %>` without passing `age`.
3. Remove `app.set("view engine", "ejs")` but keep `res.render("index")`.

> 💡 Error 3 can be fixed by writing `res.render("index.ejs", ...)`. Why does this work? What did you give Express directly?

---

## 🛠️ Step 3: Escaping (security! 🔒)

Add a route:

```js
app.get("/xss", (req, res) => {
  res.render("xss", { comment: "<script>alert('hacked')</script>" });
});
```

**`views/xss.ejs`**
```html
<h2>Escaped:</h2>
<p><%= comment %></p>
```

Visit `/xss`. The page **shows the text** of the tag. It does not run it. Why? `<%= %>` **escapes** HTML characters: `<` becomes `&lt;`.

If you used `<%- comment %>` (unescaped), the script would **run**. That is an **XSS attack**. 😱

> ⚠️ Rule: use `<%= %>` for any data that could come from users. Use `<%- %>` only for HTML **you** wrote and trust.

### 🎯 Mini Challenge 3 (⚡ 30 XP)
Create `/xss2` that renders the same `comment` with `<%- %>`, but with a harmless payload like `<b>bold</b>`. Observe the difference in the browser **and** in View Source. Never use a real `alert` payload on the unescaped version for anything but your own local test.

---

## 🛠️ Step 4: Query and params into templates

Combine earlier lessons:

```js
app.get("/hello/:name", (req, res) => {
  res.render("hello", {
    name: req.params.name,
    shout: req.query.shout === "true",
  });
});
```

**`views/hello.ejs`**
```html
<h1><%= shout ? name.toUpperCase() : name %></h1>
```

Try `/hello/abel` and `/hello/abel?shout=true`.

### 🎯 Mini Challenge 4 (⚡ 30 XP)
Create `/greet/:name` that renders a page with:
- the name from params
- the **time** from a middleware that sets `res.locals.now` (Lesson 11)

In the template, use `now` **without** passing it to `render`. Why does it work?

---

## 🛠️ Step 5: `app.locals` (global data)

```js
app.locals.siteName = "Bisrat's Lab";
```

Now **every** template can use `<%= siteName %>` with no extra work. Good for site title, footer text, and so on.

### 🎯 Mini Challenge 5 (⚡ 20 XP)
Add `siteName` to `app.locals` and show it in the `<title>` of **two different** templates. Then pass a `siteName` in one `res.render` call. Which value shows? (You've discovered the priority order.)

---

## 🧪 Quick Check

1. What does `app.set("view engine", "ejs")` do, and what does it **not** do?
2. Why don't you `require("ejs")` yourself?
3. What does the browser receive when you call `res.render`?
4. What is the difference between `<%= %>` and `<%- %>`, and which one is the safe default?
5. How can a template use a variable you never passed to `render`?

---

## 🏆 Main Challenges

In VS Code and the browser. Try for 20 minutes before asking for a hint. 🪜

### 🟢 Challenge 1: Foundation (50 XP)
Create `lesson13/challenge1/`: a **profile page**.
- `views/profile.ejs` showing name, role, and a list of skills (print skills as a number for now: "You know 4 skills." Looping comes next lesson!)
- served at `/profile`
- CSS from `public/` linked in the page

### 🟡 Challenge 2: Real-world (110 XP)
Create `lesson13/challenge2/`: a **multi-page site with data**.
- pages: `/` (home), `/about`, `/book/:id`, `/contact`
- a `data/books.js` file; `/book/:id` renders that book's title and price (404 page if missing, rendered with `res.status(404).render("404")`)
- `app.locals.siteName` shown on every page title
- a middleware that sets `res.locals.currentPath = req.path`, shown at the bottom of every page
- static CSS file in `public/`, shared by all pages
- use **routers and controllers** from Lessons 6 and 8 (controllers call `res.render`)

> 💡 Hint: for the 404 page, remember where the catch-all goes (Lesson 2) and that a 404 status and a page can go together.

### 🔴 Challenge 3: Brain-stretcher (140 XP, stacks Lessons 1 to 13)
Create `lesson13/challenge3/`: a **site that serves BOTH HTML and JSON** from the same data.

- `/books` → HTML page (template)
- `/api/books` → JSON (standard response shape from Lesson 10)
- both use the **same controller logic** (one function to get filtered data) with **query filters** and **pagination** (Lesson 9)
- `GET /books?format=json` also returns JSON from the **HTML route**
- `router.param("id")` loads the book for `/books/:id` and `/api/books/:id`
- a global **error handler** that renders `views/error.ejs` for HTML routes and JSON for `/api` routes (decide by `req.originalUrl` or the `Accept` header)
- middleware: logger, timer, and `res.locals.user` set from header `x-user` (default `"Guest"`) shown in every page
- static files for CSS

Before coding, answer in comments: **in your design, which part is shared, and which part differs between the HTML route and the JSON route?** Draw a short diagram with arrows (even in ASCII).

> 💡 Hint: think about splitting your controller into a "get data" function and a "send response" function. That is the first step toward a **service layer**, which you'll meet later in the course.

---

## 🧗 Final Steps

1. ✅ **Commit:** `git add . && git commit -m "lesson 13: template engine setup"`
2. 🗣️ **Explain back:** in 3 sentences, what happens between `res.render("index", data)` and the browser receiving the page?
3. 📊 Tell me how long each challenge took and where you got stuck.

---

Send me your code and explain-back. I'll review it, award XP, and unlock **Lesson 14: EJS Crash Course** (loops, conditions, partials, layouts) 🔓

Go! 🔥