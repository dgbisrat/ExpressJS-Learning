import express from "express";
import path from "path";

const app = express();

app.get("/docs/:name", (req, res) => {
  const name = req.params.name;
  // ! how to stop double response when sending file and also catching the error where should i put the return
  res.sendFile(path.join(process.cwd(), "public", `${name}.txt`), (err) => {
    res.status(404).json({ error: "File not found!" });
  });
});

app.get("/docs/:name/download", (req, res) => {
  const name = req.params.name;
  res.download(path.join(process.cwd(), "public", `${name}.txt`));
});

// app.use(express.static(path.join(process.cwd(),"public")));

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
