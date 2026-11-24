import express from "express";

const app = express();

const cb1 = (req, res, next) => {
  console.log("First cb");
  next();
};

const cb2 = (req, res, next) => {
  console.log("second cb");
  next();
};

app.get(
  "/crazyness",
  [cb1, cb2],
  (req, res, next) => {
    console.log("Third callback function");
    next();
  },
  (req, res) => {
    console.log("Fourth callback function");
    res.send("Crazyness");
  },
);

// Single Callback function

app.get(
  "/double-cb",
  (req, res, next) => {
    console.log("First callback function");
    next();
  },
  (req, res) => {
    res.send("Second callback function");
  },
);

app.listen(3000, () => console.log("Server Up!"));
