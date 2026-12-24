import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const user=await getUser(request,env);
  if(!requireRole(user,["admin"]))return fail("هذه العملية متاحة لمدير النظام فقط.",403);
  try {
    const rows=await env.DB.prepare(`
      SELECT u.id,u.display_name,u.email,u.role,u.account_status,p.headline,p.bio,p.provider_type,p.skills_json,p.availability,p.verification_status,p.created_at
      FROM provider_profiles p JOIN users u ON u.id=p.user_id
      ORDER BY CASE p.verification_status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,p.created_at DESC LIMIT 200
    `).all();
    return json({providers:(rows.results||[]).map(p=>{let skills=[];try{skills=JSON.parse(p.skills_json||"[]")}catch{}return {...p,skills}})});
  } catch { return fail("تعذر تحميل طلبات مقدمي الخدمات.",503); }
}

export async function onRequestPatch({ request, env }) {
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);
  if(!requireRole(user,["admin"]))return fail("هذه العملية متاحة لمدير النظام فقط.",403);
  try {
    const body=await readJson(request,3000);
    const userId=safeText(body.userId,64), status=body.verificationStatus;
    if(!userId||!["approved","rejected","pending"].includes(status))return fail("بيانات المراجعة غير صحيحة.");
    const profile=await env.DB.prepare("SELECT user_id FROM provider_profiles WHERE user_id=?").bind(userId).first();
    if(!profile)return fail("طلب مقدم الخدمة غير موجود.",404);
    await env.DB.prepare("UPDATE provider_profiles SET verification_status=?,availability=CASE WHEN ?='approved' THEN 'available' ELSE 'offline' END,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id=?")
      .bind(status,status,userId).run();
    if(status==="approved")await env.DB.prepare("UPDATE users SET role='researcher',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND role='student'").bind(userId).run();
    if(status==="rejected")await env.DB.prepare("UPDATE users SET role='student',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND role='researcher'").bind(userId).run();
    await env.DB.prepare("INSERT INTO audit_logs(id,actor_id,action,entity_type,entity_id) VALUES(?,?,?,?,?)")
      .bind(crypto.randomUUID(),user.id,"provider.application_"+status,"provider",userId).run();
    return json({success:true});
  } catch { return fail("تعذر تحديث حالة طلب مقدم الخدمة.",503); }
}
