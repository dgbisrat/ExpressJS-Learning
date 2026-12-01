import express from "express";

const teacherRouter = express.Router();

let teachers = [
  { id: 1, name: "Math Teacher" },
  { id: 2, name: "English Teacher" },
  { id: 3, name: "Bio Teacher" },
  { id: 4, name: "Ict Teacher" },
];

teacherRouter.use((req, res, next) => {
  console.log(`baseURL👉${req.baseUrl}, Method: ${req.method}`);
  next();
});

teacherRouter.get("/", (req, res) => {
  if (!teachers) {
    return res.status(404).json({ err: "Teachers not found!" });
  }
  res.json(teachers);
});

teacherRouter.get("/:id", (req, res) => {
  if (!Number(req.params.id)) {
    return res.status(400).json({ err: "Invalid Id" });
  }
  const teacher = teachers.find((t) => t.id === Number(req.params.id));

  if (!teacher) {
    return res.status(404).json({ err: "Teacher not found!!" });
  }

  res.json(teacher);
});

export default teacherRouter;
