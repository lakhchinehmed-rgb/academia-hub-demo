import { json, fail } from "../../_lib/http.js";

export async function onRequestGet({ request, env }) {
  if (!env.DB) return fail("الخدمة غير مهيأة.",503);
  try {
    const url = new URL(request.url);
    const skill = (url.searchParams.get("skill") || "").trim().slice(0,80);
    const availability = url.searchParams.get("availability") || "";
    const rows = await env.DB.prepare(`
      SELECT u.id,u.display_name,p.headline,p.bio,p.provider_type,p.skills_json,p.availability,
        p.max_active_orders,p.verification_status,p.created_at,
        COALESCE(r.avg_rating,0) AS avg_rating,COALESCE(r.review_count,0) AS review_count,
        COALESCE(j.completed_count,0) AS completed_count,
        COALESCE(a.active_count,0) AS active_count
      FROM provider_profiles p JOIN users u ON u.id=p.user_id
      LEFT JOIN (SELECT provider_id,AVG(rating) avg_rating,COUNT(*) review_count FROM provider_reviews GROUP BY provider_id) r ON r.provider_id=p.user_id
      LEFT JOIN (SELECT researcher_id,COUNT(*) completed_count FROM orders WHERE status='completed' GROUP BY researcher_id) j ON j.researcher_id=p.user_id
      LEFT JOIN (SELECT researcher_id,COUNT(*) active_count FROM orders WHERE status IN ('assigned','in_progress','review') GROUP BY researcher_id) a ON a.researcher_id=p.user_id
      WHERE p.verification_status='approved' AND u.account_status='active'
      ORDER BY CASE WHEN p.availability='available' AND COALESCE(a.active_count,0)<p.max_active_orders THEN 0 WHEN p.availability='busy' THEN 1 ELSE 2 END,
        COALESCE(r.avg_rating,0) DESC,p.created_at DESC LIMIT 100
    `).all();
    let providers = (rows.results || []).map(p => {
      let skills=[]; try { skills=JSON.parse(p.skills_json || "[]"); } catch {}
      const effectiveAvailability = p.availability === "offline" ? "offline" :
        p.availability === "busy" || p.active_count >= p.max_active_orders ? "busy" : "available";
      return { id:p.id, displayName:p.display_name, headline:p.headline, bio:p.bio,
        providerType:p.provider_type, skills, availability:effectiveAvailability,
        maxActiveOrders:p.max_active_orders, activeCount:p.active_count,
        rating:Number(p.avg_rating || 0), reviewCount:p.review_count,
        completedCount:p.completed_count };
    });
    if (skill) providers=providers.filter(p=>p.skills.some(s=>s.toLocaleLowerCase("ar").includes(skill.toLocaleLowerCase("ar"))));
    if (["available","busy","offline"].includes(availability)) providers=providers.filter(p=>p.availability===availability);
    return json({ providers });
  } catch { return fail("تعذر تحميل مقدمي الخدمات.",503); }
}
