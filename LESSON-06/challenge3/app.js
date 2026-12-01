import express from 'express';
import commentsRouter from './routes/comments.js';

const app = express();

app.use("/comments",commentsRouter);

app.listen(3000,() => {
  console.log("Server is running on port 3000");
})