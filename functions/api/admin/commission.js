import { json, fail, readJson, sameOrigin } from "../../_lib/http.js";
import { getUser, requireRole } from "../../_lib/auth.js";

export async function onRequestGet({request,env}) {
  const user=await getUser(request,env);
  if(!requireRole(user,["admin"]))return fail("هذه العملية متاحة لمدير النظام فقط.",403);
  const row=await env.DB.prepare("SELECT setting_value FROM platform_settings WHERE setting_key='commission_percent'").first();
  return json({commissionPercent:Number(row?.setting_value ?? 20)});
}
export async function onRequestPatch({request,env}) {
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);
  if(!requireRole(user,["admin"]))return fail("هذه العملية متاحة لمدير النظام فقط.",403);
  try {
    const body=await readJson(request,2000),rate=Number(body.commissionPercent);
    if(!Number.isFinite(rate)||rate<0||rate>50)return fail("نسبة العمولة يجب أن تكون بين 0 و50 بالمئة.");
    await env.DB.prepare(`INSERT INTO platform_settings(setting_key,setting_value) VALUES('commission_percent',?)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')`).bind(String(rate)).run();
    await env.DB.prepare("INSERT INTO audit_logs(id,actor_id,action,entity_type,entity_id,metadata_json) VALUES(?,?,?,?,?,?)")
      .bind(crypto.randomUUID(),user.id,"platform.commission.updated","setting","commission_percent",JSON.stringify({commissionPercent:rate})).run();
    return json({success:true,commissionPercent:rate});
  } catch { return fail("تعذر تحديث نسبة العمولة.",503); }
}
