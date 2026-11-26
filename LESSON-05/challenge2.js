import express from "express";

const app = express();

app.use(express.json());

let todos = [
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
      return res.status(400).json({ err: "Todo is required" });
    }

    const task = { id: todos.length + 1, todo, done: false };
    todos = [...todos, task];

    res.status(201).json({ message: "Todo created successfully" });
  });

app
  .route("/todos/:id")
  .get((req, res) => {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ err: "Invalid ID" });
    }

    const exists = todos.some((t) => t.id === id);

    if (!exists) {
      return res.status(404).json({ err: "Todo Not found!!" });
    }

    const foundTodo = todos.find((t) => t.id === id);

    res.json(foundTodo);
  })
  .put((req, res) => {
    const id = Number(req.params.id);
    const { todo, done } = req.body;

    if (!todo) {
      return res.status(400).json({ err: "Todo must provided" });
    }

    if (!id || isNaN(id)) {
      return res.status(400).json({ err: "Invalid Id" });
    }

    const exists = todos.some((t) => t.id === id);

    if (!exists) {
      return res.status(404).json({ err: "Todo not found" });
    }

    todos = todos.map((t) =>
      t.id === id ? { ...t, todo, done: done ? done : false } : todo,
    );
    const updatedTodo = todos.find((todo) => todo.id === id);

    res.json({ message: "Todo updated successfully", updatedTodo });
  }).delete((req,res) => {
    const id = Number(req.params.id);

    if(!id || isNaN(id)){
      return res.status(400).json(
        {err:"Invalid Id"}
      )
    }

    const exists = todos.some(t => t.id === id);

    if(!exists){
      return res.status(404).json({err:"Todo not found"});
    }


    const foundTodo = todos.find(t => t.id === id);

    todos = todos.filter(todo => todo.id !== id);

    res.json({message:"Todo deleted successfully",todos})
  });

app.use((req,res) => {
  res.status(404).json({err:"Route not found :("});
})

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
