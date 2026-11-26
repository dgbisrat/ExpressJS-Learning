import express from "express";

const app = express();

app.use(express.json())

const todos = [
  { id: 1, todo: "Reading Book", done: false },
  { id: 2, todo: "Washing dishes", done: false },
  { id: 3, todo: "Making bed", done: false },
];

app
  .route("/todos")
  .get((req, res) => {
    res.json(todos);
  })
  .post((req, res) => {
    const { todo } = req.body;

    if (!todo) {
      return res.status(400).json({ err: "Todo is necessary" });
    }

    const task = { id: todos.length + 1, todo, done: false };

    todos.push(task);

    res.status(201).json(task);
  });

app.listen(3000, () => console.log("Server UP!"));
