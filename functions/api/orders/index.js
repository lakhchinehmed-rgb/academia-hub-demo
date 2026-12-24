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
      rows = await env.DB.prepare("SELECT id,public_code,student_id,researcher_id,(SELECT display_name FROM users WHERE id=orders.researcher_id) AS researcher_name,service_type,title,specialty,methodology,language,brief,budget_amount,currency,requested_deadline,details_json,urgency,status,created_at,updated_at FROM orders ORDER BY created_at DESC LIMIT 200").all();
    } else if (user.role === "researcher") {
      rows = await env.DB.prepare("SELECT id,public_code,student_id,researcher_id,(SELECT display_name FROM users WHERE id=orders.researcher_id) AS researcher_name,service_type,title,specialty,methodology,language,brief,budget_amount,currency,requested_deadline,details_json,urgency,status,created_at,updated_at FROM orders WHERE researcher_id=? ORDER BY created_at DESC LIMIT 200").bind(user.id).all();
    } else {
      rows = await env.DB.prepare("SELECT id,public_code,student_id,researcher_id,(SELECT display_name FROM users WHERE id=orders.researcher_id) AS researcher_name,service_type,title,specialty,methodology,language,brief,budget_amount,currency,requested_deadline,details_json,urgency,status,created_at,updated_at FROM orders WHERE student_id=? ORDER BY created_at DESC LIMIT 200").bind(user.id).all();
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
    const detailsObject = body.details && typeof body.details === "object" && !Array.isArray(body.details) ? body.details : {};
    const details = JSON.stringify(detailsObject);
    const urgency = body.urgency === "urgent" ? "urgent" : "normal";
    const requestedProviderId = safeText(body.providerId,64);
    if (details.length > 16000) return fail("تفاصيل النموذج طويلة جداً.");
    let researcherId = null;
    let initialStatus = "submitted";
    if (requestedProviderId) {
      const provider = await env.DB.prepare(`
        SELECT p.user_id,p.availability,p.max_active_orders,
          (SELECT COUNT(*) FROM orders o WHERE o.researcher_id=p.user_id AND o.status IN ('assigned','in_progress','review')) AS active_count
        FROM provider_profiles p JOIN users u ON u.id=p.user_id
        WHERE p.user_id=? AND p.verification_status='approved' AND u.account_status='active'
      `).bind(requestedProviderId).first();
      if (!provider || provider.availability !== "available" || Number(provider.active_count) >= Number(provider.max_active_orders)) {
        return fail("مقدم الخدمة المختار غير متاح حالياً. حدّث قائمة مقدمي الخدمات واختر شخصاً آخر.",409);
      }
      researcherId = provider.user_id;
      initialStatus = "assigned";
    }
    const university=safeText(detailsObject.university,160), faculty=safeText(detailsObject.faculty,160);
    const department=safeText(detailsObject.department,160), studentSpecialty=safeText(detailsObject.studentSpecialty,160);
    const degreeLevel=safeText(detailsObject.degreeLevel || detailsObject.degree,40);
    if (university || faculty || department || studentSpecialty || degreeLevel) {
      await env.DB.prepare(`
        INSERT INTO student_profiles(user_id,university,faculty,department,specialty,degree_level)
        VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET university=excluded.university,
        faculty=excluded.faculty,department=excluded.department,specialty=excluded.specialty,
        degree_level=excluded.degree_level,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
      `).bind(user.id,university,faculty,department,studentSpecialty,degreeLevel).run();
    }
    if (title.length < 3 || brief.length < 10 || !service) return fail("عنوان الطلب وتفاصيله ونوع الخدمة مطلوبة.");
    if (budget !== null && (!Number.isSafeInteger(budget) || budget < 0 || budget > 100000000)) return fail("قيمة الميزانية غير صحيحة.");
    if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return fail("صيغة الموعد غير صحيحة.");
    const id = crypto.randomUUID();
    const code = "AH-" + crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
    await env.DB.prepare("INSERT INTO orders (id,public_code,student_id,researcher_id,service_type,title,specialty,methodology,language,brief,budget_amount,requested_deadline,details_json,urgency,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(id,code,user.id,researcherId,service,title,specialty,methodology,language,brief,budget,deadline || null,details,urgency,initialStatus).run();
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)")
      .bind(crypto.randomUUID(),user.id,"order.created","order",id).run();
    return json({ order: { id, publicCode: code, title, serviceType: service, status: initialStatus } }, 201);
  } catch (e) { return fail(e.message === "صيغة البيانات غير صحيحة." ? e.message : "تعذر حفظ الطلب.", 503); }
}
