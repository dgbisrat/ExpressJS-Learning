import express from "express";

const app = express();

app.use(express.json());

//! when we donot use express.json() while sending a body we get the req.body undefined because there is no one to collect the chunks and turn them into object and parse them from the json file

app.post("/echo", (req, res) => {
  console.log("Body:", req.body);
  res.send({ youSent: req.body });
});

let books = [
  { id: 1, title: "Atomic Habits" },
  { id: 2, title: "Deep Work" },
];

// app.get("/books", (req, res) => {
//   res.json(books);
// });

// app.post("/books", (req, res) => {
//   const { title } = req.body;

//   if (!title) {
//     return res.status(400).json({ error: "Title is required!" });
//   }
//   const book = { id: books.length + 1, title };
//   books.push(book);
//   res.status(201).json(book);
// });

app
  .route("/books")
  .get((req, res) => {
    res.json(books);
  })
  .post((req, res) => {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const book = { id: books.length + 1, title };
    books.push(book);
    res.status(201).json(book);
  });

// Mini challenge 3
app
  .route("/books/:id")
  .get((req, res) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ err: "Invalid Id" });
    }

    const exists = books.some((book) => book.id === id);

    if (!exists) {
      return res.status(404).json({ err: "Book not found!" });
    }

    const book = books.find((book) => book.id === id);

    res.json(book);
  })
  .delete((req, res) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ err: "Invalid Id" });
    }

    const exists = books.some((book) => book.id === id);

    if (!exists) {
      return res.status(404).json({ err: "Book not found" });
    }

    books = books.filter((book) => book.id !== id);
    res.json({ message: "Book deleted successfully" });
  });
app.listen(3000, () => {
  console.log("Server Up!");
});
