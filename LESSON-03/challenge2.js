import express from "express";

const app = express();

const students = [
  { id: 1, name: "Abel" },
  { id: 2, name: "Sara" },
  { id: 3, name: "Dawit" },
];

app.get("/students", (req, res) => {
  res.json(students);
});

app.get("/students/top",(req,res) => {
  res.json({message:"Top students"});
})

app.get("/students/:id", (req, res) => {
  const id = Number(req.params.id);

  const exists = students.some((s) => s.id === id);

  if(isNaN(id)){
    return res.status(400).json({error:"Invalid Id"});
  }

  if (!exists) {
    return res.status(404).json({ error: "Student not found!" });
  }

  const student = students.find((s) => s.id === id);

  res.json({ student });
});

app.use((req,res) => {
  res.status(404).json({message:"Route not found!"});
})

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
