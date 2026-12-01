import express from "express";
import reviewRouter from "./reviews.js";

const router = express.Router();

let books = [
  { id: 1, title: "Atomic Habit" },
  { id: 2, title: "Deep Work" },
];

router.use("/:bookId/reviews", reviewRouter);

router.get("/", (req, res) => {
  res.json(books);
});

router.get("/:id", (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));

  // this logs a path after /books because express removes the /books when he gets into router
  console.log("url", req.url);

  // the base url is /books , express remeber the base url in the base url
  console.log("baseURL", req.baseUrl);

  // the original url prints all of full path
  console.log("originalUrl", req.originalUrl);

  if (!book) {
    return res.status(404).json({ err: "Book not found!" });
  }

  res.json(book);
});

export default router;
