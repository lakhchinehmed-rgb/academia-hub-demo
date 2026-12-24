import { json, fail } from "../../_lib/http.js";
import { getUser } from "../../_lib/auth.js";
export async function onRequestGet({request,env}){
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try{
    const rows=await env.DB.prepare("SELECT n.id,n.order_id,n.notification_type,n.title,n.body,n.read_at,n.created_at,o.public_code FROM notifications n LEFT JOIN orders o ON o.id=n.order_id WHERE n.user_id=? ORDER BY n.created_at DESC LIMIT 100").bind(user.id).all();
    const unread=await env.DB.prepare("SELECT COUNT(*) AS count FROM notifications WHERE user_id=? AND read_at IS NULL").bind(user.id).first();
    return json({notifications:rows.results||[],unreadCount:Number(unread?.count||0)});
  }catch{return fail("تعذر تحميل الإشعارات.",503);}
}
