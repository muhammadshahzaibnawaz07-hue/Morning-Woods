"use strict";

require("dotenv").config();

const argon2 = require("argon2");

async function main() {
  if (process.env.NODE_ENV !== "development" || process.env.DEMO_OWNER_BOOTSTRAP !== "true") {
    throw new Error("Demo owner provisioning requires NODE_ENV=development and DEMO_OWNER_BOOTSTRAP=true.");
  }

  const email = String(process.env.DEMO_OWNER_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.DEMO_OWNER_PASSWORD || "");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Set a valid DEMO_OWNER_EMAIL in the local .env file.");
  }
  if (password.length < 12 || password.length > 128) {
    throw new Error("Set a DEMO_OWNER_PASSWORD between 12 and 128 characters in the local .env file.");
  }

  const pool = require("../db/connection");
  try {
    const [existing] = await pool.execute(
      "SELECT id FROM mwf_admin_owners WHERE email = ? LIMIT 1",
      [email]
    );
    if (existing.length) {
      throw new Error("That owner already exists; demo provisioning never overwrites account passwords.");
    }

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
    console.log("Development demo owner created for " + email + "; password stored as an Argon2id hash.");
    console.log("Remove DEMO_OWNER_PASSWORD and set DEMO_OWNER_BOOTSTRAP=false in .env after provisioning.");
  } finally {
    await pool.end();
  }
}

main().catch(function (error) {
  console.error("Development demo owner could not be created.", error);
  process.exitCode = 1;
});
