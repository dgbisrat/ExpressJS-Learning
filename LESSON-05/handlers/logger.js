export function logger(req,res,next) {
  console.log({method:req.method,originalUrl:req.originalUrl});
  next();
}