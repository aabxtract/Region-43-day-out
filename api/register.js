const { cmd, saveReg, body, clean, FAMILIES, send, crypto } = require("./_db");

const PROVINCES = ["Osun Province 1", "Osun Province 4", "Osun Province 6", "Osun Province 10", "Osun Province 13", "Osun Province 15", "Regional Headquarters"];

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST" });
  try {
    const b = body(req);
    const r = {
      fullName: clean(b.fullName), age: parseInt(b.age, 10), gender: clean(b.gender, 10),
      phone: clean(b.phone, 20), province: clean(b.province, 40), parish: clean(b.parish),
      guardian: clean(b.guardian), gphone: clean(b.gphone, 20), notes: clean(b.notes, 300),
    };
    if (!r.fullName || !r.parish || !r.guardian || !r.gphone) return send(res, 400, { error: "Please fill in all required fields." });
    if (!(r.age >= 13 && r.age <= 19)) return send(res, 400, { error: "Age must be between 13 and 19." });
    if (!PROVINCES.includes(r.province)) return send(res, 400, { error: "Please choose a province." });
    if (!["Male", "Female"].includes(r.gender)) return send(res, 400, { error: "Please choose a gender." });

    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let id = "";
    for (let tries = 0; tries < 6; tries++) {
      id = "R43-GJ-" + Array.from(crypto.randomBytes(5), (x) => chars[x % chars.length]).join("");
      const ok = await cmd("SET", `lock:${id}`, "1", "NX");
      if (ok) break;
      id = "";
    }
    if (!id) return send(res, 500, { error: "Could not create a registration number. Try again." });

    const n = await cmd("INCR", "family-counter");
    const f = FAMILIES[(n - 1) % FAMILIES.length];
    Object.assign(r, {
      id, token: crypto.randomBytes(8).toString("hex"), createdAt: new Date().toISOString(),
      family: f.name, fcolor: f.color, fwear: f.wear,
      payChoice: "", ref: "", paid: false, paidAt: "", checkedIn: false,
    });
    await saveReg(r);
    send(res, 200, { reg: r });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
};
