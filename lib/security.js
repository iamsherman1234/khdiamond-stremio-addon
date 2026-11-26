"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

function requireSecret(value, name) {
  if (typeof value !== "string" || !/^[a-fA-F0-9]{64}$/.test(value)) throw new Error(name + " must be 32 random bytes encoded as 64 hex characters");
  return value;
}
function publicBase(value, port) {
  if (!value) return "http://127.0.0.1:" + port;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || !/^(?:\/[A-Za-z0-9_-]+)*\/?$/.test(url.pathname)) throw new Error("PUBLIC_URL must be a trusted HTTPS URL");
  return url.href.replace(/\/$/, "");
}
function isUserToken(value) { return typeof value === "string" && /^[a-f0-9]{64}$/.test(value); }
function registrationLimiter(limit = 10, intervalMs = 60000, now = Date.now) {
  let start = now(), count = 0;
  return () => { const t = now(); if (t - start >= intervalMs) { start = t; count = 0; } return ++count <= limit; };
}
function atomicPrivateJSON(file, value) {
  const temp = path.join(path.dirname(file), "." + path.basename(file) + "." + crypto.randomBytes(12).toString("hex"));
  let fd;
  try {
    fd = fs.openSync(temp, "wx", 0o600);
    fs.writeFileSync(fd, JSON.stringify(value, null, 2), "utf8");
    fs.fsyncSync(fd);
    fs.closeSync(fd); fd = undefined;
    fs.renameSync(temp, file);
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}
module.exports = { requireSecret, publicBase, isUserToken, registrationLimiter, atomicPrivateJSON };
