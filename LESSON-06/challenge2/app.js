import express from "express";
import studentRouter from "./routes/students.js";
import teacherRouter from "./routes/teachers.js";
import courseRouter from "./routes/courses.js";

const app = express();

app.use("/students", studentRouter);
app.use("/teachers", teacherRouter);
app.use("/courses", courseRouter);

app.use((req, res) => {
  res.status(404).json({ err: "Route not found!" });
});

app.listen(3000, () => console.log("Server Up💨"));
