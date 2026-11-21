import express from 'express';

const app = express();

app.get("/users/:id",(req,res) => {
  res.send(`User id is ${req.params.id}`);
})

app.listen(3000,() => {
  console.log("Server is running on port 3000");
}) 