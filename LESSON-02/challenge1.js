import express from "express";

const app = express();

app.get("/books", (req, res) => {
  res.send("All Books");
});

app.post("/books", (req, res) => {
  res.send("Book added");
});

app.put("/books", (req, res) => {
  res.send("Book updated");
});

app.delete("/books", (req, res) => {
  res.send("Book deleted");
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
