"use strict";

require("dotenv").config();
const argon2 = require("argon2");
const pool = require("../db/connection");

function readHidden(prompt) {
  return new Promise(function (resolve, reject) {
    if (!process.stdin.isTTY) return reject(new Error("Run this command in an interactive terminal."));
    let value = "";
    process.stdout.write(prompt);
    process.stdin.setRawMode(true);
    process.stdin.resume();

    function finish(error) {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.removeListener("data", onData);
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    }

    function onData(buffer) {
      for (const character of buffer.toString("utf8")) {
        if (character === "\u0003") return finish(new Error("Cancelled."));
        if (character === "\r" || character === "\n") return finish();
        if (character === "\u007f" || character === "\b") {
          if (value.length) {
            value = value.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }
        if (character >= " " && character !== "\u007f") {
          value += character;
          process.stdout.write("*");
        }
      }
    }

    process.stdin.on("data", onData);
  });
}

async function main() {
  const email = String(process.argv[2] || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new Error("Usage: npm run owner:create -- owner@example.com");
  }
  const password = await readHidden("New owner password (12-128 characters): ");
  if (password.length < 12 || password.length > 128) {
    throw new Error("Choose a password between 12 and 128 characters.");
  }
  const confirmation = await readHidden("Confirm password: ");
  if (password !== confirmation) throw new Error("The passwords do not match.");

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1
  });
  await pool.execute(
    "INSERT INTO mwf_admin_owners (email, password_hash) VALUES (?, ?)",
    [email, passwordHash]
  );
  console.log("Owner account created for " + email + ".");
}

main().catch(function (error) {
  console.error("Owner account could not be created.", error);
  process.exitCode = 1;
}).finally(async function () {
  await pool.end();
});
