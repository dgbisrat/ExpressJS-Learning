# 🎨 Lesson 14: EJS Crash Course

**Level 7 · Reward: 450 XP · 🏁 Final lesson of the video outline!**

Last lesson, and a big one. You'll learn every EJS tag, loops, conditions, **partials**, and how to build **layouts**. By the end, you can build a real multi-page server-rendered website. 🔥

---

## 📝 Notes (copy into `lesson14.md`)

### The 5 EJS tags

| Tag | Name | What it does |
|---|---|---|
| `<% code %>` | scriptlet | runs JS, **prints nothing** |
| `<%= value %>` | escaped output | prints the value, **HTML-escaped** (safe) |
| `<%- value %>` | raw output | prints the value **unescaped** (dangerous with user data) |
| `<%# text %>` | comment | not in the final HTML |
| `-%>` | trim | ends a tag and **removes the newline** after it |

> 🧠 Memory trick: `=` is **equals the value**, `-` is **raw dash-through**, and a plain `%` just **runs** code.

### Conditions

```ejs
<% if (user) { %>
  <p>Welcome, <%= user.name %>!</p>
<% } else { %>
  <p>Please log in.</p>
<% } %>
```

### Loops

```ejs
<ul>
  <% books.forEach((book) => { %>
    <li><%= book.title %> ($<%= book.price %>)</li>
  <% }); %>
</ul>
```

or with `for`:

```ejs
<% for (let i = 0; i < books.length; i++) { %>
  <li><%= books[i].title %></li>
<% } %>
```

### Partials (reusable pieces)

```ejs
<%- include("partials/header") %>
<h1>Page content</h1>
<%- include("partials/footer") %>
```

With extra data:

```ejs
<%- include("partials/card", { book: book }) %>
```

> ⚠️ Use `<%- include() %>` with the **dash**. Include returns **HTML**, and `<%=` would escape it into visible text.

---

## 🔍 Under the hood

### EJS turns your template into a JavaScript function
When you render a template, EJS does **two steps**:

**Step 1: Compile.** It reads your template and converts it into JS code that builds a string:

```ejs
<h1>Hello <%= name %></h1>
<% if (admin) { %><p>Admin</p><% } %>
```

becomes roughly:

```js
function (locals) {
  let out = "";
  out += "<h1>Hello ";
  out += escape(name);
  out += "</h1>\n";
  if (admin) {
    out += "<p>Admin</p>";
  }
  return out;
}
```

- plain HTML → added to the string as text
- `<%= x %>` → `escape(x)` added to the string
- `<%- x %>` → `x` added **as is**
- `<% code %>` → copied **as JS code** into the function

**Step 2: Run.** It calls that function with your data and returns the final HTML string.

That's why `<% if %>` and `<% } %>` can be in **separate tags**. Together they make a real JS block. And that's why unclosed braces cause errors.

### Why variables "just exist"
EJS runs the function with your data object in scope (using JS's `with` statement), so `name` works instead of `locals.name`. The side effect: **a variable you never passed is a `ReferenceError`**, not `undefined`.

Safe check for optional data:

```ejs
<% if (typeof user !== "undefined") { %> ... <% } %>
<%# or %>
<% if (locals.user) { %> ... <% } %>
```

`locals` is the whole data object, so `locals.user` is `undefined` when missing. No crash. ✅

### Escaping
`escape()` replaces `& < > " '` with HTML entities. That's the entire XSS protection of `<%= %>`.

### `include` is a function
`include("file", data)` renders another template and **returns its HTML**. The partial also sees the parent's data, plus any extra data you pass. Paths are relative to the **current file**.

---

## 🛠️ Step 1: Try EJS without Express

Create `lesson14/plain.js`:

```js
const ejs = require("ejs");

const template = `
<h1>Hello <%= name %></h1>
<ul>
<% items.forEach((i) => { %>
  <li><%= i %></li>
<% }); %>
</ul>
`;

console.log(ejs.render(template, { name: "Bisrat", items: ["a", "b", "c"] }));
```

Run `node lesson14/plain.js`.

> 🧠 Express just calls this for you inside `res.render`. EJS has nothing to do with web servers.

### 🎯 Mini Challenge 1 (⚡ 20 XP)
Print the **compiled function source**:

```js
const fn = ejs.compile(template);
console.log(fn.toString());
```

Find where `name` is escaped and where the loop is. It's just JS. ✨

---

## 🛠️ Step 2: Setup the project

```
lesson14/
├── app.js
├── data/
│   └── books.js
├── public/
│   └── css/style.css
└── views/
    ├── partials/
    │   ├── header.ejs
    │   ├── footer.ejs
    │   └── card.ejs
    ├── index.ejs
    ├── books.ejs
    └── 404.ejs
```

**`app.js`**
```js
const express = require("express");
const path = require("path");
const books = require("./data/books");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

app.locals.siteName = "Book Haven";

app.get("/", (req, res) => {
  res.render("index", { title: "Home", featured: books[0] });
});

app.get("/books", (req, res) => {
  res.render("books", { title: "All Books", books });
});

app.use((req, res) => {
  res.status(404).render("404", { title: "Not found" });
});

app.listen(3000, () => console.log("Running on 3000"));
```

**`data/books.js`**
```js
module.exports = [
  { id: 1, title: "Atomic Habits", price: 15, inStock: true },
  { id: 2, title: "Deep Work", price: 12, inStock: false },
  { id: 3, title: "Clean Code", price: 30, inStock: true },
];
```

---

## 🛠️ Step 3: Partials

**`views/partials/header.ejs`**
```ejs
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title><%= title %> | <%= siteName %></title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body>
  <nav>
    <a href="/">Home</a>
    <a href="/books">Books</a>
  </nav>
  <main>
```

**`views/partials/footer.ejs`**
```ejs
  </main>
  <footer>&copy; <%= new Date().getFullYear() %> <%= siteName %></footer>
</body>
</html>
```

**`views/index.ejs`**
```ejs
<%- include("partials/header") %>
<h1>Welcome to <%= siteName %></h1>
<p>Featured: <%= featured.title %></p>
<%- include("partials/footer") %>
```

Visit `/`. The header and footer wrap the content. Change the nav **once** and every page updates. 🎉

> 🧠 This is the "layout" pattern: **header partial + content + footer partial**. EJS has no built-in `extends` like Pug or Handlebars, but this approach works great. (A third-party package `express-ejs-layouts` offers real layouts, but you understand the idea now.)

### 🎯 Mini Challenge 2 (⚡ 20 XP)
Create `views/404.ejs` with the header and footer partials and a friendly message. Visit a random URL. Check the **status code** in DevTools (should be 404, not 200).

---

## 🛠️ Step 4: Loops, conditions, and a card partial

**`views/partials/card.ejs`**
```ejs
<article class="card">
  <h3><%= book.title %></h3>
  <p>$<%= book.price %></p>
  <% if (book.inStock) { %>
    <span class="tag green">In stock</span>
  <% } else { %>
    <span class="tag red">Sold out</span>
  <% } %>
</article>
```

**`views/books.ejs`**
```ejs
<%- include("partials/header") %>
<h1>All Books (<%= books.length %>)</h1>

<% if (books.length === 0) { %>
  <p>No books yet.</p>
<% } else { %>
  <% books.forEach((book) => { %>
    <%- include("partials/card", { book }) %>
  <% }); %>
<% } %>

<%- include("partials/footer") %>
```

Visit `/books`. Then View Source and see the final HTML.

### 🎯 Mini Challenge 3 (⚡ 30 XP)
Add `GET /books/:id` with a `book.ejs` page that shows the full book. If the id doesn't exist, render the **404 page with status 404**. Link each card's title to its page (`<a href="/books/<%= book.id %>">`).

### 🎯 Mini Challenge 4 (⚡ 30 XP)
Use a **query string** (Lesson 9): `/books?inStock=true` shows only in-stock books. Also show a message like "Showing 2 of 3 books". Which tags do you use for each part, and why?

---

## 🛠️ Step 5: Debugging EJS errors

A broken template gives long errors. How to read them:

1. Find the **file name and line number** in the first lines.
2. Look for `ReferenceError: x is not defined`. You forgot to pass `x`.
3. `SyntaxError: Unexpected token` usually means a missing `{` or `}` in a scriptlet.

### 🎯 Mini Challenge 5 (⚡ 30 XP)
Cause each error on purpose and read the message carefully:
1. Use `<%= missing %>` without passing it.
2. Forget the closing `<% } %>` of an `if`.
3. Use `<%= include("partials/header") %>` with `=` instead of `-`. What do you see in the browser? Why?

Fix them, and write the **cause** of each one in a comment.

---

## 🧪 Quick Check

1. Which tag runs code **without** printing?
2. Why must `include` use `<%-` and not `<%=`?
3. Why is a missing variable an **error** instead of `undefined`, and how do you avoid that?
4. How does EJS use plain JS under the hood to make `forEach` loops?
5. Why is `<%= %>` safe against XSS?

---

## 🏆 Main Challenges

In VS Code and the browser. Try for 20 minutes before asking for a hint. 🪜

### 🟢 Challenge 1: Foundation (60 XP)
Create `lesson14/challenge1/`: a **students directory**.
- header and footer partials
- `/students` renders a list from an array (name, grade)
- grade `"A"` students get a special badge (conditional)
- empty list shows "No students found."
- CSS file served statically

### 🟡 Challenge 2: Real-world (120 XP)
Create `lesson14/challenge2/`: a **blog**.
- structure with **routers and controllers** (Lessons 6 and 8)
- pages: `/` (latest 3 posts), `/posts` (all, with **search** and **pagination** by query, Lesson 9), `/posts/:id` (with `router.param`, Lesson 7), `/about`
- partials: `header`, `footer`, `post-card`, `pagination`
- the pagination partial shows page links and highlights the current page
- `res.locals.currentPath` (Lesson 11) highlights the active nav link
- 404 page and an **error page** (error handler with 4 params, status 500)
- standard `title` for every page

### 🔴 Challenge 3: Brain-stretcher, the CAPSTONE (160 XP, stacks Lessons 1 to 14)
Create `lesson14/capstone/`: a **full-stack library site**. This one ties **the entire video** together.

**Pages (EJS):**
- `/` home, `/books` list, `/books/:id` details, `/books/new` (form page), `/about`

**API (JSON, Lesson 10 shape):**
- `/api/books` full CRUD, with filters, sort, and pagination (Lesson 9)

**Features:**
- one **shared data/service** file used by **both** pages and API
- `app.route()` where a path has several methods (Lesson 5)
- `router.param("id")` for pages and API (Lesson 7)
- **controllers** in separate files (Lesson 8)
- the new-book page has an HTML `<form>`. Submitting it sends a **POST** that creates the book and **redirects** to its page (Lesson 4).

  > 💡 Hint: a normal HTML form sends `application/x-www-form-urlencoded`, **not JSON**. `express.json()` won't read it. Look up `express.urlencoded({ extended: true })` and add it. Why is it a different middleware? (Think about the **body format** from Lesson 5.)

- a **middleware layer** (Lesson 11): logger, timer, request counter, `res.locals.user` from the `x-user` header, a `rateLimiter` on `/api`, and a global error handler (HTML for pages, JSON for `/api`)
- a **client-side script** in `public/js/` that fetches `/api/books` and shows a live "total books" counter in the header partial (Lesson 12)
- Postman collection with all API requests saved (Lesson 5)

**Before coding:**
1. Draw the **folder structure** and the **stack order** of your middleware.
2. List every endpoint in a table: method, path, who handles it (route file, controller), response type (HTML or JSON).

**After coding:** write a short `README.md` explaining how to run it and what each folder does. 📘

---

## 🧗 Final Steps

1. ✅ **Commit:** `git add . && git commit -m "lesson 14: ejs and capstone"`
2. 🗣️ **Explain back:** in 4 sentences, describe the full journey of a request, from the browser to a rendered EJS page, through middleware, router, controller, and view.
3. 📊 Tell me how long each challenge took and where you got stuck.

---

## 🏁 Outro: you finished the video outline!

Look at what you now understand, **under the hood**:

- ✅ how Express wraps Node's `http` module
- ✅ routing, params, query strings, and bodies
- ✅ routers and controllers (clean architecture)
- ✅ the **middleware stack** and error handling
- ✅ static files and template rendering

That's the foundation for everything else: databases, authentication, validation, deployment.

**Send me your capstone code and explain-back.** I'll review it, award your XP, and we'll decide together: a **review lesson** to patch weak spots, or the next step of your Express path. 🚀

Go build! 🔥