import express from "express";
import path from 'path';

const app = express();

// Inspecting the req
app.get("/inspect/:id", (req, res) => {
  console.log("Method👉", req.method);
  console.log();

  console.log("url👉", req.url);
  console.log();

  console.log("OriginalUrl👉", req.originalUrl);
  console.log();

  console.log("path:👉", req.path);
  console.log();

  console.log(" params👉", req.params);
  console.log();

  console.log("query👉", req.query);
  console.log();

  console.log("hostname👉", req.hostname);
  console.log();

  console.log("Ip👉", req.ip);
  console.log();

  console.log("user-agent👉", req.get("user-agent"));
  console.log();
  res.send("Check your terminal");
});

app.get("/seeMethods/:id", (req, res) => {
  res.json({
    method: req.method,
    url: req.url,
    originalUrl: req.originalUrl,
    path: req.path,
    query: req.query,
    hostname: req.hostname,
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });
});

// Headers

// user agent

app.get("/who", (req, res) => {
  const agent = req.get("user-agent");
  res.send(`You are using ${agent}`);
});

// setting header

app.get("/custom", (req, res) => {
  res.set("X-Powered-By-Me", "Bisrat");
  res.json("Check the response headers !");
});

app.get("/plain", (req, res) => {
  res.type("Content-Type", "text/plain");
  res.send("<h1>Hello</h1>");
});

app.get("/html", (req, res) => {
  res.send("<h1>Hello</h1>");
});

// Status helpers and redirects
app.get("/teapot", (req, res) => {
  res.sendStatus(418);
});

app.get("/old", (req, res) => {
  res.redirect("/new");
});

app.get("/new", (req, res) => {
  res.send("Welcome to the new poage  ");
});

// Mini challenge
app.get("/old-page", (req, res) => {
  // res.redirect(301, "/new-page");
  res.redirect("/new-page ");
});

app.get("/new-page",(req,res) => {
  res.send("Welcome to my NEW PAGE👋")
});


// Sending file 

app.get("/file",(req,res) => {
  res.sendFile(path.join(process.cwd(),"public","hello.txt"));
});


// Mini challenge 4
// app.get("/file",(req,res) => {
//   res.sendFile(path.join("public","hello.txt"));
// })//

// testing our sending file with relative path seeing the error;

app.get("/download",(req,res) => {
  res.download(path.join(process.cwd(),"public","hello.txt"));
});



// Double response bug
app.get("/oops",(req,res) => {
  res.send("First Response");
  // res.send("Second Response");
  //! this cause an error because after express sends the header they cannot be changed that's why we get the error "cannot send headers after the client sent"
});

// Mini challenge 5

app.get("/check/:age",(req,res) => {
  const age = Number(req.params.age);

  if(isNaN(age) ){
    return res.status(400).json({message:"Invalid age"});
  }

  if(age < 18){
   return  res.status(403).json({message:"Too young!"});
  }


  res.json({message:"Welcome!"})

})


app.listen(3000, () => {
  console.log("Server is up!");
});
