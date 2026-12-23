const { getReg, clean, send, isAdmin } = require("./_db");

module.exports = async (req, res) => {
  try {
    const id = clean(req.query.id, 20), t = clean(req.query.t, 40);
    const r = await getReg(id);
    let admin = false;
    try { admin = isAdmin(req); } catch { admin = false; }
    if (!r || (!admin && r.token !== t)) return send(res, 404, { error: "No registration matches this code." });
    const pub = {
      id: r.id, fullName: r.fullName, age: r.age, gender: r.gender, province: r.province, parish: r.parish,
      family: r.family, fcolor: r.fcolor, fwear: r.fwear, payChoice: r.payChoice, ref: r.ref,
      paid: r.paid, paidAt: r.paidAt, checkedIn: r.checkedIn, createdAt: r.createdAt,
    };
    if (admin) Object.assign(pub, { guardian: r.guardian, gphone: r.gphone, phone: r.phone, notes: r.notes });
    send(res, 200, { reg: pub, admin });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
};
