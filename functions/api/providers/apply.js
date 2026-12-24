import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser } from "../../_lib/auth.js";

const TYPES = ["student","graduate","freelancer","other"];
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail("مصدر الطلب غير مسموح.",403);
  if (!env.DB) return fail("الخدمة غير مهيأة.",503);
  const user = await getUser(request,env);
  if (!user) return fail("يلزم تسجيل الدخول.",401);
  if (!["student","researcher"].includes(user.role)) return fail("هذا الحساب غير مؤهل للتقدم كمقدم خدمة.",403);
  try {
    const body=await readJson(request,10000);
    const headline=safeText(body.headline,100), bio=safeText(body.bio,1200);
    const providerType=TYPES.includes(body.providerType)?body.providerType:"other";
    const skills=Array.isArray(body.skills)?[...new Set(body.skills.map(x=>safeText(x,60)).filter(Boolean))].slice(0,15):[];
    if(headline.length<5 || bio.length<30 || skills.length===0) return fail("أدخل نبذة مهنية واضحة وثلاثين حرفاً على الأقل ومهارة واحدة.");
    await env.DB.prepare(`
      INSERT INTO provider_profiles(user_id,headline,bio,provider_type,skills_json,availability,verification_status)
      VALUES(?,?,?,?,?,'offline','pending')
      ON CONFLICT(user_id) DO UPDATE SET headline=excluded.headline,bio=excluded.bio,
        provider_type=excluded.provider_type,skills_json=excluded.skills_json,
        verification_status='pending',availability='offline',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
    `).bind(user.id,headline,bio,providerType,JSON.stringify(skills)).run();
    await env.DB.prepare("INSERT INTO audit_logs(id,actor_id,action,entity_type,entity_id) VALUES(?,?,?,?,?)")
      .bind(crypto.randomUUID(),user.id,"provider.application_submitted","provider",user.id).run();
    return json({success:true,status:"pending",message:"تم استلام طلب الانضمام وهو بانتظار مراجعة الإدارة."},201);
  } catch(e) { return fail(e.message==="صيغة البيانات غير صحيحة."?e.message:"تعذر إرسال طلب الانضمام.",503); }
}
