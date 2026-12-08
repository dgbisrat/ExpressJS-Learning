import express from 'express';


const app = express();

const users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];


app.get("/users/:id",(req,res) => {
  const user = users.find(user => user.id === Number(req.params.id));

  if(!user ) return res.status(404).json({error:"User not found!"});
  
  res.json(user);
});


app.delete("/users/:id",(req,res) => {
  const user = users.find(u => u.id === Number(req.params.id));

  if(!user) return res.status(404).json({error:"User not found!"});

  res.json(user);
});

app.listen(3000,() => console.log("Server UP!"));