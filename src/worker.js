import * as register from "./api/register.js";
import * as pay from "./api/pay.js";
import * as verify from "./api/verify.js";
import * as admin from "./api/admin.js";
import { send } from "./db.js";

const routes = {
  "/api/register": { POST: register.onRequestPost },
  "/api/pay": { POST: pay.onRequestPost },
  "/api/verify": { GET: verify.onRequestGet },
  "/api/admin": { GET: admin.onRequest, POST: admin.onRequest },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = routes[url.pathname];
    if (route) {
      const h = route[request.method];
      return h ? h({ request, env }) : send(405, { error: "Method not allowed" });
    }
    if (url.pathname.startsWith("/api/")) return send(404, { error: "Not found" });
    return env.ASSETS.fetch(request);
  },
};
