import express from 'express';

const studentRouter = express.Router();

let students = [
  {id:1,name:"Saron"},
  {id:2,name:"Sara"},
  {id:3,name:"Arsema"},
  {id:4,name:"Kamil"},
  {id:5,name:"Eba"}
];


studentRouter.use(express.json())

studentRouter.use((req, res, next) => {
  console.log(`baseURL👉${req.baseUrl}, Method: ${req.method}`);
  next();
});


studentRouter.get("/",(req,res) => {
  if(!students){
    return res.status(404).json({err:"Students not found!"})
  }
  res.send(students)
});

studentRouter.get("/:id",(req,res) => {
  if(!Number(req.params.id) ){
    return res.status(400).json({err:"Invalid Id"})
  }
  const student = students.find(s => s.id === Number(req.params.id));
  if(!student){
    return res.status(404).json({err:"Student not found!"})
  }

  res.json(student);
})

studentRouter.post("/",(req,res) => {
  const {name} = req.body;

  if(!name){
    return res.status(400).json({err:"Name is required"});
  }

  students = [...students,{id:students.length + 1,name}];

  res.status(201).json({message:"Student created successfully"});
})


export default studentRouter;