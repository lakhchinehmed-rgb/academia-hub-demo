import { json, fail } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const actor = await getUser(request, env);
    if (!requireRole(actor, ["admin"])) return fail("هذه الصفحة متاحة لمدير النظام فقط.", 403);

    const url = new URL(request.url);
    const rawLimit = Number(url.searchParams.get("limit") || 50);
    const rawOffset = Number(url.searchParams.get("offset") || 0);
    const limit = Number.isInteger(rawLimit) ? Math.min(100, Math.max(1, rawLimit)) : 50;
    const offset = Number.isInteger(rawOffset) ? Math.min(10000, Math.max(0, rawOffset)) : 0;

    const result = await env.DB.prepare(
      `SELECT a.id,a.action,a.entity_type,a.entity_id,a.created_at,
              u.display_name AS actor_name,u.email AS actor_email
       FROM audit_logs a
       LEFT JOIN users u ON u.id=a.actor_id
       ORDER BY a.created_at DESC
       LIMIT ? OFFSET ?`
    ).bind(limit, offset).all();

    return json({
      logs: result.results || [],
      page: { limit, offset, hasMore: (result.results || []).length === limit }
    });
  } catch {
    return fail("تعذر تحميل سجل العمليات.", 503);
  }
}
