import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { recordConfirmedPayment } from "../../_lib/earnings.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestPatch({ request, env, params }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.",403);
  try {
    const user = await getUser(request,env);
    if (!requireRole(user,["admin","staff"])) return fail("تأكيد المدفوعات متاح لفريق الإدارة فقط.",403);
    const body = await readJson(request,5000);
    const status = safeText(body.status,30);
    if (!["under_review","confirmed","rejected","refunded"].includes(status)) return fail("حالة الدفع غير صالحة.");
    const payment = await env.DB.prepare("SELECT id FROM payments WHERE id=?").bind(params.id).first();
    if (!payment) return fail("عملية الدفع غير موجودة.",404);
    await env.DB.prepare("UPDATE payments SET status=?,confirmed_by=?,confirmed_at=CASE WHEN ?='confirmed' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE confirmed_at END WHERE id=?")
      .bind(status,status==="confirmed"?user.id:null,status,payment.id).run();
    if(status==="confirmed") await recordConfirmedPayment(env,payment.id);
    if(status==="refunded") await env.DB.prepare("UPDATE provider_earnings SET status='held' WHERE payment_id=? AND status='available'").bind(payment.id).run();
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)").bind(crypto.randomUUID(),user.id,"payment.status.updated","payment",payment.id).run();
    return json({success:true});
  } catch { return fail("تعذر تحديث حالة الدفع.",503); }
}
