import { json, fail, sameOrigin } from "../../_lib/http.js";
import { getUser } from "../../_lib/auth.js";
export async function onRequestPatch({request,env,params}){
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try{
    const result=await env.DB.prepare("UPDATE notifications SET read_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND user_id=?").bind(params.id,user.id).run();
    if(!result.meta?.changes)return fail("الإشعار غير موجود.",404);
    return json({success:true});
  }catch{return fail("تعذر تحديث الإشعار.",503);}
}
