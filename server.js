"use strict";

require("dotenv").config();

const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const argon2 = require("argon2");
const express = require("express");
const helmet = require("helmet");
const multer = require("multer");
const nodemailer = require("nodemailer");
const pool = require("./db/connection");

const root = __dirname;
const production = process.env.NODE_ENV === "production";
const sessionCookie = production ? "__Host-mwf_session" : "mwf_session";
const sessionDuration = 8 * 60 * 60;
const otpDurationSeconds = 10 * 60;
const resetDurationSeconds = 10 * 60;
let fallbackOwnerHash = "";
let productCatalogPromise;

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error("Missing required environment variable: " + name);
  return value;
}

function requiredSecret(name) {
  const value = required(name);
  if (Buffer.byteLength(value, "utf8") < 32) {
    throw new Error(name + " must contain at least 32 bytes.");
  }
  return value;
}

const siteOrigin = new URL(required("SITE_ORIGIN")).origin;
const sessionSecret = requiredSecret("SESSION_SECRET");
const otpPepper = requiredSecret("OTP_PEPPER");
const smtpValues = [
  process.env.SMTP_HOST,
  process.env.SMTP_USER,
  process.env.SMTP_PASSWORD,
  process.env.SMTP_FROM
];
const smtpConfigured = smtpValues.every(Boolean);
const smtpPartiallyConfigured = smtpValues.some(Boolean) && !smtpConfigured;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpSecure = process.env.SMTP_SECURE === "true";

if (smtpPartiallyConfigured) {
  throw new Error("Configure SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM together.");
}
if (production && !smtpConfigured) {
  throw new Error("SMTP settings are required in production.");
}
if (smtpConfigured && (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)) {
  throw new Error("SMTP_PORT must be a valid TCP port.");
}
if (smtpConfigured && smtpSecure !== (smtpPort === 465)) {
  throw new Error("Use SMTP_SECURE=true for port 465 and false for STARTTLS ports.");
}
if (production && !siteOrigin.startsWith("https://")) {
  throw new Error("SITE_ORIGIN must use HTTPS in production.");
}

const mailer = smtpConfigured ? nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: smtpPort,
  secure: smtpSecure,
  requireTLS: !smtpSecure,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  disableFileAccess: true,
  disableUrlAccess: true
}) : null;

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  hsts: production ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" }
}));
app.use("/api", function (req, res, next) {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "16kb", strict: true }));

const reviewImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, fieldSize: 8192, files: 2, fields: 12, parts: 20 }
});
const reviewUploadDirectory = path.join(root, "uploads", "reviews");

function sendLogin(res) {
  res.set("Content-Security-Policy", [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "img-src 'self' data:",
    "style-src 'self'",
    "script-src 'self'",
    "connect-src 'self'"
  ].join("; "));
  res.set("X-Frame-Options", "DENY");
  sendPublicFile(res, "login.html");
}

function asyncRoute(handler) {
  return function (req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function receiveReviewImages(req, res, next) {
  reviewImageUpload.fields([
    { name: "customer_image", maxCount: 1 },
    { name: "furniture_image", maxCount: 1 }
  ])(req, res, function (error) {
    if (!error) return next();
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "Each review image must be 5 MB or smaller." });
    }
    if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({ error: "Choose one customer photo and one furniture photo at most." });
    }
    if (error instanceof multer.MulterError) {
      return res.status(400).json({ error: "Review images could not be uploaded. Check the selected files and try again." });
    }
    next(error);
  });
}

function imageExtension(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return ".jpg";
  }
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return ".png";
  }
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP") {
    return ".webp";
  }
  return "";
}

async function saveReviewImages(files) {
  const saved = {};
  const createdPaths = [];
  try {
    await fs.mkdir(reviewUploadDirectory, { recursive: true });
    for (const [field, key] of [["customer_image", "customerImage"], ["furniture_image", "furnitureImage"]]) {
      const file = files && files[field] && files[field][0];
      if (!file) continue;
      const extension = imageExtension(file.buffer);
      if (!extension) {
        const error = new Error("Review images must be valid JPEG, PNG, or WebP files.");
        error.status = 400;
        throw error;
      }
      const filename = crypto.randomBytes(16).toString("hex") + extension;
      const filePath = path.join(reviewUploadDirectory, filename);
      await fs.writeFile(filePath, file.buffer, { flag: "wx", mode: 0o640 });
      createdPaths.push(filePath);
      saved[key] = "/review-media/" + filename;
    }
    return { images: saved, paths: createdPaths };
  } catch (error) {
    await Promise.all(createdPaths.map(function (filePath) {
      return fs.unlink(filePath).catch(function (unlinkError) {
        if (unlinkError.code !== "ENOENT") throw unlinkError;
      });
    }));
    throw error;
  }
}

async function getProductCatalog() {
  if (!productCatalogPromise) {
    productCatalogPromise = (async function () {
      const directory = path.join(root, "items");
      const filenames = (await fs.readdir(directory))
        .filter(function (filename) { return /^item\d+\.html$/.test(filename); })
        .sort(function (left, right) {
          return Number(left.match(/\d+/)[0]) - Number(right.match(/\d+/)[0]);
        });
      const products = [];
      for (const filename of filenames) {
        const html = await fs.readFile(path.join(directory, filename), "utf8");
        const match = html.match(/<div class="split detail"><img src="\.\.\/([^"]+)" alt="([^"]+)"/i);
        if (!match) continue;
        products.push({
          id: filename.slice(0, -5),
          name: match[2].trim(),
          image: "/" + match[1]
        });
      }
      return products;
    })().catch(function (error) {
      productCatalogPromise = undefined;
      throw error;
    });
  }
  return productCatalogPromise;
}

function validateReviewBody(body, products) {
  const customerName = typeof body.customer_name === "string" ? body.customer_name.trim() : "";
  const customerCity = typeof body.customer_city === "string" ? body.customer_city.trim() : "";
  const reviewText = typeof body.review_text === "string" ? body.review_text.trim() : "";
  const rating = Number(body.rating);
  const status = body.status;
  const relatedProductId = typeof body.related_product_id === "string" && body.related_product_id
    ? body.related_product_id
    : null;
  const featured = body.is_featured === "true" || body.is_featured === true;
  if (!customerName || customerName.length > 120 || customerCity.length > 160 ||
      !reviewText || reviewText.length > 4000) {
    return { error: "Enter a customer name (up to 120 characters), optional city, and review text (up to 4,000 characters)." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Choose a star rating from 1 to 5." };
  }
  if (status !== "draft" && status !== "published") {
    return { error: "Choose Draft or Published status." };
  }
  if (body.is_featured !== "true" && body.is_featured !== "false" &&
      body.is_featured !== true && body.is_featured !== false) {
    return { error: "Choose whether this review is featured." };
  }
  if (relatedProductId && !products.some(function (product) { return product.id === relatedProductId; })) {
    return { error: "Choose a product from the catalog or leave it blank." };
  }
  return {
    value: {
      customerName: customerName,
      customerCity: customerCity || null,
      reviewText: reviewText,
      rating: rating,
      status: status,
      relatedProductId: relatedProductId,
      isFeatured: featured ? 1 : 0
    }
  };
}

function reviewResponse(row, products) {
  const product = products.find(function (item) { return item.id === row.relatedProductId; });
  return {
    id: String(row.id),
    customerName: row.customerName,
    customerImage: row.customerImage,
    customerCity: row.customerCity,
    reviewText: row.reviewText,
    rating: Number(row.rating),
    furnitureImage: row.furnitureImage || (product && product.image) || "/photos/9.jpg",
    relatedProductId: row.relatedProductId,
    relatedProductName: product ? product.name : "",
    isFeatured: Boolean(row.isFeatured),
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function hashToken(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function otpHash(challengeHash, code) {
  return crypto.createHmac("sha256", otpPepper).update(challengeHash + ":" + code).digest("hex");
}

function equalHash(left, right) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function requestCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) {
      try {
        return decodeURIComponent(part.slice(separator + 1).trim());
      } catch (error) {
        return "";
      }
    }
  }
  return "";
}

function setSessionCookie(res, token) {
  const parts = [
    sessionCookie + "=" + encodeURIComponent(token),
    "Path=/",
    "HttpOnly",
    "SameSite=Strict"
  ];
  if (production) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(res) {
  const parts = [
    sessionCookie + "=",
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0"
  ];
  if (production) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function validEmail(value) {
  return typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function normalizeEmail(value) {
  return value.trim().toLowerCase();
}

function passwordValid(value) {
  return typeof value === "string" && value.length >= 12 && value.length <= 128;
}

function sameOrigin(req, res, next) {
  if (req.get("origin") !== siteOrigin) {
    return res.status(403).json({ error: "Request could not be verified." });
  }
  next();
}

async function checkRateLimit(req, key, maxAttempts, windowSeconds, identity) {
  const bucketInputs = [key + ":ip:" + req.ip];
  if (identity) bucketInputs.push(key + ":identity:" + identity);
  const cutoff = "DATE_SUB(UTC_TIMESTAMP(3), INTERVAL " + windowSeconds + " SECOND)";
  for (const bucketInput of bucketInputs) {
    const bucketHash = crypto.createHmac("sha256", sessionSecret)
      .update(bucketInput)
      .digest("hex");
    await pool.execute(
      "INSERT INTO mwf_auth_rate_limits (bucket_hash, window_started_at, attempts) " +
      "VALUES (?, UTC_TIMESTAMP(3), 1) " +
      "ON DUPLICATE KEY UPDATE " +
      "attempts = IF(window_started_at <= " + cutoff + ", 1, LEAST(attempts + 1, " + (maxAttempts + 1) + ")), " +
      "window_started_at = IF(window_started_at <= " + cutoff + ", UTC_TIMESTAMP(3), window_started_at)",
      [bucketHash]
    );
    const [rows] = await pool.execute(
      "SELECT attempts FROM mwf_auth_rate_limits WHERE bucket_hash = ?",
      [bucketHash]
    );
    if (Number(rows[0].attempts) > maxAttempts) return false;
  }
  return true;
}

async function requireSession(req, res, next) {
  try {
    const token = requestCookie(req, sessionCookie);
    if (!token || token.length > 200) return unauthenticated(req, res);
    const [rows] = await pool.execute(
      "SELECT owner.id, owner.email " +
      "FROM mwf_auth_sessions AS session " +
      "JOIN mwf_admin_owners AS owner ON owner.id = session.owner_id " +
      "WHERE session.session_hash = ? AND session.expires_at > UTC_TIMESTAMP(3) AND owner.is_active = 1",
      [hashToken(token)]
    );
    if (!rows.length) return unauthenticated(req, res);
    req.owner = rows[0];
    next();
  } catch (error) {
    next(error);
  }
}

function unauthenticated(req, res) {
  if (req.path.startsWith("/api/")) {
    return res.status(401).json({ error: "Authentication required." });
  }
  res.redirect(302, "/login.html");
}

function sendPublicFile(res, filename) {
  res.sendFile(path.join(root, filename));
}

app.get("/login", function (req, res) {
  res.redirect(302, "/login.html");
});
app.get("/login.html", function (req, res) {
  sendLogin(res);
});
app.get("/login.css", function (req, res) {
  sendPublicFile(res, "login.css");
});
app.get("/login.js", function (req, res) {
  sendPublicFile(res, "login.js");
});
app.get(["/admin/login", "/admin/login.html"], function (req, res) {
  res.redirect(302, "/login.html");
});

["pages/about.html", "categories.html", "pages/contact.html", "products.html",
  "style.css", "site.js", "site-common.css", "logo.svg"].forEach(function (filename) {
  app.get("/" + filename, function (req, res) {
    sendPublicFile(res, filename);
  });
});

app.use("/photos", express.static(path.join(root, "photos"), {
  dotfiles: "deny",
  fallthrough: false,
  index: false,
  maxAge: production ? "1d" : 0
}));

app.get("/items/:itemFile", function (req, res, next) {
  if (!/^item\d+\.html$/.test(req.params.itemFile)) return res.sendStatus(404);
  res.sendFile(path.join(root, "items", req.params.itemFile), function (error) {
    if (error) next(error);
  });
});

app.post("/api/auth/login", sameOrigin, asyncRoute(async function (req, res) {
  const email = normalizeEmail(typeof req.body.email === "string" ? req.body.email : "");
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!await checkRateLimit(req, "login", 10, 15 * 60, validEmail(email) ? email : "")) {
    res.set("Retry-After", "900");
    return res.status(429).json({ error: "Too many attempts. Please wait and try again." });
  }

  const [rows] = validEmail(email)
    ? await pool.execute(
      "SELECT id, email, password_hash FROM mwf_admin_owners WHERE email = ? AND is_active = 1 LIMIT 1",
      [email]
    )
    : [[]];
  const owner = rows[0];
  let valid = false;
  try {
    valid = await argon2.verify(owner ? owner.password_hash : fallbackOwnerHash, password.length <= 128 ? password : "");
  } catch (error) {
    valid = false;
  }
  if (!owner || !valid) {
    return res.status(401).json({ error: "Invalid email or password. Please try again." });
  }

  const token = crypto.randomBytes(32).toString("base64url");
  await pool.execute(
    "INSERT INTO mwf_auth_sessions (session_hash, owner_id, expires_at) " +
    "VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))",
    [hashToken(token), owner.id, sessionDuration]
  );
  await pool.execute(
    "UPDATE mwf_admin_owners SET last_login_at = UTC_TIMESTAMP(3) WHERE id = ?",
    [owner.id]
  );
  setSessionCookie(res, token);
  res.json({ ok: true });
}));

app.get("/api/auth/session", requireSession, function (req, res) {
  res.set("Cache-Control", "no-store");
  res.json({ authenticated: true, owner: { email: req.owner.email } });
});

app.post("/api/auth/logout", sameOrigin, asyncRoute(async function (req, res) {
  const token = requestCookie(req, sessionCookie);
  if (token) {
    await pool.execute(
      "DELETE FROM mwf_auth_sessions WHERE session_hash = ?",
      [hashToken(token)]
    );
  }
  clearSessionCookie(res);
  res.json({ ok: true });
}));

app.post("/api/auth/forgot-password", sameOrigin, asyncRoute(async function (req, res) {
  if (!mailer) {
    return res.status(503).json({ error: "Password recovery email is not configured." });
  }

  const email = normalizeEmail(typeof req.body.email === "string" ? req.body.email : "");
  if (!await checkRateLimit(req, "forgot-password", 4, 30 * 60, validEmail(email) ? email : "")) {
    res.set("Retry-After", "1800");
    return res.status(429).json({ error: "Too many requests. Please try again later." });
  }

  if (!validEmail(email)) return res.status(400).json({ error: "Enter a valid email address." });

  const challenge = crypto.randomBytes(32).toString("base64url");
  const challengeHash = hashToken(challenge);
  const [owners] = await pool.execute(
    "SELECT id, email FROM mwf_admin_owners WHERE email = ? AND is_active = 1 LIMIT 1",
    [email]
  );

  if (owners.length) {
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    await pool.execute(
      "DELETE FROM mwf_password_resets WHERE owner_id = ?",
      [owners[0].id]
    );
    await pool.execute(
      "INSERT INTO mwf_password_resets (challenge_hash, owner_id, otp_hash, expires_at) " +
      "VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))",
      [challengeHash, owners[0].id, otpHash(challengeHash, code), otpDurationSeconds]
    );
    try {
      await mailer.sendMail({
        from: process.env.SMTP_FROM,
        to: owners[0].email,
        subject: "Your Morning Woods password reset code",
        text: "Your verification code is " + code + ". It expires in 10 minutes. If you did not request this, you can ignore this email.",
        disableFileAccess: true,
        disableUrlAccess: true
      });
    } catch (error) {
      console.error("Password reset email could not be sent.", error);
      await pool.execute(
        "DELETE FROM mwf_password_resets WHERE challenge_hash = ?",
        [challengeHash]
      );
      return res.status(503).json({ error: "Password reset is temporarily unavailable. Please try again later." });
    }
  }

  res.set("Cache-Control", "no-store");
  res.json({
    challengeId: challenge,
    expiresIn: otpDurationSeconds,
    message: "If the address belongs to an active owner account, a verification code has been sent."
  });
}));

app.post("/api/auth/verify-otp", sameOrigin, asyncRoute(async function (req, res) {
  if (!await checkRateLimit(req, "verify-otp", 10, 15 * 60)) {
    res.set("Retry-After", "900");
    return res.status(429).json({ error: "Too many attempts. Please wait and try again." });
  }

  const challenge = typeof req.body.challengeId === "string" ? req.body.challengeId : "";
  const code = typeof req.body.code === "string" ? req.body.code : "";
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(challenge) || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: "The verification code is invalid or expired." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const challengeHash = hashToken(challenge);
    const [rows] = await connection.execute(
      "SELECT otp_hash, attempts FROM mwf_password_resets " +
      "WHERE challenge_hash = ? AND used_at IS NULL AND expires_at > UTC_TIMESTAMP(3) FOR UPDATE",
      [challengeHash]
    );
    if (!rows.length || Number(rows[0].attempts) >= 6) {
      await connection.rollback();
      return res.status(400).json({ error: "The verification code is invalid or expired." });
    }

    const candidate = otpHash(challengeHash, code);
    if (!equalHash(candidate, rows[0].otp_hash)) {
      await connection.execute(
        "UPDATE mwf_password_resets SET attempts = attempts + 1 WHERE challenge_hash = ?",
        [challengeHash]
      );
      await connection.commit();
      return res.status(400).json({ error: "The verification code is invalid or expired." });
    }

    const resetToken = crypto.randomBytes(32).toString("base64url");
    await connection.execute(
      "UPDATE mwf_password_resets SET used_at = UTC_TIMESTAMP(3), reset_token_hash = ?, " +
      "reset_expires_at = DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND) WHERE challenge_hash = ?",
      [hashToken(resetToken), resetDurationSeconds, challengeHash]
    );
    await connection.commit();
    res.set("Cache-Control", "no-store");
    res.json({ resetToken, expiresIn: resetDurationSeconds });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.post("/api/auth/reset-password", sameOrigin, asyncRoute(async function (req, res) {
  if (!await checkRateLimit(req, "reset-password", 6, 30 * 60)) {
    res.set("Retry-After", "1800");
    return res.status(429).json({ error: "Too many attempts. Please try again later." });
  }

  const resetToken = typeof req.body.resetToken === "string" ? req.body.resetToken : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const confirmation = typeof req.body.confirmPassword === "string" ? req.body.confirmPassword : "";
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(resetToken)) {
    return res.status(400).json({ error: "The reset session is invalid or expired. Request a new code." });
  }
  if (!passwordValid(password)) {
    return res.status(400).json({ error: "Use a password between 12 and 128 characters." });
  }
  if (password !== confirmation) {
    return res.status(400).json({ error: "The passwords do not match." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const tokenHash = hashToken(resetToken);
    const [rows] = await connection.execute(
      "SELECT owner_id FROM mwf_password_resets WHERE reset_token_hash = ? " +
      "AND used_at IS NOT NULL AND reset_expires_at > UTC_TIMESTAMP(3) FOR UPDATE",
      [tokenHash]
    );
    if (!rows.length) {
      await connection.rollback();
      return res.status(400).json({ error: "The reset session is invalid or expired. Request a new code." });
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1
    });
    await connection.execute(
      "UPDATE mwf_admin_owners SET password_hash = ?, password_changed_at = UTC_TIMESTAMP(3) WHERE id = ?",
      [passwordHash, rows[0].owner_id]
    );
    await connection.execute(
      "DELETE FROM mwf_auth_sessions WHERE owner_id = ?",
      [rows[0].owner_id]
    );
    await connection.execute(
      "DELETE FROM mwf_password_resets WHERE owner_id = ?",
      [rows[0].owner_id]
    );
    await connection.commit();
    clearSessionCookie(res);
    res.set("Cache-Control", "no-store");
    res.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.get("/api/reviews", asyncRoute(async function (req, res) {
  const products = await getProductCatalog();
  const [rows] = await pool.execute(
    "SELECT id, customer_name AS customerName, customer_image AS customerImage, " +
    "customer_city AS customerCity, review_text AS reviewText, rating, " +
    "furniture_image AS furnitureImage, related_product_id AS relatedProductId, " +
    "is_featured AS isFeatured, status, created_at AS createdAt, updated_at AS updatedAt " +
    "FROM mwf_customer_reviews WHERE status = 'published' " +
    "ORDER BY is_featured DESC, created_at DESC"
  );
  res.json({ reviews: rows.map(function (row) { return reviewResponse(row, products); }) });
}));

app.get("/api/admin/reviews/products", requireSession, asyncRoute(async function (req, res) {
  res.json({ products: await getProductCatalog() });
}));

app.get("/api/admin/reviews/stats", requireSession, asyncRoute(async function (req, res) {
  const [rows] = await pool.execute(
    "SELECT COUNT(*) AS totalCount, " +
    "COALESCE(SUM(status = 'published'), 0) AS publishedCount " +
    "FROM mwf_customer_reviews"
  );
  res.json({
    totalCount: Number(rows[0].totalCount),
    publishedCount: Number(rows[0].publishedCount)
  });
}));

app.get("/api/admin/reviews", requireSession, asyncRoute(async function (req, res) {
  const filters = [];
  const values = [];
  if (req.query.q !== undefined &&
      (typeof req.query.q !== "string" || req.query.q.length > 120)) {
    return res.status(400).json({ error: "Search text must be 120 characters or fewer." });
  }
  if (req.query.status !== undefined && req.query.status !== "" &&
      req.query.status !== "draft" && req.query.status !== "published") {
    return res.status(400).json({ error: "Choose All, Draft, or Published status." });
  }
  if (req.query.rating !== undefined && req.query.rating !== "" &&
      (typeof req.query.rating !== "string" || !/^[1-5]$/.test(req.query.rating))) {
    return res.status(400).json({ error: "Choose a rating from 1 to 5." });
  }
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const status = req.query.status;
  const rating = req.query.rating;
  if (query) {
    filters.push("(customer_name LIKE ? OR customer_city LIKE ? OR review_text LIKE ?)");
    values.push("%" + query + "%", "%" + query + "%", "%" + query + "%");
  }
  if (status === "draft" || status === "published") {
    filters.push("status = ?");
    values.push(status);
  }
  if (typeof rating === "string" && /^[1-5]$/.test(rating)) {
    filters.push("rating = ?");
    values.push(Number(rating));
  }
  const where = filters.length ? " WHERE " + filters.join(" AND ") : "";
  const [rows] = await pool.execute(
    "SELECT id, customer_name AS customerName, customer_image AS customerImage, " +
    "customer_city AS customerCity, review_text AS reviewText, rating, " +
    "furniture_image AS furnitureImage, related_product_id AS relatedProductId, " +
    "is_featured AS isFeatured, status, created_at AS createdAt, updated_at AS updatedAt " +
    "FROM mwf_customer_reviews" + where +
    " ORDER BY is_featured DESC, created_at DESC",
    values
  );
  const products = await getProductCatalog();
  res.json({ reviews: rows.map(function (row) { return reviewResponse(row, products); }) });
}));

app.post("/api/admin/reviews", sameOrigin, requireSession, receiveReviewImages, asyncRoute(async function (req, res) {
  const products = await getProductCatalog();
  const validated = validateReviewBody(req.body || {}, products);
  if (validated.error) return res.status(400).json({ error: validated.error });
  const uploaded = await saveReviewImages(req.files);
  const review = validated.value;
  try {
    const [result] = await pool.execute(
      "INSERT INTO mwf_customer_reviews " +
      "(customer_name, customer_image, customer_city, review_text, rating, furniture_image, " +
      "related_product_id, is_featured, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        review.customerName, uploaded.images.customerImage || null, review.customerCity,
        review.reviewText, review.rating, uploaded.images.furnitureImage || null,
        review.relatedProductId, review.isFeatured, review.status
      ]
    );
    const [rows] = await pool.execute(
      "SELECT id, customer_name AS customerName, customer_image AS customerImage, " +
      "customer_city AS customerCity, review_text AS reviewText, rating, " +
      "furniture_image AS furnitureImage, related_product_id AS relatedProductId, " +
      "is_featured AS isFeatured, status, created_at AS createdAt, updated_at AS updatedAt " +
      "FROM mwf_customer_reviews WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json({ review: reviewResponse(rows[0], products) });
  } catch (error) {
    await Promise.all(uploaded.paths.map(function (filePath) {
      return fs.unlink(filePath).catch(function (unlinkError) {
        if (unlinkError.code !== "ENOENT") throw unlinkError;
      });
    }));
    throw error;
  }
}));

app.put("/api/admin/reviews/:id", sameOrigin, requireSession, receiveReviewImages, asyncRoute(async function (req, res) {
  const id = req.params.id;
  if (!/^[1-9]\d{0,18}$/.test(id)) return res.status(400).json({ error: "Review not found." });
  const products = await getProductCatalog();
  const validated = validateReviewBody(req.body || {}, products);
  if (validated.error) return res.status(400).json({ error: validated.error });
  const [existingRows] = await pool.execute(
    "SELECT id, customer_image AS customerImage, furniture_image AS furnitureImage " +
    "FROM mwf_customer_reviews WHERE id = ?",
    [id]
  );
  if (!existingRows.length) return res.status(404).json({ error: "Review not found." });
  const uploaded = await saveReviewImages(req.files);
  const review = validated.value;
  try {
    await pool.execute(
      "UPDATE mwf_customer_reviews SET customer_name = ?, customer_image = ?, customer_city = ?, " +
      "review_text = ?, rating = ?, furniture_image = ?, related_product_id = ?, " +
      "is_featured = ?, status = ? WHERE id = ?",
      [
        review.customerName,
        uploaded.images.customerImage || existingRows[0].customerImage,
        review.customerCity,
        review.reviewText,
        review.rating,
        uploaded.images.furnitureImage || existingRows[0].furnitureImage,
        review.relatedProductId,
        review.isFeatured,
        review.status,
        id
      ]
    );
    const [rows] = await pool.execute(
      "SELECT id, customer_name AS customerName, customer_image AS customerImage, " +
      "customer_city AS customerCity, review_text AS reviewText, rating, " +
      "furniture_image AS furnitureImage, related_product_id AS relatedProductId, " +
      "is_featured AS isFeatured, status, created_at AS createdAt, updated_at AS updatedAt " +
      "FROM mwf_customer_reviews WHERE id = ?",
      [id]
    );
    res.json({ review: reviewResponse(rows[0], products) });
  } catch (error) {
    await Promise.all(uploaded.paths.map(function (filePath) {
      return fs.unlink(filePath).catch(function (unlinkError) {
        if (unlinkError.code !== "ENOENT") throw unlinkError;
      });
    }));
    throw error;
  }
}));

app.delete("/api/admin/reviews/:id", sameOrigin, requireSession, asyncRoute(async function (req, res) {
  const id = req.params.id;
  if (!/^[1-9]\d{0,18}$/.test(id)) return res.status(400).json({ error: "Review not found." });
  const [result] = await pool.execute("DELETE FROM mwf_customer_reviews WHERE id = ?", [id]);
  if (!result.affectedRows) return res.status(404).json({ error: "Review not found." });
  res.json({ ok: true });
}));

app.use("/review-media", express.static(reviewUploadDirectory, {
  dotfiles: "deny",
  fallthrough: false,
  index: false,
  maxAge: production ? "1d" : 0
}));

app.use(["/dashboard", "/dashboard.html", "/admin"], requireSession);

async function sendHome(req, res, next) {
  try {
    let html = await fs.readFile(path.join(root, "index.html"), "utf8");
    const reviewStart = html.indexOf('<section><input class="sr" type="radio" name="review"');
    const followingSection = html.indexOf("<section><h2>Inside Morning Woods", reviewStart);
    const reviewEnd = followingSection < 0 ? -1 : html.lastIndexOf("</section>", followingSection);
    if (reviewStart < 0 || reviewEnd < reviewStart) {
      throw new Error("Homepage review section could not be located.");
    }
    const reviewMarkup = [
      '<section class="mw-reviews" id="customer-reviews" aria-labelledby="mw-reviews-title">',
      '<div class="mw-reviews__image-panel"><img id="mw-review-image" alt="" loading="lazy">',
      '<div class="mw-reviews__piece"><span id="mw-review-product-label">Customer story</span>',
      '<strong id="mw-review-product-name"></strong></div></div>',
      '<div class="mw-reviews__content"><p class="mw-reviews__eyebrow" id="mw-reviews-title">What our customers say</p>',
      '<div class="mw-reviews__rating" id="mw-review-rating" aria-label="Rating"></div>',
      '<blockquote id="mw-review-quote" aria-live="polite">Loading customer stories…</blockquote>',
      '<div class="mw-reviews__customer"><span class="mw-reviews__avatar" id="mw-review-avatar" aria-hidden="true"></span>',
      '<img id="mw-review-customer-image" alt="" hidden><div><strong id="mw-review-customer-name"></strong>',
      '<span id="mw-review-customer-city"></span></div></div>',
      '<div class="mw-reviews__navigation"><button type="button" id="mw-review-prev" aria-label="Previous review" disabled>←</button>',
      '<span><b id="mw-review-current">—</b> / <span id="mw-review-total">—</span></span>',
      '<button type="button" id="mw-review-next" aria-label="Next review" disabled>→</button></div>',
      '</div></section>'
    ].join("");
    html = html.slice(0, reviewStart) + reviewMarkup + html.slice(reviewEnd + "</section>".length);
    const legacyAdminReviewsStart = html.indexOf('<div class="route" id="admin5">');
    const legacyAdminMediaStart = html.indexOf('<div class="route" id="admin6">', legacyAdminReviewsStart);
    if (legacyAdminReviewsStart < 0 || legacyAdminMediaStart < 0) {
      throw new Error("Legacy embedded review route could not be located.");
    }
    const legacyAdminReviews = [
      '<div class="route" id="admin5"><main class="mw-review-admin-redirect">',
      '<h2>Review management has moved</h2>',
      '<p>Manage customer reviews from the protected owner dashboard.</p>',
      '<a class="btn" href="/dashboard.html#module-reviews">Open Reviews dashboard ↗</a>',
      '</main></div>'
    ].join("");
    html = html.slice(0, legacyAdminReviewsStart) + legacyAdminReviews + html.slice(legacyAdminMediaStart);
    html = html.replace("</head>", '<link rel="stylesheet" href="/reviews.css"></head>');
    html = html.replace("</body>", '<script src="/reviews.js"></script></body>');
    res.type("html").set("Cache-Control", "no-store").send(html);
  } catch (error) {
    next(error);
  }
}

async function sendDashboard(req, res, next) {
  try {
    let html = await fs.readFile(path.join(root, "dashboard.html"), "utf8");
    const legacyGuard = "document.addEventListener('DOMContentLoaded', function() { const isLoggedIn = localStorage.getItem('adminLoggedIn'); if(!isLoggedIn) { showLoginPage(); } else { initDashboard(); } });";
    const secureGuard = "document.addEventListener('DOMContentLoaded', function() { fetch('/api/auth/session', { credentials: 'same-origin' }).then(function(response) { if (!response.ok) { window.location.replace('/login.html'); return; } initDashboard(); }).catch(function() { window.location.replace('/login.html'); }); });";
    if (!html.includes(legacyGuard)) {
      throw new Error("Dashboard contains an unexpected legacy login guard.");
    }
    html = html.replace(legacyGuard, secureGuard);
    const legacyReviewStats = "totalReviews: 8, publishedReviews: 6";
    if (!html.includes(legacyReviewStats)) {
      throw new Error("Dashboard review statistics could not be located.");
    }
    html = html.replace(legacyReviewStats, "totalReviews: 0, publishedReviews: 0");
    const oldReviewsScript = html.indexOf("// Reviews data");
    const mediaScript = html.indexOf("// === Media Module ====", oldReviewsScript);
    if (oldReviewsScript < 0 || mediaScript < 0) {
      throw new Error("Dashboard review module could not be located.");
    }
    html = html.slice(0, oldReviewsScript) +
      "// Review administration is loaded from /reviews-admin.js. " + html.slice(mediaScript);
    const reviewsStart = html.indexOf("<!---- Module: Reviews ---->");
    const reviewsEnd = html.indexOf("<!---- Module: Media ---->", reviewsStart);
    if (reviewsStart < 0 || reviewsEnd < 0) {
      throw new Error("Dashboard review module could not be located.");
    }
    const reviewModule = [
      '<section id="module-reviews" class="admin-module">',
      '<div class="mw-review-admin"><div class="mw-review-admin__heading"><div>',
      '<p class="mw-review-admin__eyebrow">Customer stories</p><h2>Reviews</h2>',
      '<p>Manage the reviews shown on the public homepage.</p></div>',
      '<button type="button" class="btn" id="mw-review-add">＋ Add review</button></div>',
      '<div class="mw-review-admin__filters"><label>Search<input id="mw-review-search" type="search" maxlength="120" placeholder="Name, city, or review"></label>',
      '<label>Rating<select id="mw-review-rating-filter"><option value="">All ratings</option>',
      '<option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option>',
      '<option value="2">2 stars</option><option value="1">1 star</option></select></label>',
      '<label>Status<select id="mw-review-status-filter"><option value="">All statuses</option>',
      '<option value="published">Published</option><option value="draft">Draft</option></select></label></div>',
      '<p class="mw-review-admin__message" id="mw-review-message" role="status" aria-live="polite"></p>',
      '<div class="mw-review-admin__table-wrap"><table><thead><tr><th>Customer</th><th>Review</th>',
      '<th>Rating</th><th>Featured</th><th>Status</th><th>Actions</th></tr></thead>',
      '<tbody id="mw-review-rows"><tr><td colspan="6">Loading reviews…</td></tr></tbody></table></div>',
      '<form class="mw-review-admin__editor" id="mw-review-editor" hidden enctype="multipart/form-data">',
      '<div class="mw-review-admin__editor-heading"><h3 id="mw-review-editor-title">Add review</h3>',
      '<button type="button" id="mw-review-cancel" aria-label="Close editor">×</button></div>',
      '<input type="hidden" name="id"><div class="mw-review-admin__form-grid">',
      '<label>Customer name<input name="customer_name" maxlength="120" required></label>',
      '<label>City or location<input name="customer_city" maxlength="160"></label>',
      '<label>Star rating<select name="rating" required><option value="5">5 stars</option><option value="4">4 stars</option>',
      '<option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label>',
      '<label>Related product<select name="related_product_id"><option value="">No related product</option></select></label>',
      '<label class="mw-review-admin__wide">Review description<textarea name="review_text" maxlength="4000" required></textarea></label>',
      '<label>Customer profile image<input name="customer_image" type="file" accept="image/jpeg,image/png,image/webp"><small>JPEG, PNG, or WebP; up to 5 MB.</small></label>',
      '<label>Furniture or project image<input name="furniture_image" type="file" accept="image/jpeg,image/png,image/webp"><small>JPEG, PNG, or WebP; up to 5 MB.</small></label>',
      '<label class="mw-review-admin__check"><input name="is_featured" type="checkbox"> Featured review</label>',
      '<label>Publication status<select name="status"><option value="draft">Draft</option><option value="published">Published</option></select></label>',
      '</div><div class="mw-review-admin__actions"><button type="submit" class="btn" id="mw-review-save">Save review</button>',
      '<button type="button" id="mw-review-dismiss">Cancel</button></div></form></div></section>'
    ].join("");
    html = html.slice(0, reviewsStart) + reviewModule + html.slice(reviewsEnd);
    html = html.replace("if(localStorage.getItem('adminLoggedIn')) { initDashboard(); }", "");
    html = html.replace("<body>", '<body><link rel="stylesheet" href="/reviews-admin.css">');
    html = html.replace("</body>", '<script src="/reviews-admin.js"></script><script src="/admin-dashboard-auth.js"></script></body>');
    res.type("html").set("Cache-Control", "no-store").send(html);
  } catch (error) {
    next(error);
  }
}

app.get("/", sendHome);
app.get("/index.html", sendHome);
app.get(["/reviews.css", "/reviews.js", "/reviews-admin.css", "/reviews-admin.js"], function (req, res) {
  sendPublicFile(res, path.basename(req.path));
});
app.get(["/dashboard", "/dashboard.html", "/admin/dashboard"], sendDashboard);
app.get("/admin-dashboard-auth.js", function (req, res) {
  sendPublicFile(res, "admin-dashboard-auth.js");
});
app.get("/admin", function (req, res) {
  res.redirect(302, "/admin/dashboard");
});
app.get("/admin/:filename", function (req, res, next) {
  const filename = req.params.filename;
  if (!/^(?:admin\d+\.html|contact-settings\.js)$/.test(filename)) {
    return res.sendStatus(404);
  }
  res.sendFile(path.join(root, "admin", filename), function (error) {
    if (error) next(error);
  });
});

app.use(function (req, res) {
  res.status(404).send("Not found");
});

app.use(function (error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error && error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid request." });
  }
  if (error && error.status === 404) return res.status(404).send("Not found");
  if (error && (error.status === 400 || error.status === 413)) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error("Request failed.", error);
  res.status(500).json({ error: "The service is temporarily unavailable." });
});

async function start() {
  await pool.query("SELECT 1");
  fallbackOwnerHash = await argon2.hash(crypto.randomBytes(32).toString("base64"), {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1
  });
  await pool.query(
    "DELETE FROM mwf_password_resets WHERE expires_at < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 DAY)"
  );
  await pool.query(
    "DELETE FROM mwf_auth_sessions WHERE expires_at < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 DAY)"
  );
  await pool.query(
    "DELETE FROM mwf_auth_rate_limits WHERE window_started_at < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 DAY)"
  );
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
  }
  const server = app.listen(port, function () {
    console.log("Morning Woods website server listening on port " + port);
  });

  async function shutdown() {
    server.close(async function () {
      await pool.end();
      process.exit(0);
    });
  }
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch(async function (error) {
  console.error("Morning Woods server could not start.", error);
  await pool.end().catch(function () {});
  process.exitCode = 1;
});
