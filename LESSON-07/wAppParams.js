import express from "express";

const app = express();

const users = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
];

app.param("id", (req, res, next, id) => {
  const user = users.find((u) => u.id === Number(id));
  if (!user) {
    return res.status(404).json({ error: "User not found!" });
  }

  req.user = user;
  next();
});

app.get("/users/:id/profile", (req, res) => {
  res.json({ message: `Profile of ${req.user.name}` });
});

app
  .route("/users/:id")
  .get((req, res) => {
    res.json(req.user);
  })
  .delete((req, res) => {
    res.json({ message: `Deleted ${req.user.name}` });
  });

app.listen(3000, () => console.log("Server up!"));
