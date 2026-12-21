"use strict";

// Local test server for the generated Vercel storefront.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../public");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp4": "video/mp4" };

http.createServer(function (req, res) {
  let pathname = new URL(req.url, "http://localhost").pathname;
  if (pathname === "/api/reviews") {
    res.writeHead(503);
    return res.end("{}");
  }
  if (pathname === "/") pathname = "/index.html";
  const filename = path.resolve(root, "." + pathname);
  if (!filename.startsWith(root + path.sep)) {
    res.writeHead(404);
    return res.end();
  }
  fs.readFile(filename, function (error, data) {
    if (error) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "Content-Type": types[path.extname(filename)] || "application/octet-stream" });
    res.end(data);
  });
}).listen(8877, "127.0.0.1");
