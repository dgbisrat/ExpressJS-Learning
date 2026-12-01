import express from 'express';

const router = express.Router();

router.get("/",(req,res) => res.send("All notes"));

router.get("/:id",(req,res) => res.send(`Book ${req.params.id}`));

export default router;
