// Cloudflare D1 helpers for Pages Functions.
// Bind your D1 database to the Pages project with the variable name DB,
// and add ADMIN_PASSWORD as an encrypted environment variable.

export const FAMILIES = [
  { name: "The Overcomers", color: "#ffffff", wear: "White" },
  { name: "The Redeemed", color: "#d1132a", wear: "Red" },
  { name: "The Anointed", color: "#6b2fa6", wear: "Purple" },
  { name: "The Witnesses", color: "#2b5bb5", wear: "Blue" },
  { name: "The Light Bearers", color: "#ffcf3f", wear: "Yellow" },
];

export function db(env) {
  if (!env.DB) throw new Error("Database is not connected: bind a D1 database to this Pages project with the variable name DB.");
  return env.DB;
}

let ready = false;
export async function setup(env) {
  if (ready) return;
  const d = db(env);
  await d.batch([
    d.prepare("CREATE TABLE IF NOT EXISTS regs (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, data TEXT NOT NULL)"),
    d.prepare("CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL)"),
    d.prepare("INSERT OR IGNORE INTO counters (k, n) VALUES ('family', 0)"),
  ]);
  ready = true;
}

export async function getReg(env, id) {
  const row = await db(env).prepare("SELECT data FROM regs WHERE id = ?").bind(id).first();
  return row ? JSON.parse(row.data) : null;
}
export async function insertReg(env, r) {
  const res = await db(env).prepare("INSERT OR IGNORE INTO regs (id, created_at, data) VALUES (?, ?, ?)").bind(r.id, r.createdAt, JSON.stringify(r)).run();
  return res.meta.changes === 1;
}
export async function saveReg(env, r) {
  await db(env).prepare("UPDATE regs SET data = ? WHERE id = ?").bind(JSON.stringify(r), r.id).run();
}
export async function allRegs(env) {
  const { results } = await db(env).prepare("SELECT data FROM regs ORDER BY created_at DESC").all();
  return results.map((x) => JSON.parse(x.data));
}
export async function nextFamily(env) {
  const row = await db(env).prepare("UPDATE counters SET n = n + 1 WHERE k = 'family' RETURNING n").first();
  return FAMILIES[(row.n - 1) % FAMILIES.length];
}

export function isAdmin(request, env) {
  const pass = env.ADMIN_PASSWORD;
  if (!pass) throw new Error("ADMIN_PASSWORD is not set in the Pages project's environment variables.");
  const enc = new TextEncoder();
  const a = enc.encode(request.headers.get("x-admin-key") || ""), b = enc.encode(pass);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function body(request) {
  try { return await request.json(); } catch { return {}; }
}
export function clean(v, max = 120) {
  return String(v == null ? "" : v).trim().slice(0, max);
}
export function send(code, data) {
  return new Response(JSON.stringify(data), { status: code, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
export function randomId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "R43-GJ-" + Array.from(crypto.getRandomValues(new Uint8Array(5)), (x) => chars[x % chars.length]).join("");
}
export function randomToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, "0")).join("");
}
