"use strict";

const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const root = __dirname;
const port = Number(process.env.PREVIEW_PORT || 8766);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".mp4": "video/mp4"
};
const publicFiles = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/categories.html", "categories.html"],
  ["/products.html", "products.html"],
  ["/pages/about.html", "pages/about.html"],
  ["/pages/contact.html", "pages/contact.html"],
  ["/style.css", "style.css"],
  ["/site.js", "site.js"],
  ["/site-common.css", "site-common.css"],
  ["/logo.svg", "logo.svg"],
  ["/reels.js", "reels.js"],
  ["/reels.css", "reels.css"]
]);

function resolvePublicFile(urlPath) {
  if (publicFiles.has(urlPath)) return publicFiles.get(urlPath);
  if (/^\/media\/reels\/reel-[0-4]\.(jpg|mp4)$/.test(urlPath)) return urlPath.slice(1);
  if (/^\/items\/item\d+\.html$/.test(urlPath)) return urlPath.slice(1);
  if (/^\/photos\/[A-Za-z0-9._-]+$/.test(urlPath)) return urlPath.slice(1);
  return null;
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PREVIEW_PORT must be a valid TCP port.");
}

const server = http.createServer(function (request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method not allowed");
    return;
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch (error) {
    response.writeHead(400);
    response.end("Bad request");
    return;
  }

  const filename = resolvePublicFile(urlPath);
  if (!filename) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const filePath = path.resolve(root, filename);
  if (!filePath.startsWith(root + path.sep)) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  fs.readFile(filePath, function (error, contents) {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500, {
        "Content-Type": "text/plain; charset=utf-8"
      });
      response.end(error.code === "ENOENT" ? "Not found" : "Preview file could not be read");
      return;
    }

    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    response.end(request.method === "HEAD" ? undefined : contents);
  });
});

server.listen(port, "127.0.0.1", function () {
  console.log("Morning Woods public preview: http://127.0.0.1:" + port + "/");
  console.log("This preview does not provide database, login, or admin features.");
});
