import express from "express";
import { checkKey, logger } from "./services/service.js";

const app = express();

const notes = [
  { id: 1, message: "The Atomic Habit" },
  { id: 2, message: "The Psychology of money" },
  { id: 3, message: "The 48 laws of power" },
  { id: 4, message: "The One Thing" },
  { id: 5, message: "Rich dad Poor Dad" },
];

app.get("/:key/notes", checkKey, logger, (req, res) => {
  res.json(notes);
});

app.post("/:key/notes", checkKey, logger, (req, res) => {
  res.json({ message: "Note created" });
});

app.delete("/:key/notes/:id", checkKey, logger, (req, res) => {
  res.json({ message: `Note ${req.params.id} deleted` });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found!" });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
