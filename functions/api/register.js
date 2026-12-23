import { setup, insertReg, nextFamily, body, clean, send, randomId, randomToken } from "../../lib/db.js";

const PROVINCES = ["Osun Province 1", "Osun Province 4", "Osun Province 6", "Osun Province 10", "Osun Province 13", "Osun Province 15", "Regional Headquarters"];

export async function onRequestPost({ request, env }) {
  try {
    await setup(env);
    const b = await body(request);
    const r = {
      fullName: clean(b.fullName), age: parseInt(b.age, 10), gender: clean(b.gender, 10),
      phone: clean(b.phone, 20), province: clean(b.province, 40), parish: clean(b.parish),
      guardian: clean(b.guardian), gphone: clean(b.gphone, 20), notes: clean(b.notes, 300),
    };
    if (!r.fullName || !r.parish || !r.guardian || !r.gphone) return send(400, { error: "Please fill in all required fields." });
    if (!(r.age >= 13 && r.age <= 19)) return send(400, { error: "Age must be between 13 and 19." });
    if (!PROVINCES.includes(r.province)) return send(400, { error: "Please choose a province." });
    if (!["Male", "Female"].includes(r.gender)) return send(400, { error: "Please choose a gender." });

    const f = await nextFamily(env);
    Object.assign(r, {
      token: randomToken(), createdAt: new Date().toISOString(),
      family: f.name, fcolor: f.color, fwear: f.wear,
      payChoice: "", ref: "", paid: false, paidAt: "", checkedIn: false,
    });
    for (let tries = 0; tries < 6; tries++) {
      r.id = randomId();
      if (await insertReg(env, r)) return send(200, { reg: r });
    }
    return send(500, { error: "Could not create a registration number. Try again." });
  } catch (e) {
    return send(500, { error: e.message });
  }
}
