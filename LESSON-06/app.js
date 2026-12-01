import express from 'express';
import bookRouter from './routes/books.js';

const app = express();

app.use("/books",bookRouter);


app.listen(3000,() => {
  console.log("Server is UP!");
})