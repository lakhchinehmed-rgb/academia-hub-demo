import { json, fail } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestGet({request,env}) {
  const user=await getUser(request,env);
  if(!requireRole(user,["researcher"]))return fail("هذه الصفحة لمقدمي الخدمات المعتمدين فقط.",403);
  try {
    const totals=await env.DB.prepare(`
      SELECT COALESCE(SUM(gross_amount),0) gross_total,
        COALESCE(SUM(commission_amount),0) commission_total,
        COALESCE(SUM(provider_net_amount),0) net_total,
        COALESCE(SUM(CASE WHEN status='available' THEN provider_net_amount ELSE 0 END),0) available_balance,
        COALESCE(SUM(CASE WHEN status='paid' THEN provider_net_amount ELSE 0 END),0) paid_total
      FROM provider_earnings WHERE provider_id=?
    `).bind(user.id).first();
    const rows=await env.DB.prepare(`
      SELECT e.gross_amount,e.commission_percent,e.commission_amount,e.provider_net_amount,e.status,e.created_at,
        o.public_code,o.title,p.status AS payment_status
      FROM provider_earnings e JOIN orders o ON o.id=e.order_id JOIN payments p ON p.id=e.payment_id
      WHERE e.provider_id=? ORDER BY e.created_at DESC LIMIT 100
    `).bind(user.id).all();
    return json({totals,earnings:rows.results||[]});
  } catch { return fail("تعذر تحميل مستحقات مقدم الخدمة.",503); }
}
