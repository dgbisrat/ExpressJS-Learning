import express from 'express';

const app = express();

app.get("/ping",(req,res) => {
  res.send("Pong")
})
app.use("/ping",(req,res) => {
  res.status(405).send("Method is not allowed");
});
app.use((req,res) => {
  res.status(404).send("Route not found")
})





app.listen(3000,() => {
  console.log("Server is running  on port 3000");
})