import express from "express";

const app = express();

app.get("/info", (req, res) => {
  res.json({
    method: req.method,
    path: req.path,
    hostname: req.hostname,
    ip: req.ip,
  });
});

app.get("/browser", (req, res) => {
  const userAgent = req.get("user-agent");

  res.json({message:`You use: ${userAgent}`});
});

app.get("/home",(req,res) => {
  res.redirect("/");
});

app.get("/",(req,res) => {
  res.json({message:"You are Home🏡"});
})

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
