import express from 'express';

const router = express.Router({mergeParams:true});
// mergeParams used to remember the params of the parent id if we donot proivide it we cannot access the parent id because the child only sees he's params only 

router.get("/",(req,res) => {
  res.json({message:`Reviews for book ${req.params.bookId}`});
});


router.get("/:reviewId",(req,res) => {
  res.send(`Review ${req.params.reviewId} of book ${req.params.bookId}`)
})


export default router;