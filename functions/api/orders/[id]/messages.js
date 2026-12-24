import { json, fail, readJson, safeText, sameOrigin } from "../../../_lib/http.js";
import { getUser, requireRole } from "../../../_lib/auth.js";

async function accessibleOrder(env, id, user) {
  const row = await env.DB.prepare("SELECT id,student_id,researcher_id FROM orders WHERE id=? OR public_code=? LIMIT 1").bind(id,id).first();
  if (!row) return null;
  return requireRole(user,["admin","staff"]) || row.student_id===user.id || row.researcher_id===user.id ? row : null;
}

export async function onRequestGet({ request, env, params }) {
  try {
    const user = await getUser(request, env);
    if (!user) return fail("يلزم تسجيل الدخول.", 401);
    const order = await accessibleOrder(env,params.id,user);
    if (!order) return fail("الطلب غير موجود أو لا تملك صلاحية الاطلاع عليه.", 404);
    const rows = await env.DB.prepare("SELECT m.id,m.sender_id,m.body,m.created_at,u.display_name AS sender_name FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.order_id=? ORDER BY m.created_at ASC LIMIT 300").bind(order.id).all();
    return json({ messages: rows.results || [] });
  } catch { return fail("تعذر جلب الرسائل.", 503); }
}

export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.", 403);
  try {
    const user = await getUser(request, env);
    if (!user) return fail("يلزم تسجيل الدخول.", 401);
    const order = await accessibleOrder(env,params.id,user);
    if (!order) return fail("الطلب غير موجود أو لا تملك صلاحية المشاركة.", 404);
    const body = await readJson(request,12000);
    const message = safeText(body.body,10000);
    if (!message) return fail("نص الرسالة مطلوب.");
    const id = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO messages (id,order_id,sender_id,body) VALUES (?,?,?,?)").bind(id,order.id,user.id,message).run();
    const recipientId=order.student_id===user.id?order.researcher_id:order.student_id;
    if(recipientId){
      await env.DB.prepare("INSERT INTO notifications(id,user_id,order_id,notification_type,title,body) VALUES(?,?,?,?,?,?)")
        .bind(crypto.randomUUID(),recipientId,order.id,"new_message","رسالة جديدة في طلبك",message.slice(0,240)).run();
    }
    await env.DB.prepare("INSERT INTO order_activity(id,order_id,actor_id,event_type,summary) VALUES(?,?,?,?,?)")
      .bind(crypto.randomUUID(),order.id,user.id,"message.sent","تم إرسال رسالة في غرفة المشروع.").run();
    return json({ message: { id, senderId:user.id, body:message, createdAt:new Date().toISOString() } },201);
  } catch { return fail("تعذر إرسال الرسالة.",503); }
}
