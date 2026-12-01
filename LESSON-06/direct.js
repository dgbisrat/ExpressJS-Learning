import express from 'express';

const app = express();


// 


app.route("/books").get((req,res) => {
  res.send("All books");
}).get("/:id",(req,res) => {
  res.send(`Book ${req.params.id}`);
})


app.listen(3000,() => {
  console.log("Server is UP!!");
})