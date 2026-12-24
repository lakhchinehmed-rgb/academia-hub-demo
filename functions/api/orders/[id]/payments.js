import { json, fail, readJson, safeText, sameOrigin } from "../../../_lib/http.js";
import { getUser, requireRole } from "../../../_lib/auth.js";

export async function onRequestGet({ request, env, params }) {
  try {
    const user = await getUser(request, env);
    if (!user) return fail("يلزم تسجيل الدخول.",401);
    const order = await env.DB.prepare("SELECT id,student_id,researcher_id FROM orders WHERE id=? OR public_code=? LIMIT 1").bind(params.id,params.id).first();
    if (!order) return fail("الطلب غير موجود.",404);
    const allowed = requireRole(user,["admin","staff"]) || order.student_id===user.id || order.researcher_id===user.id;
    if (!allowed) return fail("ليست لديك صلاحية الاطلاع.",403);
    const rows = await env.DB.prepare("SELECT id,order_id,payer_id,amount,currency,method,status,provider_reference,confirmed_at,created_at FROM payments WHERE order_id=? ORDER BY created_at DESC").bind(order.id).all();
    return json({ payments:rows.results||[] });
  } catch { return fail("تعذر جلب المدفوعات.",503); }
}

export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.",403);
  try {
    const user = await getUser(request,env);
    if (!user) return fail("يلزم تسجيل الدخول.",401);
    if (user.role!=="student") return fail("إنشاء طلب الدفع متاح لصاحب الطلب فقط.",403);
    const order = await env.DB.prepare("SELECT id,student_id,budget_amount FROM orders WHERE id=? OR public_code=? LIMIT 1").bind(params.id,params.id).first();
    if (!order || order.student_id!==user.id) return fail("الطلب غير موجود أو لا تملك صلاحيته.",404);
    const body = await readJson(request,5000);
    const amount = Number(body.amount);
    const method = safeText(body.method,30);
    if (!Number.isSafeInteger(amount) || amount<1 || amount>100000000) return fail("قيمة الدفع غير صحيحة.");
    if (!["manual_transfer","cash"].includes(method)) return fail("طريقة الدفع غير متاحة. الدفع الإلكتروني غير مفعّل.");
    const id = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO payments (id,order_id,payer_id,amount,method,status) VALUES (?,?,?,?,?,'pending')").bind(id,order.id,user.id,amount,method).run();
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)").bind(crypto.randomUUID(),user.id,"payment.requested","payment",id).run();
    return json({ payment:{id,orderId:order.id,amount,method,status:"pending"} },201);
  } catch { return fail("تعذر تسجيل طلب الدفع.",503); }
}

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
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)").bind(crypto.randomUUID(),user.id,"payment.status.updated","payment",payment.id).run();
    return json({success:true});
  } catch { return fail("تعذر تحديث حالة الدفع.",503); }
}
