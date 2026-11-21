import express from "express";

const app = express();

app.get("/about", (req, res) => {
  res.send("About page!");
});

app.get("/users", (req, res) => {
  res.send("GET: list of users");
});

app.post("/users", (req, res) => {
  res.status(201).json({ message: "User created Successfully!" });
});

app.put("/users", (req, res) => {
  res.send("PUT: update a user");
});

app.patch("/users", (req, res) => {
  res.send("PATCH: update name title!");
});

app.delete("/users", (req, res) => {
  res.status(200).json({ message: "User deleted successfully!" });
});

// app.all("*",(req,res) => {
//   res.status(404).send("Oops! Page not found😢")
// })

app.use((req, res) => {
  res.status(404).send("Oops! Page not found 😢");
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
