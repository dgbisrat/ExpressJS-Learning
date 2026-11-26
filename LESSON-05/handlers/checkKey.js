export function checkKey(req, res, next) {
  const key = req.get("x-api-key");

  if (key !== "letmein") {
    consol
    return res.status(401).json({ error: "Invalid Key" });
  }
  next();
}
