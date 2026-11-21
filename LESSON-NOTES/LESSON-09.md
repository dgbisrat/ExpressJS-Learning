# 🔎 Lesson 9: Query String In Depth

**Level 5 · Reward: 350 XP**

Real APIs don't just return "all books". They return *"the first 10 fantasy books, sorted by price"*. Query strings make that possible. 🔥

---

## 📝 Notes (copy into `lesson9.md`)

### Anatomy of a URL

```
http://localhost:3000/books?genre=fantasy&sort=price&page=2
\_____________________/\____/\_______________________________/
        origin          path           query string
```

- starts after `?`
- `key=value` pairs
- pairs joined by `&`

### Reading it in Express

```js
app.get("/books", (req, res) => {
  console.log(req.query);
  // { genre: "fantasy", sort: "price", page: "2" }
});
```

### Params vs query (recap from Lesson 7)

| | Params | Query |
|---|---|---|
| Example | `/books/5` | `/books?genre=fantasy` |
| Meaning | **which** resource | **how** to filter, sort, or page |
| Required? | yes (route won't match without it) | no (optional) |

### Golden rules
1. **Everything is a string** (`page: "2"`, not `2`).
2. A missing key is `undefined`. The route still matches.
3. A repeated key becomes an **array**.
4. **Never trust** query values. The user controls them.

---

## 🔍 Under the hood

### 1. Who parses it?
Node gives Express the raw URL string: `"/books?genre=fantasy&page=2"`. Express splits at `?` and runs the part after it through a **query parser** (a function), then stores the result in `req.query`. It's a plain object. Nothing mysterious.

### 2. Repeated keys
`/books?tag=js&tag=node` produces:

```js
{ tag: ["js", "node"] }
```

But `/books?tag=js` produces `{ tag: "js" }`, a **string**, not an array. So the **same** parameter can be a string **or** an array depending on what the user sends. Code like `req.query.tag.toLowerCase()` crashes when it's an array. 💥

### 3. Nested keys depend on your Express version
Check with `npm ls express`.

- **Express 4:** `?user[name]=Abel` becomes `{ user: { name: "Abel" } }` (extended parser)
- **Express 5:** the default parser is **simple**, so `?user[name]=Abel` becomes `{ "user[name]": "Abel" }`

You can change it with `app.set("query parser", "extended")`, but keep your queries flat when you can.

### 4. Special characters
`?q=hello%20world` and `?q=hello+world` both give `"hello world"`. Express decodes for you.

---

## 🛠️ Step 1: See the raw query

Create `lesson9/query.js`:

```js
const express = require("express");
const app = express();

app.get("/test", (req, res) => {
  console.log(req.query);
  res.json(req.query);
});

app.listen(3000, () => console.log("Running on 3000"));
```

In Postman, use the **Params** tab (it builds the `?` for you). Try:
- `/test?name=Abel&age=20`
- `/test?tag=js&tag=node`
- `/test?tag=js`
- `/test?q=hello world`
- `/test` (no query)

### 🎯 Mini Challenge 1 (⚡ 20 XP)
Compare `/test?tag=js` and `/test?tag=js&tag=node`. Write in a comment: what type is `req.query.tag` in each case, and why is that dangerous?

---

## 🛠️ Step 2: Filtering and defaults

```js
const books = [
  { id: 1, title: "Dune", genre: "scifi", price: 15 },
  { id: 2, title: "The Hobbit", genre: "fantasy", price: 12 },
  { id: 3, title: "Neuromancer", genre: "scifi", price: 10 },
  { id: 4, title: "Eragon", genre: "fantasy", price: 14 },
];

app.get("/books", (req, res) => {
  let result = books;
  const { genre } = req.query;

  if (genre) {
    result = result.filter((b) => b.genre === genre);
  }

  res.json(result);
});
```

Test `/books`, `/books?genre=fantasy`, `/books?genre=horror`.

> 🧠 **Pattern:** start with everything, then **narrow step by step** for each query key that exists. Every filter is optional.

### 🎯 Mini Challenge 2 (⚡ 30 XP)
Add `maxPrice` filtering: `/books?maxPrice=12` returns books costing 12 or less. Then combine: `/books?genre=scifi&maxPrice=12`.

> 💡 Hint: the query value is a string. Convert it before comparing. What if it's not a number?

---

## 🛠️ Step 3: Sorting

```js
const { sort } = req.query;

if (sort === "price") {
  result = [...result].sort((a, b) => a.price - b.price);
}
```

> ⚠️ **Why `[...result]`?** `sort()` **changes the original array**. Without the copy you would reorder your shared `books` data for every future request. Try without it and call `/books?sort=price` twice, then `/books`.

### 🎯 Mini Challenge 3 (⚡ 30 XP)
Support `?sort=price` (ascending) and `?sort=-price` (descending, a minus sign in front). Also allow sorting by `title`.

> 💡 Hint: look at the **first character** of the sort value, then decide the direction and the field.

---

## 🛠️ Step 4: Pagination

Pages let you send 10 items at a time instead of 10,000.

```js
const page = Number(req.query.page) || 1;
const limit = Number(req.query.limit) || 2;

const start = (page - 1) * limit;
const end = start + limit;

res.json({
  page,
  limit,
  total: result.length,
  data: result.slice(start, end),
});
```

**The math:** with `limit = 2`:

| page | start | end | items |
|---|---|---|---|
| 1 | 0 | 2 | 1st, 2nd |
| 2 | 2 | 4 | 3rd, 4th |
| 3 | 4 | 6 | 5th, 6th |

`Number(undefined) || 1` gives `1`. That's how defaults work: `Number(undefined)` is `NaN`, which is falsy.

### 🎯 Mini Challenge 4 (⚡ 30 XP)
What happens with `?page=-1`, `?page=abc`, `?limit=0` and `?limit=100000`? Test each. Then add rules: `page` must be at least 1, and `limit` must be between 1 and 50. Otherwise return **400** with a clear error message.

---

## 🛠️ Step 5: Search

```js
const { search } = req.query;

if (search) {
  result = result.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );
}
```

Now test `/books?search=the` and `/books?search=the&search=dune`.

💥 The second one crashes. `search` is an **array**, and arrays have no `toLowerCase`.

### 🎯 Mini Challenge 5 (⚡ 30 XP)
Protect the search: if `search` is not a string, return **400** `{ error: "search must be a single value" }`.

> 💡 Hint: `typeof`.

---

## 🧪 Quick Check

1. What is the type of `req.query.page` for `?page=2`?
2. Why can `req.query.tag` be a string **or** an array?
3. Why copy an array before calling `sort()`?
4. For `limit = 5`, what are `start` and `end` for page 3?

---

## 🏆 Main Challenges

In VS Code and Postman. Try for 20 minutes before asking for a hint. 🪜

### 🟢 Challenge 1: Foundation (40 XP)
Create `lesson9/challenge1.js` with a **students** list (at least 6 students: `id`, `name`, `grade`):
- `GET /students` returns all
- `?grade=A` filters by grade
- `?search=ab` finds names containing "ab" (case-insensitive)

### 🟡 Challenge 2: Real-world (100 XP)
Create `lesson9/challenge2/` with **controllers** (Lesson 8) for **products** (at least 10, with `name`, `category`, `price`, `inStock`):

`GET /products` supports **all together**:
- `?category=`
- `?minPrice=` and `?maxPrice=`
- `?inStock=true`
- `?search=`
- `?sort=price` / `?sort=-price`
- `?page=` and `?limit=` (limit max 20, default 5)

Response shape:
```json
{ "page": 1, "limit": 5, "total": 12, "totalPages": 3, "data": [ ... ] }
```

Invalid values return a **400** with a helpful message.

> 💡 Hint: build the filters as **separate steps** on a `result` variable (like Step 2). `inStock` arrives as the string `"true"`, not a boolean.

### 🔴 Challenge 3: Brain-stretcher (130 XP, stacks Lessons 1 to 9)
Create `lesson9/challenge3/`: a **movies API**.

```
challenge3/
├── app.js
├── data/movies.js
├── controllers/moviesController.js
├── middleware/ (logger.js, parseQuery.js)
└── routes/movies.js
```

- `parseQuery` middleware: reads, validates, and converts the query values (`page`, `limit`, `minRating`, `year`, `sort`) and attaches clean values to `req.filters`. Invalid input stops with 400.
- `GET /movies` uses `req.filters` to filter, sort, and paginate
- `GET /movies/:id` with `router.param` (Lesson 7)
- `POST /movies` with validation and a 201 response
- response headers: `X-Total-Count` and `X-Page` on the list
- `logger` prints `METHOD originalUrl` and the parsed query
- JSON 404 at the end

Before coding, answer in comments: **why is it better to clean the query in one middleware than inside the controller?** Then explain what **your** controller would look like without `parseQuery`.

---

## 🧗 Final Steps

1. ✅ **Commit:** `git add . && git commit -m "lesson 9: query strings"`
2. 🗣️ **Explain back:** in 3 sentences, how do filters, sorting, and pagination work together on one endpoint?
3. 📊 Tell me how long each challenge took and where you got stuck.

---

Send me your code and explain-back. I'll review it, award XP, and unlock **Lesson 10: Sending JSON** 🔓

Go! 🔥