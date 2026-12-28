const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const initialOrders=[
{id:"AH-1024",title:"استشارة في منهجية البحث الوصفي",service:"استشارة منهجية",provider:"د. سمير بوزيان",amount:18000,deposit:5400,status:"بانتظار العربون",key:"pending"},
{id:"AH-1021",title:"تدقيق لغوي لمذكرة ماستر",service:"تدقيق لغوي",provider:"أ. ليلى قادري",amount:12000,deposit:3600,status:"قيد الإنجاز",key:"review"}
];
const services=[
{icon:"⌕",cat:"المنهجية",title:"استشارة في منهجية البحث العلمي",desc:"مرافقة في اختيار المنهج، بناء الإشكالية، الفرضيات وأدوات جمع البيانات.",price:4500,unit:"للجلسة",langs:"العربية · الفرنسية",type:"method"},
{icon:"▤",cat:"التحليل الإحصائي",title:"تحليل البيانات باستخدام SPSS",desc:"تنظيم البيانات، الاختبارات الإحصائية وشرح النتائج ومناقشتها.",price:8500,unit:"ابتداءً من",langs:"العربية · الفرنسية",type:"stats"},
{icon:"文",cat:"التدقيق اللغوي",title:"مراجعة وتدقيق أكاديمي",desc:"تصحيح لغوي وأسلـوبي مع الحفاظ على صوت الباحث ومحتوى عمله.",price:3000,unit:"ابتداءً من",langs:"العربية · الفرنسية · الإنجليزية",type:"proof"},
{icon:"◫",cat:"التنسيق",title:"تنسيق المذكرات والبحوث",desc:"تنسيق العناوين والفهارس والجداول والمراجع وفق دليل المؤسسة.",price:2500,unit:"ابتداءً من",langs:"العربية · الفرنسية · الإنجليزية",type:"format"},
{icon:"◎",cat:"الترجمة",title:"ترجمة أكاديمية متخصصة",desc:"ترجمة النصوص الأكاديمية مع مراجعة المصطلحات الخاصة بالتخصص.",price:5000,unit:"ابتداءً من",langs:"العربية · الفرنسية · الإنجليزية",type:"translate"},
{icon:"⌁",cat:"البحث النوعي",title:"تحليل المقابلات والمضمون",desc:"بناء شبكة تحليل، ترميز المقابلات واستخراج المحاور والنتائج.",price:7000,unit:"ابتداءً من",langs:"العربية · الفرنسية",type:"qual"}
];
const researchers=[
{name:"د. سمير بوزيان",field:"منهجية البحث · علوم اجتماعية",initial:"س",rating:"4.9",jobs:46,verified:true},
{name:"أ. ليلى قادري",field:"اللغة العربية · التدقيق الأكاديمي",initial:"ل",rating:"4.8",jobs:38,verified:true},
{name:"د. أمين شريف",field:"الإحصاء وتحليل البيانات",initial:"أ",rating:"4.9",jobs:61,verified:true},
{name:"أ. مريم بن عيسى",field:"الترجمة الأكاديمية",initial:"م",rating:"4.7",jobs:29,verified:true}
];
const docs=[
{t:"دليل إعداد مذكرة الماستر",m:"منهجية · العربية · مورد تجريبي",c:"gold",tag:"PDF"},
{t:"دليل التوثيق APA الإصدار السابع",m:"توثيق المراجع · العربية والإنجليزية",c:"cyan",tag:"PDF"},
{t:"نموذج خطة بحث أكاديمية",m:"قالب إرشادي قابل للمعاينة",c:"violet",tag:"DOC"}
];
const theses=[
{id:"TH-01",level:"ماستر",year:"2025",field:"علوم الإعلام والاتصال",pages:96,title:"أثر وسائل التواصل الاجتماعي على المشاركة السياسية لدى الشباب الجامعي",author:"مذكرة ماستر · نموذج توضيحي",
abstract:"تتناول هذه المذكرة العلاقة بين استعمال وسائل التواصل الاجتماعي ومستوى المشاركة السياسية لدى طلبة الجامعات، اعتماداً على استبيان حجمه 320 طالباً وتحليلاً إحصائياً بالأنماط، مع مناقشة حدود الدراسة وميول العينة.",
toc:["مقدمة عامة","الإطار المفاهيمي والنظري","منهجية الدراسة وحدودها","تحليل البيانات ومناقشتها","النتائج والتوصيات","المراجع والملاحق"],
excerpt:"يشير مفهوم المشاركة السياسية إلى مجموعة الأفعال التي يمارسها الأفراد للتأثير في اختيار ممثليهم أو في صنع القرار العام، سواء بشكل مباشر أو غير مباشر. وقد اعتمد الباحث المنهج الوصفي التحليلي مع أداتَي الاستبيان والمقابلة نصف الموجهة، مع التزام النزاهة العلمية وسرية المعطيات وحقوق المؤلفين."},
{id:"TH-02",level:"ماستر",year:"2025",field:"الاقتصاد والتسيير",pages:112,title:"عوامل نجاح المقاولات الصغيرة في الجزائر: دراسة إحصائية لعينة 150 مؤسسة",author:"مذكرة ماستر · نموذج توضيحي",
abstract:"قياس أثر التمويل ومستوى التكوين والإدارة الرقمية على استمرارية المقاولات الصغيرة، بمنهج تحليلي مقارن واختبارات ارتباط ببرنامج SPSS، مع توصيات عملية لل policymaker والشباب المقاول.",
toc:["إشكالية الدراسة","الأطر النظري للمقاولة الصغيرة","المنهجية والعينة","المعطيات والاختبارات الإحصائية","مناقشة النتائج","الخاتمة والتوصيات","المراجع"],
excerpt:"تُعرَّف المقاولة الصغيرة حسب دليل المقاولات الصغيرة والمتوسطة بأنها مؤسسة مستقلة يقل عدد عمالها عن 50 عاملاً، وتُشكل ركيزة أساسية في التنظيم الاقتصادي. بينت نتائج التحليل الإحصائي وجود ارتباط دال بين استعمال أدوات التسيير الرقمية ونمو معدل استمرارية المؤسسة بعد ثلاث سنوات."},
{id:"TH-03",level:"إجازة",year:"2024",field:"الحقوق",pages:78,title:"حماية المعطيات الشخصية في المؤسسات العمومية بين القانون والواقع",author:"إجازة · نموذج توضيحي",
abstract:"دراسة تحليلية لمنطق قانون حماية المعطيات الشخصية وتطبيقاته في الإدارات العمومية، مع دراسة حالة تدقيقية ومقارنة مقارنة مع النماذج الأوروبية، ورصد الفجوة بين النص القانوني والممارسة.",
toc:["تمهيد وإشكالية","الإطار القانوني لحماية المعطيات الشخصية","ضمانات الحماية الإدارية","دراسة حالة تطبيقية","الفجوة بين النص والممارسة","النتائج والتوصيات","المراجع"],
excerpt:"يُخضع تجميع المعطيات الشخصية في المؤسسات العمومية لمبادئ المشروعة والتناسب والغاية المشروعة، ويترتب على ذلك واجبات إشعار المواطنين وتحديد مدة حفظ المعطيات وضمان حق الوصول والتصحيح. وقد أظهرت دراسة الحالة وجود تفاوت في تطبيق هذه الضمانات بين المؤسسات محل الدراسة."}
];
let refState=JSON.parse(localStorage.getItem("ah_ref")||"null")||{code:"AHMED-3D",clicks:14,rows:[
{id:"R-101",customer:"زبون تجريبي #1",provider:"د. سمير بوزيان",amount:18000,rate:.1,stage:4,status:"عمولة مؤكدة",key:"done"},
{id:"R-102",customer:"زبون تجريبي #2",provider:"أ. ليلى قادري",amount:12000,rate:.1,stage:3,status:"دفع مؤكَّد",key:"paid"}
]};
let orders=JSON.parse(localStorage.getItem("ah_orders")||"null")||initialOrders;
let messages=JSON.parse(localStorage.getItem("ah_messages")||"null")||[
{who:"them",text:"مرحباً، اطلعت على تفاصيل طلبك. هل لديك دليل المنهجية الخاص بالكلية؟",time:"10:32"},
{who:"me",text:"نعم، سأرفقه هنا. شكراً لك.",time:"10:35"}
];
let attachments=JSON.parse(localStorage.getItem("ah_files")||"null")||[
{id:"F-1001",name:"خطة-البحث-النهائية.pdf",size:842000,order:"AH-1024",who:"student",status:"accepted",progress:100,time:"أمس · 14:20"},
{id:"F-1002",name:"جدول-البيانات.xlsx",size:156000,order:"AH-1021",who:"student",status:"review",progress:100,time:"اليوم · 09:05"}
];
let page="overview", role="student", currentLang="ar";
const titles={overview:"نظرة عامة",services:"الخدمات الأكاديمية",researchers:"الباحثون والخبراء",orders:"طلباتي ومشاريعي",messages:"غرف المحادثة",library:"المكتبة الأكاديمية",payments:"المدفوعات",referral:"الإحالات والأرباح",manage:"إدارة الطلبات",admin:"لوحة الإدارة"};

function toast(s){let t=$("#toast");t.textContent=s;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2600)}
function save(){localStorage.setItem("ah_orders",JSON.stringify(orders));localStorage.setItem("ah_messages",JSON.stringify(messages));localStorage.setItem("ah_files",JSON.stringify(attachments));$("#orderCount").textContent=orders.length}
function money(n){return new Intl.NumberFormat("ar-DZ").format(n)+" دج"}
function fmtSize(b){return b>=1048576?(b/1048576).toFixed(1)+" م.ب":Math.max(1,Math.round(b/1024))+" ك.ب"}
function fileIcon(name){const e=(name.split(".").pop()||"").toLowerCase();if(e==="pdf")return"📕";if(["doc","docx","odt","rtf"].includes(e))return"📘";if(["xls","xlsx","csv","ods"].includes(e))return"📗";if(["ppt","pptx","odp"].includes(e))return"📙";if(["png","jpg","jpeg","gif","webp","svg"].includes(e))return"🖼️";if(["zip","rar","7z"].includes(e))return"🗜️";return"📄"}
const OK_EXT=["pdf","doc","docx","xls","xlsx","ppt","pptx","txt","csv","zip","png","jpg","jpeg","webp","rar"];
const MAX_SIZE=10*1024*1024;
function attachRow(a){return `<div class="file-row" data-file="${a.id}"><div class="file-icon">${fileIcon(a.name)}</div><div class="file-info"><b>${escapeHtml(a.name)}</b><small>${fmtSize(a.size)} · ${a.order} · ${a.time}</small>${a.progress<100?`<div class="file-progress"><span style="width:${a.progress}%"></span></div>`:""}</div><span class="status ${a.status==="accepted"?"done":"review"}">${a.progress<100?"جارٍ الرفع "+Math.round(a.progress)+"%":a.status==="accepted"?"مقبول ✓":"بانتظار مراجعة المقدم"}</span>${a.progress===100?`<button class="icon-btn" data-file-del="${a.id}" title="حذف">✕</button>`:""}</div>`}
function attachList(orderId){const list=attachments.filter(a=>a.order===orderId);if(!list.length)return`<p class="empty-files">لا توجد ملفات مرفقة بعد — ارفع أول ملف لمقدم الخدمة.</p>`;return list.map(attachRow).join("")}
function renderAttach(orderId){const box=$("#attachList");if(box)box.innerHTML=attachList(orderId)}
function uploadFiles(orderId,files){
  let added=0;
  [...files].forEach(f=>{
    const ext=(f.name.split(".").pop()||"").toLowerCase();
    if(!OK_EXT.includes(ext)){toast(`نوع الملف ".${ext}" غير مدعوف — الحمج: PDF, Office, صور, نص, ZIP`);return}
    if(f.size>MAX_SIZE){toast("حجم الملف يتجاوز الحد الأقصى 10 م.ب");return}
    if(attachments.some(a=>a.name===f.name&&a.order===orderId)){toast("هذا الملف مرفّق مسبقاً");return}
    const a={id:"F-"+Date.now().toString(36)+Math.floor(Math.random()*99),name:f.name,size:f.size,order:orderId,who:"student",status:"review",progress:0,time:new Date().toLocaleString("ar-DZ",{hour:"2-digit",minute:"2-digit",day:"numeric",month:"numeric"})};
    attachments.unshift(a);added++;simulateUpload(a,orderId);
  });
  if(added){save();renderAttach(orderId)}
}
function simulateUpload(a,orderId){
  const tick=setInterval(()=>{
    a.progress=Math.min(100,a.progress+Math.random()*26+9);
    if(a.progress>=100){clearInterval(tick);a.progress=100;save();renderAttach(orderId);
      toast(`تم رفع "${a.name}" — أُرسل لمقدم الخدمة للمراجعة`);
      setTimeout(()=>{a.status="accepted";save();renderAttach(orderId);if(page==="orders")render();toast(`قبل مقدم الخدمة الملف "${a.name}" ✓`)},4500);
    } else renderAttach(orderId);
  },420);
}
function statusClass(k){return k==="pending"?"pending":k==="review"?"review":k==="done"?"done":"pending"}
function nav(p){page=p;$("#pageTitle").textContent=titles[p]||p;$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===p));$("#sidebar").classList.remove("open");render()}
function sectionHead(title,sub,action=""){return `<div class="section-head"><div><h2>${title}</h2><p>${sub||""}</p></div>${action}</div>`}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

/* ================= views ================= */
function stats(){return `<div class="stats">
<div class="stat tilt shine"><div class="stat-head">إجمالي الطلبات <span class="stat-icon">▤</span></div><strong>${orders.length}</strong><small>طلباتك المسجلة</small></div>
<div class="stat tilt shine"><div class="stat-head">قيد الإنجاز <span class="stat-icon">◷</span></div><strong>${orders.filter(o=>o.key==="review").length}</strong><small>تتم متابعتها حالياً</small></div>
<div class="stat tilt shine"><div class="stat-head">مكتمل <span class="stat-icon">✓</span></div><strong>${orders.filter(o=>o.key==="done").length}</strong><small>أعمال تم تسليمها</small></div>
<div class="stat tilt shine"><div class="stat-head">رصيد المدفوعات <span class="stat-icon">◈</span></div><strong>9,000</strong><small>دج · بيانات تجريبية</small></div></div>`}
function orderRows(limit=5){return orders.slice(0,limit).map(o=>`<div class="order-row"><div class="order-icon">▤</div><div class="order-info"><b>${o.title}</b><small>${o.id} · ${o.provider}</small></div><span class="status ${statusClass(o.key)}">${o.status}</span><b class="price">${money(o.amount)}</b></div>`).join("")||'<div class="empty">لا توجد طلبات حتى الآن.</div>'}

function overview(){return `<div class="hero">
<div class="hero-text">
<div class="eyebrow">ACADEMIC WORKSPACE · 3D EDITION</div>
<h1>مرحباً بك في <span class="grad">Academia Hub</span> 👋</h1>
<p>مساحتك لتنظيم خدماتك الأكاديمية والتواصل مع الخبراء ومتابعة مشاريعك — الآن بواجهة ثلاثية الأبعاد كاملة التفاعل.</p>
<div class="welcome-actions"><button class="btn btn-primary" data-action="new-order">＋ إنشاء طلب جديد</button><button class="btn btn-light" data-page="services">استكشف الخدمات ←</button></div>
<div class="hero-chips"><span class="chip">◇ مجسم تفاعلي WebGL</span><span class="chip">◈ بطاقات تميل حسب المؤشر</span><span class="chip">◉ كارت 3D قابل للقلب</span><span class="chip">✦ انتقالات حركية</span></div>
</div>
<div class="hero-visual" id="heroVisual">
<div class="hero-ring"></div>
<canvas id="heroCanvas"></canvas>
<div class="hero-fallback"><div class="cube-logo"><div class="cube-inner"><span class="face f1">A</span><span class="face f2">H</span><span class="face f3">A</span><span class="face f4">H</span><span class="face f5">3D</span><span class="face f6">3D</span></div></div></div>
<div class="hero-hint">اسحب المجسم للتدوير · حرّك المؤشر فوقه</div>
</div>
</div>
${stats()}
${sectionHead("آخر الطلبات","تابع حالة مشاريعك الحالية",'<button class="text-link" data-page="orders">عرض كل الطلبات ←</button>')}
<div class="panel"><div class="panel-title"><b>المشاريع النشطة</b><small>آخر تحديث قبل قليل</small></div>${orderRows(4)}</div>
<div class="grid-2"><div>${sectionHead("خدمات قد تهمك","اختيارات شائعة")}<div class="panel">${services.slice(0,3).map(s=>`<div class="order-row"><div class="order-icon">${s.icon}</div><div class="order-info"><b>${s.title}</b><small>${s.cat}</small></div><button class="btn btn-outline btn-small" data-service="${s.type}">التفاصيل</button></div>`).join("")}</div></div>
<div>${sectionHead("آخر النشاطات","تحديثات حسابك")}<div class="panel"><div class="activity"><i class="activity-dot"></i><div><b>تم إنشاء طلبك AH-1024</b><small>اليوم · بانتظار تأكيد العربون</small></div></div><div class="activity"><i class="activity-dot"></i><div><b>وصلتك رسالة من الباحث</b><small>اليوم · غرفة مشروع المنهجية</small></div></div><div class="activity"><i class="activity-dot"></i><div><b>تم تحديث المكتبة الأكاديمية</b><small>أمس · تمت إضافة موارد جديدة</small></div></div></div></div></div>`}

function servicesPage(){return `${sectionHead("الخدمات الأكاديمية","اختر الخدمة المناسبة، وسنساعدك في الوصول إلى المختص المناسب.")}<div class="toolbar"><input class="search" id="serviceSearch" placeholder="ابحث عن خدمة..."><select class="filter" id="serviceFilter"><option value="">كل المجالات</option>${[...new Set(services.map(s=>s.cat))].map(x=>`<option>${x}</option>`).join("")}</select><span class="tag">خدمات إرشاد ودعم أكاديمي</span></div><div class="cards" id="serviceCards">${serviceCards(services)}</div>`}
function serviceCards(arr){return arr.map(s=>`<article class="service-card tilt shine"><div class="card-top"><span class="tag">${s.cat}</span><span class="mini-cube"><span class="mc-face mc-top"></span><span class="mc-face mc-front"></span><span class="mc-face mc-side"></span></span></div><h3>${s.title}</h3><p>${s.desc}</p><div class="meta"><span>◷ حسب الاتفاق</span><span>◎ ${s.langs}</span></div><div class="card-foot"><div class="price">${money(s.price)} <small>${s.unit}</small></div><button class="btn btn-dark btn-small" data-service="${s.type}">اطلب الخدمة ←</button></div></article>`).join("")}

function researchersPage(){return `${sectionHead("الباحثون والخبراء","بطاقات ثلاثية الأبعاد — مرّر فوقها أو انقر لقلب البطاقة.")}<div class="toolbar"><input class="search" id="researcherSearch" placeholder="ابحث باسم الباحث أو التخصص..."><select class="filter"><option>كل التخصصات</option><option>علوم اجتماعية</option><option>إحصاء</option><option>لغات</option></select></div><div class="cards" id="researcherCards">${researcherCards(researchers)}</div>`}
function researcherCards(arr){return arr.map(r=>`<div class="flip" tabindex="0"><div class="flip-inner">
<div class="flip-front"><div class="researcher-avatar">${r.initial}</div><h3>${r.name} <span class="ok">✓</span></h3><p>${r.field}</p><div class="stars">★★★★★ <span>${r.rating} · ${r.jobs} مشروعاً</span></div><span class="tag">باحث موثّق تجريبياً</span><small class="flip-hint">مرّر أو انقر لقلب البطاقة ↻</small></div>
<div class="flip-back"><h3>${r.name}</h3><p>${r.field}</p><ul class="back-list"><li>التقييم: ${r.rating} من 5</li><li>${r.jobs} مشروعاً منجزاً</li><li>ملف موثّق تجريبياً</li></ul><button class="btn btn-primary btn-small" data-researcher="${r.name}">عرض الملف وطلب استشارة</button></div>
</div></div>`).join("")}

function ordersPage(){return `${sectionHead("طلباتي ومشاريعي","جميع طلباتك ومراحل تنفيذها.",'<button class="btn btn-primary btn-small" data-action="new-order">＋ طلب جديد</button>')}<div class="toolbar"><select class="filter" id="orderFilter"><option value="">كل الحالات</option><option value="pending">بانتظار العربون</option><option value="review">قيد الإنجاز</option><option value="done">مكتمل</option></select></div><div class="table-wrap"><table class="data-table"><thead><tr><th>رقم الطلب</th><th>الخدمة</th><th>الباحث</th><th>القيمة</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody id="ordersTable">${orders.map(o=>`<tr><td><b>${o.id}</b></td><td>${o.title}</td><td>${o.provider}</td><td>${money(o.amount)}</td><td><span class="status ${statusClass(o.key)}">${o.status}</span></td><td><button class="btn btn-outline btn-small" data-order="${o.id}">التفاصيل</button></td></tr>`).join("")}</tbody></table></div>`}

function chatBubble(m){if(m.file)return`<div class="bubble ${m.who==="me"?"mine":""} file-bubble"><span class="fb-ic">${fileIcon(m.file)}</span><span class="fb-t"><b>${escapeHtml(m.file)}</b><small>${fmtSize(m.size||0)} · ${m.status==="accepted"?"مقبول ✓":m.status==="review"?"بانتظار مراجعة المقدم":"جارٍ الرفع..."}</small></span><small>${m.time}</small></div>`;return`<div class="bubble ${m.who==="me"?"mine":""}">${escapeHtml(m.text)}<small>${m.time}</small></div>`}
function messagesPage(){return `${sectionHead("غرف المحادثة","تواصل مع الباحثين ضمن غرفة خاصة بكل مشروع.")}<div class="chat-layout"><div class="chat-list"><div class="chat-person active"><b>د. سمير بوزيان</b><small>طلب استشارة المنهجية · AH-1024</small></div><div class="chat-person"><b>أ. ليلى قادري</b><small>تدقيق لغوي · AH-1021</small></div></div><div class="chat-window"><div class="chat-head">د. سمير بوزيان <span class="tag">غرفة المشروع AH-1024</span></div><div class="chat-messages" id="chatMessages">${messages.map(chatBubble).join("")}</div><form class="chat-compose" id="chatForm"><label class="clip-btn" for="chatFile" title="إرفاق ملف لمقدم الخدمة">📎</label><input type="file" id="chatFile" multiple hidden><input id="chatInput" placeholder="اكتب رسالتك هنا..." required><button class="btn btn-dark">إرسال ↗</button></form></div></div><p style="font-size:10px;color:#667191;margin-top:10px">المحادثات والملفات في هذه النسخة محفوظة محلياً على المتصفح وليست اتصالاً حقيقياً بمستخدم آخر.</p>`}

function libraryPage(){return `${sectionHead("المكتبة الأكاديمية","كتب ونماذج ثلاثية الأبعاد — مرّر فوق الغلاف ليُفتح.")}<div class="books">${docs.map(d=>`<div class="book-card"><div class="book ${d.c}"><div class="book-spine"></div><div class="book-pages"><p>${d.m}</p></div><div class="book-cover"><span class="book-tag">${d.tag}</span><b>${d.t}</b><small>ACADEMIA HUB</small></div></div><div class="book-info"><b>${d.t}</b><small>${d.m}</small><button class="btn btn-outline btn-small" data-action="preview">معاينة الوثيقة</button></div></div>`).join("")}</div>
${sectionHead("نماذج مذكرات منجزة","معاينة توضيحية لعينات من المذكرات المسلّمة — اضغط لفتح المعاينة الكاملة.")}
<div class="theses">${theses.map(t=>`<div class="thesis-card tilt shine"><div class="thesis-cover"><small>${t.level.toUpperCase?.()||t.level} · ${t.year}</small><b>${t.title}</b></div><div class="thesis-info"><h3>${t.title}</h3><p>${t.field} · ${t.pages} صفحة · ${t.author}</p><button class="btn btn-outline btn-small" data-thesis="${t.id}">📖 معاينة المذكرة</button></div></div>`).join("")}</div>
<p style="font-size:10px;color:var(--dim-text);margin-top:12px;line-height:1.9">جميع النماذج أعلاه بيانات توضيحية غير حقيقية أُنشئت لغرض عرض الواجهة فقط، ولا تمثل أعمالاً مسلّمة فعلياً أو بيانات طلاب حقيقية.</p>`}

function paymentsPage(){return `${sectionHead("المدفوعات والفواتير","تابع العربون والمبالغ المتبقية. هذه محاكاة وليست معاملات مالية حقيقية.")}<div class="grid-2"><div class="pay-card"><span class="tag">طلب AH-1024</span><h3>استشارة في منهجية البحث الوصفي</h3><div class="pay-amount">${money(18000)}</div><div class="progress"><span></span></div><div style="display:flex;justify-content:space-between;font-size:10px;color:#8d99b8;margin:9px 0 17px"><span>العربون المطلوب: ${money(5400)}</span><span>30%</span></div><div class="ccard tilt shine" style="margin-bottom:16px"><div class="cc-top"><span>ACADEMIA HUB</span><span class="cc-brand">DEMO CARD</span></div><div class="cc-chip"></div><div class="cc-num">•••• •••• •••• 2026</div><div class="cc-bot"><span>AHMED · DEMO</span><span>12/29</span></div><div class="cc-shine"></div></div><button class="btn btn-primary" data-action="pay-deposit">محاكاة دفع العربون</button></div>
<div class="pay-card"><span class="tag">طرق الدفع المتاحة في النموذج</span><h3>اختر طريقة الدفع التجريبية</h3><div class="order-row"><div class="order-icon">C</div><div class="order-info"><b>الدفع الإلكتروني</b><small>واجهة محاكاة فقط — لا يتم خصم أي مبلغ</small></div></div><div class="order-row"><div class="order-icon">▧</div><div class="order-info"><b>الدفع اليدوي</b><small>إرفاق إثبات دفع تجريبي لمراجعته</small></div></div><p style="font-size:10px;color:#f0c27b;line-height:1.8">لن يتم إرسال أموال أو التواصل مع بنك أو بوابة دفع حقيقية من هذه النسخة.</p></div></div>`}

function referralPage(){
  const rows=refState.rows;
  const earned=rows.filter(r=>r.key==="done").reduce((s,r)=>s+Math.round(r.amount*r.rate),0);
  const pending=rows.filter(r=>r.key!=="done").reduce((s,r)=>s+Math.round(r.amount*r.rate),0);
  const link=`https://academia-hub-dz.pages.dev/?ref=${refState.code}`;
  return `${sectionHead("الإحالات والأرباح","اجلب زبوناً لمقدم خدمة واحصل على عمولة عند إتمام الصفقة.")}
  <div class="steps">
    <div class="step"><i>1</i><b>شارك رابطك الخاص</b><small>انسخ رمز الإحالة أو الرابط وأرسله لصديقك أو زبونك المحتمل.</small></div>
    <div class="step"><i>2</i><b>يطلب الزبون خدمة</b><small>عند تسجيل الزبون عبر رابطك تُسجَّل الإحالة وتتبع مراحل الصفقة تلقائياً.</small></div>
    <div class="step"><i>3</i><b>احصل على عمولتك</b><small>تُصرف العمولة (10% من قيمة الطلب) بعد تأكيد دفع الزبون للمقدم — لا عمولة قبل التحصيل.</small></div>
  </div>
  <div class="grid-2" style="margin-top:16px">
    <div class="pay-card"><span class="tag">رمز الإحالة الخاص بك</span><div class="ref-code" id="refCode">${refState.code}</div>
      <p class="ref-link">رابط الدعوة: <span id="refLink">${link}</span></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-primary" data-ref="copy">نسخ الرابط</button>
        <button class="btn btn-outline" data-ref="simulate">محاكاة إحالة جديدة</button>
      </div>
      <div class="order-row" style="margin-top:14px"><div class="order-info"><b>عدد النقرات على الرابط</b><small>زيارات تجريبية مسجّلة محلياً</small></div><strong>${refState.clicks}</strong></div>
    </div>
    <div class="pay-card"><span class="tag">ملخص أرباحك</span>
      <div class="grid-2" style="gap:12px">
        <div><small style="font-size:10px;color:var(--dim-text)">عمولات مؤكَّدة</small><div class="pay-amount" style="color:#34d399">${money(earned)}</div></div>
        <div><small style="font-size:10px;color:var(--dim-text)">قيد التأكيد</small><div class="pay-amount">${money(pending)}</div></div>
      </div>
      <p style="font-size:10px;color:var(--dim-text);line-height:1.9;margin-top:12px">العمولة = 10% من قيمة الطلب بعد دفع الزبون. لا تُحتسب على الطلبات الملغاة أو المسترجعة، ولا تُصرف إذا تبيّن أن الزبون هو نفس المقدم (منع الاحتيال الذاتي).</p>
      <button class="btn btn-outline" data-ref="export">تصدير كشف الإحالات CSV</button>
    </div>
  </div>
  <div class="panel" style="margin-top:16px"><div class="panel-title"><b>سجل الإحالات</b><small>${rows.length} إحالة</small></div>
  <div class="table-wrap"><table class="data-table"><thead><tr><th>الرقم</th><th>الزبون</th><th>مقدم الخدمة</th><th>قيمة الطلب</th><th>العمولة</th><th>المرحلة</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td><b>${r.id}</b></td><td>${r.customer}</td><td>${r.provider}</td><td>${money(r.amount)}</td><td>${money(Math.round(r.amount*r.rate))} <small style="color:var(--dim-text)">(${Math.round(r.rate*100)}%)</small></td><td><span class="status ${r.key==="done"?"done":r.key==="paid"?"review":"pending"}">${r.status}</span></td></tr>`).join("")}
  </tbody></table></div></div>
  <div class="panel" style="margin-top:16px"><div class="panel-title"><b>كيف توزَّع العمولة بعدل؟ — النموذج المقترح</b></div>
  <ul class="rules-list">
    <li>نسبة ثابتة <b>10%</b> من قيمة الطلب تُدفع من محفظة المنصة (عمولة الخدمة) — لا تُخصم من حق مقدم الخدمة، فتبقى أسعاره موحدة للجميع.</li>
    <li><b>الصرف بعد التحصيل فقط:</b> تُثبت العمولة بعد تأكيد دفع كامل القيمة (أو العربون 30% + الاستلام)، لمنع الإحالات الوهمية.</li>
    <li><b>مدة التتبع 60 يوماً:</b> إذا لم يطلب الزبون خلالها تنتهي الإحالة تلقائياً، وتُلغى أي عمولة ناتجة عن إعادة التسجيل بنفس الجهاز (منع التلاعب).</li>
    <li><b>سقف شهري وتحقق يدوي:</b> للعمولات الكبيرة أو المتكررة من نفس المصدر يمر طلب بتحقق يدوي لحماية الطرفين.</li>
    <li><b>شفافية كاملة:</b> يرى الزبون ومقدم الخدمة وحالة الإحالة وقيمتها في هذه الصفحة، ويُصدَّر كشف CSV لكل الأطراف.</li>
    <li>هذه الميزة <b>نموذج تجريبي محلي</b>: لا تحويلات مالية حقيقية ولا اتصال بمحافظ إلكترونية.</li>
  </ul></div>`;
}

function managePage(){return `${sectionHead("إدارة الطلبات","مساحة تجريبية لفريق المنصة لمراجعة الطلبات وتحديثها.")}<div class="table-wrap"><table class="data-table"><thead><tr><th>الطلب</th><th>العميل</th><th>القيمة</th><th>الحالة</th><th>إجراء الفريق</th></tr></thead><tbody>${orders.map(o=>`<tr><td><b>${o.id}</b><br>${o.title}</td><td>أحمد محمد</td><td>${money(o.amount)}</td><td><span class="status ${statusClass(o.key)}">${o.status}</span></td><td><button class="btn btn-outline btn-small" data-order="${o.id}">مراجعة</button></td></tr>`).join("")}</tbody></table></div>`}

function adminPage(){return `${sectionHead("لوحة إدارة Academia Hub","مؤشرات تشغيلية تجريبية لإدارة المنصة.")}${stats()}<div class="grid-2"><div class="panel"><div class="panel-title"><b>ملخص المنصة</b><small>بيانات Demo</small></div>${[["عدد الباحثين المعتمدين","24"],["الخدمات المنشورة","38"],["طلبات هذا الشهر","76"],["طلبات تحتاج مراجعة","5"]].map(x=>`<div class="order-row"><div class="order-info"><b>${x[0]}</b></div><strong>${x[1]}</strong></div>`).join("")}</div><div class="panel"><div class="panel-title"><b>إجراءات الإدارة</b></div><button class="btn btn-outline" data-action="new-order">إنشاء طلب تجريبي</button> <button class="btn btn-outline" data-action="export">تصدير الطلبات CSV</button><p style="font-size:10px;color:#667191;line-height:1.8">هذه اللوحة تعرض بيانات محلية توضيحية ولا تمنح صلاحيات حقيقية أو تتصل بخادم.</p></div></div>`}

/* ================= 3D hero (WebGL) ================= */
let hero=null;
function disposeHero(){
  if(!hero)return;
  cancelAnimationFrame(hero.raf);
  window.removeEventListener("resize",hero.onResize);
  window.removeEventListener("pointerup",hero.onUp);
  try{hero.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});hero.renderer.dispose()}catch(e){}
  hero=null;
}
function initHero(){
  const box=$("#heroVisual"), canvas=$("#heroCanvas");
  if(!box||!canvas)return;
  if(typeof THREE==="undefined"){box.classList.add("no3d");return}
  try{
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(45,1,.1,100); camera.position.set(0,0,7.4);
    const group=new THREE.Group(); scene.add(group);

    const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35,1),new THREE.MeshStandardMaterial({color:0x111c38,metalness:.92,roughness:.22,emissive:0x0a1a36,emissiveIntensity:.9}));
    group.add(core);
    const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,1),new THREE.MeshBasicMaterial({color:0xf0c27b,wireframe:true,transparent:true,opacity:.25}));
    group.add(shell);
    const shell2=new THREE.Mesh(new THREE.TorusGeometry(2.6,.012,6,90),new THREE.MeshBasicMaterial({color:0x6ee7ff,transparent:true,opacity:.55}));
    shell2.rotation.x=Math.PI/2.4; group.add(shell2);

    const defs=[
      {g:new THREE.OctahedronGeometry(.33),c:0x6ee7ff,r:2.95,s:1.15,t:0},
      {g:new THREE.TorusGeometry(.3,.1,12,40),c:0xf0c27b,r:3.35,s:-.85,t:1.6},
      {g:new THREE.BoxGeometry(.42,.42,.42),c:0xa78bfa,r:2.65,s:1.7,t:3.1},
      {g:new THREE.DodecahedronGeometry(.27),c:0x34d399,r:3.7,s:-1.25,t:4.6},
      {g:new THREE.TetrahedronGeometry(.3),c:0xf87171,r:3.05,s:1.4,t:5.7}
    ];
    const orbiters=defs.map(d=>{const m=new THREE.Mesh(d.g,new THREE.MeshStandardMaterial({color:d.c,emissive:d.c,emissiveIntensity:.4,metalness:.6,roughness:.3}));m.userData=d;group.add(m);return m});

    const N=700,pos=new Float32Array(N*3);
    for(let i=0;i<N;i++){const r=4.2+Math.random()*6,t=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);pos[i*3]=r*Math.sin(p)*Math.cos(t);pos[i*3+1]=r*Math.sin(p)*Math.sin(t);pos[i*3+2]=r*Math.cos(p)}
    const starsGeo=new THREE.BufferGeometry(); starsGeo.setAttribute("position",new THREE.BufferAttribute(pos,3));
    const stars=new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0x9db4ff,size:.05,transparent:true,opacity:.75}));
    scene.add(stars);

    scene.add(new THREE.AmbientLight(0x8ea8ff,.75));
    const d1=new THREE.DirectionalLight(0xffd9a0,2.6); d1.position.set(4,5,6); scene.add(d1);
    const d2=new THREE.DirectionalLight(0x66aaff,1.6); d2.position.set(-5,-2,-4); scene.add(d2);
    const d3=new THREE.DirectionalLight(0xa78bfa,.9); d3.position.set(0,-5,3); scene.add(d3);

    let tx=0,ty=0,baseX=0,baseY=0,vx=0,vy=0,drag=false,lx=0,ly=0;
    const onMove=e=>{const r=box.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;if(drag){vx+=(e.clientX-lx)*.006;vy+=(e.clientY-ly)*.006;lx=e.clientX;ly=e.clientY}};
    const onDown=e=>{drag=true;lx=e.clientX;ly=e.clientY};
    const onUp=()=>drag=false;
    box.addEventListener("pointermove",onMove);
    box.addEventListener("pointerdown",onDown);
    window.addEventListener("pointerup",onUp);

    const onResize=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
    onResize(); window.addEventListener("resize",onResize);

    let last=performance.now();
    const loop=t=>{
      const dt=Math.min(.05,(t-last)/1000); last=t;
      baseY+=.004+vx; baseX=Math.max(-1,Math.min(1,baseX+vy)); vx*=.93; vy*=.93;
      group.rotation.y=baseY+tx*.55;
      group.rotation.x=Math.max(-.9,Math.min(.9,baseX+ty*.45));
      core.rotation.y+=dt*.35; core.rotation.x+=dt*.12;
      shell.rotation.y-=dt*.14; shell.rotation.x+=dt*.05;
      shell2.rotation.z+=dt*.2;
      orbiters.forEach(m=>{const u=m.userData,a=t*.001*u.s+u.t;m.position.set(Math.cos(a)*u.r,Math.sin(a*.8)*.9,Math.sin(a)*u.r);m.rotation.x+=dt*1.6;m.rotation.y+=dt*2.1});
      stars.rotation.y+=dt*.02;
      renderer.render(scene,camera);
      hero.raf=requestAnimationFrame(loop);
    };
    hero={renderer,scene,camera,onResize,onUp,raf:requestAnimationFrame(loop)};
  }catch(err){console.warn("3D fallback:",err);box.classList.add("no3d")}
}

/* ================= render & bindings ================= */
function render(){
  const views={overview,services:servicesPage,researchers:researchersPage,orders:ordersPage,messages:messagesPage,library:libraryPage,payments:paymentsPage,referral:referralPage,manage:managePage,admin:adminPage};
  disposeHero();
  $("#content").innerHTML=`<div class="page3d">${(views[page]||overview)()}</div>`;
  bindPage(); bindTilt();
  if(page==="overview")initHero();
}
function bindTilt(root){
  $$(".tilt",root||document).forEach(el=>{
    if(el._tilt)return; el._tilt=true;
    el.addEventListener("pointermove",e=>{
      const r=el.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
      el.style.setProperty("--rx",(-py*9).toFixed(2)+"deg");
      el.style.setProperty("--ry",(px*11).toFixed(2)+"deg");
      el.style.setProperty("--mx",((px+.5)*100).toFixed(1)+"%");
      el.style.setProperty("--my",((py+.5)*100).toFixed(1)+"%");
    });
    el.addEventListener("pointerleave",()=>{el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg")});
  });
}
function bindPage(){
  const c=$("#content");
  c.addEventListener("click",e=>{
    const b=e.target.closest("[data-page],[data-action],[data-service],[data-order],[data-researcher],[data-thesis],[data-ref]");
    if(b){
      if(b.dataset.page)return nav(b.dataset.page);
      if(b.dataset.action){const a=b.dataset.action;if(a==="new-order")newOrder();if(a==="preview")preview();if(a==="pay-deposit")payDeposit();if(a==="export")exportCSV();return}
      if(b.dataset.thesis)return thesisPreview(b.dataset.thesis);
      if(b.dataset.ref)return refAction(b.dataset.ref);
      if(b.dataset.service)return newOrder(b.dataset.service);
      if(b.dataset.order)return orderDetails(b.dataset.order);
      if(b.dataset.researcher)return researcherProfile(b.dataset.researcher);
    }
    const fl=e.target.closest(".flip");
    if(fl)fl.classList.toggle("flipped");
  });
  c.addEventListener("keydown",e=>{
    if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("flip")){e.preventDefault();e.target.classList.toggle("flipped")}
  });
  let ss=$("#serviceSearch");if(ss)ss.oninput=filterServices;
  let sf=$("#serviceFilter");if(sf)sf.onchange=filterServices;
  let rf=$("#researcherSearch");if(rf)rf.oninput=()=>{$("#researcherCards").innerHTML=researcherCards(researchers.filter(r=>(r.name+r.field).includes(rf.value)))};
  let of=$("#orderFilter");if(of)of.onchange=()=>{$$("#ordersTable tr").forEach((tr,i)=>tr.style.display=!of.value||orders[i]?.key===of.value?"":"none")};
  let cf=$("#chatForm");if(cf)cf.onsubmit=e=>{e.preventDefault();let inp=$("#chatInput");if(!inp.value.trim())return;messages.push({who:"me",text:inp.value.trim(),time:new Date().toLocaleTimeString("ar-DZ",{hour:"2-digit",minute:"2-digit"})});save();$("#chatMessages").innerHTML=messages.map(chatBubble).join("");inp.value="";$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;toast("تم حفظ الرسالة في المحاكاة المحلية")};
  let chatFile=$("#chatFile");if(chatFile)chatFile.onchange=()=>{
    const files=[...chatFile.files];if(!files.length)return;
    files.forEach(f=>{
      const ext=(f.name.split(".").pop()||"").toLowerCase();
      if(!OK_EXT.includes(ext)){toast(`نوع الملف ".${ext}" غير مدعوف`);return}
      if(f.size>MAX_SIZE){toast("حجم الملف يتجاوز 10 م.ب");return}
      const a={id:"F-"+Date.now().toString(36)+Math.floor(Math.random()*99),name:f.name,size:f.size,order:"AH-1024",who:"student",status:"review",progress:0,time:new Date().toLocaleString("ar-DZ",{hour:"2-digit",minute:"2-digit",day:"numeric",month:"numeric"})};
      attachments.unshift(a);
      messages.push({who:"me",file:f.name,size:f.size,status:"uploading",time:new Date().toLocaleTimeString("ar-DZ",{hour:"2-digit",minute:"2-digit"})});
      save();
      $("#chatMessages").innerHTML=messages.map(chatBubble).join("");
      $("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;
      simulateChatUpload(a);
    });
    chatFile.value="";
  };
}
function simulateChatUpload(a){
  const tick=setInterval(()=>{
    a.progress=Math.min(100,a.progress+Math.random()*26+9);
    if(a.progress>=100){clearInterval(tick);a.progress=100;a.status="review";save();
      const refresh=()=>{if(page==="messages"&&$("#chatMessages"))$("#chatMessages").innerHTML=messages.map(chatBubble).join("")};
      const idx=messages.findIndex(m=>m.file===a.name&&m.status!=="accepted");
      if(idx>-1)messages[idx].status="review";
      refresh();
      toast(`تم إرسال "${a.name}" للمقدم في غرفة المحادثة`);
      setTimeout(()=>{a.status="accepted";save();const i2=messages.findIndex(m=>m.file===a.name);if(i2>-1)messages[i2].status="accepted";save();refresh();
        toast(`قبل د. سمير بوزيان الملف "${a.name}" ✓`)},4500);
    }
  },420);
}
function filterServices(){let q=$("#serviceSearch").value.toLowerCase(),c=$("#serviceFilter").value;let arr=services.filter(s=>(s.title+s.desc+s.cat).toLowerCase().includes(q)&&(!c||s.cat===c));$("#serviceCards").innerHTML=serviceCards(arr)}

/* ================= modals ================= */
function openModal(html){$("#modalBody").innerHTML=html;$("#modalBackdrop").classList.add("show")}
function closeModal(){$("#modalBackdrop").classList.remove("show")}
function newOrder(serviceType=""){let s=services.find(x=>x.type===serviceType);openModal(`<h2>إنشاء طلب خدمة أكاديمية</h2><form id="newOrderForm" class="form-grid"><div class="field full"><label>عنوان الطلب</label><input name="title" required value="${s?s.title:""}" placeholder="مثال: استشارة في خطة البحث"></div><div class="field"><label>نوع الخدمة</label><select name="service"><option>${s?s.title:"استشارة منهجية"}</option>${services.filter(x=>!s||x.type!==s.type).map(x=>`<option>${x.title}</option>`).join("")}</select></div><div class="field"><label>التخصص</label><select name="specialty"><option>علوم الإعلام والاتصال</option><option>العلوم الإنسانية والاجتماعية</option><option>الاقتصاد والتسيير</option><option>الحقوق</option><option>العلوم والتكنولوجيا</option><option>اللغات والترجمة</option></select></div><div class="field"><label>المنهجية المطلوبة</label><select name="method"><option>المنهج الوصفي</option><option>المنهج التحليلي</option><option>المنهج التجريبي</option><option>دراسة الحالة</option><option>المنهج المختلط</option><option>غير محدد / أحتاج استشارة</option></select></div><div class="field"><label>لغة العمل</label><select name="language"><option>العربية</option><option>الفرنسية</option><option>الإنجليزية</option></select></div><div class="field"><label>الميزانية التقديرية (دج)</label><input name="budget" type="number" min="0" placeholder="مثال: 15000"></div><div class="field"><label>الموعد المطلوب</label><input name="deadline" type="date"></div><div class="field full"><label>تفاصيل الطلب</label><textarea name="brief" required placeholder="اشرح احتياجك، المرحلة التي وصلت إليها، والمطلوب بالتحديد..."></textarea></div><div class="field full"><label><input type="checkbox" required style="width:auto"> أؤكد أنني أطلب دعماً أكاديمياً مشروعاً وأحترم النزاهة العلمية وحقوق الملكية.</label></div><div class="field full"><button class="btn btn-primary">إرسال الطلب للمراجعة</button></div></form>`);$("#newOrderForm").onsubmit=e=>{e.preventDefault();let fd=new FormData(e.target),id="AH-"+(1025+orders.length);orders.unshift({id,title:fd.get("title"),service:fd.get("service"),provider:"سيتم تعيين مختص",amount:Number(fd.get("budget"))||0,deposit:0,status:"قيد مراجعة الطلب",key:"review"});save();closeModal();nav("orders");toast("تم تسجيل طلبك التجريبي بنجاح")}}
function orderDetails(id){let o=orders.find(x=>x.id===id);if(!o)return;openModal(`<h2>تفاصيل الطلب ${o.id}</h2><div class="order-row"><div class="order-info"><b>${o.title}</b><small>${o.provider}</small></div><span class="status ${statusClass(o.key)}">${o.status}</span></div><div class="grid-2" style="margin-top:14px"><div class="pay-card"><small>قيمة الطلب</small><div class="pay-amount">${money(o.amount)}</div></div><div class="pay-card"><small>العربون التقديري (30%)</small><div class="pay-amount">${money(Math.round(o.amount*.3))}</div></div></div><div class="panel attach-panel"><div class="panel-title"><b>📤 ملفات الطلب — إرسال لمقدم الخدمة</b><small>PDF · Office · صور · ZIP — حتى 10 م.ب</small></div><label class="attach-zone" for="fileInput"><span class="attach-ic">⬆️</span><b>اسحب الملفات هنا أو اضغط للاختيار</b><small>يُرسل فوراً لمقدم الخدمة للمراجعة (محاكاة محلية)</small></label><input type="file" id="fileInput" multiple hidden><div class="attach-list" id="attachList">${attachList(o.id)}</div></div><p style="font-size:11px;color:#8d99b8;line-height:1.9">بعد مراجعة الطلب سيتم إرسال عرض سعر نهائي، ثم تأكيد العربون قبل بدء التنفيذ. هذه دورة تجريبية.</p><div class="modal-actions"><button class="btn btn-primary" onclick="closeModal();nav('payments')">الانتقال للمدفوعات</button><button class="btn btn-outline" onclick="closeModal();nav('messages')">فتح غرفة المحادثة</button></div>`);
  const fi=$("#fileInput");
  fi.onchange=()=>{uploadFiles(o.id,fi.files);fi.value=""};
  const zone=$(".attach-zone");
  zone.addEventListener("dragover",e=>{e.preventDefault();zone.classList.add("drag")});
  zone.addEventListener("dragleave",()=>zone.classList.remove("drag"));
  zone.addEventListener("drop",e=>{e.preventDefault();zone.classList.remove("drag");uploadFiles(o.id,e.dataTransfer.files)});
}
function researcherProfile(name){let r=researchers.find(x=>x.name===name);if(!r)return;openModal(`<h2>${r.name}</h2><p>${r.field}</p><p class="stars">★★★★★ <span style="color:#8d99b8">${r.rating} · ${r.jobs} مشروعاً منجزاً · ملف موثّق تجريبياً</span></p><p style="font-size:12px;color:#8d99b8;line-height:1.8">يقدم هذا الباحث خدمات الاستشارة والتوجيه ضمن تخصصه. يمكنك إرسال طلب ليتم التواصل معك.</p><button class="btn btn-primary" onclick="closeModal();newOrder()">اطلب استشارة</button>`)}
function thesisPreview(id){let t=theses.find(x=>x.id===id);if(!t)return;openModal(`<h2>معاينة مذكرة منجزة — ${t.id}</h2><div class="thesis-doc"><div class="td-cover"><small>${t.level} · ${t.year}</small><h3>${t.title}</h3><p>${t.field}<br>${t.pages} صفحة · ${t.author}</p></div><div class="td-body"><h4>الملخص</h4><p>${t.abstract}</p><h4>فهرس المحتويات</h4><ol class="td-toc">${t.toc.map(x=>`<li>${x}</li>`).join("")}</ol><h4>مقتطف من المتن</h4><p>${t.excerpt}</p></div></div><div class="td-note">نموذج توضيحي غير حقيقي أُعدّ لعرض الواجهة فقط — لا يمثّل مذكرة مسلّمة فعلياً ولا بيانات طالب حقيقية.</div><div class="modal-actions"><button class="btn btn-outline" onclick="closeModal()">إغلاق المعاينة</button><button class="btn btn-primary" onclick="closeModal();newOrder()">اطلب مذكرة مشابهة</button></div>`)}
function refAction(a){
  if(a==="copy"){const link=`https://academia-hub-dz.pages.dev/?ref=${refState.code}`;
    (navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(()=>toast("تم نسخ رابط الإحالة")).catch(()=>toast(link));return}
  if(a==="simulate"){refState.clicks++;const n=refState.rows.length+1;
    const pool=[["زبون تجريبي #"+n,"د. أمين شريف",9500],["زبون تجريبي #"+n,"أ. مريم بن عيسى",15000],["زبون تجريبي #"+n,"د. سمير بوزيان",22000]];
    const p=pool[n%pool.length];
    refState.rows.unshift({id:"R-"+(100+n),customer:p[0],provider:p[1],amount:p[2],rate:.1,stage:2,status:"بانتظار دفع الزبون",key:"pending"});
    localStorage.setItem("ah_ref",JSON.stringify(refState));render();toast("تمت محاكاة إحالة جديدة — العمولة تُحتسب بعد الدفع");return}
  if(a==="export"){let rows=[["الرقم","الزبون","مقدم الخدمة","قيمة الطلب","نسبة العمولة","قيمة العمولة","الحالة"],...refState.rows.map(r=>[r.id,r.customer,r.provider,r.amount,Math.round(r.rate*100)+"%",Math.round(r.amount*r.rate),r.status])];
    let csv="\\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\\n");
    let el=document.createElement("a");el.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));el.download="academia-hub-referrals-demo.csv";el.click();URL.revokeObjectURL(el.href);toast("تم تصدير كشف الإحالات")}
}
function preview(){openModal(`<h2>معاينة وثيقة — نموذج تجريبي</h2><div class="watermark-preview"><h3>دليل إعداد البحث الأكاديمي</h3><p>تبدأ عملية إعداد البحث بتحديد موضوع واضح قابل للدراسة، ثم صياغة الإشكالية والأسئلة البحثية بما يتناسب مع طبيعة التخصص وأهداف الدراسة.</p><p>يتم اختيار المنهج العلمي وأدوات جمع البيانات بناءً على طبيعة المشكلة البحثية، مع الالتزام بالتوثيق العلمي والأمانة الأكاديمية.</p><p>هذه معاينة توضيحية فقط. العلامة المائية الظاهرة نموذج بصري، وليست نظام حماية ملفات حقيقياً.</p></div><div class="modal-actions"><button class="btn btn-outline" onclick="closeModal()">إغلاق المعاينة</button></div>`)}
function payDeposit(){openModal(`<h2>محاكاة دفع العربون</h2><div class="pay-card"><span class="tag">بيئة تجريبية</span><div class="pay-amount">5,400 دج</div><p style="font-size:11px;color:#8d99b8;line-height:1.8">هذه عملية محاكاة فقط. لن يتم خصم أي مبلغ ولن يتم الاتصال ببوابة دفع.</p><label class="field"><span>طريقة الدفع</span><select id="demoPayMethod"><option>الدفع الإلكتروني (محاكاة)</option><option>الدفع اليدوي (إثبات تجريبي)</option></select></label><button class="btn btn-primary" style="margin-top:16px" id="confirmDemoPay">تأكيد المحاكاة</button></div>`);$("#confirmDemoPay").onclick=()=>{closeModal();toast("نجحت المحاكاة فقط — لم يتم دفع أموال حقيقية")}}
function exportCSV(){let rows=[["رقم الطلب","العنوان","المقدم","القيمة","الحالة"],...orders.map(o=>[o.id,o.title,o.provider,o.amount,o.status])];let csv="\\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\\n");let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="academia-hub-orders-demo.csv";a.click();URL.revokeObjectURL(a.href);toast("تم تصدير ملف الطلبات")}

/* ================= global ================= */
$("#sidebar").addEventListener("click",e=>{let b=e.target.closest("[data-page]");if(b){e.preventDefault();nav(b.dataset.page)}});
$("#roleSelect").onchange=e=>{role=e.target.value;document.body.className="role-"+role;$("#userRole").textContent={student:"طالب جامعي",researcher:"باحث / مقدم خدمة",staff:"مسؤول العمليات",admin:"مدير النظام"}[role];$("#userName").textContent={student:"أحمد محمد",researcher:"د. سمير بوزيان",staff:"مسؤول العمليات",admin:"مدير النظام"}[role];if(role==="admin")nav("admin");else if(role==="staff")nav("manage");else nav("overview");toast("تم تبديل وضع العرض إلى "+$("#userRole").textContent)};
$("#modalClose").onclick=closeModal;$("#modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")closeModal()};
document.addEventListener("click",e=>{
  const del=e.target.closest("[data-file-del]");
  if(!del)return;
  e.preventDefault();e.stopPropagation();
  const id=del.dataset.fileDel;
  attachments=attachments.filter(x=>x.id!==id);save();
  const zone=$("#attachList");
  if(zone){const oid=((($("#modalBody h2")||{}).textContent||"").match(/AH-\d+/)||[])[0];if(oid)zone.innerHTML=attachList(oid)}
  toast("تم حذف الملف من المحاكاة المحلية");
},true);
$("#mobileMenu").onclick=()=>$("#sidebar").classList.toggle("open");
$("#notifyBtn").onclick=()=>toast("لا توجد إشعارات جديدة في النسخة التجريبية");
$("#langBtn").onclick=()=>{currentLang=currentLang==="ar"?"fr":currentLang==="fr"?"en":"ar";$("#langBtn").textContent=currentLang.toUpperCase()+" ▾";toast("تم تغيير تفضيل اللغة التجريبي؛ المحتوى الأساسي ما زال عربياً")};
const themeBtn=$("#themeBtn");
function applyTheme(){
  const light=document.documentElement.classList.contains("light");
  if(themeBtn)themeBtn.textContent=light?"☀️":"🌙";
  try{localStorage.setItem("ah_theme",light?"light":"dark")}catch(e){}
}
if(themeBtn)themeBtn.onclick=()=>{document.documentElement.classList.toggle("light");applyTheme();toast(document.documentElement.classList.contains("light")?"تم تفعيل الوضع النهاري ☀️":"تم تفعيل الوضع الليلي 🌙")};
applyTheme();
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
save();render();
