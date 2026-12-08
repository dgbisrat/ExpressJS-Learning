import express from "express";

const app = express();

const products = [
  { id: 1, name: "Shoes", price: 34 },
  { id: 2, name: "T-shirt", price: 54 },
  { id: 1, name: "Hoody", price: 64 },
];

app.param("productId",(req,res,next,productId) => {
  if(NaN(productId)){
    return res.status(400).json({err:"Invalid ID"})
  }

  const product = products.find(p => p.id === productId);

  if(!product){
    return res.status(404).json({err:"Product not found!"});
  }

  req.product = product;
  next();

});

app.param("newPrice",(req,res,next,newPrice) => {

  if(!newPrice){
    return res.status(400).json({err:"Price is necessary!!"});
  }

  if(NaN(newPrice)){
    return res.status(400).json({err:"Invalid price"});
  }

  if(Number(newPrice) , 0){
    return res.status(400).json("Price must be 0 or positive");
  }

  req.newPrice = newPrice;
  next();
})


app.get("/products/:productId",(req,res) => {
  res.json(req.product);
});


app.put("/products/:productId/price/:newPrice",(req,res) => {
  

  const updatedProduct = products.map(p => p.id === req.product.id ? {...p,price:})
})

app.listen(3000, () => console.log("Server UP!"));
