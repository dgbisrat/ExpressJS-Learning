import express from "express";

const app = express();

// !app.get("/ab?cd",(req,res) => {
//   res.send("If a route is (acd) or (abcd) this will run")
// })

// if the route contains x this will run

app.get("/x/", (req, res) => {
  res.send("If the route contains x this will run ");
});


app.get(/^\/users\/[0-9]{4}$/,(req,res) => {
  res.send("Working when the route is users/any exactly 4 digits");
} )

app.listen(3000, () => console.log("Server Up!"));
