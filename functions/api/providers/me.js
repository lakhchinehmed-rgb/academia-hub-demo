import { json, fail, readJson, sameOrigin } from "../../_lib/http.js";
import { getUser } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const user=await getUser(request,env); if(!user)return fail("يلزم تسجيل الدخول.",401);
  try {
    const profile=await env.DB.prepare("SELECT headline,bio,provider_type,skills_json,availability,max_active_orders,verification_status,updated_at FROM provider_profiles WHERE user_id=?").bind(user.id).first();
    if(!profile)return json({profile:null});
    let skills=[];try{skills=JSON.parse(profile.skills_json||"[]")}catch{}
    return json({profile:{...profile,skills}});
  } catch { return fail("تعذر تحميل ملف مقدم الخدمة.",503); }
}

export async function onRequestPatch({ request, env }) {
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try {
    const body=await readJson(request,3000);
    const availability=body.availability;
    const max=Number(body.maxActiveOrders);
    if(!["available","busy","offline"].includes(availability))return fail("حالة التوفر غير صحيحة.");
    if(!Number.isInteger(max)||max<1||max>10)return fail("عدد الطلبات المتزامنة يجب أن يكون بين 1 و10.");
    const profile=await env.DB.prepare("SELECT verification_status FROM provider_profiles WHERE user_id=?").bind(user.id).first();
    if(!profile||profile.verification_status!=="approved")return fail("يجب اعتماد ملفك من الإدارة أولاً.",403);
    const active=await env.DB.prepare("SELECT COUNT(*) AS n FROM orders WHERE researcher_id=? AND status IN ('assigned','in_progress','review')").bind(user.id).first();
    if(max<Number(active?.n||0))return fail("لا يمكن تحديد حد أقل من عدد طلباتك النشطة.");
    await env.DB.prepare("UPDATE provider_profiles SET availability=?,max_active_orders=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id=?")
      .bind(availability,max,user.id).run();
    return json({success:true});
  } catch { return fail("تعذر تحديث حالة التوفر.",503); }
}
