import { setup, getReg, saveReg, allRegs, isAdmin, body, clean, send } from "../../lib/db.js";

export async function onRequest({ request, env }) {
  try {
    if (!isAdmin(request, env)) return send(401, { error: "Wrong admin password." });
    await setup(env);
    if (request.method === "GET") {
      const regs = (await allRegs(env)).map(({ token, ...r }) => r);
      return send(200, { regs });
    }
    if (request.method === "POST") {
      const b = await body(request);
      const r = await getReg(env, clean(b.id, 20));
      if (!r) return send(404, { error: "Registration not found." });
      if (b.action === "paid") { r.paid = true; r.paidAt = new Date().toISOString(); }
      else if (b.action === "unpaid") { r.paid = false; r.paidAt = ""; }
      else if (b.action === "checkin") r.checkedIn = true;
      else if (b.action === "uncheckin") r.checkedIn = false;
      else return send(400, { error: "Unknown action." });
      await saveReg(env, r);
      const { token, ...out } = r;
      return send(200, { reg: out });
    }
    return send(405, { error: "Method not allowed" });
  } catch (e) {
    return send(500, { error: e.message });
  }
}
