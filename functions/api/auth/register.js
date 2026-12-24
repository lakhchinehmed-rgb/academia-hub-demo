import { json, fail, readJson, safeText, validEmail, sameOrigin, setSessionCookie } from "../../_lib/http.js";
import { hashPassword, createSession, publicUser, checkRateLimit } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.", 403);
  if (!env.DB) return fail("الخدمة غير مهيأة حالياً.", 503);
  try { const limit = await checkRateLimit(request, env, "register", 5, 3600); if (!limit.allowed) return fail("تم تجاوز عدد محاولات إنشاء الحساب. حاول لاحقاً.", 429); } catch { return fail("تعذر التحقق من حدود المحاولات.", 503); }
  let body;
  try { body = await readJson(request, 8000); } catch (e) { return fail(e.message); }
  const email = safeText(body.email, 254).toLowerCase();
  const displayName = safeText(body.displayName, 80);
  const password = typeof body.password === "string" ? body.password : "";
  if (!validEmail(email) || displayName.length < 2 || password.length < 12 || password.length > 128) {
    return fail("أدخل بريداً صحيحاً واسماً من حرفين على الأقل وكلمة مرور من 12 حرفاً على الأقل.");
  }
  try {
    const existing = await env.DB.prepare("SELECT id FROM users WHERE email=? LIMIT 1").bind(email).first();
    if (existing) return fail("تعذر إنشاء الحساب بهذه البيانات. تحقق من البريد الإلكتروني.", 409);
    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(password);
    await env.DB.prepare("INSERT INTO users (id,email,display_name,password_hash,role,account_status) VALUES (?,?,?,?, 'student','active')")
      .bind(id, email, displayName, passwordHash).run();
    const session = await createSession(env, id);
    return json({ user: publicUser({ id, email, displayName, role: "student" }) }, 201, {
      "set-cookie": setSessionCookie(session.token, session.maxAge)
    });
  } catch {
    return fail("تعذر إنشاء الحساب حالياً. حاول لاحقاً.", 503);
  }
}
