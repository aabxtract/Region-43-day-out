const { getReg, saveReg, body, clean, send } = require("./_db");

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST" });
  try {
    const b = body(req);
    const r = await getReg(clean(b.id, 20));
    if (!r || r.token !== clean(b.token, 40)) return send(res, 404, { error: "Registration not found." });
    if (b.method === "now") {
      const ref = clean(b.ref, 80);
      if (!ref) return send(res, 400, { error: "Add the transfer reference or sender name." });
      r.payChoice = "Transfer"; r.ref = ref;
    } else if (b.method === "site") {
      r.payChoice = "On site"; r.ref = "";
    } else return send(res, 400, { error: "Choose how to pay." });
    await saveReg(r);
    send(res, 200, { reg: r });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
};
