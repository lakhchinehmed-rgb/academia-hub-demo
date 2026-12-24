import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

const ALLOWED = ["submitted","awaiting_payment","assigned","in_progress","review","completed","cancelled","rejected"];

export async function onRequestGet({ request, env, params }) {
  try {
    const user = await getUser(request, env);
    if (!user) return fail("يلزم تسجيل الدخول.", 401);
    const row = await env.DB.prepare("SELECT * FROM orders WHERE id=? OR public_code=? LIMIT 1").bind(params.id,params.id).first();
    if (!row) return fail("الطلب غير موجود.", 404);
    const allowed = requireRole(user,["admin","staff"]) || row.student_id===user.id || row.researcher_id===user.id;
    if (!allowed) return fail("ليست لديك صلاحية الاطلاع على هذا الطلب.", 403);
    return json({ order: row });
  } catch { return fail("تعذر جلب الطلب.", 503); }
}

export async function onRequestPatch({ request, env, params }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.", 403);
  try {
    const user = await getUser(request, env);
    if (!user) return fail("يلزم تسجيل الدخول.", 401);
    const row = await env.DB.prepare("SELECT * FROM orders WHERE id=? OR public_code=? LIMIT 1").bind(params.id,params.id).first();
    if (!row) return fail("الطلب غير موجود.", 404);
    const body = await readJson(request, 8000);
    if (body.status !== undefined) {
      if (!requireRole(user,["admin","staff"]) || !ALLOWED.includes(body.status)) return fail("تغيير الحالة غير مسموح.", 403);
      await env.DB.prepare("UPDATE orders SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(body.status,row.id).run();
    } else if (body.researcherId !== undefined) {
      if (!requireRole(user,["admin","staff"])) return fail("إسناد الطلب للإدارة فقط.", 403);
      const researcher = await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='researcher' AND account_status='active'").bind(safeText(body.researcherId,64)).first();
      if (!researcher) return fail("حساب الباحث غير موجود أو غير نشط.", 404);
      await env.DB.prepare("UPDATE orders SET researcher_id=?,status='assigned',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(researcher.id,row.id).run();
    } else {
      return fail("لا توجد تغييرات صالحة.");
    }
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)")
      .bind(crypto.randomUUID(),user.id,"order.updated","order",row.id).run();
    return json({ success: true });
  } catch { return fail("تعذر تحديث الطلب.", 503); }
}
