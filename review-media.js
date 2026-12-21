"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");

const directory = path.join(__dirname, "uploads", "reviews");

function useBlob() {
  return Boolean(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function save(filename, buffer) {
  if (useBlob()) {
    const { put } = require("@vercel/blob");
    const blob = await put("reviews/" + filename, buffer, {
      access: "public",
      contentType: filename.endsWith(".png") ? "image/png" : filename.endsWith(".webp") ? "image/webp" : "image/jpeg"
    });
    return { url: blob.url, location: blob.url };
  }
  await fs.mkdir(directory, { recursive: true });
  const location = path.join(directory, filename);
  await fs.writeFile(location, buffer, { flag: "wx", mode: 0o640 });
  return { url: "/review-media/" + filename, location };
}

async function remove(location) {
  if (location.startsWith("https://")) {
    const { del } = require("@vercel/blob");
    await del(location);
    return;
  }
  await fs.unlink(location).catch(function (error) {
    if (error.code !== "ENOENT") throw error;
  });
}

module.exports = { save, remove };
