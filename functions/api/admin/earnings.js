import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestGet({request,env}) {
  const user=await getUser(request,env);
  if(!requireRole(user,["admin"]))return fail("هذه العملية متاحة لمدير النظام فقط.",403);
  try {
    const totals=await env.DB.prepare(`
      SELECT COALESCE(SUM(gross_amount),0) gross_total,
        COALESCE(SUM(commission_amount),0) platform_revenue,
        COALESCE(SUM(provider_net_amount),0) provider_net_total,
        COALESCE(SUM(CASE WHEN status='available' THEN provider_net_amount ELSE 0 END),0) payable_total,
        COALESCE(SUM(CASE WHEN status='paid' THEN provider_net_amount ELSE 0 END),0) paid_total
      FROM provider_earnings
    `).first();
    const rows=await env.DB.prepare(`
      SELECT e.id,e.gross_amount,e.commission_percent,e.commission_amount,e.provider_net_amount,e.status,e.created_at,
        e.payout_reference,u.display_name AS provider_name,o.public_code,p.status AS payment_status
      FROM provider_earnings e JOIN users u ON u.id=e.provider_id
      JOIN orders o ON o.id=e.order_id JOIN payments p ON p.id=e.payment_id
      ORDER BY e.created_at DESC LIMIT 200
    `).all();
    return json({totals,earnings:rows.results||[]});
  } catch { return fail("تعذر تحميل سجل المستحقات.",503); }
}

export async function onRequestPatch({request,env}) {
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);
  if(!requireRole(user,["admin"]))return fail("هذه العملية متاحة لمدير النظام فقط.",403);
  try {
    const body=await readJson(request,3000),id=safeText(body.earningId,64),reference=safeText(body.payoutReference,120);
    if(!id)return fail("معرّف المستحق مطلوب.");
    const row=await env.DB.prepare("SELECT id,status FROM provider_earnings WHERE id=?").bind(id).first();
    if(!row)return fail("سجل المستحقات غير موجود.",404);
    if(row.status!=="available")return fail("لا يمكن تسوية هذا السجل في حالته الحالية.",409);
    await env.DB.prepare("UPDATE provider_earnings SET status='paid',paid_by=?,paid_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),payout_reference=? WHERE id=? AND status='available'")
      .bind(user.id,reference||null,id).run();
    await env.DB.prepare("INSERT INTO audit_logs(id,actor_id,action,entity_type,entity_id) VALUES(?,?,?,?,?)")
      .bind(crypto.randomUUID(),user.id,"provider.earning.marked_paid","provider_earning",id).run();
    return json({success:true});
  } catch { return fail("تعذر تسجيل التسوية.",503); }
}
