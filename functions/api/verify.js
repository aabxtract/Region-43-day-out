import { setup, getReg, clean, send, isAdmin } from "../../lib/db.js";

export async function onRequestGet({ request, env }) {
  try {
    await setup(env);
    const q = new URL(request.url).searchParams;
    const r = await getReg(env, clean(q.get("id"), 20));
    let admin = false;
    try { admin = isAdmin(request, env); } catch { admin = false; }
    if (!r || (!admin && r.token !== clean(q.get("t"), 40))) return send(404, { error: "No registration matches this code." });
    const pub = {
      id: r.id, fullName: r.fullName, age: r.age, gender: r.gender, province: r.province, parish: r.parish,
      family: r.family, fcolor: r.fcolor, fwear: r.fwear, payChoice: r.payChoice, ref: r.ref,
      paid: r.paid, paidAt: r.paidAt, checkedIn: r.checkedIn, createdAt: r.createdAt,
    };
    if (admin) Object.assign(pub, { guardian: r.guardian, gphone: r.gphone, phone: r.phone, notes: r.notes });
    return send(200, { reg: pub, admin });
  } catch (e) {
    return send(500, { error: e.message });
  }
}
