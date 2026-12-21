"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const renderHome = require("./render-home");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "public");

async function build() {
  await fs.mkdir(output, { recursive: true });
  const files = [
    "categories.html", "products.html", "pages/about.html", "pages/contact.html",
    "style.css", "site-common.css", "site.js", "logo.svg", "reviews.css", "reviews.js",
    "reels.css", "reels.js"
  ];
  for (const directory of ["photos", "items"]) {
    for (const entry of await fs.readdir(path.join(root, directory), { withFileTypes: true })) {
      if (entry.isFile() && (directory === "photos" ? /\.(jpg|jpeg|png|webp|svg)$/i.test(entry.name) : /^item\d+\.html$/.test(entry.name))) {
        files.push(directory + "/" + entry.name);
      }
    }
  }
  for (let id = 0; id < 5; id++) {
    files.push("media/reels/reel-" + id + ".jpg", "media/reels/reel-" + id + ".mp4");
  }
  for (const file of files) {
    const destination = path.join(output, file);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.copyFile(path.join(root, file), destination);
  }
  const home = renderHome(await fs.readFile(path.join(root, "index.html"), "utf8"));
  await fs.writeFile(path.join(output, "index.html"), home);
  console.log("Built public storefront in public/");
}

build().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
