import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try {
    const profile=await env.DB.prepare("SELECT university,faculty,department,specialty,degree_level,updated_at FROM student_profiles WHERE user_id=?").bind(user.id).first();
    return json({profile:profile||{university:"",faculty:"",department:"",specialty:"",degree_level:""}});
  } catch { return fail("تعذر تحميل الملف الجامعي.",503); }
}

export async function onRequestPut({ request, env }) {
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try {
    const body=await readJson(request,5000);
    const university=safeText(body.university,160),faculty=safeText(body.faculty,160),department=safeText(body.department,160);
    const specialty=safeText(body.specialty,160),degree=safeText(body.degreeLevel,40);
    await env.DB.prepare(`
      INSERT INTO student_profiles(user_id,university,faculty,department,specialty,degree_level)
      VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET university=excluded.university,
      faculty=excluded.faculty,department=excluded.department,specialty=excluded.specialty,
      degree_level=excluded.degree_level,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
    `).bind(user.id,university,faculty,department,specialty,degree).run();
    return json({success:true});
  } catch { return fail("تعذر حفظ الملف الجامعي.",503); }
}
