import { json, fail, sameOrigin, clearSessionCookie } from "../../_lib/http.js";
import { revokeSession } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.", 403);
  try { await revokeSession(request, env); } catch { /* Cookie is still cleared locally. */ }
  return json({ success: true }, 200, { "set-cookie": clearSessionCookie() });
}
