"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const renderHome = require("./render-home");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "public");

const mediaExtensions = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif", ".avif", ".ico",
  ".mp4", ".webm", ".mov", ".woff", ".woff2", ".ttf", ".otf"
]);

async function collectPublicFiles(directory, allowPages) {
  let entries;
  try {
    entries = await fs.readdir(path.join(root, directory), { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const relative = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectPublicFiles(relative, allowPages));
    } else if (entry.isFile()) {
      const extension = path.extname(entry.name).toLowerCase();
      if (mediaExtensions.has(extension) || (allowPages && [".html", ".css", ".js"].includes(extension))) {
        files.push(relative);
      }
    }
  }
  return files;
}

async function build() {
  await fs.mkdir(output, { recursive: true });
  const files = [
    "categories.html", "products.html",
    "style.css", "site-common.css", "site.js", "logo.svg", "reviews.css", "reviews.js"
  ];
  for (const directory of ["pages", "items"]) {
    files.push(...await collectPublicFiles(directory, true));
  }
  for (const directory of ["photos", "assets", "images", "media", "videos", "fonts"]) {
    files.push(...await collectPublicFiles(directory, false));
  }
  for (const file of files) {
    const destination = path.join(output, file);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.copyFile(path.join(root, file), destination);
    const [source, built] = await Promise.all([
      fs.readFile(path.join(root, file)), fs.readFile(destination)
    ]);
    if (!source.equals(built)) throw new Error("Asset copy differs from source: " + file);
  }
  const home = renderHome(await fs.readFile(path.join(root, "index.html"), "utf8"));
  await fs.writeFile(path.join(output, "index.html"), home);
  console.log("Built public storefront in public/ with " + files.length + " verified source files");
}

build().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
