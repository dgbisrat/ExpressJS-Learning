import express from 'express';
import todos from './routes/todos.js';

const app = express();
app.use("/todos",todos);


app.listen(3000,() => console.log("Server Up💨"))