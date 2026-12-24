import { json, fail, readJson, safeText, validEmail, sameOrigin, setSessionCookie } from "../../_lib/http.js";
import { verifyPassword, createSession, publicUser, checkRateLimit } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.", 403);
  if (!env.DB) return fail("الخدمة غير مهيأة حالياً.", 503);
  try { const limit = await checkRateLimit(request, env, "login", 10, 600); if (!limit.allowed) return fail("محاولات كثيرة. حاول بعد قليل.", 429); } catch { return fail("تعذر التحقق من حدود المحاولات.", 503); }
  let body;
  try { body = await readJson(request, 8000); } catch (e) { return fail(e.message); }
  const email = safeText(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!validEmail(email) || !password || password.length > 128) return fail("بيانات الدخول غير صحيحة.", 400);
  try {
    const row = await env.DB.prepare("SELECT id,email,display_name,password_hash,role,account_status FROM users WHERE email=? LIMIT 1").bind(email).first();
    const valid = row ? await verifyPassword(password, row.password_hash) : false;
    if (!valid || row.account_status !== "active") return fail("البريد الإلكتروني أو كلمة المرور غير صحيحة، أو أن الحساب غير نشط.", 401);
    const session = await createSession(env, row.id);
    return json({ user: publicUser({ id: row.id, email: row.email, displayName: row.display_name, role: row.role }) }, 200, {
      "set-cookie": setSessionCookie(session.token, session.maxAge)
    });
  } catch {
    return fail("تعذر تسجيل الدخول حالياً.", 503);
  }
}
