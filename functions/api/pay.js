import { setup, getReg, saveReg, body, clean, send } from "../../lib/db.js";

export async function onRequestPost({ request, env }) {
  try {
    await setup(env);
    const b = await body(request);
    const r = await getReg(env, clean(b.id, 20));
    if (!r || r.token !== clean(b.token, 40)) return send(404, { error: "Registration not found." });
    if (b.method === "now") {
      const ref = clean(b.ref, 80);
      if (!ref) return send(400, { error: "Add the transfer reference or sender name." });
      r.payChoice = "Transfer"; r.ref = ref;
    } else if (b.method === "site") {
      r.payChoice = "On site"; r.ref = "";
    } else return send(400, { error: "Choose how to pay." });
    await saveReg(env, r);
    return send(200, { reg: r });
  } catch (e) {
    return send(500, { error: e.message });
  }
}
