import { json, fail, readJson, safeText, sameOrigin, validEmail } from "../../../_lib/http.js";
import { getUser, requireRole } from "../../../_lib/auth.js";

async function findOrder(env,id){
  return env.DB.prepare("SELECT id,public_code,student_id,researcher_id,status FROM orders WHERE id=? OR public_code=? LIMIT 1").bind(id,id).first();
}
function canAccess(order,user){
  return requireRole(user,["admin","staff"])||order.student_id===user.id||order.researcher_id===user.id;
}
function canWork(order,user){
  return requireRole(user,["admin","staff"])||order.student_id===user.id||order.researcher_id===user.id;
}
async function activity(env,order,user,event,summary,metadata={}){
  await env.DB.prepare("INSERT INTO order_activity(id,order_id,actor_id,event_type,summary,metadata_json) VALUES(?,?,?,?,?,?)")
    .bind(crypto.randomUUID(),order.id,user.id,event,summary,JSON.stringify(metadata)).run();
}
export async function onRequestGet({request,env,params}){
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try{
    const order=await findOrder(env,params.id);if(!order||!canAccess(order,user))return fail("الطلب غير موجود أو لا تملك صلاحية الاطلاع عليه.",404);
    const [chapters,milestones,documents,sources,supervisors,comments,activityRows]=await Promise.all([
      env.DB.prepare("SELECT id,chapter_key,title,sort_order,status,assigned_provider_id,target_date,student_brief,created_at,updated_at FROM thesis_chapters WHERE order_id=? ORDER BY sort_order,id").bind(order.id).all(),
      env.DB.prepare("SELECT id,chapter_id,title,description,sequence_no,due_at,status,completed_at,created_at,updated_at FROM order_milestones WHERE order_id=? ORDER BY sequence_no,id").bind(order.id).all(),
      env.DB.prepare("SELECT id,chapter_id,uploaded_by,document_kind,original_name,content_type,size_bytes,scan_status,visibility,created_at FROM thesis_documents WHERE order_id=? AND (visibility='participants' OR uploaded_by=? OR ? IN ('admin','staff')) ORDER BY created_at DESC").bind(order.id,user.id,user.role).all(),
      env.DB.prepare("SELECT id,chapter_id,source_type,authors,title,publication,publication_year,volume,issue,pages,doi,url,accessed_at,citation_style,notes,created_by,created_at FROM reference_sources WHERE order_id=? ORDER BY created_at DESC").bind(order.id).all(),
      env.DB.prepare("SELECT id,full_name,email,university,faculty,department,academic_rank,status,invited_at,accepted_at,created_at FROM order_supervisors WHERE order_id=? ORDER BY created_at DESC").bind(order.id).all(),
      env.DB.prepare("SELECT id,supervisor_id,chapter_id,document_version_id,comment,status,created_at,addressed_at FROM supervisor_comments WHERE order_id=? ORDER BY created_at DESC LIMIT 100").bind(order.id).all(),
      env.DB.prepare("SELECT id,actor_id,event_type,summary,metadata_json,created_at FROM order_activity WHERE order_id=? ORDER BY created_at DESC LIMIT 100").bind(order.id).all()
    ]);
    return json({order,chapters:chapters.results||[],milestones:milestones.results||[],documents:documents.results||[],sources:sources.results||[],supervisors:supervisors.results||[],supervisorComments:comments.results||[],activity:activityRows.results||[]});
  }catch{return fail("تعذر تحميل مساحة المذكرة.",503);}
}
export async function onRequestPost({request,env,params}){
  if(!sameOrigin(request))return fail("مصدر الطلب غير مسموح.",403);
  const user=await getUser(request,env);if(!user)return fail("يلزم تسجيل الدخول.",401);
  try{
    const order=await findOrder(env,params.id);if(!order||!canWork(order,user))return fail("الطلب غير موجود أو لا تملك صلاحية التعديل.",404);
    const body=await readJson(request,12000),action=safeText(body.action,30);
    if(action==="chapter"){
      const title=safeText(body.title,180),key=safeText(body.chapterKey,60).toLowerCase().replace(/[^a-z0-9_-]/g,"");
      if(!title||!key)return fail("عنوان الفصل ومعرّفه مطلوبان.");
      const sort=Math.max(0,Math.min(1000,Number(body.sortOrder)||0));
      const id=crypto.randomUUID();
      await env.DB.prepare("INSERT INTO thesis_chapters(id,order_id,chapter_key,title,sort_order,student_brief,created_by) VALUES(?,?,?,?,?,?,?) ON CONFLICT(order_id,chapter_key) DO UPDATE SET title=excluded.title,sort_order=excluded.sort_order,student_brief=excluded.student_brief,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')")
        .bind(id,order.id,key,title,sort,safeText(body.studentBrief,3000),user.id).run();
      await activity(env,order,user,"chapter.created","تمت إضافة فصل إلى خطة المذكرة.",{chapterKey:key});
      return json({success:true},201);
    }
    if(action==="milestone"){
      if(!(requireRole(user,["admin","staff"])||order.researcher_id===user.id))return fail("إضافة مراحل الإنجاز متاحة لمقدم الخدمة والإدارة.",403);
      const title=safeText(body.title,180),description=safeText(body.description,2000),due=safeText(body.dueAt,40);
      if(!title)return fail("عنوان المرحلة مطلوب.");
      if(due&&Number.isNaN(Date.parse(due)))return fail("تاريخ المرحلة غير صحيح.");
      const id=crypto.randomUUID();
      await env.DB.prepare("INSERT INTO order_milestones(id,order_id,chapter_id,title,description,sequence_no,due_at,created_by) VALUES(?,?,?,?,?,?,?,?)")
        .bind(id,order.id,safeText(body.chapterId,64)||null,title,description,Math.max(0,Math.min(1000,Number(body.sequenceNo)||0)),due||null,user.id).run();
      await activity(env,order,user,"milestone.created","تمت إضافة مرحلة جديدة إلى خطة العمل.",{milestoneId:id});
      return json({success:true,id},201);
    }
    if(action==="source"){
      const title=safeText(body.title,500);if(!title)return fail("عنوان المرجع مطلوب.");
      const year=body.publicationYear===null||body.publicationYear===""?null:Number(body.publicationYear);
      if(year!==null&&(!Number.isInteger(year)||year<1000||year>2200))return fail("سنة النشر غير صحيحة.");
      const types=["book","journal","thesis","website","report","conference","other"];
      const id=crypto.randomUUID();
      await env.DB.prepare("INSERT INTO reference_sources(id,order_id,chapter_id,source_type,authors,title,publication,publication_year,volume,issue,pages,doi,url,accessed_at,citation_style,notes,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(id,order.id,safeText(body.chapterId,64)||null,types.includes(body.sourceType)?body.sourceType:"other",safeText(body.authors,1000),title,safeText(body.publication,500),year,safeText(body.volume,40),safeText(body.issue,40),safeText(body.pages,60),safeText(body.doi,160),safeText(body.url,1000),safeText(body.accessedAt,40)||null,["apa7","mla9","chicago","iso690"].includes(body.citationStyle)?body.citationStyle:"apa7",safeText(body.notes,2000),user.id).run();
      await activity(env,order,user,"reference.added","تمت إضافة مرجع إلى قائمة المصادر.",{sourceId:id});
      return json({success:true,id},201);
    }
    if(action==="supervisor"){
      if(order.student_id!==user.id)return fail("إضافة المشرف الأكاديمي متاحة لصاحب الطلب فقط.",403);
      const fullName=safeText(body.fullName,180),email=safeText(body.email,254).toLowerCase();
      if(!fullName||!validEmail(email))return fail("أدخل اسم المشرف وبريداً إلكترونياً صحيحاً.");
      const id=crypto.randomUUID();
      await env.DB.prepare("INSERT INTO order_supervisors(id,order_id,full_name,email,university,faculty,department,academic_rank,invited_by) VALUES(?,?,?,?,?,?,?,?,?)")
        .bind(id,order.id,fullName,email,safeText(body.university,180),safeText(body.faculty,180),safeText(body.department,180),safeText(body.academicRank,120),user.id).run();
      await activity(env,order,user,"supervisor.added","تم تسجيل بيانات المشرف الأكاديمي.",{supervisorId:id});
      return json({success:true,id,status:"pending_invitation",notice:"تم حفظ بيانات المشرف. إرسال الدعوة الإلكترونية يتطلب تفعيل خدمة البريد."},201);
    }
    return fail("نوع العملية غير معروف.");
  }catch(e){if(String(e).includes("UNIQUE"))return fail("هذا السجل موجود مسبقاً.",409);return fail("تعذر حفظ بيانات مساحة المذكرة.",503);}
}
