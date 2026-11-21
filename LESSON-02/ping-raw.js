import http from "http";

const server = http.createServer((req, res) => {
   if(req.method === 'GET' && req.url === '/ping'){
    res.end("Pong");
   }

   if(req.method !== 'GET'){
    res.statusCode = 405;
    res.end("Method is not allowed!");
   }

   res.statusCode = 404;
   res.end("Route not found!")
});

server.listen(3000, () => {
  console.log("Server is running on port 3000");
});
