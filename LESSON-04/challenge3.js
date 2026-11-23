import express from "express";
import { logger } from "./services/logger.js";

const app = express();

app.use("/api",(req,res,next) => {
  res.setHeader("X-Request-Path",req.path);
  next();
})

app.get("/api/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const userAgent = req.get("user-agent");
  console.log(isNaN(id));

  if (isNaN(id)) {
    return res.status(400).json({ err: "Invalid Id" });
  }

  res.json({ id: id, userAgent, ip: req.ip });
});


app.get("/api/old",(req,res) => {
  res.redirect("/api/users/1");
});

app.get("/api/teapot",(req,res) => {
  res.sendStatus(418);
});


app.use((req,res) => {
  res.status(404).json({error:"Route not found!"})
})


app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
