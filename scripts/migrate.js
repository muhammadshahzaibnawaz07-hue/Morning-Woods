"use strict";

require("dotenv").config();
const fs = require("node:fs/promises");
const path = require("node:path");
const pool = require("../db/connection");

async function migrate() {
  const schema = await fs.readFile(path.join(__dirname, "..", "db", "schema.sql"), "utf8");
  const statements = schema.split(";").map(function (statement) {
    return statement.trim();
  }).filter(Boolean);

  for (const statement of statements) {
    await pool.query(statement);
  }
  console.log("Morning Woods database schema is ready.");
}

migrate().catch(function (error) {
  console.error("Database migration failed.", error);
  process.exitCode = 1;
}).finally(async function () {
  await pool.end();
});
