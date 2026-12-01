import express from 'express';

const router = express.Router();

const todos = [
  {id:1,task:"Wash Clothes"},
  {id:2,task:"Coding"},
  {id:3,task:"Clearning Home"}
];

router.use(express.json())


router.get("/",(req,res) => {
  if(!todos){
    return res.status(404).json({err:"Todos not found!!"})
  }
  res.send(todos)
})


router.post("/",(req,res) => {
  const {task} = req.body;

  if(!task){
    return res.status(400).json({err:"Task is required"});
  }

  const newTodo = [...todos,{id:todos.length + 1,task}];

  res.status(201).json({message:"Todo created successfully!!!"});
})



export default router;