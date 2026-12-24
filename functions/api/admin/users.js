import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const user = await getUser(request, env);
    if (!requireRole(user, ["admin"])) return fail("هذه العملية متاحة لمدير النظام فقط.", 403);
    const rows = await env.DB.prepare("SELECT id,email,display_name,role,account_status,created_at FROM users ORDER BY created_at DESC LIMIT 500").all();
    return json({ users: rows.results || [] });
  } catch { return fail("تعذر جلب الحسابات.", 503); }
}

export async function onRequestPatch({ request, env }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.", 403);
  try {
    const actor = await getUser(request, env);
    if (!requireRole(actor, ["admin"])) return fail("هذه العملية متاحة لمدير النظام فقط.", 403);
    const body = await readJson(request, 6000);
    const id = safeText(body.userId, 64);
    if (!id || id === actor.id) return fail("لا يمكن تعديل حسابك من هذه الواجهة.");
    const target = await env.DB.prepare("SELECT id FROM users WHERE id=?").bind(id).first();
    if (!target) return fail("الحساب غير موجود.", 404);
    const updates = [];
    if (body.role !== undefined) {
      if (!["student","researcher","staff","admin"].includes(body.role)) return fail("الدور المطلوب غير صالح.");
      updates.push({ sql:"UPDATE users SET role=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", args:[body.role,id] });
    }
    if (body.accountStatus !== undefined) {
      if (!["active","suspended","pending"].includes(body.accountStatus)) return fail("حالة الحساب غير صالحة.");
      updates.push({ sql:"UPDATE users SET account_status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", args:[body.accountStatus,id] });
    }
    if (!updates.length) return fail("لا توجد تغييرات.");
    for (const item of updates) await env.DB.prepare(item.sql).bind(...item.args).run();
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)")
      .bind(crypto.randomUUID(),actor.id,"user.permissions.updated","user",id).run();
    return json({ success:true });
  } catch { return fail("تعذر تحديث الحساب.",503); }
}
