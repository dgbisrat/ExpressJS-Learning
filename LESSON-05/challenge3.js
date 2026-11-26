import express from "express";
import { logger } from "./handlers/logger.js";
import { checkKey } from "./handlers/checkKey.js";

const app = express();
app.use("/notes", logger, checkKey);
app.use("/notes/:id", logger, checkKey);
app.use(express.json());
let notes = [
  { id: 1, note: "The one thing" },
  { id: 2, note: "The Psychology of money" },
  { id: 3, note: "Rich dad poor dad" },
];

app.route("/notes").get((req, res) => {
  res.setHeader("X-Total-Notes", notes.length);
  res.send(notes);
});

app
  .route("/notes/:id")
  .get((req, res) => {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ err: "Invalid Id" });
    }

    const exists = notes.some((n) => n.id === id);

    if (!exists) {
      return res.status(404).json({ err: "Note not found :(" });
    }

    const found = notes.find((n) => n.id === id);

    res.json(found);
  })
  .put((req, res) => {
    const id = Number(req.params.id);
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ err: "Content is required" });
    }

    if (!id || isNaN(id)) {
      return res.status(400).json({ err: "Invalid Id" });
    }

    const exists = notes.some((n) => n.id === id);

    if (!exists) {
      return res.status(404).json({ err: "Note not found :(" });
    }

    notes = notes.map((note) =>
      note.id === id ? { ...note, note: content } : note,
    );

    res.json({ message: "Note updated successfully", notes });
  })
  .delete((req, res) => {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ err: "Invalid Id" });
    }

    const exists = notes.some((n) => n.id === id);

    if (!exists) {
      return res.status(404).json({ err: "Note not found :(" });
    }

    const deletedNote = notes.find((note) => note.id === id);
    notes = notes.filter((note) => note.id !== id);

    res.json({ message: "Note delete successfully", deletedNote });
  });

app.use((req, res) => {
  return res.status(404).json({ err: "Route not found!" });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
