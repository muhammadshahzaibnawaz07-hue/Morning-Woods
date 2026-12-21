"use strict";

require("dotenv").config();

const fs = require("node:fs");
const mysql = require("mysql2/promise");

function required(name) {
  if (process.env[name] === undefined) {
    throw new Error("Missing required environment variable: " + name);
  }
  return process.env[name];
}

const options = {
  host: required("DB_HOST"),
  port: Number(process.env.DB_PORT || 3306),
  database: required("DB_NAME"),
  user: required("DB_USER"),
  password: required("DB_PASSWORD"),
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
  timezone: "Z",
  charset: "utf8mb4"
};

if (process.env.DB_SSL === "true") {
  options.ssl = {};
  if (process.env.DB_SSL_CA) {
    options.ssl.ca = fs.readFileSync(process.env.DB_SSL_CA, "utf8");
  }
}

const pool = mysql.createPool(options);

module.exports = pool;
