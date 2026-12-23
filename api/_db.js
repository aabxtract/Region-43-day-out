// Tiny Upstash Redis REST client (no dependencies).
// Add Upstash Redis to the Vercel project (Storage tab); Vercel sets these env vars for you.
const crypto = require("crypto");

function cfg() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Database is not connected: set KV_REST_API_URL and KV_REST_API_TOKEN (add Upstash Redis in Vercel Storage).");
  return { url: url.replace(/\/$/, ""), token };
}

async function cmd(...args) {
  const { url, token } = cfg();
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis error ${r.status}`);
  return j.result;
}

async function getReg(id) {
  const raw = await cmd("GET", `reg:${id}`);
  return raw ? JSON.parse(raw) : null;
}
async function saveReg(r) {
  await cmd("SET", `reg:${r.id}`, JSON.stringify(r));
  await cmd("SADD", "regs", r.id);
}
async function allRegs() {
  const ids = (await cmd("SMEMBERS", "regs")) || [];
  if (!ids.length) return [];
  const raws = await cmd("MGET", ...ids.map((i) => `reg:${i}`));
  return raws.filter(Boolean).map((x) => JSON.parse(x));
}

function isAdmin(req) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) throw new Error("ADMIN_PASSWORD is not set in Vercel environment variables.");
  const given = String(req.headers["x-admin-key"] || "");
  const a = Buffer.from(given), b = Buffer.from(pass);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch { return {}; }
}

function clean(v, max = 120) {
  return String(v == null ? "" : v).trim().slice(0, max);
}

const FAMILIES = [
  { name: "Bethlehem", color: "#d1132a", wear: "Red" },
  { name: "Nazareth", color: "#1f7a3d", wear: "Green" },
  { name: "Star of the East", color: "#c98a00", wear: "Gold or yellow" },
  { name: "Shepherds", color: "#2b5bb5", wear: "Blue" },
  { name: "Wise Men", color: "#6b2fa6", wear: "Purple" },
  { name: "Emmanuel", color: "#111111", wear: "White" },
];

function send(res, code, data) {
  res.setHeader("Cache-Control", "no-store");
  res.status(code).json(data);
}

module.exports = { cmd, getReg, saveReg, allRegs, isAdmin, body, clean, FAMILIES, send, crypto };
