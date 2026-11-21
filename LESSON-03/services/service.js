export function checkKey(req, res, next) {
  if (req.params.key !== "letmein") {
    return res.status(401).json({ error: "Invalid key" });
  }

  next();
}

export function logger(req,res,next){
  console.log(`Method: ${req.method}, Path: ${req.url}`);
  next();
}