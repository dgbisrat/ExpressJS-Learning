import express from 'express';

const app = express();

app.get("/greet/:name",(req,res) => {
  res.send(`Hello, ${req.params.name}`);
});


app.get("/square/:n",(req,res) => {
  const  n = Number(req.params.n);

  const square = Math.pow(n,2);
  res.send(`The square of n is ${square}`);
})



app.listen(3000,() => {
  console.log("Server is running on port 3000")
})