import express from "express";

const app = express();

app.get("/users/:userId/posts/:postId", (req, res) => {
  console.log(req.params);
  res.json(req.params);
});

app.get("/search/:term", (req, res) => {
  res.send(`You searched for ${req.params.term}`);
});

// dot used to separams to params the :name and :ext to store the name and extension of specific file
app.get("/files/:name.:ext", (req, res) => {
  res.json(req.params);
});

app.get("/users/:id", (req, res) => {
  const id = Number(req.params.id);

  if(Number.isInteger(id) ){
    return res.status(400).json({err:"Positive id only"})
  }
  if (Number.isNaN(id)) {
    return res.status(400).json({ err: "Invalid Id" });
  }

  res.json({ id });
});

app.listen(3000, () => console.log("Server UP!"));
