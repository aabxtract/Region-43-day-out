const { getReg, saveReg, allRegs, isAdmin, body, clean, send } = require("./_db");

module.exports = async (req, res) => {
  try {
    if (!isAdmin(req)) return send(res, 401, { error: "Wrong admin password." });
    if (req.method === "GET") {
      const regs = (await allRegs()).map(({ token, ...r }) => r);
      regs.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return send(res, 200, { regs });
    }
    if (req.method === "POST") {
      const b = body(req);
      const r = await getReg(clean(b.id, 20));
      if (!r) return send(res, 404, { error: "Registration not found." });
      if (b.action === "paid") { r.paid = true; r.paidAt = new Date().toISOString(); }
      else if (b.action === "unpaid") { r.paid = false; r.paidAt = ""; }
      else if (b.action === "checkin") r.checkedIn = true;
      else if (b.action === "uncheckin") r.checkedIn = false;
      else return send(res, 400, { error: "Unknown action." });
      await saveReg(r);
      const { token, ...out } = r;
      return send(res, 200, { reg: out });
    }
    send(res, 405, { error: "Method not allowed" });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
};
