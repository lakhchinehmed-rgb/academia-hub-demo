import { json, fail, readJson, safeText, sameOrigin } from "../../../_lib/http.js";
import { getUser } from "../../../_lib/auth.js";

export async function onRequestPost({ request, env, params }) {
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try {
    const order=await env.DB.prepare("SELECT id,student_id,researcher_id,status FROM orders WHERE id=? OR public_code=? LIMIT 1").bind(params.id,params.id).first();
    if(!order)return fail("الطلب غير موجود.",404);
    if(order.student_id!==user.id)return fail("التقييم متاح لصاحب الطلب فقط.",403);
    if(order.status!=="completed"||!order.researcher_id)return fail("يمكن تقييم مقدم الخدمة بعد إتمام الطلب فقط.",409);
    const body=await readJson(request,3000),rating=Number(body.rating),review=safeText(body.review,500);
    if(!Number.isInteger(rating)||rating<1||rating>5)return fail("اختر تقييماً من نجمة إلى خمس نجوم.");
    await env.DB.prepare("INSERT INTO provider_reviews(id,provider_id,reviewer_id,order_id,rating,review_text) VALUES(?,?,?,?,?,?)")
      .bind(crypto.randomUUID(),order.researcher_id,user.id,order.id,rating,review).run();
    return json({success:true},201);
  } catch(e) { if(String(e).includes("UNIQUE"))return fail("سبق لك تقييم هذا الطلب.",409); return fail("تعذر حفظ التقييم.",503); }
}
