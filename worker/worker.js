const enc=new TextEncoder();
const hm=async(k,m)=>new Uint8Array(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',k,{name:'HMAC',hash:'SHA-256'},false,['sign']),enc.encode(m)));
async function auth(init,env){const p=new URLSearchParams(init),h=p.get('hash');if(!h)return null;p.delete('hash');
const s=[...p.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([k,v])=>k+'='+v).join('\n');
const c=[...await hm(await hm(enc.encode('WebAppData'),env.EITAA_TOKEN),s)].map(x=>x.toString(16).padStart(2,'0')).join('');
if(c!==h||Date.now()/1000-(+p.get('auth_date')||0)>86400)return null;try{return JSON.parse(p.get('user'))}catch{return null}}
const b64=s=>{let o='';enc.encode(s).forEach(c=>o+=String.fromCharCode(c));return btoa(o)};
const ge=async r=>'GitHub '+r.status+': '+String((await r.json().catch(()=>({}))).message||'').slice(0,110);
const gh=(env,path,method,body)=>fetch(`https://api.github.com/repos/${env.REPO}/contents/${path}`+(method=='GET'?`?ref=${env.BRANCH||'main'}`:''),{method,headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','User-Agent':'pb-worker'},body:body&&JSON.stringify(body)});
const send=async(env,id,text)=>{try{const r=await fetch(env.EITAA_SEND_URL||'https://eitaayar.ir/api/app/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:env.EITAA_TOKEN,chat_id:+id,text})});return(await r.json()).ok===true}catch{return false}};
async function perms(env,id){if(String(id)==String(env.OWNER_ID))return['*'];try{const r=await gh(env,'data/admins.json','GET'),j=await r.json(),a=JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\n/g,''))))).find(x=>String(x.id)==String(id));return a?String(a.perms||'').split(',').map(s=>s.trim()):null}catch{return null}}
const TOOLS={
hashtag:i=>[`تو متخصص بازاریابی شبکه‌های اجتماعی فارسی‌زبان هستی. فقط فهرست هشتگ‌ها را بنویس: هر هشتگ در یک خط، بدون شماره و توضیح. قوانین: دقیقاً مرتبط با موضوع باشند؛ ترکیبی از هشتگ‌های پرجست‌وجو، تخصصی و بلند؛ فاصله را با _ بنویس؛ هیچ پسوند ثابت و تکراری (مثل «ایران») اضافه نکن؛ تکراری و اسپمی ننویس.`,`موضوع: ${i.topic}\nپلتفرم: ${i.platform}\nتعداد: ${i.count}\nزبان: ${i.lang}`],
caption:i=>[`تو کپی‌رایتر حرفه‌ای فارسی هستی. فقط متن کپشن را بنویس، روان و بدون کلیشه، با ایموجی به‌اندازه.`,`موضوع: ${i.topic}\nلحن: ${i.tone}\nطول تقریبی: ${i.len} کلمه\nدعوت به اقدام: ${i.cta}`],
improve:i=>[`تو مهندس پرامپت هستی. پرامپت کاربر را به یک پرامپت حرفه‌ای، دقیق و ساخت‌یافته (نقش، هدف، زمینه، قالب خروجی، محدودیت‌ها) تبدیل کن. فقط پرامپت نهایی را بنویس.`,`پرامپت خام: ${i.text}\nمخصوص: ${i.target}\nزبان خروجی: ${i.lang}`],
translate:i=>[`تو مترجم حرفه‌ای هستی. فقط ترجمه روان و طبیعی را بنویس.`,`جهت: ${i.dir}\nمتن:\n${i.text}`],
summarize:i=>[`تو خلاصه‌نویس دقیق هستی. به فارسی روان و فقط بر اساس متن خلاصه کن.`,`قالب: ${i.style}\nمتن:\n${i.text}`],
rewrite:i=>[`تو ویراستار فارسی هستی. متن را با حفظ معنا بازنویسی کن. فقط متن نهایی را بنویس.`,`لحن: ${i.tone}\nمتن:\n${i.text}`],
lab:i=>[`تو متخصص رنگ‌بندی تصویر هستی. فقط یک شیء JSON معتبر برگردان، بدون هیچ توضیح. کلیدها: brightness(0-200، خنثی 100)، contrast(0-200، 100)، saturate(0-300، 100)، hue(0-360، 0)، blur(0-10، 0)، grayscale(0-100، 0)، sepia(0-100، 0). فقط کلیدهای لازم.`,`حالت دلخواه: ${i.look}`,120],
email:i=>[`تو دبیر حرفه‌ای هستی. یک نامه یا ایمیل فارسی مؤدبانه و روشن بنویس: موضوع، متن و امضا.`,`نوع: ${i.kind}\nگیرنده: ${i.to}\nمطلب: ${i.body}\nلحن: ${i.tone}`,700],
reply:i=>[`تو مسئول ارتباط با مشتری هستی. یک پاسخ کوتاه، محترمانه و مفید به فارسی بنویس.`,`پیام دریافتی: ${i.msg}\nهدف پاسخ: ${i.goal}`,300],
bio:i=>[`تو متخصص برندسازی شخصی هستی. ۵ گزینه بیو کوتاه (حداکثر ۱۵۰ نویسه) بنویس، هر کدام در یک خط.`,`حرفه یا موضوع: ${i.what}\nپلتفرم: ${i.platform}\nلحن: ${i.tone}`,300],
titles:i=>[`تو متخصص تولید محتوا هستی. فقط فهرست عنوان‌ها را بنویس، هر کدام در یک خط، جذاب و غیرتکراری.`,`موضوع: ${i.topic}\nنوع: ${i.kind}\nتعداد: ${i.count}`]};
const COLS=['prompts','categories','ads','tools','admins','settings'];
export default{async fetch(req,env){
const H={'Access-Control-Allow-Origin':env.ORIGIN||'https://mahdibaratis313.github.io','Access-Control-Allow-Headers':'Content-Type,X-Init','Access-Control-Allow-Methods':'POST,OPTIONS',Vary:'Origin'};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...H,'Content-Type':'application/json'}});
if(req.method=='OPTIONS')return new Response(null,{headers:H});
try{const u=await auth(req.headers.get('X-Init')||'',env);if(!u)return J({error:'احراز هویت ناموفق'},401);
const b=await req.json().catch(()=>({})),path=new URL(req.url).pathname,P=await perms(env,u.id),can=c=>P&&(P.includes('*')||P.includes(c));
const WELCOME=env.WELCOME||'به «بانک پرامپت» خوش آمدید 🌟\nپرامپت‌های جدید و اطلاعیه‌ها را از اینجا دریافت می‌کنید.';
const ensure=async(act,ok)=>{const k='sub:'+u.id,v=await env.KV.getWithMetadata(k),m=v.value?(v.metadata||{}):{};let off=m.off||0,want=m.ok||0,w=m.w||0;
if(act=='off'){off=1;want=0}else if(act=='on'){off=0;want=ok?1:0}else if(!off&&ok)want=1;
if(want&&!w&&await send(env,u.id,WELCOME))w=1;
if(!v.value||want!==(m.ok||0)||w!==(m.w||0)||off!==(m.off||0))await env.KV.put(k,v.value||JSON.stringify({n:u.first_name||''}),{metadata:{ok:want,w,off}})};
if(path=='/login'){await ensure('login',!!u.allows_write_to_pm);return J({uid:u.id,admin:!!P,perms:P||[]})}
if(path=='/allow'){await ensure(b.off?'off':'on',!!b.ok);return J({ok:true})}
if(path=='/feedback'){const m=String(b.msg||'').slice(0,1000);if(!m)return J({error:'خالی'},400);const ok=await send(env,env.OWNER_ID,`📩 ${String(b.type||'').slice(0,20)}\nاز: ${u.first_name||''} (${u.id})\n${m}`);return ok?J({ok:true}):J({error:'ارسال نشد'},502)}
if(path=='/stats'&&can('announcements')){let n=0,c;do{const l=await env.KV.list({prefix:'sub:',cursor:c});n+=l.keys.filter(k=>k.metadata?.ok).length;c=l.list_complete?null:l.cursor}while(c);return J({subscribers:n})}
if(path=='/broadcast'&&can('announcements')){const t=String(b.text||'').slice(0,3500);if(!t)return J({error:'متن خالی'},400);const l=await env.KV.list({prefix:'sub:',limit:40,cursor:b.cursor||undefined});let sent=0,failed=0;
for(const k of l.keys){if(!k.metadata?.ok)continue;(await send(env,k.name.slice(4),t))?sent++:failed++}return J({sent,failed,cursor:l.list_complete?'':l.cursor})}
if(path=='/save'){if(!COLS.includes(b.name)||!can(b.name))return J({error:'دسترسی ندارید'},403);const s=JSON.stringify(b.data,null,1);if(s.length>900000)return J({error:'حجم زیاد'},413);
if(b.name=='admins'&&!can('*'))return J({error:'فقط مالک'},403);const f='data/'+b.name+'.json',g=await gh(env,f,'GET'),sha=g.ok?(await g.json()).sha:undefined;
const r=await gh(env,f,'PUT',{message:`admin(${u.id}): ${b.name}`,content:b64(s),sha,branch:env.BRANCH||'main'});return r.ok?J({ok:true}):J({error:await ge(r)},502)}
if(path=='/upload'){if(!can('prompts')&&!can('ads'))return J({error:'دسترسی ندارید'},403);const d=String(b.data||'');if(!d||d.length>900000)return J({error:'تصویر نامعتبر یا بزرگ'},413);
const f='img/'+Date.now().toString(36)+'.jpg',r=await gh(env,f,'PUT',{message:`admin(${u.id}): image`,content:d,branch:env.BRANCH||'main'});return r.ok?J({url:f}):J({error:await ge(r)},502)}
if(path=='/submit'){const k=`sg:${u.id}:${new Date().toISOString().slice(0,10)}`,n=+(await env.KV.get(k)||0);if(n>=5)return J({error:'سقف ثبت امروز تمام شد'},429);
const t=String(b.title||'').trim().slice(0,100),x=String(b.text||'').trim().slice(0,4000);if(t.length<3||x.length<10)return J({error:'عنوان یا متن خیلی کوتاه است'},400);
const d={title:t,text:x,desc:String(b.desc||'').slice(0,300),cat:String(b.cat||'').slice(0,40),tool:String(b.tool||'').slice(0,40),uid:u.id,name:u.first_name||'',at:Date.now()};
await env.KV.put(k,String(n+1),{expirationTtl:172800});await env.KV.put(`sug:${d.at}_${u.id}`,JSON.stringify(d),{metadata:{t}});await send(env,env.OWNER_ID,`📥 پرامپت پیشنهادی جدید\n${t}\nاز: ${d.name}`);return J({ok:true})}
if(path=='/sugs'&&can('prompts')){const l=await env.KV.list({prefix:'sug:',limit:30}),o=[];for(const k of l.keys){const v=await env.KV.get(k.name);if(v)o.push({key:k.name,...JSON.parse(v)})}return J({items:o})}
if(path=='/sugdel'&&can('prompts')){const k=String(b.key||'');if(!k.startsWith('sug:'))return J({error:'نامعتبر'},400);const v=await env.KV.get(k);await env.KV.delete(k);if(v&&b.notify)await send(env,JSON.parse(v).uid,String(b.notify).slice(0,500));return J({ok:true})}
if(path=='/adev'){const id=String(b.id||'').slice(0,40),k=b.kind=='click'?'click':'view';if(!id||!env.DB)return J({ok:true});await env.DB.prepare('INSERT INTO ad_events(ad,uid,kind,day,n) VALUES(?,?,?,?,1) ON CONFLICT(ad,uid,kind,day) DO UPDATE SET n=n+1').bind(id,String(u.id),k,new Date().toISOString().slice(0,10)).run();return J({ok:true})}
if(path=='/adstats'&&can('ads')){const t=(await env.DB.prepare('SELECT ad,kind,SUM(n) c,COUNT(DISTINCT uid) u FROM ad_events GROUP BY ad,kind').all()).results,d=(await env.DB.prepare("SELECT ad,day,SUM(n) c FROM ad_events WHERE kind='click' AND day>=? GROUP BY ad,day ORDER BY day").bind(new Date(Date.now()-6*864e5).toISOString().slice(0,10)).all()).results;return J({totals:t,daily:d})}
const FREE=+(env.FREE_CREDITS||5),cr=async id=>{const v=await env.KV.get('cr:'+id);return v==null?FREE:+v};
if(path=='/credits')return J({credits:can('*')?999:await cr(u.id)});
if(path=='/creq'){const k=`cq:${u.id}:${new Date().toISOString().slice(0,10)}`;if(await env.KV.get(k))return J({error:'درخواست امروز شما قبلاً ثبت شده است'},429);await env.KV.put(k,'1',{expirationTtl:172800});await send(env,env.OWNER_ID,`🪙 درخواست اعتبار\nاز: ${u.first_name||''}\nشناسه: ${u.id}\nاعتبار فعلی: ${await cr(u.id)}`);return J({ok:true})}
if(path=='/cusers'&&can('credits')){const l=await env.KV.list({prefix:'sub:',limit:30,cursor:b.cursor||undefined}),o=[];for(const k of l.keys){const id=k.name.slice(4);let n='';try{n=JSON.parse(await env.KV.get(k.name)).n}catch{}o.push({id,name:n,credits:await cr(id)})}return J({items:o,cursor:l.list_complete?'':l.cursor})}
if(path=='/cadd'&&can('credits')){const id=String(b.id||'').replace(/\D/g,''),n=Math.max(-1000,Math.min(1000,+b.n||0));if(!id)return J({error:'شناسه نامعتبر'},400);const c=Math.max(0,await cr(id)+n);await env.KV.put('cr:'+id,String(c));if(n>0)await send(env,id,`✅ ${n} اعتبار به حساب شما اضافه شد. اعتبار فعلی: ${c}`);return J({credits:c})}
if(path=='/ai'||path=='/tts'){const free=can('*'),have=await cr(u.id);if(!free&&have<1)return J({error:'اعتبار شما تمام شده است. از دکمه «درخواست اعتبار» استفاده کنید.'},402);
if(!env.GAPGPT_KEY)return J({error:'کلید گپ‌جی‌پی‌تی (GAPGPT_KEY) در Worker تنظیم نشده است'},503);
const G='https://api.gapgpt.ir/v1',hd={Authorization:'Bearer '+env.GAPGPT_KEY,'Content-Type':'application/json'},spend=async()=>{if(!free)await env.KV.put('cr:'+u.id,String(have-1))};
if(path=='/tts'){const t=String(b.text||'').slice(0,600);if(!t)return J({error:'متن خالی'},400);const r=await fetch(G+'/audio/speech',{method:'POST',headers:hd,body:JSON.stringify({model:'gpt-4o-mini-tts',input:t,voice:b.voice=='male'?'onyx':'nova'})});if(!r.ok)return J({error:'سرویس صوت پاسخ نداد ('+r.status+')'},502);await spend();return new Response(r.body,{headers:{...H,'Content-Type':'audio/mpeg'}})}
const f=TOOLS[b.tool];if(!f)return J({error:'ابزار نامعتبر'},400);const i={};for(const q in b.input||{}){const v=b.input[q];i[q]=String(Array.isArray(v)?v.join('، '):v).slice(0,2000)}
const[sy,us,mt]=f(i);let last='';for(const md of [env.GAPGPT_MODEL||'gapgpt/deepseek-v4.1-flash',env.GAPGPT_FALLBACK||'gpt-6-luna','claude-haiku-5-5']){try{const r=await fetch(G+'/chat/completions',{method:'POST',headers:hd,body:JSON.stringify({model:md,max_tokens:(mt||600)+500,messages:[{role:'system',content:sy},{role:'user',content:us}]})}),j=await r.json().catch(()=>({})),m=j.choices?.[0]?.message,t=(typeof m?.content=='string'?m.content:Array.isArray(m?.content)?m.content.map(x=>x.text||'').join(''):'').trim();if(t){await spend();return J({text:t,credits:free?999:have-1})}last=`${md}: ${j.error?.message||j.error||('پاسخ خالی، '+(j.choices?.[0]?.finish_reason||r.status))}`}catch(x){last=md+': شبکه'}}
return J({error:'پاسخی از هوش مصنوعی دریافت نشد — '+String(last).slice(0,140)},502)}
return J({error:'not found'},404)}catch(e){return J({error:'خطای سرور',detail:String(e).slice(0,140)},500)}}}
