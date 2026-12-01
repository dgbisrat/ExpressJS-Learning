import express from "express";

const courseRouter = express.Router();

let courses = [
  { id: 1, course: "Html Course" },
  { id: 2, course: "Css Course" },
  { id: 3, course: "Javascript Course" },
];

courseRouter.use((req, res, next) => {
  console.log(`baseURL👉${req.baseUrl}, Method: ${req.method}`);
  next();
});

courseRouter.get("/", (req, res) => {
  if (!courses) {
    return res.status(404).json({ err: "Courses not found!!" });
  }
  res.send(courses);
});

courseRouter.get("/:id", (req, res) => {
  if (!Number(req.params.id)) {
    return res.status(400).json({ err: "Invalid Id" });
  }
  const course = courses.find((c) => c.id === Number(req.params.id));

  if (!course) {
    return res.status(404).json({ err: "Course not found!" });
  }

  res.json(course);
});

export default courseRouter;
