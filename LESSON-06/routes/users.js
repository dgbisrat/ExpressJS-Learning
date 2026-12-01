import express from "express";

const router = express.Router();


router.use(express.json());

let users = [
  { id: 1, name: "Bisrat" },
  { id: 2, name: "Bereket" },
  { id: 3, name: "Adonay" },
];

router.use((req,res,next) => {
  console.log(`Users router hit ${req.method} , ${req.url}`);
  next();
});

router.use((req,res,next) => {
  const key = req.get("x-api-key");

  if(key !== "letmein"){
    return res.status(401).json({err:"Invalid Key"});
  }
  console.log("Correct Key✅")
  next();
})

router.get("/", (req, res) => {
  if (!users) {
    return res.status(404).json({ err: "Users not found!!" });
  }

  res.json(users);
});

router.get("/:id", (req, res) => {
  const user = users.find((user) => user.id === Number(req.params.id));

  if (!user) {
    return res.status(404).json({ err: "User not found" });
  }

  res.json(user);
});

router.post("/", (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ err: "Name is required!!" });
  }

  users = [...users, { id: users.length + 1, name }];
  res.status(201).json({ message: "User created successfully!!" });
});

export default router;
