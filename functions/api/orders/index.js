import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

const STATUSES = ["submitted","awaiting_payment","assigned","in_progress","review","completed","cancelled","rejected"];

export async function onRequestGet({ request, env }) {
  if (!env.DB) return fail("الخدمة غير مهيأة.", 503);
  try {
    const user = await getUser(request, env);
    if (!user) return fail("يلزم تسجيل الدخول.", 401);
    let rows;
    if (requireRole(user, ["admin","staff"])) {
      rows = await env.DB.prepare("SELECT id,public_code,student_id,researcher_id,service_type,title,specialty,methodology,language,brief,budget_amount,currency,requested_deadline,details_json,status,created_at,updated_at FROM orders ORDER BY created_at DESC LIMIT 200").all();
    } else if (user.role === "researcher") {
      rows = await env.DB.prepare("SELECT id,public_code,student_id,researcher_id,service_type,title,specialty,methodology,language,brief,budget_amount,currency,requested_deadline,details_json,status,created_at,updated_at FROM orders WHERE researcher_id=? ORDER BY created_at DESC LIMIT 200").bind(user.id).all();
    } else {
      rows = await env.DB.prepare("SELECT id,public_code,student_id,researcher_id,service_type,title,specialty,methodology,language,brief,budget_amount,currency,requested_deadline,details_json,status,created_at,updated_at FROM orders WHERE student_id=? ORDER BY created_at DESC LIMIT 200").bind(user.id).all();
    }
    return json({ orders: rows.results || [] });
  } catch { return fail("تعذر جلب الطلبات.", 503); }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.", 403);
  if (!env.DB) return fail("الخدمة غير مهيأة.", 503);
  try {
    const user = await getUser(request, env);
    if (!user) return fail("يلزم تسجيل الدخول.", 401);
    if (user.role !== "student") return fail("هذا الإجراء مخصص لحساب الطالب.", 403);
    const body = await readJson(request, 20000);
    const title = safeText(body.title, 140);
    const service = safeText(body.serviceType, 100);
    const brief = safeText(body.brief, 10000);
    const specialty = safeText(body.specialty, 120);
    const methodology = safeText(body.methodology, 120);
    const language = safeText(body.language, 40);
    const deadline = safeText(body.deadline, 10);
    const budget = body.budget === null || body.budget === undefined || body.budget === "" ? null : Number(body.budget);
    const details = body.details && typeof body.details === "object" && !Array.isArray(body.details) ? JSON.stringify(body.details) : null;
    if (details && details.length > 16000) return fail("تفاصيل النموذج طويلة جداً.");
    if (title.length < 3 || brief.length < 10 || !service) return fail("عنوان الطلب وتفاصيله ونوع الخدمة مطلوبة.");
    if (budget !== null && (!Number.isSafeInteger(budget) || budget < 0 || budget > 100000000)) return fail("قيمة الميزانية غير صحيحة.");
    if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return fail("صيغة الموعد غير صحيحة.");
    const id = crypto.randomUUID();
    const code = "AH-" + crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
    await env.DB.prepare("INSERT INTO orders (id,public_code,student_id,service_type,title,specialty,methodology,language,brief,budget_amount,requested_deadline,details_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(id,code,user.id,service,title,specialty,methodology,language,brief,budget,deadline || null,details).run();
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)")
      .bind(crypto.randomUUID(),user.id,"order.created","order",id).run();
    return json({ order: { id, publicCode: code, title, serviceType: service, status: "submitted" } }, 201);
  } catch (e) { return fail(e.message === "صيغة البيانات غير صحيحة." ? e.message : "تعذر حفظ الطلب.", 503); }
}
