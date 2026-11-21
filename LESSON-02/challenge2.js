import express from 'express';

const app = express();

app.get("/health",(req,res) => {
  res.status(200).json({status: "OK"})
});

app.post("/tasks",(req,res) => {
  res.status(201).json({message:"Task created successfully"})
});

app.delete("/tasks",(req,res) => {
  res.status(200).json({message:"Task deleted successfully!"});
});


app.use((req,res ) => {
  res.status(404).json({error:"Route not found!"})
})

app.listen(3000,() => {
  console.log("Server is running on port 3000");
})