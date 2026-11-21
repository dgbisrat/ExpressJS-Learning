import express from "express";

const app = express();

// app.get("/users/:id", (req, res) => {
//   console.log(req.params);

//   res.send(`User id ${req.params.id}`);
// });

// Mini challenge 1

app.get("/products/:category/:id", (req, res) => {
  console.log(req.params);
  res.send(`Category: ${req.params.category}, Product: ${req.params.id}`);
});

// params are strings

app.get("/double/:n", (req, res) => {
  const n = Number(req.params.n);

  if(isNaN(n)){
    return res.status(400).send("Please send a number")
  }

  res.send(`Double is ${n + n}`);
});

// Mini challenge 2 // make challenge 1 correct 

// Route order 

app.get("/users/new",(req,res) => {
  res.send("Create user form")
})


app.get("/users/:id",(req,res) => {
  res.send(`User ${req.params.id}`)
});

//! Specifi first , dynamic last

// ~~ Step 4 , multiple handler
function logger(req,res,next){
  console.log(`${req.method} ${req.url} `);
  next();
}


app.get("/hello",logger,(req,res) => {
  res.send("Hello!")
})


/*  Mini Challenge 4 (⚡ 30 XP)
Write a handler called checkAdmin that:

reads req.params.role
if it equals "admin", calls next()
otherwise replies with status 403 and "Access denied"
Use it on GET /dashboard/:role. */

function checkAdmin(req,res,next){
  const admin = req.params.role;

  if(admin === 'admin'){
    return   next();
  }

  res.status(403).send("Access Denied")
}

app.get("/dashboard/:role",checkAdmin,(req,res) => {
  res.send(`Hello ${req.params.role}`);
})






app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
