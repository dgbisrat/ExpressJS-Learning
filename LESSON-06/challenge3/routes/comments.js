import express from 'express';

const commentsRouter = express.Router();

let comments = [
  { "id": 1,  "text": "Nice post!" },
  { "id": 2,  "text": "Thanks for sharing" },
  { "id": 3,  "text": "Great read" },
];

commentsRouter.use(express.json());



commentsRouter.get("/",(req,res) => {
  res.json(comments);
});


commentsRouter.get("/:id",(req,res) => {
  const comment = comments.find(c => c.id === Number(req.params.id) );
  res.json(comment)
});

commentsRouter.post("/",(req,res) => {
  const {text} = req.body;

  if(!text) {
    return res.status(400).json({err:"Text is required!"})
  }

  comments = [...comments,{id:comments.length + 1, text}];
  res.status(201).json({message:"comment created successfully!"});
})


commentsRouter.put("/:id",(req,res) => {
  const {text} = req.body;
  const id = Number(req.params.id);

  if(isNaN(id)){
    return res.status(400).json({err:"Invalid Id"});
  }

  if(!text){
    return res.status(400).json("Text is required");
  }

  comments = comments.map(c => c.id === id ? {...c,text} : c);

  res.json({message:`comment ${req.params.id} is updated successfully`});

})

commentsRouter.delete("/:id",(req,res) => {
  const id = Number(req.params.id);

  if(!id || isNaN(id)){
    return res.status(400).json({err:"Invalid Id"});
  }


  comments = comments.filter(c => c.id !== id);

  res.json({message:"Comment deleted successfully!!"});
});




export default commentsRouter;