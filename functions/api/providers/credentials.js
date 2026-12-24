import { json, fail, readJson, safeText, sameOrigin } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";
export async function onRequestGet({request,env}){
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  if(!requireRole(user,["researcher","admin","staff"]))return fail("هذه الخدمة لمقدمي الخدمات فقط.",403);
  try{
    const rows=await env.DB.prepare("SELECT id,credential_type,title,issuer,issued_at,verification_status,review_note,reviewed_at,created_at FROM provider_credentials WHERE provider_id=? ORDER BY created_at DESC").bind(user.id).all();
    return json({credentials:rows.results||[]});
  }catch{return fail("تعذر تحميل المؤهلات.",503);}
}
export async function onRequestPost({request,env}){
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  if(user.role!=="researcher")return fail("هذه الخدمة لمقدمي الخدمات فقط.",403);
  try{
    const body=await readJson(request,4000),title=safeText(body.title,180),issuer=safeText(body.issuer,180);
    const types=["degree","certificate","experience","identity","other"],type=types.includes(body.credentialType)?body.credentialType:"other";
    if(!title)return fail("اسم الشهادة أو المؤهل مطلوب.");
    const id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO provider_credentials(id,provider_id,credential_type,title,issuer,issued_at) VALUES(?,?,?,?,?,?)")
      .bind(id,user.id,type,title,issuer,safeText(body.issuedAt,20)||null).run();
    return json({success:true,id,status:"pending",notice:"سُجل المؤهل للمراجعة. رفع صورة الإثبات يتطلب تفعيل التخزين الآمن."},201);
  }catch{return fail("تعذر تسجيل المؤهل.",503);}
}
