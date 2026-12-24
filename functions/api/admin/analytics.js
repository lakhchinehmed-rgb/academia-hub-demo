import { json, fail } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const user = await getUser(request, env);
    if (!requireRole(user, ["admin"])) return fail("الإحصائيات العامة متاحة لمديري المنصة فقط.", 403);
    const [orders, users, providers, payments] = await Promise.all([
      env.DB.prepare(`SELECT COUNT(*) AS total,
        SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN status IN ('assigned','in_progress','review') THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status IN ('submitted','awaiting_payment') THEN 1 ELSE 0 END) AS new
        FROM orders`).first(),
      env.DB.prepare(`SELECT COUNT(*) AS total,
        SUM(CASE WHEN role='student' THEN 1 ELSE 0 END) AS students,
        SUM(CASE WHEN role='researcher' THEN 1 ELSE 0 END) AS researchers,
        SUM(CASE WHEN role='staff' THEN 1 ELSE 0 END) AS staff,
        SUM(CASE WHEN role='admin' THEN 1 ELSE 0 END) AS admins
        FROM users WHERE account_status='active'`).first(),
      env.DB.prepare(`SELECT COUNT(*) AS approved,
        COALESCE((SELECT AVG(rating) FROM provider_reviews),0) AS averageRating
        FROM provider_profiles WHERE verification_status='approved'`).first(),
      env.DB.prepare(`SELECT
        COALESCE(SUM(CASE WHEN status='confirmed' THEN amount ELSE 0 END),0) AS confirmedAmount,
        SUM(CASE WHEN status IN ('pending','proof_submitted','under_review') THEN 1 ELSE 0 END) AS pendingCount
        FROM payments`).first()
    ]);
    return json({ orders, users, providers, payments });
  } catch { return fail("تعذر تحميل مؤشرات المنصة.", 503); }
}
