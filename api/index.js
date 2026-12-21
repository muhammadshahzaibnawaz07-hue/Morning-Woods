"use strict";

module.exports = async function handler(req, res) {
  try {
    const application = require("../server");
    await application.ready();
    return application.app(req, res);
  } catch (error) {
    console.error("Application initialization failed:", error.message);
    if (!res.headersSent) {
      res.status(503).json({ error: "The backend is unavailable. Check the deployment settings and database." });
    }
  }
};
