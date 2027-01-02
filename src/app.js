import { SB, SB_URL } from './supabase.js';
{
const CATS=[['carb','פחמימה'],['protein','חלבון'],['fat','שומן']];
const pickLim=(m,k)=>{const v=(m.pick||{})[k],L=(m.cats[k]||[]).length;if(v==null||v==='')return L?1:0;const n=Math.round(+v||0);return n>0?(L?Math.min(n,L):n):0};
const pickN=(m,k)=>pickLim(m,k)||1;
const QS=[
 {t:'פרטים אישיים',f:[{k:'name',l:'שם מלא',t:'text'},{k:'sex',l:'מין',t:'radio',o:['זכר','נקבה']},{k:'age',l:'גיל',t:'number'},{k:'height',l:'גובה (ס״מ)',t:'number'},{k:'weight',l:'משקל (ק״ג)',t:'number'},{k:'phone',l:'טלפון',t:'tel'},{k:'email',l:'אימייל',t:'email'}]},
 {t:'מטרות ושגרת יום',f:[{k:'goal',l:'מה המטרה האישית שלך?',t:'radio',o:['מסה','חיטוב','ניטרלי (שמירה)']},{k:'goalDate',l:'יש לך מטרה מוגדרת עם תאריך יעד?',t:'radio',o:['כן','לא'],opt:1},{k:'goalDesc',l:'אם כן – מה המטרה ועד מתי?',t:'text',opt:1},{k:'job',l:'איזו עבודה יש לך?',t:'radio',o:['עבודה פיזית','עבודה משרדית / בישיבה'],opt:1},{k:'steps',l:'כמה צעדים ביום בממוצע?',t:'radio',o:['פחות מ-5,000','5,000 עד 10,000','יותר מ-10,000'],opt:1},{k:'activity',l:'רמת הפעילות מחוץ לאימונים',t:'radio',o:['רוב היום בישיבה','פעילות בינונית','פעילות גבוהה'],opt:1}]},
 {t:'הרגלי אכילה',f:[{k:'meals',l:'כמה ארוחות ביום?',t:'radio',o:['2 עד 3','4 עד 5','6 ומעלה'],opt:1},{k:'mealTimes',l:'באילו שעות בדרך כלל?',t:'text',opt:1},{k:'skip',l:'קורה שמדלגים על ארוחות?',t:'radio',o:['לעיתים קרובות','לפעמים','אף פעם'],opt:1},{k:'eatOut',l:'אוכלים בחוץ או מזמינים אוכל?',t:'radio',o:['לעיתים קרובות','לפעמים','אף פעם'],opt:1},{k:'allergies',l:'אלרגיות או רגישויות למזון',t:'text',opt:1},{k:'avoid',l:'מזונות שנמנעים מהם מבחירה (טבעוני, צמחוני, ללא גלוטן…)',t:'text',opt:1},{k:'hardGive',l:'מזונות שקשה לך לוותר עליהם',t:'text',opt:1}]},
 {t:'היסטוריה רפואית',d:'אם אין – אפשר להשאיר ריק.',f:[{k:'medical',l:'בעיות רפואיות או פציעות',t:'textarea',opt:1},{k:'meds',l:'תרופות קבועות',t:'text',opt:1},{k:'surgeries',l:'ניתוחים בעבר',t:'text',opt:1},{k:'limits',l:'מגבלות נוספות',t:'text',opt:1}]},
 {t:'ניסיון קודם',f:[{k:'pastTrainer',l:'עבדת בעבר עם מאמן אישי או תוכנית תזונה?',t:'text',opt:1},{k:'worked',l:'מה עבד לך ומה לא?',t:'textarea',opt:1},{k:'level',l:'רמת הכושר הנוכחית',t:'radio',o:['מתחיל/ה','בינוני','מתקדם/ת']},{k:'types',l:'באילו סוגי אימון התנסית?',t:'check',o:['חדר כושר','קליסתניקס','יוגה / פילאטיס','ריצה / הליכה','אחר'],opt:1},{k:'where',l:'איפה מעדיפים להתאמן?',t:'radio',o:['חדר כושר','בבית','בחוץ']},{k:'perWeek',l:'כמה אימונים בשבוע?',t:'radio',o:['2 עד 3','4 עד 5','6 ומעלה']}]},
 {t:'העדפות וציפיות',f:[{k:'unavail',l:'ימים או שעות שבהם אין לך אפשרות להתאמן',t:'text',opt:1},{k:'prefer',l:'תרגילים או מאכלים שאהובים עליך',t:'textarea',opt:1},{k:'equipment',l:'ציוד שיש לך בבית',t:'text',opt:1},{k:'important',l:'מה הכי חשוב לך בתהליך?',t:'textarea',opt:1},{k:'concerns',l:'חששות לקראת ההתחלה',t:'textarea',opt:1},{k:'success',l:'איך נראית הצלחה בעיניך?',t:'textarea',opt:1}]}
];
const QF=QS.flatMap(s=>s.f);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const today=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const fmt=t=>new Date(t).toLocaleString('he-IL',{weekday:'short',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});
const hm=t=>new Date(t).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});
const mmss=s=>pad(Math.floor(s/60))+':'+pad(s%60);
const logo=(s=30)=>`<svg width="${s}" height="${s}" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="46" fill="#ff4d1c"/><g fill="#fff"><rect x="18" y="34" width="9" height="28" rx="3"/><rect x="69" y="34" width="9" height="28" rx="3"/><rect x="28" y="39" width="7" height="18" rx="2"/><rect x="61" y="39" width="7" height="18" rx="2"/><rect x="35" y="45" width="26" height="6" rx="2"/></g></svg>`;

const PH=[['front','חזית'],['side','צד'],['back','גב'],['scale','המשקל']];
const newId=()=>crypto.randomUUID();

/* ---------- state ---------- */
let ME=null;
let S={pool:[],foods:[],cfg:{cut:20,bulk:10,prot:2,fat:25},clients:[],invites:[],wlogs:[],mlogs:[],checkins:[],acts:[],msgs:[],prefs:[],people:{},notifs:[],drafts:{},active:{},out:[]};
let V={scr:'loading'};
const LK=()=>'etp-local-'+(ME?ME.id:'anon');
function loadLocal(){try{const l=JSON.parse(localStorage.getItem(LK())||'{}');S.drafts=l.drafts||{};S.active=l.active||{};S.out=l.out||[];S.mdr=l.mdr||{}}catch(e){}}
function saveLocal(){try{localStorage.setItem(LK(),JSON.stringify({drafts:S.drafts,active:S.active,out:S.out,mdr:S.mdr||{}}))}catch(e){}}
const PK=()=>'etp-pend-'+(ME&&ME.id);
function savePend(){try{if(!SNAP)return;const now=keyed(),ids=Object.keys(now.cl).filter(id=>now.cl[id]!==(SNAP.cl||{})[id]);if(ids.length)localStorage.setItem(PK(),JSON.stringify({t:Date.now(),cl:Object.fromEntries(ids.map(id=>[id,now.cl[id]]))}));else localStorage.removeItem(PK())}catch(e){}}
// after a reload: put back client edits that never reached the server (less than a week old)
function restorePend(){try{const j=JSON.parse(localStorage.getItem(PK())||'null');if(!j||Date.now()-j.t>7*864e5)return 0;let n=0;
 for(const [id,row] of Object.entries(j.cl||{})){const c=S.clients.find(x=>x.id===id);if(!c)continue;const r=JSON.parse(row);if(JSON.stringify(clientRow(c))===row)continue;
  c.plans=r.plans||[];c.nutrition=r.nutrition||[];c.targets=r.targets||null;c.draft=r.draft||null;n++}
 if(n){scheduleSync();setTimeout(()=>toast('שינויים שלא נשמרו שוחזרו ונשמרים עכשיו'),400)}return n}catch(e){return 0}}
const save=()=>{saveLocal();if(ME&&ME.role==='trainer'){savePend();scheduleSync()}};

/* ---------- database mapping ---------- */
const ts=v=>v?Date.parse(v):null;
const mapClient=r=>({id:r.id,name:r.name,joined:ts(r.joined_at),q:r.questionnaire||{},plans:r.plans||[],nutrition:r.nutrition||[],targets:r.targets||null,waterGoal:+r.water_goal||0,draft:r.draft||null,approved:ts(r.approved_at),seen:r.seen_approval,waPhone:r.wa_phone||'',waGroup:r.wa_group||'',waOnly:!!r.wa_only});
const mapX=r=>({id:r.id,cid:r.client_id,kind:r.kind,day:r.day,data:r.data||{},status:r.status,t:ts(r.created_at),link:r.link||null,src:r.source});
const mapEx=r=>({id:r.id,name:r.name,muscle:r.muscle,cue:r.cue,link:r.link,vk:r.video_path||null,place:r.place||[],eq:r.eq,pat:r.pat,lvl:r.lvl,stress:r.stress||[],sec:r.sec,core:r.core!==false,anim:r.anim||null});
const mapFood=r=>({id:r.id,name:r.name,cat:r.cat,kcal:+r.kcal,p:+r.p,c:+r.c,f:+r.f,meals:r.meals,tags:r.tags||[],un:r.un,unp:r.unp,ug:+r.ug,core:r.core!==false,barcode:r.barcode||''});
const mapW=r=>({id:r.id,cid:r.client_id,plan:r.plan_id,planName:r.plan_name,start:ts(r.started_at),end:ts(r.ended_at),entries:r.entries});
const mapM=r=>({id:r.id,cid:r.client_id,meal:r.meal_id,mealName:r.meal_name,date:r.day,t:ts(r.created_at),picks:r.picks||{},photo:r.photo_path||'',photos:Array.isArray(r.photo_paths)&&r.photo_paths.length?r.photo_paths:r.photo_path?[r.photo_path]:[]});
const mapH=r=>({cid:r.client_id,date:r.day,steps:r.steps,active:r.active_kcal,ex:r.exercise_min,sleep:r.sleep_min,at:Date.parse(r.synced_at)||0});
const mapA=r=>({cid:r.client_id,date:r.day,steps:+r.steps||0,water:+r.water_ml||0,items:Array.isArray(r.items)?r.items:[]});
const mapMsg=r=>({id:r.id,cid:r.client_id,from:r.sender,body:r.body||'',audio:r.audio_path||'',dur:+r.dur||0,t:ts(r.created_at),read:!!r.read_at,media:r.media_path||'',mk:r.media_kind||'',rep:r.reply_to||null,ref:r.ref&&typeof r.ref==='object'?r.ref:null,re:r.reactions&&typeof r.reactions==='object'?r.reactions:{},played:!!r.played_at,ed:!!r.edited_at,del:!!r.deleted_at,wa:r.wa||''});
const mapP=r=>({id:r.id,barcode:r.barcode||'',name:r.name,brand:r.brand||'',kcal:+r.kcal,p:+r.p,c:+r.c,f:+r.f,sg:+r.serving_g||0,sn:r.serving_name||'',src:r.source,by:r.created_by,img:r.image_url||''});
const mapFL=r=>({id:r.id,cid:r.client_id,date:r.day,t:ts(r.created_at),meal:r.meal||'',name:r.name,g:+r.grams,kcal:+r.kcal,p:+r.p,c:+r.c,f:+r.f,pid:r.product_id||null,barcode:r.barcode||''});
const mapK=r=>({id:r.id,cid:r.client_id,date:r.day,t:ts(r.created_at),w:+r.weight,ph:r.photos||{}});
const mapN=r=>({id:r.id,cid:r.client_id,type:r.type,ref:r.ref,t:ts(r.created_at),read:r.read,text:r.text});
const mapI=r=>({code:r.code,name:r.name,t:ts(r.created_at),used:!!r.used_by});
const clientRow=c=>({plans:c.plans,nutrition:c.nutrition,targets:c.targets||null,water_goal:c.waterGoal||null,draft:c.draft||null,approved_at:c.approved?new Date(c.approved).toISOString():null,seen_approval:c.seen!==false});
const exRow=e=>({id:e.id,name:e.name,muscle:e.muscle||'',cue:e.cue||'',link:e.link||'',video_path:e.vk||null,place:e.place||[],eq:e.eq||'none',pat:e.pat||'push',lvl:e.lvl||1,stress:e.stress||[],sec:!!e.sec,core:e.core!==false});
const foodRow=f=>({id:f.id,name:f.name,cat:f.cat,kcal:f.kcal,p:f.p,c:f.c,f:f.f,meals:f.meals,tags:f.tags||[],un:f.un||'',unp:f.unp||'',ug:f.ug||0,core:f.core!==false,barcode:f.barcode||null});
const must=r=>{if(r.error)throw r.error;return r.data};
const all=(t,o,asc=true)=>SB.from(t).select('*').order(o,{ascending:asc});

async function loadBanks(){
 const [ex,fd,st]=await Promise.all([all('exercises','created_at'),all('foods','created_at'),SB.from('settings').select('cfg').maybeSingle()]);
 S.pool=must(ex).map(mapEx);S.foods=must(fd).map(mapFood);const c=must(st);if(c)S.cfg=c.cfg;
}
async function loadActivity(){
 const [c,w,m,k,a,ms,pf,pr,fl,pd,hd,hk,chl,chm,lv]=await Promise.all([all('clients','joined_at'),all('workout_logs','ended_at'),all('meal_logs','created_at'),all('checkins','day'),all('activity_days','day'),all('messages','created_at'),all('client_prefs','client_id'),SB.from('profiles').select('id,name,role,avatar'),all('food_logs','created_at'),SB.from('products').select('*').eq('source','user').limit(3000),SB.from('health_days').select('*').gte('day',dayStr(Date.now(),-60)).order('day'),SB.from('health_keys').select('client_id,prefix,created_at,last_used_at'),SB.from('challenges').select('*').gte('ends',dayStr(Date.now(),-30)).order('starts'),SB.from('challenge_members').select('*'),SB.from('live_runs').select('*').gte('updated_at',new Date(Date.now()-3*3600e3).toISOString())]);
 const fresh=must(c).map(mapClient);
 // keep the trainer's own unsynced edits: replace only clients we don't hold yet, or when nothing is pending
 S.clients=fresh.map(n=>{const o=S.clients.find(x=>x.id===n.id);return o&&ME.role==='trainer'&&dirty()?o:n});
 S.wlogs=must(w).map(mapW);S.mlogs=must(m).map(mapM);S.checkins=must(k).map(mapK);S.acts=a.error?[]:(a.data||[]).map(mapA);if(!hd.error)S.health=(hd.data||[]).map(mapH);if(!hk.error)S.hkeys=hk.data||[];if(!chl.error)S.chal=chl.data||[];if(!chm.error)S.chm=chm.data||[];if(!lv.error)S.live=lv.data||[];S.prefs=pf.error?[]:(pf.data||[]);S.flogs=fl.error?(S.flogs||[]):(fl.data||[]).map(mapFL);{const keep=new Map((S.products||[]).map(x=>[x.id,x]));if(!pd.error)(pd.data||[]).forEach(r=>keep.set(r.id,mapP(r)));S.products=[...keep.values()];const miss=[...new Set(S.flogs.map(x=>x.pid).filter(id=>id&&!keep.has(id)))].slice(0,200);if(miss.length){const q=await SB.from('products').select('*').in('id',miss);if(!q.error)S.products=S.products.concat((q.data||[]).map(mapP))}}if(!pr.error)S.people=Object.fromEntries((pr.data||[]).map(x=>[x.id,x]));if(!ms.error){const got=(ms.data||[]).map(mapMsg),ids=new Set(got.map(x=>x.id));S.msgs=got.concat(S.msgs.filter(x=>x.pending&&!ids.has(x.id)))}
 if(ME.role==='trainer'){
  const since=dayStr(Date.now(),-60);
  const [n,i,x,ak]=await Promise.all([all('notifications','created_at',false).limit(400),all('invites','created_at'),SB.from('ext_logs').select('*').gte('day',since).order('created_at').limit(3000),SB.from('api_keys').select('id,name,prefix,created_at,last_used_at,revoked_at').order('created_at')]);
  S.notifs=must(n).map(mapN);S.invites=must(i).map(mapI);if(!x.error)S.ext=(x.data||[]).map(mapX);if(!ak.error)S.keys=ak.data||[];
 }
}

/* ---------- trainer: save changes by comparing with the last saved copy ---------- */
let hT=null,SNAP=null,syncT=null,syncing=false,again=false;
const keyed=()=>({
 cl:Object.fromEntries(S.clients.map(c=>[c.id,JSON.stringify(clientRow(c))])),
 ex:Object.fromEntries(S.pool.filter(e=>e.name).map(e=>[e.id,JSON.stringify(exRow(e))])),
 fd:Object.fromEntries(S.foods.filter(f=>f.name).map(f=>[f.id,JSON.stringify(foodRow(f))])),
 cfg:{1:JSON.stringify(S.cfg)},
 nt:Object.fromEntries(S.notifs.map(n=>[n.id,String(n.read)])),
 inv:Object.fromEntries(S.invites.map(i=>[i.code,i.name]))
});
const snapshot=()=>{SNAP=keyed()};
const dirty=()=>!!SNAP&&JSON.stringify(keyed())!==JSON.stringify(SNAP);
function scheduleSync(){clearTimeout(syncT);syncT=setTimeout(sync,500)}
async function sync(){
 if(!ME||ME.role!=='trainer'||!SNAP)return;
 if(syncing){again=true;return}
 syncing=true;const now=keyed(),old=SNAP;
 const ch=k=>Object.keys(now[k]).filter(id=>now[k][id]!==(old[k]||{})[id]);
 const gone=k=>Object.keys(old[k]||{}).filter(id=>!(id in now[k]));
 try{
  const ops=[];
  for(const id of ch('cl'))ops.push(SB.from('clients').update(JSON.parse(now.cl[id])).eq('id',id));
  for(const [k,t] of [['ex','exercises'],['fd','foods']]){
   const up=ch(k).map(id=>JSON.parse(now[k][id]));if(up.length)ops.push(SB.from(t).upsert(up));
   const del=gone(k);if(del.length)ops.push(SB.from(t).delete().in('id',del));
  }
  if(ch('cfg').length)ops.push(SB.from('settings').update({cfg:S.cfg}).eq('id',1));
  const rd=ch('nt').filter(id=>now.nt[id]==='true');if(rd.length)ops.push(SB.from('notifications').update({read:true}).in('id',rd));
  const inv=ch('inv');if(inv.length)ops.push(SB.from('invites').upsert(inv.map(code=>({code,name:now.inv[code]}))));
  const res=await Promise.all(ops);const bad=res.find(r=>r.error);if(bad)throw bad.error;
  SNAP=now;savePend();
 }catch(e){
  console.error(e);
  toast(e&&e.code==='23505'?'כבר קיים פריט עם השם הזה במאגר':'לא הצלחנו לשמור. ננסה שוב בעוד רגע');
  setTimeout(scheduleSync,5000);
 }finally{syncing=false;if(again){again=false;scheduleSync()}}
}

/* ---------- client: rows waiting to be sent (works with a weak connection) ---------- */
function put(t,row,onConflict){S.out.push({t,row,onConflict});saveLocal();flush()}
let flushing=false;
async function flush(){
 if(flushing||!S.out.length)return;flushing=true;
 try{
  while(S.out.length){
   const it=S.out[0];
   const r=it.onConflict?await SB.from(it.t).upsert(it.row,{onConflict:it.onConflict}):await SB.from(it.t).insert(it.row);
   if(r.error&&r.error.code!=='23505')throw r.error;
   S.out.shift();saveLocal();
  }
 }catch(e){console.error(e);setTimeout(flush,8000)}finally{flushing=false}
}
const toBlob=d=>{const b=atob(d.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Blob([u],{type:'image/jpeg'})};
async function upPhoto(dataUrl,name){const path=`${ME.id}/${name}-${newId()}.jpg`;must(await SB.storage.from('photos').upload(path,toBlob(dataUrl),{contentType:'image/jpeg',cacheControl:'31536000'}));IMG[path]=dataUrl;return path}

const app=document.getElementById('app'),tEl=document.getElementById('toast');
let tT;
function toast(m){tEl.textContent=m;tEl.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>tEl.classList.remove('on'),2600)}

const ex=id=>S.pool.find(e=>e.id===id)||{name:'תרגיל שהוסר',muscle:''};
const cl=id=>S.clients.find(c=>c.id===id);
const plan=(c,id)=>c.plans.find(p=>p.id===id);
const unread=cid=>S.notifs.filter(n=>(!cid||n.cid===cid)&&!n.read).length;
const lastAct=cid=>Math.max(0,...S.wlogs.filter(l=>l.cid===cid).map(l=>l.end),...S.mlogs.filter(l=>l.cid===cid).map(l=>l.t));
const first=n=>String(n||'').trim().split(/\s+/)[0];
const linkFor=code=>location.origin+location.pathname+'#join-'+code;
function notify(cid,type,ref,text){put('notifications',{client_id:cid,type,ref,text})}

/* ---------- photos and videos from storage ---------- */
const IMG={},VURL={};
const AURL={},AVU={};
// signed links last 6h; we renew them 30 min before they run out (the app can stay open for days)
const SEXP={},SIGN_S=86400;
const linkOk=(p,cache)=>p in cache&&(/^(blob|data):/.test(cache[p]||'')||(SEXP[p]||0)>Date.now()+18e5);
async function signAll(bucket,paths,cache){
 const need=[...new Set(paths)].filter(p=>p&&!p.startsWith('data:')&&!linkOk(p,cache));
 if(!need.length)return;
 const {data}=await SB.storage.from(bucket).createSignedUrls(need,SIGN_S);
 (data||[]).forEach((d,i)=>{const u=d&&d.signedUrl||'';if(u||!(need[i] in cache))cache[need[i]]=u;if(u)SEXP[need[i]]=Date.now()+SIGN_S*1000});
}
async function hydrate(){
 const imgs=[...app.querySelectorAll('img[data-pk]')],vids=[...app.querySelectorAll('video[data-vk]')];
 const ths=[...app.querySelectorAll('img[data-th]')],auds=[...app.querySelectorAll('[data-ak]')],avs=[...app.querySelectorAll('img[data-av]')],cis=[...app.querySelectorAll('img[data-ck]')],cvs=[...app.querySelectorAll('video[data-cv]')];
 try{await Promise.all([signAll('photos',imgs.map(i=>i.dataset.pk),IMG),signAll('videos',vids.map(v=>v.dataset.vk),VURL),signAll('voice',auds.map(a=>a.dataset.ak),AURL),signAll('avatars',avs.map(a=>a.dataset.av),AVU),signAll('chat',cis.map(a=>a.dataset.ck),IMG),signAll('chat',cvs.map(a=>a.dataset.cv),VURL),signAll('chat',ths.map(a=>a.dataset.th).filter(k=>!NOTH[k]),IMG)])}catch(e){}
 for(const im of ths){const u=IMG[im.dataset.th];if(u){im.onerror=()=>{NOTH[im.dataset.th]=1;im.remove()};im.src=u}else{NOTH[im.dataset.th]=1;im.remove()}}
 for(const im of cis){const u=IMG[im.dataset.ck];if(u)im.src=u;else im.outerHTML='<div class="noimg">התמונה לא נמצאה</div>'}
 for(const v of cvs){const u=VURL[v.dataset.cv];if(u){if(v.src!==u)v.src=u}else v.outerHTML='<p class="mut">הסרטון לא נמצא.</p>'}
 for(const a of avs){const u=AVU[a.dataset.av];if(u)a.src=u;else a.closest('.av')&&a.closest('.av').classList.add('noav')}
 vpSync();
 for(const im of imgs){const k=im.dataset.pk,u=k.startsWith('data:')?k:IMG[k];if(u)im.src=u;else im.outerHTML='<div class="noimg">התמונה לא נמצאה</div>'}
 for(const v of vids){const u=VURL[v.dataset.vk];if(u)v.src=u;else v.outerHTML='<p class="mut">הסרטון לא נמצא.</p>'}
}
// Eran's own video first; until he films one, a temporary animation (ExerciseDB) shows the movement
const hasVid=e=>!!(e&&(e.vk||e.link||e.anim));
const vidEl=e=>(e.vk?`<video data-vk="${esc(e.vk)}" controls playsinline preload="none"></video>`:'')+(e.link?`<a class="lnk" href="${esc(e.link)}" target="_blank" rel="noopener">לצפייה בסרטון ההדגמה ↗</a>`:'')+(!e.vk&&!e.link&&e.anim?`<img class="exanim" src="${esc(e.anim)}" alt="הדגמה של ${esc(e.name)}" loading="lazy" referrerpolicy="no-referrer"><small class="mut tiny0">הדגמה מונפשת זמנית · ExerciseDB</small>`:'');

/* ---------- voice note player (one shared player, WhatsApp-style) ---------- */
const VPLAY='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',VPAUSE='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>';
const VP={a:null,id:null,rate:1,err:0};
// drag (or tap) along a voice note's bar to jump to any point — also before it starts playing
let SCR=null;
const vpDur=id=>{const a=VP.a,m=S.msgs.find(x=>x.id===id);return a&&VP.id===id&&isFinite(a.duration)&&a.duration>0?a.duration:(m&&m.dur)||0};
function vbarOf(id){return document.querySelector(`.vn[data-vn="${id}"] .vbar`)}
function scrubAt(x){const b=vbarOf(SCR.id);if(!b)return;const r=b.getBoundingClientRect();if(!r.width)return;let f=getComputedStyle(b).direction==='rtl'?(r.right-x)/r.width:(x-r.left)/r.width;f=Math.max(0,Math.min(1,f));SCR.f=f;
 const el=b.closest('.vn'),bar=b.querySelector('i'),dot=b.querySelector('b'),t=el.querySelector('.vt');el.classList.add('scr');if(bar)bar.style.width=(f*100)+'%';if(dot)dot.style.insetInlineStart=(f*100)+'%';if(t)t.textContent=mmss(Math.round(f*vpDur(SCR.id)))}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.vbar');if(!b)return;e.stopPropagation();SCR={id:b.dataset.id,f:0,pid:e.pointerId};try{b.setPointerCapture(e.pointerId)}catch(x){}scrubAt(e.clientX)},true);
document.addEventListener('pointermove',e=>{if(SCR&&e.pointerId===SCR.pid){e.preventDefault();scrubAt(e.clientX)}},{capture:true,passive:false});
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,e=>{if(!SCR||e.pointerId!==SCR.pid)return;const {id,f}=SCR;SCR=null;const el=document.querySelector(`.vn[data-vn="${id}"]`);if(el)el.classList.remove('scr');if(ev==='pointerup')vpSeek(id,f);else vpSync()},true));
function vpSeek(id,f){const a=VP.a;if(a&&VP.id===id&&(a.readyState>=1)){const d=vpDur(id);if(d)a.currentTime=f*d;if(a.paused)a.play().catch(()=>{});vpSync();return}VP.seekTo=f;vpPlay(id)}
function vpEl(){if(!VP.a){const a=new Audio();a.preload='auto';a.setAttribute('playsinline','');a.addEventListener('timeupdate',vpSync);a.addEventListener('play',vpSync);a.addEventListener('pause',vpSync);a.addEventListener('ended',()=>{const done=VP.id;VP.id=null;vpSync();vpNext(done)});a.addEventListener('error',vpErr);VP.a=a}return VP.a}
function vpSync(){const a=VP.a;document.querySelectorAll('.vn[data-vn]').forEach(el=>{if(SCR&&SCR.id===el.dataset.vn)return;const on=a&&VP.id===el.dataset.vn,pl=on&&!a.paused,m=on?S.msgs.find(x=>x.id===VP.id):null;el.classList.toggle('on',!!on);const b=el.querySelector('.vplay');if(b&&b.dataset.st!==(pl?'p':'s')){b.innerHTML=pl?VPAUSE:VPLAY;b.dataset.st=pl?'p':'s';b.setAttribute('aria-label',pl?'השהיה':'ניגון ההודעה הקולית')}const d=on?(isFinite(a.duration)&&a.duration>0?a.duration:(m&&m.dur)||1):1,f=on?Math.min(1,a.currentTime/d):0;const bar=el.querySelector('.vbar i'),dot=el.querySelector('.vbar b');if(bar)bar.style.width=(f*100)+'%';if(dot)dot.style.insetInlineStart=(f*100)+'%';const t=el.querySelector('.vt');if(t&&on)t.textContent=mmss(Math.round(a.paused&&!a.currentTime?d:a.currentTime))})}
async function vpErr(){const a=VP.a,id=VP.id;if(!id)return;const m=S.msgs.find(x=>x.id===id);if(m&&!m._vre&&!String(AURL[m.audio]||'').startsWith('blob:')){m._vre=true;delete AURL[m.audio];try{await signAll('voice',[m.audio],AURL);if(AURL[m.audio]){a.src=AURL[m.audio];a.playbackRate=VP.rate;await a.play();return}}catch(e){}}VP.id=null;vpSync();toast('לא הצלחנו לנגן את ההודעה הקולית'+(a.error?` (קוד ${a.error.code})`:''))}
// when a voice note ends, the next message (if it is also a voice note) starts by itself, like WhatsApp
function vpNext(id){const m=S.msgs.find(x=>x.id===id);if(!m)return;const all=msgsOf(m.cid),n=all[all.indexOf(m)+1];if(n&&n.audio&&!n.del&&!n.pending&&!document.hidden&&inThread())setTimeout(()=>{if(!VP.id)vpPlay(n.id)},350)}
async function vpPlay(id){
 const a=vpEl(),m=S.msgs.find(x=>x.id===id);if(!m||!m.audio)return;
 if(m.from!==ME.id&&!m.played){m.played=true;const v=document.querySelector(`.vn[data-vn="${id}"]`);if(v)v.classList.add('pl');SB.rpc('mark_played',{p_id:id}).then(()=>{},()=>{})}audioPlay();
 if(VP.id===id){if(a.paused){a.play().catch(e=>toast('לא הצלחנו לנגן: '+e.name))}else a.pause();return}
 let u=linkOk(m.audio,AURL)?AURL[m.audio]:null;
 VP.id=id;if(u){a.src=u}else{a.removeAttribute('src');vpSync();try{await signAll('voice',[m.audio],AURL)}catch(e){}u=AURL[m.audio];if(!u){VP.id=null;vpSync();return toast('ההודעה הקולית לא נמצאה')}a.src=u}
 if(VP.seekTo!=null){const f=VP.seekTo;VP.seekTo=null;const go=()=>{const d=vpDur(id);if(d)try{a.currentTime=f*d}catch(e){}};if(a.readyState>=1)go();else a.addEventListener('loadedmetadata',go,{once:true})}
 a.playbackRate=VP.rate;try{await a.play()}catch(e){console.error(e);if(e.name!=='AbortError'){VP.id=null;toast(e.name==='NotAllowedError'?'לחצו שוב על ▶ כדי לנגן':'לא הצלחנו לנגן: '+e.name)}}vpSync();
}
/* ---------- audio ---------- */
let ac=null;
function unlock(){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function beep(){try{unlock();[0,.28,.56].forEach((d,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=i===2?1175:880;o.connect(g);g.connect(ac.destination);const t=ac.currentTime+d;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.4,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.start(t);o.stop(t+.25)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([300,120,300])}catch(e){}}

/* ---------- shared pieces ---------- */
const IP={
 dumbbell:'<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
 bowl:'<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M9 7.5c0-1.8 1.5-2 1.5-4M14 7.5c0-1.8 1.5-2 1.5-4"/>',
 chart:'<path d="M4 20h16"/><path d="M5 15.5l4.5-4.5 3.5 3 6-7"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.2 3.8 5"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
 play:'<path d="M8 5v14l11-7Z" fill="currentColor"/>',
 flame:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .5 2 1.5 3 2.5 3 0-3-1-5 0-8Z"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
 download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 scan:'<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3"/><path d="M8 9v6M11 9v6M13.5 9v6M16 9v6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 chat:'<path d="M4 5h16v11H9l-5 4Z"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
 send:'<path d="M20 4 3 11l7 2.5L12.5 21Z"/><path d="M20 4 10 13.5"/>',
 swap:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>'
};
const ic=(n,z=24)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]}</svg>`;
let MODE='dark';try{MODE=localStorage.getItem('etp-mode')||'dark'}catch(e){}
const applyMode=()=>document.documentElement.classList.toggle('light',MODE==='light');applyMode();
const buzz=(m=10)=>{try{navigator.vibrate&&navigator.vibrate(m)}catch(e){}};
/* ---- profile pictures ---- */
const avOf=id=>id===ME.id?ME.avatar:((S.people[id]||{}).avatar||'');
const trainerId=()=>{const t=Object.values(S.people).find(x=>x.role==='trainer');return t?t.id:null};
function av(id,name,cls=''){const a=avOf(id),l=esc((first(name||'')[0])||'?');return `<span class="av ${cls}${a?' hasav':''}" data-l="${l}">${a?`<img data-av="${esc(a)}" alt="">`:l}</span>`}
async function setAvatar(file){
 try{
  const blob=await new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const S0=Math.min(img.width,img.height),cv=document.createElement('canvas');cv.width=cv.height=360;cv.getContext('2d').drawImage(img,(img.width-S0)/2,(img.height-S0)/2,S0,S0,0,0,360,360);URL.revokeObjectURL(u);cv.toBlob(b=>b?res(b):rej(),'image/jpeg',.85)};img.onerror=()=>{URL.revokeObjectURL(u);rej()};img.src=u});
  const path=`${ME.id}/${Date.now()}.jpg`,old=ME.avatar;
  const up=await SB.storage.from('avatars').upload(path,blob,{contentType:'image/jpeg'});if(up.error)throw up.error;
  const r=await SB.rpc('set_avatar',{p_path:path});if(r.error)throw r.error;
  AVU[path]=URL.createObjectURL(blob);ME.avatar=path;if(S.people[ME.id])S.people[ME.id].avatar=path;
  if(old)SB.storage.from('avatars').remove([old]).then(()=>{},()=>{});
  render();toast('תמונת הפרופיל עודכנה');
 }catch(e){console.error(e);toast('לא הצלחנו להעלות את התמונה. נסו שוב')}
}
const BUILT=typeof __BUILT__!=='undefined'?__BUILT__:'';
const verTxt=()=>{if(!BUILT)return '';const d=new Date(BUILT);return 'גרסה: '+d.toLocaleDateString('he-IL',{day:'numeric',month:'numeric',timeZone:'Asia/Jerusalem'})+' '+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Jerusalem'})};
function meCard(){return `<div class="card mecard">${av(ME.id,ME.name,'xl')}<div class="grow"><b>${esc(ME.name||'')}</b><span class="mut" style="display:block">תמונת פרופיל${ME.role==='trainer'?' שהמתאמנים רואים בצ׳אט':' שערן רואה'}</span>${BUILT?`<span class="tiny mut" style="display:block;margin-top:2px">${verTxt()}</span>`:''}
 <div class="row" style="gap:8px;margin-top:8px"><label class="btn s upl">${ic('camera',16)} ${ME.avatar?'החלפת תמונה':'הוספת תמונה'}<input type="file" accept="image/*" data-ch="avatar" hidden></label>${ME.avatar?'<button class="lnk" data-a="rmAvatar">הסרה</button>':''}</div></div></div>`}
function top(role){return `<header class="top"><div class="brand"><img src="/brand/wordart-sm.webp" alt="מתחזקים" width="74" height="36"></div><span class="role">${role}</span><button class="avbtn" data-a="myProfile" aria-label="תמונת הפרופיל שלי">${av(ME.id,ME.name,'sm')}</button><button class="icon" data-a="mode" aria-label="${MODE==='light'?'מצב כהה':'מצב בהיר'}">${ic(MODE==='light'?'moon':'sun',22)}</button><button class="icon" data-a="logout" aria-label="התנתקות">${ic('swap',22)}</button></header>`}
function tabs(list,cur){return `<nav class="tabs">${list.map(([k,l,i,b])=>`<button data-a="tab" data-t="${k}" class="${cur===k?'on':''}"${cur===k?' aria-current="page"':''}>${ic(i,24)}<span>${l}</span>${b?`<i class="badge">${b}</i>`:''}</button>`).join('')}</nav>`}
function field(f,val){
 const req=f.opt?'':' required';const v=esc(val||'');
 if(f.t==='radio'||f.t==='check')return `<fieldset class="q"><legend>${f.l}${f.opt?' <span class="mut">(לא חובה)</span>':''}</legend>${f.o.map(o=>`<label class="opt"><input type="${f.t==='radio'?'radio':'checkbox'}" name="${f.k}" value="${esc(o)}"${f.t==='radio'?req:''}>${esc(o)}</label>`).join('')}</fieldset>`;
 let inp;
 if(f.t==='select')inp=`<select name="${f.k}"${req}><option value="">בחירה…</option>${f.o.map(o=>`<option${o===val?' selected':''}>${esc(o)}</option>`).join('')}</select>`;
 else if(f.t==='textarea')inp=`<textarea name="${f.k}"${req}>${v}</textarea>`;
 else inp=`<input name="${f.k}" type="${f.t}" value="${v}"${f.t==='number'?' inputmode="decimal"':''}${f.t==='tel'?' class="ltr"':''}${req}>`;
 return `<label>${f.l}${f.opt?' <span class="mut">(לא חובה)</span>':''}${inp}</label>`;
}
function profileBlock(c){
 const q=c.q,lk=cks(c.id).pop(),wt=lk?lk.w:q.weight,bmi=q.height&&wt?(wt/((q.height/100)**2)).toFixed(1):'–';
 const qsec=QS.map((sec,i)=>{const r=sec.f.filter(f=>!['name','age','height','weight'].includes(f.k)&&q[f.k]);if(!r.length)return '';return fold('tpOpen','q'+i,['👤','🎯','🍽️','🩺','🏋️','📝','💬'][i]||'📄','#8a8f9c',sec.t,`${r.length} פרטים`,null,`<dl class="medl">${r.map(f=>`<dt>${f.l}</dt><dd>${esc(q[f.k])}</dd>`).join('')}</dl>`)}).join('');
 return `<div class="mest tpst"><div><b class="num">${esc(q.age||'–')}</b>גיל</div><div><b class="num">${esc(q.height||'–')}</b>ס״מ</div><div><b class="num">${esc(wt||'–')}</b>ק״ג${lk?' ✓':''}</div><div><b class="num">${bmi}</b>BMI</div></div>
 <div class="megrp hgrp">${fold('tpOpen','wa','💬','#25d366','וואטסאפ ו־Muse',c.waPhone?`${esc(c.waPhone)}${c.waGroup?' · '+esc(c.waGroup):''}`:'לא מחובר',c.waPhone?['מחובר','ok']:null,waCard(c))}</div>
 ${qsec?`<h4 class="meh">השאלון</h4><div class="megrp hgrp">${qsec}</div>`:''}`;
}
function profileBody(c){
 const q=c.q,lk=cks(c.id).pop(),wt=lk?lk.w:q.weight,b=q.height&&wt?(wt/((q.height/100)**2)).toFixed(1):'–';
 return `<div class="stats"><div><b>${esc(q.age||'–')}</b>גיל</div><div><b>${esc(q.height||'–')}</b>ס״מ</div><div><b>${esc(wt||'–')}</b>ק״ג${lk?' (עדכני)':''}</div><div><b>${b}</b>BMI</div></div>
 ${QS.map(s=>{const r=s.f.filter(f=>!['name','age','height','weight'].includes(f.k)&&q[f.k]);return r.length?`<div class="card"><h3>${s.t}</h3><dl>${r.map(f=>`<dt>${f.l}</dt><dd>${esc(q[f.k])}</dd>`).join('')}</dl></div>`:''}).join('')}`;
}
function wlogCard(l,isNew){
 const did=l.entries.filter(e=>e.sets.length),skip=l.entries.filter(e=>!e.sets.length),done=did.reduce((a,e)=>a+e.sets.length,0),min=Math.max(1,Math.round((l.end-l.start)/60000));
 const vol=did.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+(+x.w||0)*(+x.r||0),0),0);
 const prev=eid=>{const o=S.wlogs.filter(x=>x.cid===l.cid&&x.end<l.end&&x.entries.some(e=>e.ex===eid&&e.sets.length)).sort((a,b)=>b.end-a.end)[0];if(!o)return null;return Math.max(...o.entries.find(e=>e.ex===eid).sets.map(x=>+x.w||0))};
 const rows=did.map(e=>{const top=Math.max(...e.sets.map(x=>+x.w||0)),pw=prev(e.ex),b=bestOf(l.cid,e.ex),pr=!!b&&e.sets.includes(b)&&(S.wlogs.filter(x=>x.cid===l.cid&&x.entries.some(y=>y.ex===e.ex&&y.sets.length)).length>1);return {e,top,d:pw==null||!top?null:top-pw,pr}});
 const prs=rows.filter(r=>r.pr).length,open=V.wlOpen&&V.wlOpen.has(l.id),dt=new Date(l.end);
 const kg=n=>n>=1000?(n/1000).toFixed(1).replace(/\.0$/,'')+' טון':nf(Math.round(n))+' ק״ג';
 return `<div class="card wl ${open?'open':''} ${isNew?'new':''}">
 <button class="wlh" data-a="wlOpen" data-id="${l.id}" aria-expanded="${!!open}">
  <span class="wld"><small>${dt.toLocaleDateString('he-IL',{weekday:'short'})}</small><b>${dt.getDate()}</b><small>${dt.toLocaleDateString('he-IL',{month:'short'})}</small></span>
  <span class="grow"><b class="wlt">${esc(l.planName)}${isNew?' <span class="badge">חדש</span>':''}</b>
  <span class="wlc"><span>⏱ ${min} דק׳</span><span>🔁 ${done} סטים</span>${vol?`<span>🏋️ ${kg(vol)}</span>`:''}${prs?`<span class="pr">🏆 ${prs} שיא${prs>1?'ים':''}</span>`:''}</span></span>
  <span class="wlx" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></button>
 ${open?`<div class="wlb">
  <div class="wls"><div><b>${did.length}/${l.entries.length}</b>תרגילים</div><div><b>${done}</b>סטים</div><div><b>${vol?kg(vol):'–'}</b>נפח</div><div><b>${min}</b>דקות</div></div>
  ${rows.map(({e,top,d,pr})=>`<div class="wle"><div class="row"><b class="grow">${esc(ex(e.ex).name)}</b>${pr?'<span class="tag pr">🏆 שיא</span>':d>0?`<span class="tag up">▲ ${d} ק״ג</span>`:d<0?`<span class="tag dn">▼ ${-d} ק״ג</span>`:''}</div>
   <div class="wsets">${e.sets.map((x,k)=>`<span class="wset ${top&&+x.w===top&&e.sets.some(y=>+y.w!==top)?'top':''}"><i>${k+1}</i><b>${esc(x.w===''?'–':x.w)}</b><small>${+x.w?'ק״ג':''} × ${esc(x.r)}</small></span>`).join('')}</div></div>`).join('')}
  ${skip.length?`<p class="wlskip">דילגת על: ${skip.map(e=>esc(ex(e.ex).name)).join(' · ')}</p>`:''}
 </div>`:''}</div>`;
}
function mlogCard(l,isNew){
 V.mlOpen=V.mlOpen||new Set();const o=V.mlOpen.has(l.id)||isNew,d=new Date(l.t),m=l.picks._m,n=CATS.reduce((a,[k])=>a+(l.picks[k]||[]).length,0);
 return `<div class="card wl mlog${o?' open':''}${isNew?' new':''}"><button class="wlh" data-a="mlOpen" data-id="${l.id}" aria-expanded="${o}">
  <span class="wld ml"><small>${d.toLocaleDateString('he-IL',{weekday:'short'})}</small><b>${d.getDate()}</b><small>${hm(l.t)}</small></span>
  <span class="grow"><b class="wlt">${esc(l.mealName)}${isNew?' <span class="badge">חדש</span>':''}</b><span class="wlc">${m?`<span>🔥 ${nf(m.kcal)} קק״ל</span><span>🥩 ${m.p} ג׳</span>`:`<span>${n} פריטים</span>`}${l.photos.length?`<span>📷 ${l.photos.length}</span>`:''}</span></span>
  ${l.photos.length?`<span class="mlth"><img data-pk="${esc(l.photos[0])}" alt=""></span>`:''}<span class="wlx" aria-hidden="true">${CHEV}</span></button>
  ${o?`<div class="wlb">${CATS.map(([k,lb])=>`<div class="ln"><span class="cl"><i class="cdot" style="background:var(--${k})"></i>${lb}</span><span>${(l.picks[k]||[]).map(esc).join(', ')||'—'}</span></div>`).join('')}
  ${l.photos.length?`<div class="mgrid log${l.photos.length===1?' one':''}">${l.photos.map((p,i)=>`<button class="mth" data-a="viewMeal" data-id="${l.id}" data-i="${i}" aria-label="פתיחת תמונה ${i+1} של הארוחה"><img data-pk="${esc(p)}" alt=""></button>`).join('')}</div>`:'<p class="mut" style="margin:8px 0 0">לא צורפה תמונה</p>'}</div>`:''}</div>`;
}


/* ---------- automation ---------- */
const PLACES={gym:'חדר כושר',home:'בית',outdoor:'בחוץ'};
const EQ={none:'ללא ציוד',dumbbells:'משקולות יד',barbell:'מוט',machine:'מכונה',cable:'כבל',bar:'מוט מתח / מקבילים',band:'גומיית התנגדות'};
const PAT={squat:'רגליים (סקוואט)',hinge:'ירך אחורית / ישבן',push:'דחיפה – חזה',shoulders:'כתפיים',pull:'משיכה – גב',arms:'ידיים',core:'בטן'};
const LVL={1:'מתחיל/ה',2:'בינוני',3:'מתקדם/ת'};
const STRESS={knee:'ברך',back:'גב תחתון',shoulder:'כתף'};
const TAGL={gluten:'גלוטן',dairy:'מוצרי חלב',egg:'ביצים',nuts:'אגוזים / בוטנים',fish:'דגים',soy:'סויה',sesame:'שומשום',meat:'בשר / עוף',red:'בשר אדום',chicken:'עוף',turkey:'הודו'};
const MEALK={b:'בוקר',l:'צהריים',s:'ביניים',d:'ערב'};
const SPLITS={
 '2 עד 3':[['אימון A · כל הגוף',['squat','push','pull','hinge','core']],['אימון B · כל הגוף',['hinge','shoulders','pull','squat','arms','core']]],
 '4 עד 5':[['אימון A · פלג גוף עליון',['push','pull','shoulders','pull','arms:יד קדמית']],['אימון B · פלג גוף תחתון',['squat','hinge','squat','core']],['אימון C · פלג גוף עליון',['push','pull','shoulders','arms:יד אחורית','core']],['אימון D · פלג גוף תחתון',['hinge','squat','hinge','core']]],
 '6 ומעלה':[['אימון A · דחיפה',['push','shoulders','push','arms:יד אחורית']],['אימון B · משיכה',['pull','pull','arms:יד קדמית','core']],['אימון C · רגליים',['squat','hinge','squat','core']]]
};
const MEALSETS={'2 עד 3':[['b','ארוחת בוקר',.3],['l','ארוחת צהריים',.4],['d','ארוחת ערב',.3]],'4 עד 5':[['b','ארוחת בוקר',.25],['l','ארוחת צהריים',.35],['s','ארוחת ביניים',.15],['d','ארוחת ערב',.25]],'6 ומעלה':[['b','ארוחת בוקר',.22],['s','ביניים בוקר',.12],['l','ארוחת צהריים',.3],['s','ביניים אחר הצהריים',.12],['d','ארוחת ערב',.24]]};
const ACT=[['רוב היום בישיבה',1.3],['פעילות בינונית',1.45],['פעילות גבוהה',1.6]];
function calcTargets(q,over){
 const w=+q.weight||70,h=+q.height||170,a=+q.age||30,male=q.sex==='זכר';
 const bmr=Math.round(10*w+6.25*h-5*a+(male?5:-161));
 // people tend to overstate activity; on a cut, count one level lower than marked
 const ai=ACT.findIndex(x=>x[0]===q.activity),cut=q.goal==='חיטוב',actUsed=ai<0?null:cut?(ai>0?ACT[ai-1][0]:'יושבני מאוד'):ACT[ai][0];
 let f=ai<0?1.4:cut?(ai>0?ACT[ai-1][1]:1.2):ACT[ai][1];
 if(q.job==='עבודה פיזית')f+=.05;f+=({'2 עד 3':.05,'4 עד 5':.1,'6 ומעלה':.15})[q.perWeek]||.05;f=+f.toFixed(2);
 const tdee=Math.round(bmr*f),adj=q.goal==='חיטוב'?-S.cfg.cut:q.goal==='מסה'?+S.cfg.bulk:0;
 const auto=Math.max(male?1500:1200,Math.round(tdee*(1+adj/100)/10)*10),kcal=over&&+over>=800&&+over<=6000?Math.round(+over/10)*10:auto;
 const bmi=w/((h/100)**2),pw=bmi>30?Math.round(27*(h/100)**2):w;
 const p=Math.round(Math.min(pw*S.cfg.prot,250)),fat=Math.round(kcal*S.cfg.fat/100/9),c=Math.max(50,Math.round((kcal-p*4-fat*9)/4));
 return {bmr,f,tdee,adj,kcal,auto,manual:kcal!==auto,actMarked:q.activity||null,actUsed,p,c,fat,pw:pw!==w?pw:null};
}
function exclusions(q){
 const t=' '+(q.allergies||'')+' '+(q.avoid||'')+' ',x=new Set();
 if(/גלוטן|צליאק/.test(t))x.add('gluten');
 if(/לקטוז|מוצרי חלב|[^א-ת]חלב(?!ון)/.test(t))x.add('dairy');
 if(/ביצ/.test(t))x.add('egg');
 if(/אגוז|שקד|בוטנ/.test(t))x.add('nuts');
 if(/דגים|[^א-ת]דג[^א-ת]|סלמון|טונה/.test(t))x.add('fish');
 if(/סוי/.test(t))x.add('soy');
 if(/שומשום|טחינ/.test(t))x.add('sesame');
 if(/טבעונ/.test(t))['meat','fish','dairy','egg'].forEach(v=>x.add(v));else if(/צמחונ/.test(t))['meat','fish'].forEach(v=>x.add(v));
 // finer groups that have no tag of their own
 const names=[];
 if(/בשר אדום|בקר|טלה|כבש|עגל|סטייק/.test(t)){x.add('red');names.push(/בקר|טלה|כבש|עגל|אנטריקוט|סינטה|שייטל|סטייק/)}
 if(/[^א-ת]עוף|פרגית|חזה עוף/.test(t)){x.add('chicken');names.push(/עוף|פרגית/)}
 if(/הודו/.test(t)){x.add('turkey');names.push(/הודו/)}
 // any other food the client wrote, matched word by word against food names
 const stop=new Set(['אין','לא','אוכל','אוכלת','אוהב','אוהבת','שום','כלום','רגישות','אלרגיה','אלרגיות','מעדיף','מעדיפה','בשר','אדום','חוץ','מאכלים','דברים','הרבה','קצת','בכלל','מוצרי','חלב']);
 const clean=w=>w.replace(/^[ו](?=[א-ת]{3})/,'').replace(/^ה(?=[א-ת]{3})/,'');
 const words=[...new Set((t.match(/[א-ת׳"]{3,}/g)||[]).map(clean).filter(w=>!stop.has(w)&&w.length>=3))];
 x.bad=f=>{if(names.some(r=>r.test(f.name)))return true;const fw=f.name.split(/[\s,()%0-9]+/).map(clean);return words.some(w=>fw.includes(w))};
 x.words=words;
 return x;
}
const half=n=>n===.5?'חצי':String(n);
function portion(fd,g){
 g=Math.max(5,Math.round(g/5)*5);
 if(fd.ug){let n=fd.ug<20?Math.max(1,Math.round(g/fd.ug)):fd.ug>=50?Math.min(4,Math.max(1,Math.round(g/fd.ug))):Math.min(6,Math.max(.5,Math.round(g/fd.ug*2)/2));const gg=Math.round(n*fd.ug);return {t:`${half(n)} ${n>1?fd.unp:fd.un} (${gg} גרם)`,g:gg}}
 {const st=fstate(fd);return {t:`${g} גרם ${fd.name}${st?` (${st})`:''}`,g}}
}
const foodById=id=>S.foods.find(f=>f.id===id);
// raw or cooked weight, for staples whose name doesn't say (values in the library: chicken and turkey cooked, beef and salmon raw, oats dry)
const FSTATE={'חזה עוף':'מבושל','חזה הודו':'מבושל','בקר טחון 5%':'נא','פילה סלמון':'נא','שיבולת שועל':'יבש','טופו':'נא','טמפה':'נא'};
const fstate=fd=>/מבושל|אפוי|צלוי|\(נא\)|מוכן|יבש|מטוגן|מעושן|מסונן/.test(fd.name)?'':(FSTATE[fd.name]||'');
// exact text for an amount the trainer chose (no re-rounding)
function amountText(fd,g){
 if(fd.ug){const n=Math.round(g/fd.ug*2)/2;return `${half(n)} ${n>1?fd.unp:fd.un} (${Math.round(g)} גרם)`}
 const st=fstate(fd);return `${Math.round(g)} גרם ${fd.name}${st?` (${st})`:''}`;
}
const optText=o=>{if(typeof o==='string')return o;const fd=foodById(o.f);return fd?amountText(fd,o.g):(o.t||'מזון שהוסר מהמאגר')};
const optKcal=o=>{if(typeof o==='string')return null;const fd=foodById(o.f);return fd?Math.round(o.g*fd.kcal/100):null};
const optMac=o=>{if(typeof o==='string')return null;const fd=foodById(o.f);return fd?{p:Math.round(o.g*fd.p/100),c:Math.round(o.g*fd.c/100),f:Math.round(o.g*fd.f/100)}:null};
// size a meal's options together: carbs and protein foods also bring fat and protein,
// so each category's target is what's left after the others
function sizeMeal(mk,mi,T,ex){
 const pool=cat=>{let ok=S.foods.filter(f=>f.cat===cat&&f.meals.includes(mk)&&!f.tags.some(t=>ex.has(t))&&!(ex.bad&&ex.bad(f))&&f[MAC[cat]]>0);if(cat==='protein'){const dense=ok.filter(f=>f.kcal>0&&f.p*4/f.kcal>=.35);if(dense.length>=2)ok=dense}const a=ok.filter(f=>f.core);const fs=a.length>=3?a:a.concat(ok.filter(f=>!f.core));const r=fs.length?mi%fs.length:0;return fs.slice(r).concat(fs.slice(0,r))};
 const size=(fs,m,target,cap)=>fs.map(f=>({f,g:Math.min(cap,Math.max(0,target/(f[m]/100)))}));
 const avg=(arr,key)=>arr.length?arr.reduce((a,x)=>a+x.g*x.f[key]/100,0)/arr.length:0;
 const pc=pool('carb'),pp=pool('protein'),pf=pool('fat');
 let C=T.c>=5?size(pc.slice(0,3),'c',T.c,450):[],P=[];
 for(let i=0;i<3;i++){
  const Pt=Math.max(T.p*.55,T.p-avg(C,'p'));
  const all=size(pp,'p',Pt,400),budget=Math.max(4,T.f-avg(C,'f'));
  let lean=all.filter(x=>x.g*x.f.f/100<=budget*.9);
  if(lean.length<2)lean=all.slice().sort((a,b)=>a.g*a.f.f-b.g*b.f.f).slice(0,Math.min(2,all.length));
  P=lean.slice(0,3);
  const Ct=T.c-avg(P,'c');C=Ct>=5?size(pc.slice(0,3),'c',Ct,450):[];
 }
 const Ft=T.f-avg(P,'f')-avg(C,'f');
 // options are alternatives: keep each within ±12% of the category's average calories
 const even=arr=>{for(let r=0;r<3;r++){const a=avg(arr,'kcal');if(!a)break;arr.forEach(x=>{const k=x.g*x.f.kcal/100;const b=Math.min(a*EVEN,SPREAD*.4);if(k>a+b)x.g*=(a+b)/k;else if(k<a-b)x.g*=(a-b)/k})}return arr};
 return {carb:even(C),protein:even(P),fat:Ft>=3?even(size(pf.slice(0,3),'f',Ft,100)):[]};
}
const EVEN=.04,SPREAD=30,MAXOVER=100;
// after rounding to whole units (a pita, an egg), drop an option that is still >20% off the others' calories
function trimOpts(opts){
 if(opts.length<2)return opts;const kc=o=>o.g*o.fd.kcal/100,s=opts.slice().sort((a,b)=>kc(a)-kc(b));
 // largest group of options whose calories are within SPREAD of each other; ties go to the middle of the range
 let best=null;for(let i=0;i<s.length;i++)for(let j=s.length-1;j>i;j--){if(kc(s[j])-kc(s[i])<=SPREAD){const g=s.slice(i,j+1);if(!best||g.length>best.length)best=g;break}}
 if(best)return opts.filter(o=>best.includes(o));
 let pair=[s[0],s[1]];for(let i=1;i<s.length-1;i++)if(kc(s[i+1])-kc(s[i])<kc(pair[1])-kc(pair[0]))pair=[s[i],s[i+1]];return opts.filter(o=>pair.includes(o));
}
function genDraft(c){
 const q=c.q,warn=[];
 const L=({'מתחיל/ה':1,'בינוני':2,'מתקדם/ת':3})[q.level]||1;
 const where=({'חדר כושר':'gym','בבית':'home','בחוץ':'outdoor'})[q.where]||'gym';
 const eqT=q.equipment||'',eqOK=new Set(['none']);
 if(where==='gym')Object.keys(EQ).forEach(k=>eqOK.add(k));
 else{if(/משקול|דמבל/.test(eqT))eqOK.add('dumbbells');if(/גומי/.test(eqT))eqOK.add('band');if(/מתח|מקביל/.test(eqT)||where==='outdoor')eqOK.add('bar');if(/ברבל|מוט(?! מתח)/.test(eqT))eqOK.add('barbell')}
 const medT=[q.medical,q.limits,q.surgeries].filter(Boolean).join(' · ');
 const inj=new Set();if(/ברך|ברכי/.test(medT))inj.add('knee');if(/גב|דיסק/.test(medT))inj.add('back');if(/כתף|כתפי/.test(medT))inj.add('shoulder');
 const G=({'מסה':[4,8,120],'חיטוב':[3,12,60]})[q.goal]||[3,10,90],sets=L===1?Math.max(2,G[0]-1):G[0];
 const removed=new Set();
 const EQS=where==='gym'?{barbell:4,dumbbells:3.5,machine:3,cable:3,bar:2,band:1,none:0}:{dumbbells:4,barbell:4,band:3,bar:3,machine:0,cable:0,none:1};
 const score=e=>(EQS[e.eq]||0)+((e.lvl||1)===L?1:(e.lvl||1)===L-1?.6:0);
 const seen={};
 const plans=(SPLITS[q.perWeek]||SPLITS['2 עד 3']).map(([name,slots],pi)=>{
  const used=new Set(),items=[];
  slots.forEach(slot=>{
   const [pat,mus]=slot.split(':');
   const fits=e=>e.pat===pat&&(e.place||[]).includes(where)&&eqOK.has(e.eq)&&(e.lvl||1)<=L&&!used.has(e.id);
   const pick=list=>{let c=list.filter(e=>fits(e)&&(!mus||e.muscle===mus));if(!c.length&&mus)c=list.filter(fits);return c};
   const ok=e=>!(e.stress||[]).some(x=>inj.has(x));
   let cand=pick(S.pool.filter(e=>e.core));cand.forEach(e=>{if(!ok(e))removed.add(e.name)});cand=cand.filter(ok);
   if(!cand.length)cand=pick(S.pool.filter(e=>!e.core&&!['תאומים','כל הגוף'].includes(e.muscle))).filter(ok);
   if(!cand.length)return;
   cand.sort((a,b)=>score(b)-score(a));const n=seen[slot]=(seen[slot]||0)+1;const e=cand[(n-1)%Math.min(2,cand.length)];used.add(e.id);
   const small=pat==='arms'||pat==='core';
   items.push({ex:e.id,sets:small?Math.min(sets,3):sets,reps:e.sec?(L===1?30:45):small?Math.max(G[1],12):G[1],rest:small?60:G[2]});
  });
  return {id:uid(),name,items};
 });
 if(medT)warn.push(`מידע רפואי מהשאלון: ${medT}`);
 if(removed.size)warn.push(`הוסרו תרגילים עם עומס על ${[...inj].map(x=>STRESS[x]).join(', ')}: ${[...removed].join(', ')}`);
 if(where!=='gym')warn.push(`אימון ${q.where}. ציוד שזוהה: ${[...eqOK].map(k=>EQ[k]).join(', ')}${eqT?` (מהשאלון: ${eqT})`:''}`);
 plans.forEach(p=>{if(p.items.length<3)warn.push(`ב${p.name} יש רק ${p.items.length} תרגילים – חסרים תרגילים מתאימים במאגר`)});
 const n=genNut(c);
 return {t:Date.now(),plans,nutrition:n.nutrition,calc:n.calc,warn:warn.concat(n.warn),warnW:warn};
}
function genNut(c,over){
 const q=c.q,warn=[];
 const k=calcTargets(q,over),ex=exclusions(q),at=(q.allergies||'').trim(),av=(q.avoid||'').trim();
 const gone=S.foods.filter(f=>f.tags.some(t=>ex.has(t))||(ex.bad&&ex.bad(f))).map(f=>f.name);
 if(ex.size||gone.length)warn.push(`הוצאו מהתפריט${[...ex].length?` (${[...ex].map(t=>TAGL[t]).join(', ')})`:''}: ${gone.length} מזונות, למשל ${gone.slice(0,6).join(', ')}`);
 if(av&&!/^(אין|לא|-)$/.test(av))warn.push(`לא אוכל/ת לפי השאלון: ${av}`);
 if(at&&!/^(אין|לא|-|אין אלרגיות)$/.test(at))warn.push(`אלרגיות לפי השאלון: ${at}${ex.size||gone.length?'':' – לא זוהה אוטומטית, יש לבדוק ידנית'}`);
 const build=sc=>{const tot={kcal:0,p:0,c:0,f:0,hi:0};
  const nutrition=(MEALSETS[q.meals]||MEALSETS['4 עד 5']).map(([mk,mname,sh],mi)=>{
   const M=sizeMeal(mk,mi,{p:k.p*sh*sc,c:k.c*sh*sc,f:k.fat*sh*sc},ex),cats={};
   CATS.forEach(([cat])=>{
    const opts=trimOpts(M[cat].map(x=>({fd:x.f,...portion(x.f,x.g)})));
    cats[cat]=opts.map(o=>({f:o.fd.id,g:o.g,t:o.t}));
    if(opts.length){for(const key of ['kcal','p','c','f'])tot[key]+=opts.reduce((a,o)=>a+o.g*o.fd[key]/100,0)/opts.length;tot.hi+=Math.max(...opts.map(o=>o.g*o.fd.kcal/100))}
   });
   return {id:uid(),name:mname,cats,...(mk==='l'||mk==='d'?{veg:true}:{})};
  });return {nutrition,tot}};
 // calibrate: rescale the whole day so the average lands on the calorie target
 let sc=1,best=build(1);
 for(let i=0;i<4&&best.tot.kcal;i++){const r=build(sc*k.kcal/best.tot.kcal);if(Math.abs(r.tot.kcal-k.kcal)<Math.abs(best.tot.kcal-k.kcal)){sc=sc*k.kcal/best.tot.kcal;best=r}else break}
 // Eran's rule: even picking the largest option everywhere, the day may not go more than MAXOVER above target
 for(let i=0;i<4&&best.tot.hi>k.kcal+MAXOVER;i++){const want=k.kcal+MAXOVER*.85-(best.tot.hi-best.tot.kcal),ns=sc*want/best.tot.kcal,r=build(ns);if(r.tot.hi<best.tot.hi){sc=ns;best=r}else break}
 const {nutrition,tot}=best;
 k.est=Math.round(tot.kcal/10)*10;k.estP=Math.round(tot.p);k.estC=Math.round(tot.c);k.estF=Math.round(tot.f);
 const off=Math.round(100*(tot.kcal-k.kcal)/k.kcal);
 if(Math.abs(off)>10)warn.push(`התפריט יוצא בממוצע ${Math.abs(off)}% ${off>0?'מעל':'מתחת ל'}יעד הקלוריות – כדאי לבדוק את הכמויות או להוסיף מזונות למאגר`);
 if(k.estP<k.p*.85)warn.push(`החלבון בתפריט (${k.estP} ג׳) נמוך מהיעד (${k.p} ג׳) – חסרים מקורות חלבון מתאימים במאגר`);
 return {nutrition,calc:k,warn};
}

/* ---------- progress ---------- */
const cks=cid=>S.checkins.filter(k=>k.cid===cid).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.t-b.t);
const dlong=ds=>new Date(ds+'T12:00').toLocaleDateString('he-IL',{day:'numeric',month:'numeric',year:'2-digit'});
const daysSince=ds=>Math.floor((Date.now()-new Date(ds+'T12:00').getTime())/864e5);
const pimg=(key,l)=>`<figure>${key?`<button class="phbtn" data-a="viewPh" data-k="${esc(key)}" aria-label="פתיחת התמונה: ${esc(l)}"><img data-pk="${esc(key)}" alt="${esc(l)}"></button>`:'<div class="noimg">אין תמונה</div>'}<figcaption>${esc(l)}</figcaption></figure>`;
// all weigh-in photos of a client, newest weigh-in first, in front/side/back/scale order
function phList(cid){return cks(cid).slice().reverse().flatMap(k=>PH.filter(([p])=>k.ph[p]).map(([p,l])=>({key:k.ph[p],label:l,date:k.date,pos:p,w:k.w})))}
function phViewer(m){
 const it=m.list[m.i];if(!it)return '';
 return `<div class="phv" role="dialog" aria-modal="true" aria-label="${it.b==='chat'?'תמונה מהצ׳אט':'תמונה מהשקילה'}">
 <div class="phv-top"><button class="icon" data-a="closeModal" aria-label="סגירה">✕</button><span class="grow"><b>${esc(it.label)}</b> · ${dlong(it.date)}${it.w?` · ${esc(it.w)} ק״ג`:''}<span class="mut tiny0" style="display:block">${m.i+1} מתוך ${m.list.length}</span></span>
 <button class="btn s" data-a="dlPh" aria-label="הורדת התמונה לטלפון">${ic('download',18)} הורדה</button></div>
 <div class="phv-img" id="phvimg"><img ${it.b==='chat'?'data-ck':'data-pk'}="${esc(it.key)}" alt="${esc(it.label)} ${dlong(it.date)}"></div>
 <div class="phv-nav"><button class="icon" data-a="phNav" data-v="-1" ${m.i===0?'disabled':''} aria-label="התמונה הקודמת">→</button><button class="icon" data-a="phNav" data-v="1" ${m.i===m.list.length-1?'disabled':''} aria-label="התמונה הבאה">←</button></div></div>`;
}
async function dlPhoto(it,cname){
 try{
  let u=IMG[it.key];if(!u){const r=await SB.storage.from(it.b||'photos').createSignedUrl(it.key,300);if(r.error)throw r.error;u=r.data.signedUrl}
  const blob=await (await fetch(u)).blob(),name=`${(cname||'שקילה').replace(/[^\p{L}\p{N} _-]/gu,'').trim()}-${it.date}-${it.pos}.jpg`;
  const file=new File([blob],name,{type:blob.type||'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){try{await navigator.share({files:[file],title:name});return}catch(e){if(e&&e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('התמונה ירדה')
 }catch(e){console.error(e);toast('לא הצלחנו להוריד את התמונה. נסו שוב')}
}
const sgn=x=>(x>0?'+':'')+x.toFixed(1);
const CHEV='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
function fold(st,k,icon,col,title,sub,pill,body){const o=V[st]===k;return `<div class="mesec${o?' open':''}"><button class="mer" data-a="fold" data-st="${st}" data-k="${k}" aria-expanded="${o}"><span class="mei" style="--c:${col}">${icon}</span><span class="grow"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span>${pill?`<span class="mep ${pill[1]||''}">${pill[0]}</span>`:''}<span class="mech" aria-hidden="true">${CHEV}</span></button>${o?`<div class="meb">${body}</div>`:''}</div>`}
const goalDir=c=>{const g=String((c.q||{}).goal||'');return /חיטוב|ירידה|הרזיה/.test(g)?-1:/מסה|עלייה/.test(g)?1:0};
function ckCard(k,prev,isNew,c){
 const dl=prev?Math.round((k.w-prev.w)*10)/10:null,dir=c?goalDir(c):0,good=dl==null||!dl?null:dir?(Math.sign(dl)===dir):null,n=PH.filter(([p])=>k.ph[p]).length;
 V.ckOpen=V.ckOpen||new Set();const o=V.ckOpen.has(k.id)||isNew,d=new Date(k.date+'T12:00');
 return `<div class="ckr${o?' open':''}${isNew?' new':''}"><button class="ckh" data-a="ckOpen" data-id="${k.id}" aria-expanded="${o}">
  <span class="ckd"><b>${d.getDate()}</b><small>${d.toLocaleDateString('he-IL',{month:'short'})}</small></span>
  <span class="grow"><b class="ckw num">${esc(k.w)}<small> ק״ג</small></b>${n?`<small class="mut">📷 ${n} תמונות</small>`:'<small class="mut">בלי תמונות</small>'}</span>
  ${isNew?'<span class="badge">חדש</span>':''}${dl!=null?`<span class="ckdl ${good===true?'good':good===false?'bad':''}"><bdi dir="ltr">${dl>0?'▲':dl<0?'▼':'='} ${Math.abs(dl).toFixed(1)}</bdi></span>`:''}<span class="mech" aria-hidden="true">${CHEV}</span></button>
  ${o?`<div class="ckb"><div class="thumbs">${PH.map(([p,l])=>pimg(k.ph[p],l)).join('')}</div>${ME&&ME.role==='client'?`<button class="lnk" data-a="ask" data-k="checkin" data-id="${k.id}">${ic('chat',16)} שאלה לערן על השקילה</button>`:''}</div>`:''}</div>`;
}
function chart(ks){
 const W=600,H=230,pl=48,pr=20,pt=30,pb=36;
 const ts=ks.map(k=>new Date(k.date+'T12:00').getTime()),ws=ks.map(k=>+k.w);
 const lo=Math.min(...ws)-0.5,hi=Math.max(...ws)+0.5,t0=ts[0],t1=ts[ts.length-1];
 const X=t=>ks.length<2?W/2:pl+30+(t-t0)/((t1-t0)||1)*(W-pl-pr-50),Y=w=>pt+(hi-w)/(hi-lo)*(H-pt-pb);
 const P=ks.map((k,i)=>[X(ts[i]),Y(ws[i])]);
 const show=i=>ks.length<=8||i===0||i===ks.length-1;
 const ends=ks.length>1?[0,ks.length-1]:[0];
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="גרף משקל לאורך זמן">
 ${[lo,(lo+hi)/2,hi].map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${pl-8}" y="${Y(v)+6}" text-anchor="end" class="ax">${v.toFixed(1)}</text>`).join('')}
 <polyline points="${P.map(p=>p.join(',')).join(' ')}" class="pl"/>
 ${P.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" class="pt"/>${show(i)?`<text x="${p[0]}" y="${p[1]-13}" text-anchor="middle" class="vl">${ws[i]}</text>`:''}`).join('')}
 ${ends.map(i=>`<text x="${P[i][0]}" y="${H-8}" text-anchor="${ks.length<2?'middle':i?'end':'start'}" class="ax">${dlong(ks[i].date)}</text>`).join('')}</svg>`;
}
function compare(ks){
 const wp=ks.filter(k=>PH.slice(0,3).some(([p])=>k.ph[p]));
 if(wp.length<2)return `<div class="card"><h3>השוואת תמונות</h3><p class="mut">ההשוואה תופיע אחרי שתי שקילות עם תמונות.</p></div>`;
 const A=wp.find(k=>k.id===V.cmpA)||wp[0],B=wp.find(k=>k.id===V.cmpB)||wp[wp.length-1];
 const poses=PH.slice(0,3).filter(([p])=>A.ph[p]||B.ph[p]),pose=poses.some(([p])=>p===V.cmpP)?V.cmpP:(poses.find(([p])=>A.ph[p]&&B.ph[p])||poses[0])[0],mode=V.cmpM||'slide';
 const sel=(n,cur)=>`<select data-ch="cmp" data-k="${n}" aria-label="${n==='A'?'תאריך לפני':'תאריך אחרי'}">${wp.map(x=>`<option value="${x.id}"${x.id===cur.id?' selected':''}>${dlong(x.date)} · ${esc(x.w)} ק״ג</option>`).join('')}</select>`;
 const dw=(+B.w)-(+A.w),wk=Math.max(0,Math.round((new Date(B.date)-new Date(A.date))/(7*864e5))),both=A.ph[pose]&&B.ph[pose];
 const head=`<div class="cmphd"><div><span class="kick">לפני</span>${sel('A',A)}</div><div><span class="kick">אחרי</span>${sel('B',B)}</div></div>
 <div class="cmpsum"><b><bdi dir="ltr">${sgn(Math.round(dw*10)/10)}</bdi> ק״ג</b><span>${wk?`ב־${wk} שבועות`:'באותו שבוע'}</span></div>
 <div class="seg cmpseg">${poses.map(([p,l])=>`<button class="${p===pose?'on':''}" data-a="cmpPose" data-k="${p}">${l}</button>`).join('')}</div>`;
 const body=mode==='slide'&&both?`<div class="slcmp" id="slcmp" style="--x:${V.cmpX??50}%"><img data-pk="${esc(B.ph[pose])}" alt="אחרי · ${dlong(B.date)}"><div class="slA"><img data-pk="${esc(A.ph[pose])}" alt="לפני · ${dlong(A.date)}"></div><span class="sllab a">לפני</span><span class="sllab b">אחרי</span><span class="slh" aria-hidden="true"><i>‹ ›</i></span><input type="range" min="0" max="100" value="${V.cmpX??50}" aria-label="גרירה בין לפני לאחרי" id="slr"></div>`
  :`<div class="two">${pimg(A.ph[pose],dlong(A.date))}${pimg(B.ph[pose],dlong(B.date))}</div>`;
 return `<div class="card cmpcard"><div class="row"><h3 class="grow">השוואת תמונות</h3>${both?`<button class="lnk" data-a="cmpMode">${mode==='slide'?'צד לצד':'סליידר'}</button>`:''}</div>${head}${body}</div>`;
}
function wHero(c,ks){
 const f=ks[0],l=ks[ks.length-1],dl=Math.round((l.w-f.w)*10)/10,dir=goalDir(c),good=!dl?null:dir?Math.sign(dl)===dir:null,ds=daysSince(l.date);
 return `<section class="pghero"><div class="row"><span class="pgk">משקל נוכחי</span><span class="grow"></span><span class="mep ${ds>=7?'warn':'ok'}">${ds===0?'נשקל היום':ds===1?'אתמול':`לפני ${ds} ימים`}</span></div>
 <div class="pgw"><b class="num">${esc(l.w)}</b><small>ק״ג</small>${ks.length>1?`<span class="pgd ${good===true?'good':good===false?'bad':''}"><bdi dir="ltr">${dl>0?'▲':dl<0?'▼':''} ${Math.abs(dl).toFixed(1)}</bdi> ק״ג</span>`:''}</div>
 <p class="pgs">${ks.length>1?`מ־${esc(f.w)} ק״ג ב־${dlong(f.date)} · ${ks.length} שקילות`:'השקילה הראשונה. מכאן מתחילים 💪'}</p>
 ${ks.length>1?`<div class="pgch">${chart(ks)}</div>`:''}</section>`;
}
function progressBody(c,fresh){
 const ks=cks(c.id),ws=weekSummary(c),prs=prBlock(c);
 if(V.pgOpen===undefined&&fresh&&fresh.length)V.pgOpen='all';
 const wpN=ks.filter(k=>PH.slice(0,3).some(([p])=>k.ph[p])).length;
 const rows=[
  ws?fold('pgOpen','week','📅','#5aa9ff','הסיכום השבועי','אימונים, נפח ותזונה ב־7 ימים',null,ws):'',
  ks.length?fold('pgOpen','cmp','📸','#ff8a3d','השוואת תמונות','לפני ואחרי, עם סליידר',[wpN>=2?`${wpN} שקילות`:'צריך 2',wpN>=2?'ok':''],compare(ks)):'',
  prs?fold('pgOpen','pr','🏆','#ffd23f','שיאים אישיים','הסט הכי טוב בכל תרגיל',null,prs):'',
  ks.length?fold('pgOpen','all','⚖️','#3ddc84','כל השקילות',`${ks.length} שקילות`,fresh&&fresh.length?[`${fresh.length} חדשות`,'ok']:null,`<div class="cklist">${ks.map((k,i)=>ckCard(k,ks[i-1],fresh.includes(k.id),c)).reverse().join('')}</div>`):''
 ].filter(Boolean).join('');
 return (ks.length?wHero(c,ks):`<div class="pgempty"><span>⚖️</span><b>עדיין אין שקילות</b><small>אחרי השקילה הראשונה יופיעו כאן הגרף וההתקדמות.</small></div>`)+(rows?`<div class="megrp pgg">${rows}</div>`:'');
}
function cProgress(c){
 const ks=cks(c.id),last=ks[ks.length-1],ds=last?daysSince(last.date):null,due=ds==null||ds>=7;
 const d=V.ck||(V.ck={date:today(),w:'',ph:{}});
 if(V.ckForm===undefined)V.ckForm=due;
 const nph=PH.filter(([k])=>d.ph[k]).length;
 const form=`<p class="mut ckhint">3 תמונות גוף (חזית, צד, גב), תמונה של המשקל, והמשקל שלך.</p>
 <div class="two"><label>תאריך<input type="date" value="${esc(d.date)}" max="${today()}" data-ch="ck" data-k="date"></label><label>משקל (ק״ג)<input type="number" inputmode="decimal" step="0.1" min="20" max="400" value="${esc(d.w)}" data-ch="ck" data-k="w" placeholder="68.4"></label></div>
 <div class="slots">${PH.map(([k,l])=>`<label class="slot">${d.ph[k]?`<img src="${esc(d.ph[k])}" alt="${l}">`:'<span class="ph" aria-hidden="true">+</span>'}<b>${l}</b><input type="file" accept="image/*" hidden data-ch="ckPhoto" data-k="${k}"></label>`).join('')}</div>
 <button class="f2go sm" data-a="sendCk"><span class="f2gl"></span>שליחה לערן ${nph?`· ${nph}/4 תמונות`:''}</button>`;
 return `<h2>ההתקדמות שלי</h2>
 <div class="ckcta${V.ckForm?' open':''}${due?' due':''}"><button class="mer" data-a="ckForm" aria-expanded="${!!V.ckForm}"><span class="mei" style="--c:#ff5a1f">⚖️</span><span class="grow"><b>שקילה שבועית</b><small>${last?(due?'הגיע הזמן לשקילה':ds===0?'נשקלת היום 👍':`שקילה אחרונה לפני ${ds} ימים · הבאה בעוד ${7-ds}`):'השקילה הראשונה שלך'}</small></span>${due?'<span class="mep warn">עכשיו</span>':''}<span class="mech" aria-hidden="true">${CHEV}</span></button>${V.ckForm?`<div class="meb">${form}</div>`:''}</div>
 ${progressBody(c,[])}`;
}

/* ---------- screens ---------- */
const authTop=(compact)=>`<section class="splash auth${compact?' compact':''}"><div class="banner"><img src="/brand/hero.jpg" alt="מתחזקים"></div><div class="aub"><h1 class="by">עם <b>ערן פלג</b></h1>${compact?'':'<p class="sub">תוכנית אימונים וליווי תזונתי</p>'}`;
const views={
 loading(){return `<section class="splash load"><img class="wa pulse" src="/brand/wordart.webp" alt="מתחזקים"><p class="sub">טוען…</p></section>`},
 login(){
  return `${authTop()}
  <form class="demo" data-f="login"><input name="email" type="email" class="ltr" placeholder="אימייל" autocomplete="email" aria-label="אימייל" required><input name="pw" type="password" placeholder="סיסמה" autocomplete="current-password" aria-label="סיסמה" required>
  <button class="btn"${V.busy?' disabled':''}>${V.busy?'נכנסים…':'כניסה'}</button><button type="button" class="lnk" data-a="forgot">שכחתי סיסמה</button>
  <p class="tiny">מתאמנים חדשים נכנסים דרך קישור ההזמנה שקיבלו מערן.</p></form></div></section>`;
 },
 newpw(){return `${authTop(true)}<h2 class="aut">סיסמה חדשה</h2><form class="demo" data-f="newpw"><input name="pw" type="password" minlength="8" placeholder="סיסמה חדשה (8 תווים לפחות)" autocomplete="new-password" required><button class="btn">שמירה</button></form></div></section>`},
 noclient(){return `${authTop(true)}<h2 class="aut">החשבון עדיין לא מחובר</h2><p class="sub">פתחו את קישור ההזמנה שקיבלתם מערן כדי להשלים את ההרשמה.</p><div class="demo"><button class="btn g" data-a="logout">התנתקות</button></div></div></section>`},
 join(){
  const inv=V.inv;
  if(inv===undefined)return views.loading();
  if(!inv||!inv.valid)return `${authTop(true)}<h2 class="aut">הקישור אינו בתוקף</h2><p class="sub">ייתכן שכבר נעשה בו שימוש. בקשו מערן קישור חדש.</p><div class="demo"><button class="btn" data-a="toLogin">למסך הכניסה</button></div></div></section>`;
  const acct=!V.hasSession,n=QS.length+(acct?1:0);
  return `<section class="joinh"><div class="banner"><img src="/brand/hero.jpg" alt="מתחזקים"></div><h1>ברוכים הבאים!</h1><p>ערן הזמין אותך להצטרף. מלאו את השאלון הקצר כדי שיוכל לבנות לך תוכנית אימונים ותזונה.</p></section>
  <main><div class="prog"><i id="qbar" style="width:${100/n}%"></i></div><p class="mut" id="qstep">שלב 1 מתוך ${n} · ${QS[0].t}</p>
  <form class="card" data-f="join" novalidate>${QS.map((s,i)=>`<fieldset class="step"${i?' hidden':''}><h3>${s.t}</h3>${s.d?`<p class="mut">${s.d}</p>`:''}${s.f.map(f=>field(f,f.k==='name'?inv.name:'')).join('')}</fieldset>`).join('')}
  ${acct?`<fieldset class="step" hidden><h3>יצירת חשבון</h3><p class="mut">בכניסות הבאות תיכנסו עם האימייל שכתבתם בשלב הראשון ועם הסיסמה שתבחרו כאן.</p><label>סיסמה<input name="pw" type="password" minlength="8" autocomplete="new-password" required></label><label>אימות סיסמה<input name="pw2" type="password" minlength="8" autocomplete="new-password" required></label></fieldset>`:''}
  <div class="row" style="margin-top:16px"><button type="button" class="btn g" data-a="qPrev" id="qprev" hidden>הקודם</button><span class="grow"></span><button type="button" class="btn" data-a="qNext" id="qnext">הבא</button><button class="btn" id="qsend" hidden${V.busy?' disabled':''}>${V.busy?'שולחים…':'שליחה והצטרפות'}</button></div></form>
  <p class="tiny">התשובות נשמרות בחשבון שלך ונשלחות לערן בלבד.</p></main>`;
 },
 t(){
  const body=V.cid?clientDetail():({clients:tClients,pool:tPool,chat:tChat,feed:tFeed})[V.tab]();
  const u=unread();
  return top('מאמן · '+esc(ME.name||'ערן'))+`<main>${body}</main>`+tabs([['clients','מתאמנים','users'],['chat','הודעות','chat',unreadMsgs()],['pool','מאגרים','dumbbell'],['feed','עדכונים','bell',u]],V.cid?'clients':V.tab);
 },
 c(){
  const c=cl(V.cid);if(!c)return views.noclient();
  const run=S.active[c.id];
  const showRun=run&&!V.min;
  if(showRun&&run.mode!=='list')return focusView(c,run)+restOv()+sumOv();
  const body=showRun?session(c,run):({home:cHome,workout:cWork,meals:cMeals,chat:cChat,progress:cProgress,me:cMe})[V.tab](c);
  return top('מתאמן · '+esc(c.name))+(run&&!showRun?runBar(run):'')+`<main>${body}</main>`+(showRun?'':tabs([['home','בית','home'],['workout','אימונים','dumbbell'],['meals','תזונה','bowl'],['chat','צ׳אט','chat',unreadMsgs()],['progress','התקדמות','chart'],['me','פרופיל','user']],V.tab))+restOv()+sumOv();
 }
};

/* trainer */
function draftView(c){
 const d=c.draft;
 if(!d)return `<div class="card"><h3>יצירת תוכנית אוטומטית</h3><p class="mut">המערכת בונה טיוטת אימונים ותפריט מתוך השאלון, מאגר התרגילים ומאגר המזונות. שום דבר לא נשלח למתאמן לפני שתאשרו.</p>${c.plans.length||c.nutrition.length?'<p class="mut">שימו לב: אישור טיוטה חדשה יחליף את התוכנית הנוכחית.</p>':''}<button class="btn wide" data-a="gen">יצירת טיוטה מהשאלון</button></div>`;
 const k=d.calc;if(V.dvOpen===undefined||V.dvFor!==c.id){V.dvFor=c.id;V.dvOpen=d.warn.length?'warn':null}
 return `<div class="card"><div class="row"><span class="pend">${d.edit?'טיוטת עדכון':'ממתין לאישור'}</span><span class="mut grow">${d.edit?'התחלת':'נוצר'} ${fmt(d.t)} · נשמר אוטומטית</span></div><p style="margin:10px 0 0">${d.edit?`אפשר לערוך כמה פעמים שרוצים, גם בלשוניות האימון והתזונה. ${esc(first(c.name))} רואה את התוכנית הקודמת עד שתשלח.`:`בדקו ותקנו את הטיוטה. רק אחרי האישור היא תישלח ל${esc(first(c.name))}.`}</p></div>
 <div class="megrp hgrp dvg">
 ${d.warn.length?fold('dvOpen','warn','⚠️','#ffb020','לתשומת לבך',`${d.warn.length} הערות לבדיקה`,[String(d.warn.length),'warn'],`<ul class="dvw">${d.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`):''}
 ${fold('dvOpen','kcal','🎯','#ff5a1f','יעד יומי',`${nf(k.kcal)} קק״ל${k.manual?' (ידני)':''} · חלבון ${k.p} · פחמימה ${k.c} · שומן ${k.fat}`,null,`<div class="dvk"><div class="stats"><div><b>${k.kcal.toLocaleString('he-IL')}</b>קק״ל${k.manual?' ✎':''}</div><div><b>${k.p}</b>חלבון (ג׳)</div><div><b>${k.c}</b>פחמימה (ג׳)</div><div><b>${k.fat}</b>שומן (ג׳)</div></div>
 <dl class="calcl"><dt>חילוף חומרים במנוחה</dt><dd>${nf(k.bmr)} קק״ל</dd>
 <dt>רמת פעילות</dt><dd>${k.actMarked?`סומן: ${esc(k.actMarked)}`:'לא סומן'}${k.actUsed&&k.actUsed!==k.actMarked?` · חושב לפי: <b>${esc(k.actUsed)}</b> (בחיטוב מחשבים רמה אחת נמוכה יותר)`:''} · מקדם ${k.f}</dd>
 <dt>הוצאה יומית משוערת</dt><dd>${nf(k.bmr)} × ${k.f} = <b>${nf(k.tdee)} קק״ל</b></dd>
 <dt>${k.adj<0?'גירעון':k.adj>0?'עודף':'התאמה'}</dt><dd>${k.adj?`${k.adj>0?'+':'−'}${Math.abs(k.adj)}% = ${nf(Math.abs(Math.round(k.tdee*k.adj/100)))} קק״ל ביום`:'שמירה'}${k.manual?` · יעד ידני (במקום ${nf(k.auto)})`:''}${k.adj<0?` · ${nf(k.tdee-k.kcal)} קק״ל מתחת להוצאה`:''}</dd></dl>
 <form class="kcf" data-f="draftKcal"><label>יעד קלוריות<input name="kcal" type="number" inputmode="numeric" min="800" max="6000" step="10" value="${k.kcal}"></label><button class="btn s">עדכון ובניית התפריט מחדש</button>${k.manual?`<button type="button" class="lnk" data-a="draftKcalAuto">חזרה ליעד המחושב (${nf(k.auto)})</button>`:''}</form>
 <p class="mut tiny0" style="margin:8px 0 0">${k.pw?`חלבון לפי משקל מותאם של ${k.pw} ק״ג (BMI מעל 30). `:''}עדכון היעד בונה מחדש רק את התפריט. תוכנית האימון נשארת כמו שהיא.</p></div>`)}
 ${fold('dvOpen','work','🏋️','#ff5a1f','תוכנית אימון',`${d.plans.length} אימונים · ${d.plans.reduce((a,p)=>a+p.items.length,0)} תרגילים`,null,cWorkoutEdit(d))}
 ${fold('dvOpen','nut','🍽️','#ffb020','תפריט',(()=>{const r=dayRange(d);return `${d.nutrition.length} ארוחות · טווח ${nf(r.lo)}–${nf(r.hi)} קק״ל`})(),(()=>{const r=dayRange(d);return r.hi-k.kcal>100?['מעל היעד','warn']:null})(),cNutEdit(d))}
 </div>
 <div class="appr"><button class="btn grow" data-a="approve">${ic('check',18)} ${d.edit?'שליחת העדכון':'אישור ושליחה'} ל${esc(first(c.name))}</button>${d.edit?'<button class="btn g" data-a="dropEdit">ביטול השינויים</button>':'<button class="btn g" data-a="regen">יצירה מחדש</button>'}</div>`;
}
function glance(c){
 const la=lastAct(c.id)||0,u=unread(c.id),active=!!(c.approved&&c.plans.some(p=>p.items.length));
 const g={la,u,active,flags:[],score:0};
 if(c.draft&&!active){g.score=100;return g}
 if(!active){g.score=-1;return g}
 const ad=activeDays(c),last=[...ad].sort().pop(),idle=last?daysSince(last):daysSince(today(c.approved));
 const ks=cks(c.id),lk=ks[ks.length-1],wdays=lk?daysSince(lk.date):null;
 const wd=weekDef(c),wg=weekGoals(c,weekStart()),meals=c.nutrition.length;
 const mealsToday=new Set(S.mlogs.filter(l=>l.cid===c.id&&l.date===today()).map(l=>l.meal)).size;
 Object.assign(g,{idle,wdays,wd,wg,meals,mealsToday,streak:streak(c),water:waterOn(c),wgoal:waterGoal(c)});
 if(idle>=3){g.flags.push(`לא תיעד ${idle} ימים`);g.score+=30+idle}
 if(wdays==null?daysSince(today(c.approved))>=7:wdays>=8){g.flags.push(wdays==null?'עוד לא נשקל':'השקילה באיחור');g.score+=15}
 if(wd.logged.length>=2&&wd.tot<0&&wd.goal>0){g.flags.push('עודף קלורי השבוע');g.score+=12}
 if(u)g.score+=5;
 if(c.draft)g.score+=100;
 return g;
}
function glanceRow(c,g){
 const head=`${av(c.id,c.name)}<span class="grow"><b>${esc(c.name)}</b>${c.waOnly?'<span class="wab">וואטסאפ</span>':''}${c.draft?`<span class="pend">${c.draft.edit?'טיוטה לא נשלחה':'ממתין לאישור'}</span>`:''}`;
 if(!g.active)return `<button class="card row" data-a="openClient" data-id="${c.id}">${head}<span class="mut" style="display:block">${esc(c.q.goal||'')} · ${c.draft?'תוכנית אוטומטית מחכה לאישור שלך':'עדיין אין תוכנית מאושרת'}</span></span>${g.u?`<i class="badge">${g.u}</i>`:''}</button>`;
 const wd=g.wd,pct=wd.wGoal>0?Math.max(0,Math.min(100,100*wd.tot/wd.wGoal)):0;
 const chip=(t,cls='')=>`<span class="gc ${cls}">${t}</span>`;
 return `<button class="card glance ${g.flags.length?'warn':''}" data-a="openClient" data-id="${c.id}"><div class="row">${head}<span class="mut tiny0" style="display:block">${g.la?'פעילות אחרונה '+fmt(g.la):'עדיין אין פעילות'}</span></span>${g.u?`<i class="badge">${g.u}</i>`:''}</div>
 ${g.flags.length?`<div class="gflags">${g.flags.map(f=>`<span>${f}</span>`).join('')}</div>`:''}
 <div class="gchips">${g.streak?chip('🔥 '+g.streak):''}${chip(`אימונים ${g.wg.wo}/${g.wg.woT}`,g.wg.wo>=g.wg.woT?'ok':'')}${g.meals?chip(`ארוחות היום ${g.mealsToday}/${g.meals}`,g.mealsToday>=g.meals?'ok':''):''}${g.water?chip(`💧 ${lit(g.water)}/${lit(g.wgoal)} ל׳`,g.water>=g.wgoal?'ok':''):''}${chip(g.wdays==null?'אין שקילה':g.wdays===0?'נשקל היום':`נשקל לפני ${g.wdays} ימים`,g.wdays!=null&&g.wdays<7?'ok':'')}</div>
 ${wd.goal&&wd.logged.length?`<div class="gdef"><span class="mut tiny0">${wd.tot<0?'עודף':'גירעון'} שבועי</span><span class="meter mm"><i class="${wd.tot<0?'sur':''}" style="width:${wd.tot<0?100:pct}%"></i></span><b class="num ${wd.tot<0?'sur':''}">${nf(Math.abs(wd.tot))}<small> / ${nf(wd.wGoal)}</small></b></div>`:''}</button>`;
}
function tToday(c){
 if(!(c.approved&&c.plans.length))return '<p class="empty">התוכנית של המתאמן עדיין לא אושרה.</p>';
 const b=burned(c),wk=weekDays(c);
 return `${extTodayCard(c)}${c.nutrition.length||c.targets?dayCard(c)+weekDefCard(c):''}${waterCard(c,true)}${goalsCard(c,wk,wk.filter(d=>d.w).length)}
 <div class="card"><h3>פעילות היום</h3>${b.stepN?`<div class="ln"><span>${nf(b.stepN)} צעדים</span><span class="num">≈ ${nf(b.steps)}</span></div>`:'<p class="mut" style="margin:4px 0 0">לא הוזנו צעדים היום.</p>'}
 ${b.wk.map(x=>`<div class="ln"><span>${esc(x.name)} · ${x.min} דק׳ <span class="mut">(מהאפליקציה)</span></span><span class="num">≈ ${nf(x.kcal)}</span></div>`).join('')}
 ${b.items.map(x=>`<div class="ln"><span>${esc((ACTS[x.k]||['פעילות'])[0])} · ${x.min} דק׳</span><span class="num">≈ ${nf(x.kcal)}</span></div>`).join('')}</div>${healthCard(c)}
 <p class="tiny">הנתונים לפי מה שהמתאמן שלח. ארוחות שסומנו ועוד לא נשלחו מופיעות רק אצלו.</p>`;
}
function tClients(){
 const pend=S.invites.filter(i=>!i.used);
 const pd=S.clients.filter(c=>c.draft);
 const actT=S.clients.filter(c=>{const g=glance(c);return g.la&&today(g.la)===today()}).length,liveN=(S.live||[]).filter(r=>!r.ended&&Date.now()-new Date(r.updated_at).getTime()<30*60000).length;
 return `${pushCard(false)}<div class="thd"><h2>המתאמנים שלי</h2><div class="thb"><button class="tpill g" data-a="waNew">+ וואטסאפ</button><button class="tpill" data-a="invite">+ הזמנה</button></div></div>
 <div class="hstats tst"><div><b class="num">${S.clients.length}</b><span>מתאמנים</span></div><div><b class="num">${actT}</b><span>פעילים היום</span></div><div class="${liveN?'live':''}"><b class="num">${liveN||pd.length}</b><span>${liveN?'באימון עכשיו':'ממתינים לאישור'}</span></div></div>
 ${extReview().length?`<button class="card row alert" data-a="xReview">${ic('bell',22)}<b class="grow">${extReview().length===1?'דיווח אחד מ־Muse ממתין':extReview().length+' דיווחים מ־Muse ממתינים'} לבדיקה</b><span aria-hidden="true">←</span></button>`:''}
 ${S.clients.some(c=>c.waOnly)&&!(S.keys||[]).some(k=>!k.revoked_at)?`<button class="card row" data-a="museOpen"><span class="xi" aria-hidden="true">🔗</span><span class="grow"><b>חיבור Muse</b><span class="mut" style="display:block">כדי שהדיווחים מוואטסאפ יירשמו לבד</span></span><span aria-hidden="true">←</span></button>`:''}
 ${liveCard()}${chAdmin()}
 ${pd.length?`<button class="card row alert" data-a="openClient" data-id="${pd[0].id}">${ic('bell',22)}<b class="grow">${pd.length===1?'תוכנית אחת ממתינה':pd.length+' תוכניות ממתינות'} לאישור</b><span aria-hidden="true">←</span></button>`:''}
 ${(()=>{const rows=S.clients.map(c=>({c,g:glance(c)})).sort((a,b)=>b.g.score-a.g.score||b.g.la-a.g.la);
  const off=rows.filter(r=>r.g.flags.length&&r.g.active).length;
  return (off?`<p class="mut tiny0" style="margin:0 0 6px">${off===1?'מתאמן אחד צריך':off+' מתאמנים צריכים'} תשומת לב. הם מופיעים ראשונים.</p>`:'')+rows.map(({c,g})=>glanceRow(c,g)).join('');})()||'<p class="empty">אין עדיין מתאמנים. שלחו קישור הזמנה.</p>'}
 ${pend.length?`<div class="megrp hgrp" style="margin-top:14px">${fold('tOpen','inv','✉️','#8a8f9c','הזמנות שעדיין לא מומשו',`${pend.length} קישורים פתוחים`,null,pend.map(i=>`<div class="row invr"><span class="grow"><b>${esc(i.name||'מתאמן חדש')}</b><span class="mut" style="display:block">נשלח ${fmt(i.t)}</span></span><button class="btn s g" data-a="showInvite" data-code="${i.code}">לקישור</button></div>`).join(''))}</div>`:''}`;
}
function editBar(c){const d=c.draft;if(!c.approved)return '';
 if(!d)return `<p class="mut tiny0 edhint">✏️ שינויים נשמרים כטיוטה, ו${esc(first(c.name))} יראה אותם רק אחרי שתלחץ "שליחה".</p>`;
 return `<div class="edb"><div class="row"><span class="edi" aria-hidden="true">✏️</span><span class="grow"><b>${d.edit?'יש שינויים שעוד לא נשלחו':'מוצגת התוכנית האוטומטית החדשה (טיוטה)'}</b><small>נשמר אוטומטית${d.t?` · התחלת ${fmt(d.t)}`:''} · ${esc(first(c.name))} עדיין רואה את התוכנית הקודמת</small></span></div>
 <div class="row edbb"><button class="btn grow" data-a="approve">${ic('check',18)} שליחה ל${esc(first(c.name))}</button><button class="btn g" data-a="dropEdit">${d.edit?'ביטול השינויים':'מחיקת הטיוטה'}</button></div></div>`}
function clientDetail(){
 const c=cl(V.cid),u=unread(c.id);
 const T=[...(c.approved&&!c.draft?[['today','היום']]:[]),['draft',(c.draft&&c.draft.edit?'טיוטה לשליחה':'תוכנית אוטומטית')+(c.draft?' <i class="badge">!</i>':'')],['profile','פרופיל'],['progress','התקדמות'],['workout','תוכנית אימון'],['nutrition','תוכנית תזונה'],['log','מעקב'+(u?` <i class="badge">${u}</i>`:'')]];
 const mu=unreadMsgs(c.id);return `<button class="back" data-a="back">→ כל המתאמנים</button>
 <div class="chero">${av(c.id,c.name,'lg')}<div class="grow"><h2>${esc(c.name)}</h2><div class="chm">${c.q.goal?`<span class="megoal">🎯 ${esc(c.q.goal)}</span>`:''}${c.waOnly?'<span class="wab">וואטסאפ</span>':''}<span>מאז ${new Date(c.joined).toLocaleDateString('he-IL',{day:'numeric',month:'numeric',year:'2-digit'})}</span></div></div><button class="cchat" data-a="openChat" data-id="${c.id}" aria-label="צ׳אט עם ${esc(first(c.name))}">${ic('chat',20)}${mu?`<i class="badge">${mu}</i>`:''}</button></div>
 <nav class="ctabs" aria-label="אזורי המתאמן">${T.map(([k,l])=>`<button data-a="ctab" data-t="${k}" class="${V.ctab===k?'on':''}" aria-current="${V.ctab===k?'page':'false'}">${l}</button>`).join('')}</nav>
 ${({today:tToday,draft:draftView,profile:profileBlock,progress:x=>progressBody(x,V.fresh||[]),workout:x=>editBar(x)+cWorkoutEdit(x.draft&&(x.draft.edit||x.approved)?x.draft:x),nutrition:x=>editBar(x)+cNutEdit(x.draft&&(x.draft.edit||x.approved)?x.draft:x),log:cLog})[V.ctab](c)}`;
}
function cWorkoutEdit(c){
 return `<div class="hd"><h3>תוכניות אימון</h3><button class="btn s" data-a="addPlan">+ תוכנית</button></div>
 ${(()=>{if(V.pOpenEc!==(c.id||V.cid)){V.pOpenEc=c.id||V.cid;V.pOpenE=c.plans[0]&&c.plans[0].id}})()||''}${c.plans.map((p,pi)=>{const o=V.pOpenE===p.id;return `<div class="nmeal ped${o?' open':''}"><button class="nmh" data-a="pOpenE" data-id="${p.id}" aria-expanded="${o}"><span class="nmi">🏋️</span><span class="grow"><b>${esc(p.name)}</b><small>${p.items.length} תרגילים · כ-${p.items.length?estMin(p):0} דק׳ · ${p.items.reduce((a,it)=>a+(+it.sets||1),0)} סטים</small></span><span class="mech" aria-hidden="true">${CHEV}</span></button>${!o?'':`<div class="nmb"><div class="row"><input class="grow" style="font-weight:700" value="${esc(p.name)}" data-ch="planName" data-p="${p.id}" aria-label="שם התוכנית"><button class="icon" data-a="delPlan" data-p="${p.id}" aria-label="מחיקת התוכנית">✕</button></div>
  ${p.items.map((it,i)=>{const e=ex(it.ex),ik=p.id+':'+i,io=V.itOpen===ik,ak=autoKg(c.id||V.cid,it.ex),kg=+it.kg?it.kg:ak?ak.kg:null;
   if(!io)return `<button class="itr" data-a="itOpen" data-k="${ik}" aria-expanded="false"><span class="wpn">${i+1}</span><span class="grow"><b>${esc(e.name)}</b><small>${esc(e.muscle||'')}${e.vk||e.link?' · 🎬':''}</small></span><span class="its num"><bdi dir="ltr">${esc(it.sets)}×${esc(it.reps)}</bdi>${kg?` · ${esc(kg)} ק״ג${+it.kg?'':'*'}`:''}${+it.rest?` · ${esc(it.rest)} ש׳`:''}</span><span class="pen" aria-hidden="true">✎</span></button>`;
   return `<div class="it open"><button class="itn" data-a="itOpen" data-k="${ik}" aria-expanded="true"><b>${i+1}. ${esc(e.name)}</b><span class="mut">${esc(e.muscle)}${e.vk||e.link?' · יש סרטון':''} · סגירה ▴</span></button>
   <label>סטים<input type="number" inputmode="numeric" min="1" max="12" value="${esc(it.sets)}" data-ch="item" data-p="${p.id}" data-i="${i}" data-k="sets"></label>
   <label>חזרות<input type="number" inputmode="numeric" min="1" value="${esc(it.reps)}" data-ch="item" data-p="${p.id}" data-i="${i}" data-k="reps"></label>
   <label>ק״ג<input type="number" inputmode="decimal" min="0" step="0.5" value="${+it.kg?esc(it.kg):''}" placeholder="${(()=>{const a=autoKg(c.id||V.cid,it.ex);return a?a.kg:'–'})()}" data-ch="itemKg" data-p="${p.id}" data-i="${i}"></label>
   <label>מנוחה (ש׳)<input type="number" inputmode="numeric" min="0" step="15" value="${esc(it.rest)}" data-ch="item" data-p="${p.id}" data-i="${i}" data-k="rest"></label>
   <button class="icon" data-a="delItem" data-p="${p.id}" data-i="${i}" aria-label="הסרת התרגיל">✕</button>${(()=>{const a=autoKg(c.id||V.cid,it.ex);return a?`<p class="itkg">${+it.kg?`יעד ${esc(it.kg)} ק״ג · `:''}באימון האחרון (${new Date(a.t).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})}): עד <b>${a.kg} ק״ג</b>${+it.kg?'':' · מוצג כברירת מחדל'}</p>`:''})()}</div>`}).join('')}
  <button type="button" class="pkbtn" data-a="pickEx" data-p="${p.id}">${ic('search',18)} הוספת תרגיל מהמאגר</button></div>`}</div>`}).join('')||'<p class="empty">עדיין אין תוכנית. לחצו על ״+ תוכנית״.</p>'}`;
}
function cNutEdit(c){
 const cc=cl(V.cid),EX=cc?exclusions(cc.q):new Set(),isBad=fd=>fd&&(fd.tags.some(t=>EX.has(t))||(EX.bad&&EX.bad(fd)));
 return `<div class="hd"><h3>ארוחות ואפשרויות</h3><button class="btn s" data-a="addMeal">+ ארוחה</button></div>
 ${(()=>{if(V.mOpenEc!==(c.id||V.cid)){V.mOpenEc=c.id||V.cid;V.mOpenE=c.nutrition[0]&&c.nutrition[0].id}})()||''}${c.nutrition.map((m,mi)=>{const o=V.mOpenE===m.id,avgK=(()=>{const a=k=>{const v=(m.cats[k]||[]).map(optKcal).filter(x=>x!=null);return v.length?pickN(m,k)*v.reduce((x,y)=>x+y,0)/v.length:0};return Math.round(CATS.reduce((x,[k])=>x+a(k),0))})(),nOpt=CATS.reduce((x,[k])=>x+(m.cats[k]||[]).length,0);return `<div class="nmeal ped${o?' open':''}"><button class="nmh" data-a="mOpenE" data-id="${m.id}" aria-expanded="${o}"><span class="nmi">${['🌅','☀️','🍎','🌙','🥗','🍽️'][mi%6]}</span><span class="grow"><b>${esc(m.name)}</b><small>${nOpt} אפשרויות${avgK?` · כ-${nf(avgK)} קק״ל`:''}</small></span><span class="mech" aria-hidden="true">${CHEV}</span></button>${!o?'':`<div class="nmb"><div class="row"><input class="grow" style="font-weight:700" value="${esc(m.name)}" data-ch="mealName" data-m="${m.id}" aria-label="שם הארוחה"><button class="icon" data-a="delMealE" data-m="${m.id}" aria-label="מחיקת הארוחה">✕</button></div>
  ${CATS.map(([k,l])=>`<div class="cat"><span class="cl"><i class="cdot" style="background:var(--${k})"></i>${l}${(m.cats[k]||[]).length>1?`<label class="pickn">המתאמן בוחר<select data-ch="mealPick" data-m="${m.id}" data-c="${k}" aria-label="כמה ${l} המתאמן בוחר"><option value="0"${pickLim(m,k)?'':' selected'}>ללא הגבלה</option>${Array.from({length:Math.min(6,m.cats[k].length)},(_,j)=>`<option value="${j+1}"${pickLim(m,k)===j+1?' selected':''}>${j+1}</option>`).join('')}</select></label>`:''}</span>${(m.cats[k]||[]).map((o,i,all)=>{const kc=optKcal(o),mc=optMac(o),ks=all.map(optKcal).filter(x=>x!=null),ak=ks.length>1?ks.reduce((x,y)=>x+y,0)/ks.length:0,dv=kc!=null&&ak?Math.round(100*(kc-ak)/ak):0;const bad=typeof o!=='string'&&isBad(foodById(o.f));return `<span class="chip ${typeof o==='string'?'legacy':''}${dv>=25?' hi':''}${bad?' bad':''}" title="${mc?`חלבון ${mc.p} · פחמימה ${mc.c} · שומן ${mc.f}`:'לא מקושר למאגר – אין חישוב'}">${esc(optText(o))}${bad?'<small class="kc bad">⛔ המתאמן לא אוכל את זה</small>':''}${kc!=null?`<small class="kc">${kc} קק״ל${dv>=25?` · ⚠️ ${dv}% מעל האפשרויות האחרות`:''}</small>`:'<small class="kc">ללא חישוב</small>'}<button class="icon" data-a="delOpt" data-m="${m.id}" data-c="${k}" data-i="${i}" aria-label="הסרה">✕</button></span>`}).join('')}
   ${addOptForm(m,k,l,isBad)}</div>`).join('')}<label class="vegt"><input type="checkbox" data-ch="mealVeg" data-m="${m.id}"${m.veg?' checked':''}> 🥗 ירקות חופשי בארוחה הזו</label>${mealTotal(m)}</div>`}</div>`}).join('')+dayLine(c)||'<p class="empty">עדיין אין תוכנית תזונה. לחצו על ״+ ארוחה״.</p>'}`;
}
function addOptForm(m,k,l,isBad){
 const fs=S.foods.filter(f=>f.cat===k&&!(isBad&&isBad(f))).sort((a,b)=>a.name.localeCompare(b.name,'he'));
 const sel=V.aof&&V.aof.m===m.id&&V.aof.c===k?V.aof.f:'';const fd=sel&&foodById(sel);
 return `<form class="addf aof" data-f="addOpt" data-m="${m.id}" data-c="${k}">
  <input type="hidden" name="f" value="${esc(sel)}"><button type="button" class="pkbtn${fd?' on':''}" data-a="pickFood" data-m="${m.id}" data-c="${k}">${fd?`✓ ${esc(fd.name)}`:`${ic('search',18)} ${l} מהמאגר`}</button>
  ${fd?`<input name="amt" type="number" inputmode="decimal" min="0" step="${fd.ug?0.5:5}" value="${fd.ug?1:100}" aria-label="${fd.ug?'כמות ב'+esc(fd.unp):'גרם'}" required><span class="mut unitl">${fd.ug?esc(fd.unp):'גרם'}</span><button class="btn s">הוספה</button>`:''}
 </form>${fs.length?'':`<p class="mut">אין עדיין ${l} במאגר.</p>`}<button type="button" class="lnk small" data-a="goNewFood" data-c="${k}">המזון לא ברשימה? הוספה למאגר המזונות</button>`;
}
function dayTotals(o){
 const t={kcal:0,p:0,c:0,f:0};
 (o.nutrition||[]).forEach(m=>CATS.forEach(([k])=>{const v=(m.cats[k]||[]).map(x=>{if(typeof x==='string')return null;const fd=foodById(x.f);return fd?{kcal:x.g*fd.kcal/100,p:x.g*fd.p/100,c:x.g*fd.c/100,f:x.g*fd.f/100}:null}).filter(Boolean);if(v.length)for(const key in t)t[key]+=pickN(m,k)*v.reduce((a,b)=>a+b[key],0)/v.length}));
 return t;
}
// lowest / highest possible day: the smallest or largest options in every category, times how many the client picks
function dayRange(o){let lo=0,hi=0;(o.nutrition||[]).forEach(m=>CATS.forEach(([k])=>{const v=(m.cats[k]||[]).map(optKcal).filter(x=>x!=null).sort((a,b)=>a-b);if(!v.length)return;const n=pickLim(m,k)||v.length;lo+=v.slice(0,n).reduce((a,b)=>a+b,0);hi+=v.slice(-n).reduce((a,b)=>a+b,0)}));return {lo:Math.round(lo),hi:Math.round(hi)}}
function dayLine(o){
 const tg=o.calc||o.targets,t=dayTotals(o);if(!t.kcal)return '';const rg=dayRange(o),over=tg&&rg.hi-tg.kcal>100;
 const off=tg?Math.round(100*(t.kcal-tg.kcal)/tg.kcal):0,bad=tg&&Math.abs(off)>10;
 return `<div class="card daytot ${bad?'off':''}"><b>סה״כ יומי (ממוצע): ${Math.round(t.kcal).toLocaleString('he-IL')} קק״ל</b>${tg?`<span class="mut"> · יעד ${tg.kcal.toLocaleString('he-IL')} (${off>0?'+':''}${off}%)</span>`:''}
 <div class="rng ${over?'over':''}">טווח יומי: <b class="num">${nf(rg.lo)}–${nf(rg.hi)}</b> קק״ל${tg?` · יעד ${nf(tg.kcal)}`:''}${over?` · ⚠️ המקסימום ${nf(rg.hi-tg.kcal)} מעל היעד`:''}</div><div class="mut">חלבון ${Math.round(t.p)}${tg?'/'+tg.p:''} · פחמימה ${Math.round(t.c)}${tg?'/'+tg.c:''} · שומן ${Math.round(t.f)}${tg?'/'+tg.fat:''} ג׳</div>${bad?`<div class="due">${off>0?'מעל':'מתחת ל'}יעד ביותר מ-10% – כדאי לשנות כמויות</div>`:''}</div>`;
}
function mealTotal(m){
 const avg=k=>{const v=(m.cats[k]||[]).map(optKcal).filter(x=>x!=null);return v.length?pickN(m,k)*v.reduce((a,b)=>a+b,0)/v.length:0};
 const t=Math.round(CATS.reduce((a,[k])=>a+avg(k),0));
 return t?`<p class="mut" style="margin:12px 0 0">בממוצע לארוחה: כ-${t.toLocaleString('he-IL')} קק״ל</p>`:'';
}
/* ---------- WhatsApp clients and Muse (Eran's AI assistant logs WhatsApp updates into the app) ---------- */
const extOn=(cid,d)=>(S.ext||[]).filter(x=>x.cid===cid&&x.status!=='undone'&&(!d||x.day===d));
const extMeals=(cid,d=today())=>extOn(cid,d).filter(x=>x.kind==='meal'&&x.status==='ok');
const extReview=()=>(S.ext||[]).filter(x=>x.status==='review');
const MUSE_URL=()=>SB_URL.replace(/\/+$/,'')+'/functions/v1/muse';
const XI={weight:'⚖️',meal:'🍽️',workout:'🏋️',water:'💧',note:'📝'};
function extText(x){const d=x.data||{};
 if(x.kind==='weight')return `שקילה <b class="num">${esc(d.weight)}</b> ק״ג`;
 if(x.kind==='meal')return `${d.meal?esc(d.meal)+': ':''}${esc(d.desc||'ארוחה')}${d.kcal!=null?` <span class="mut">· ~${nf(d.kcal)} קק״ל${d.p!=null?` · חלבון ${Math.round(d.p)}`:''}</span>`:''}`;
 if(x.kind==='workout')return `${esc(d.summary||'אימון')}${(d.exercises||[]).length?`<span class="mut" style="display:block">${d.exercises.map(e=>esc(e.name)+((e.sets||[]).length?` ${e.sets.length}×${esc(e.sets[0].reps||'')}${e.sets[0].weight_kg?` · ${esc(e.sets[0].weight_kg)} ק״ג`:''}`:'')).join(' · ')}</span>`:''}`;
 if(x.kind==='water')return `מים ${nf(d.ml)} מ״ל`;
 return `${d.flag?'<b>לתשומת לבך:</b> ':''}${esc(d.text||'')}`;
}
function extCard(x){const d=x.data||{},rv=x.status==='review';
 return `<div class="card xcard${rv?' rv':''}${x.status==='undone'?' gone':''}" id="x-${x.id}"><div class="row"><span class="xi" aria-hidden="true">${XI[x.kind]||'•'}</span><span class="grow">${extText(x)}<span class="mut tiny0" style="display:block">${x.day===today()?'היום':dlong(x.day)} · ${hm(x.t)} · מוואטסאפ דרך Muse${rv?' · <b class="rvt">לבדיקה</b>':''}${x.status==='undone'?' · בוטל':''}</span></span></div>
 ${(d.photos||[]).length?`<div class="xph">${d.photos.map(k=>`<button class="phbtn" data-a="viewPh" data-k="${esc(k)}" aria-label="פתיחת התמונה"><img data-pk="${esc(k)}" alt="תמונת ארוחה"></button>`).join('')}</div>`:''}
 ${x.status!=='undone'?`<div class="row xact">${rv?`<button class="btn s" data-a="xOk" data-id="${x.id}">✓ אישור</button>`:''}<button class="btn s g" data-a="xUndo" data-id="${x.id}">ביטול הרישום</button></div>`:''}</div>`}
function extTodayCard(c){const xs=extOn(c.id,today());if(!xs.length&&!c.waOnly)return '';
 return `<div class="card"><h3>מוואטסאפ היום</h3>${xs.length?xs.slice().reverse().map(x=>`<div class="ln"><span>${XI[x.kind]} ${extText(x)}${x.status==='review'?' <b class="rvt">לבדיקה</b>':''}</span><span class="mut">${hm(x.t)}</span></div>`).join(''):'<p class="mut" style="margin:4px 0 0">עוד לא הגיעו דיווחים היום.</p>'}</div>`}
function waCard(c){
 return `<div class="card"><h3>וואטסאפ</h3><p class="mut" style="margin:2px 0 10px">${c.waOnly?'המתאמן מדווח בוואטסאפ ולא משתמש באפליקציה.':'אם המתאמן מדווח גם בוואטסאפ, Muse ירשום את הדיווחים שלו כאן.'} Muse מזהה אותו לפי המספר או שם הקבוצה.</p>
 <form data-f="waSave" data-id="${c.id}"><label>מספר וואטסאפ<input name="phone" type="tel" class="ltr" value="${esc(c.waPhone)}" placeholder="050-1234567"></label><label>שם הקבוצה בוואטסאפ<input name="group" value="${esc(c.waGroup)}" placeholder="${esc(c.name.split(' ')[0])} × ערן"></label><button class="btn wide">שמירה</button></form>${c.waOnly&&c.approved&&c.plans.length?`<button class="btn wide g" style="margin-top:8px" data-a="waPlan" data-id="${c.id}">שליחת התוכנית בוואטסאפ</button>`:''}</div>`}
const WA_REQ=['name','phone','sex','age','height','weight','goal'],WA_KEYS=['name','phone','sex','age','height','weight','goal','activity','job','steps','meals','level','where','equipment','unavail','allergies','avoid','medical','limits','meds'];
function waNewForm(){const fs=WA_KEYS.map(k=>QF.find(f=>f.k===k)).filter(Boolean).map(f=>({...f,opt:!WA_REQ.includes(f.k)}));
 return `<h3>מתאמן וואטסאפ חדש</h3><p class="mut">למתאמנים שמדווחים בוואטסאפ ולא משתמשים באפליקציה. ממלאים את הפרטים פעם אחת, האפליקציה בונה תוכנית אוטומטית לאישור שלך, ו־Muse רושם את הדיווחים מהקבוצה בוואטסאפ.</p>
 <form data-f="waNew" class="waf">${fs.map(f=>field(f,'')).join('')}<label>שם הקבוצה בוואטסאפ <span class="mut">(לא חובה)</span><input name="group" placeholder="למשל: דנה × ערן"></label>
 <button class="btn wide"${V.busy?' disabled':''}>${V.busy?'יוצרים…':'יצירת המתאמן'}</button></form>`}
function museSheet(){const ks=(S.keys||[]).filter(k=>!k.revoked_at),nk=V.newKey;
 return `<h3>חיבור ל־Muse</h3><p class="mut">Muse (הסוכן של Meta בוואטסאפ) יכול לרשום כאן דיווחים של מתאמנים מקבוצות וואטסאפ: משקל, ארוחות עם תמונה, אימונים, מים והערות.</p>
 <label>כתובת החיבור<input readonly class="ltr" value="${esc(MUSE_URL())}" aria-label="כתובת החיבור"></label><button class="btn s g" data-a="copyTxt" data-t="${esc(MUSE_URL())}">העתקת הכתובת</button>
 ${nk?`<div class="card keynew"><b>המפתח החדש</b><p class="mut" style="margin:4px 0 8px">העתיקו אותו עכשיו. הוא לא יוצג שוב. אל תשלחו אותו בצ׳אט: מדביקים אותו רק בקישור המאובטח ש־Muse שולח.</p><input readonly class="ltr" value="${esc(nk)}" aria-label="המפתח"><button class="btn wide" data-a="copyTxt" data-t="${esc(nk)}">העתקת המפתח</button></div>`:''}
 <h3 style="margin-top:16px">מפתחות</h3>${ks.length?ks.map(k=>`<div class="ln"><span><b class="ltr">${esc(k.prefix)}…</b> · ${esc(k.name)}<span class="mut tiny0" style="display:block">נוצר ${fmt(ts(k.created_at))}${k.last_used_at?' · שימוש אחרון '+fmt(ts(k.last_used_at)):' · עוד לא בשימוש'}</span></span><button class="btn s g" data-a="keyRevoke" data-id="${k.id}">ביטול</button></div>`).join(''):'<p class="mut">אין עדיין מפתח.</p>'}
 <button class="btn wide" data-a="keyNew"${V.busy?' disabled':''}>+ מפתח חדש ל־Muse</button>`}
function reviewSheet(){const xs=extReview();return `<h3>לבדיקה מ־Muse</h3>${xs.length?xs.map(x=>{const c=cl(x.cid);return `<p class="kick" style="margin:10px 0 2px">${esc(c?c.name:'')}</p>${extCard(x)}`}).join(''):'<p class="mut">אין כרגע דברים לבדיקה.</p>'}`}
function cLog(c){
 const fresh=V.fresh||[];
 const xl=(S.ext||[]).filter(x=>x.cid===c.id),hideW=new Set(xl.filter(x=>x.kind==='workout'&&x.link).map(x=>x.link.id)),hideK=new Set(xl.filter(x=>x.kind==='weight'&&x.status!=='undone'&&x.link).map(x=>x.link.id));
 const items=[...xl.map(x=>({t:x.t,h:extCard(x)})),...S.wlogs.filter(l=>l.cid===c.id&&!hideW.has(l.id)).map(l=>({t:l.end,h:wlogCard(l,fresh.includes(l.id))})),...S.mlogs.filter(l=>l.cid===c.id).map(l=>({t:l.t,h:mlogCard(l,fresh.includes(l.id))})),...cks(c.id).map((k,i,a)=>(hideK.has(k.id)&&!PH.some(([p])=>k.ph[p])?null:{t:k.t,h:ckCard(k,a[i-1],fresh.includes(k.id),c)})).filter(Boolean),...flogDays(c.id).map(g=>({t:g.t,h:flogCard(g)}))].sort((a,b)=>b.t-a.t);
 return items.map(i=>i.h).join('')||'<p class="empty">עדיין אין דיווחים מהמתאמן.</p>';
}
function tPool(){
 const t=V.ptab||'ex';
 const red=coverage().red;
 return `<h2>מאגרים</h2><nav class="ctabs" aria-label="מאגרים">${[['ex','🏋️ תרגילים'],['vid','🎬 סרטונים'],['food','🍽️ מזונות'],['cov','🩺 בדיקת כיסוי'+(red?` <i class="badge">${red}</i>`:'')],['imp','⇅ ייבוא וייצוא'],['cfg','⚙️ הגדרות חישוב']].map(([k,l])=>`<button data-a="ptab" data-t="${k}" class="${t===k?'on':''}" aria-current="${t===k?'page':'false'}">${l}</button>`).join('')}</nav>${({ex:poolEx,vid:poolVid,food:poolFood,cov:poolCov,imp:poolImp,cfg:poolCfg})[t]()}`;
}
const srch=ph=>`<input type="search" id="psrch" class="srch" placeholder="${ph}" autocomplete="off">`;
// a folding group in a library list; rows stay in the page so search can find them
const pgOpen=g=>(V.pgrp=V.pgrp||new Set()).has(g);
const pgrp=(g,title,count,body,extra='')=>`<div class="pgrp${pgOpen(g)?' open':''}" data-grp><button class="pgh" data-a="pgrp" data-g="${esc(g)}" aria-expanded="${pgOpen(g)}"><span class="grow">${title}</span>${extra}<span class="mep">${count}</span><span class="mech" aria-hidden="true">${CHEV}</span></button><div class="pgb">${body}</div></div>`;
function filterPool(q){q=q.trim().toLowerCase();const app2=document.getElementById('app');app2.classList.toggle('searching',!!q);
 app2.querySelectorAll('[data-grp]').forEach(g=>{let n=0;g.querySelectorAll('[data-s]').forEach(el=>{const m=!q||q.split(/\s+/).every(w=>el.dataset.s.includes(w));el.hidden=!m;if(m)n++});g.hidden=!!q&&!n})}
// searchable picker for adding an exercise or a food from the library
const pkNorm=t=>String(t||'').toLowerCase().replace(/[׳'"״\-]/g,'').replace(/\s+/g,' ').trim();
function pickSheet(m){
 let rows='',title='',n=0;
 if(m.kind==='ex'){const pl=plan(tgt(),m.p),inPlan=new Set((pl?pl.items:[]).map(i=>i.ex));title='הוספת תרגיל';
  rows=[...MUSCLES,''].map(mu=>{const es=S.pool.filter(e=>e.name&&(mu?muscleKey(e.muscle)===mu:!MUSCLES.includes(muscleKey(e.muscle)))).sort((a,b)=>a.name.localeCompare(b.name,'he'));if(!es.length)return '';n+=es.length;
   return `<h4 class="pkg">${mu||'אחר'}</h4>`+es.map(e=>`<button class="pkr" data-a="pkEx" data-id="${e.id}" data-n="${esc(pkNorm(e.name+' '+(e.muscle||'')+' '+(e.eq?EQ[e.eq]||'':'')))}"><span class="grow"><b>${esc(e.name)}</b><small>${esc(e.muscle||'')}${e.eq&&EQ[e.eq]?' · '+esc(EQ[e.eq]):''}${hasVid(e)?' · 🎬':''}</small></span>${inPlan.has(e.id)?'<span class="mep">כבר בתוכנית</span>':''}</button>`).join('')}).join('')}
 else{const cc=cl(V.cid),EX=cc?exclusions(cc.q):new Set(),lab=(CATS.find(x=>x[0]===m.c)||[])[1]||'';title=`הוספת ${lab}`;
  const fs=S.foods.filter(f=>f.cat===m.c).sort((a,b)=>(b.core-a.core)||a.name.localeCompare(b.name,'he'));n=fs.length;
  rows=fs.map(f=>{const bad=f.tags.some(t=>EX.has(t))||(EX.bad&&EX.bad(f));return `<button class="pkr${bad?' bad':''}" data-a="pkFood" data-id="${f.id}" data-n="${esc(pkNorm(f.name+' '+(f.brand||'')))}"${bad?' disabled':''}><span class="grow"><b>${esc(f.name)}</b><small>${bad?'⛔ המתאמן לא אוכל את זה':`${nf(f.kcal)} קק״ל · ח ${f.p} · פ ${f.c} · ש ${f.f} ל־100 גרם${f.ug?` · ${esc(f.un)} = ${f.ug} גרם`:''}`}</small></span></button>`}).join('')}
 return `<h3>${title}</h3><input type="search" id="pksrch" class="srch" placeholder="חיפוש לפי שם${m.kind==='ex'?', שריר או ציוד':''}…" autocomplete="off" aria-label="חיפוש"><p class="mut tiny0" id="pkcount" style="margin:6px 0 4px">${n} ${m.kind==='ex'?'תרגילים':'מזונות'}</p><div class="pkl">${rows}</div><p class="empty" id="pkempty" hidden>לא נמצא. אפשר להוסיף למאגר בלשונית מאגרים.</p>`;
}
function filterPick(q){q=pkNorm(q);let n=0,grp=null,gn=0;const fin=()=>{if(grp)grp.hidden=!gn};
 document.querySelectorAll('.pkl > *').forEach(el=>{if(el.classList.contains('pkg')){fin();grp=el;gn=0;return}const ok=!q||q.split(' ').every(w=>el.dataset.n.includes(w));el.hidden=!ok;if(ok){n++;gn++}});fin();
 const c=document.getElementById('pkcount');if(c)c.textContent=`${n} תוצאות`;const e=document.getElementById('pkempty');if(e)e.hidden=!!n}
const exOpts=()=>[...MUSCLES,''].map(m=>{const es=S.pool.filter(e=>e.name&&(m?muscleKey(e.muscle)===m:!MUSCLES.includes(muscleKey(e.muscle)))).sort((a,b)=>a.name.localeCompare(b.name,'he'));return es.length?`<optgroup label="${m||'אחר'}">${es.map(e=>`<option value="${e.id}">${esc(e.name)}</option>`).join('')}</optgroup>`:''}).join('');
function poolEx(){
 return `<div class="hd"><p class="mut grow" style="margin:0">התוכנית האוטומטית בוחרת מכאן תרגילים לפי מקום, ציוד, רמה ופציעות.</p><button class="btn s" data-a="newEx">+ תרגיל</button></div>
 ${srch('חיפוש תרגיל, שריר או מכשיר…')}
 ${S.pool.filter(e=>V.edit===e.id&&V.isNew===e.id).map(exForm).join('')}
 <div class="megrp plist">${[...MUSCLES,''].map(m=>{const es=S.pool.filter(e=>V.isNew!==e.id&&(m?muscleKey(e.muscle)===m:!MUSCLES.includes(muscleKey(e.muscle))));if(V.edit&&es.some(e=>e.id===V.edit))(V.pgrp=V.pgrp||new Set()).add('ex:'+(m||'אחר'));return es.length?pgrp('ex:'+(m||'אחר'),`<b>${m||'אחר'}</b>`,es.length,es.map(e=>V.edit===e.id?exForm(e):`<button class="plr" data-a="editEx" data-id="${e.id}" data-s="${esc((e.name+' '+e.muscle+' '+(EQ[e.eq]||'')).toLowerCase())}"><span class="grow"><b>${esc(e.name)}</b><small>${esc(PAT[e.pat]||e.muscle)} · ${(e.place||[]).map(x=>PLACES[x]).join(', ')} · ${esc(EQ[e.eq]||'')}${e.core===false?' · ידני בלבד':''}</small></span>${e.vk||e.link?'<span title="יש סרטון">🎬</span>':''}<span class="pen" aria-hidden="true">✎</span></button>`).join('')):''}).join('')}</div>`;
}
const checks=(name,map,sel)=>`<div class="chk">${Object.entries(map).map(([k,l])=>`<label class="opt"><input type="checkbox" name="${name}" value="${k}"${(sel||[]).includes(k)?' checked':''}>${l}</label>`).join('')}</div>`;
const selectOf=(name,map,cur)=>`<select name="${name}">${Object.entries(map).map(([k,l])=>`<option value="${k}"${String(cur)===String(k)?' selected':''}>${l}</option>`).join('')}</select>`;
const MUSCLES=['חזה','גב','כתפיים','יד קדמית','יד אחורית','רגליים','ירך אחורית','ישבן','תאומים','בטן','גב תחתון','כל הגוף'];
const MUSCLE_PAT={'חזה':'push','גב':'pull','כתפיים':'shoulders','יד קדמית':'arms','יד אחורית':'arms','רגליים':'squat','ירך אחורית':'hinge','ישבן':'hinge','תאומים':'squat','בטן':'core','גב תחתון':'hinge','כל הגוף':'squat'};
function muscleKey(v){v=String(v||'').trim();if(MUSCLES.includes(v))return v;
 if(/יד קדמית|ביספס/.test(v))return 'יד קדמית';if(/יד אחורית|טרייספס/.test(v))return 'יד אחורית';if(/ירך אחורית|המסטרינג/.test(v))return 'ירך אחורית';
 if(/גב תחתון/.test(v))return 'גב תחתון';if(/ישבן/.test(v))return 'ישבן';if(/תאומ/.test(v))return 'תאומים';if(/חזה/.test(v))return 'חזה';if(/כתפ/.test(v))return 'כתפיים';
 if(/גב/.test(v))return 'גב';if(/רגל|ארבע ראשי|ירך/.test(v))return 'רגליים';if(/בטן|ליבה/.test(v))return 'בטן';if(/כל הגוף/.test(v))return 'כל הגוף';return null}
function exForm(e){
 const mk=muscleKey(e.muscle);
 return `<form class="card" data-f="saveEx" data-id="${e.id}" novalidate>
 <label>שם התרגיל<input name="name" value="${esc(e.name)}" maxlength="60" required></label>
 <div class="two"><label>שריר עיקרי<select name="muscle" data-ch="muscleSel" required><option value="">בחירה…</option>${MUSCLES.map(m=>`<option${m===mk?' selected':''}>${m}</option>`).join('')}</select></label>
 <label>סוג תנועה${selectOf('pat',PAT,e.pat||(mk&&MUSCLE_PAT[mk])||'push')}</label></div>
 <fieldset class="q"><legend>איפה אפשר לבצע?</legend>${checks('place',PLACES,e.place)}</fieldset>
 <div class="two"><label>ציוד${selectOf('eq',EQ,e.eq||'none')}</label><label>רמה מינימלית${selectOf('lvl',LVL,e.lvl||1)}</label></div>
 <label>נמדד ב${selectOf('sec',{0:'חזרות',1:'שניות'},e.sec?1:0)}</label>
 <fieldset class="q"><legend>לא מתאים כשיש בעיה ב…</legend>${checks('stress',STRESS,e.stress)}</fieldset>
 <label class="opt"><input type="checkbox" name="core" value="1"${e.core!==false?' checked':''}>לשימוש בתוכניות אוטומטיות</label>
 <div class="sub"><h3>למתאמן (לא משפיע על בניית התוכנית)</h3>
 <label>דגשים לביצוע <span class="mut">(לא חובה)</span><textarea name="cue" maxlength="300">${esc(e.cue)}</textarea></label>
 <label>סרטון הדגמה מהמכשיר<input type="file" name="file" accept="video/*"></label>${e.vk?`<video data-vk="${esc(e.vk)}" controls playsinline preload="metadata"></video><button type="button" class="lnk" data-a="rmVid" data-id="${e.id}">הסרת הסרטון</button>`:''}
 <label>או קישור לסרטון (יוטיוב / גוגל דרייב)<input name="link" type="url" class="ltr" value="${esc(e.link)}" placeholder="https://drive.google.com/..."></label></div>
 <div class="row"><button class="btn">שמירה</button><button type="button" class="btn g" data-a="cancelEx">ביטול</button><span class="grow"></span><button type="button" class="lnk" data-a="delEx" data-id="${e.id}">מחיקת התרגיל</button></div></form>`;
}
function poolFood(){
 return `<div class="hd"><p class="mut grow" style="margin:0">ערכים ל-100 גרם. מכאן נבנה התפריט האוטומטי, והכמויות מחושבות לכל מתאמן.</p><button class="btn s g" data-a="bankScan">${ic('scan',16)} ברקוד</button><button class="btn s" data-a="newFood">+ מזון</button></div>
 ${srch('חיפוש מזון…')}
 <div class="megrp plist">${CATS.map(([k,l])=>{const fs=S.foods.filter(f=>f.cat===k);if(V.fedit&&fs.some(f=>f.id===V.fedit))(V.pgrp=V.pgrp||new Set()).add('food:'+k);return pgrp('food:'+k,`<i class="cdot" style="background:var(--${k})"></i> <b>${l}</b>`,fs.length,fs.map(f=>V.fedit===f.id?foodForm(f):`<button class="plr" data-a="editFood" data-id="${f.id}" data-s="${esc(f.name.toLowerCase())}"><span class="grow"><b>${esc(f.name)}</b><small>${f.kcal} קק״ל · ח ${f.p} · פ ${f.c} · ש ${f.f} · ${[...f.meals].map(m=>MEALK[m]).join('/')}${f.tags.length?' · '+f.tags.map(t=>TAGL[t]).join(', '):''}${f.core===false?' · ידני בלבד':''}</small></span><span class="pen" aria-hidden="true">✎</span></button>`).join(''))}).join('')}</div>`;
}
function foodForm(f){
 return `<form class="card" data-f="saveFood" data-id="${f.id}"><label>שם<input name="name" value="${esc(f.name)}" required></label>
 <label>קטגוריה${selectOf('cat',Object.fromEntries(CATS),f.cat)}</label>
 <p class="mut" style="margin:10px 0 0">ערכים ל-100 גרם</p>
 <div class="four"><label>קק״ל<input name="kcal" type="number" step="any" inputmode="decimal" value="${f.kcal}" required></label><label>חלבון<input name="p" type="number" step="any" inputmode="decimal" value="${f.p}" required></label><label>פחמימה<input name="c" type="number" step="any" inputmode="decimal" value="${f.c}" required></label><label>שומן<input name="f" type="number" step="any" inputmode="decimal" value="${f.f}" required></label></div>
 <p class="mut" style="margin:10px 0 0">יחידה (לא חובה) – למשל ״פרוסת לחם מלא״, 30 גרם</p>
 <div class="four"><label style="grid-column:span 2">יחידה<input name="un" value="${esc(f.un)}"></label><label style="grid-column:span 2">ברבים<input name="unp" value="${esc(f.unp)}"></label><label style="grid-column:span 2">גרם ליחידה<input name="ug" type="number" inputmode="decimal" value="${f.ug||''}"></label></div>
 <fieldset class="q"><legend>באילו ארוחות?</legend>${checks('meals',MEALK,[...f.meals])}</fieldset>
 <fieldset class="q"><legend>מכיל</legend>${checks('tags',TAGL,f.tags)}</fieldset>
 <label class="opt"><input type="checkbox" name="core" value="1"${f.core!==false?' checked':''}>לשימוש בתפריטים אוטומטיים</label>
 <div class="row"><button class="btn">שמירה</button><button type="button" class="btn g" data-a="cancelFood">ביטול</button><span class="grow"></span><button type="button" class="lnk" data-a="delFood" data-id="${f.id}">מחיקה</button></div></form>`;
}
/* ---- coverage ---- */
const CTX=[['חדר כושר','gym',null],['בית בלי ציוד','home',['none']],['בית עם משקולות','home',['none','dumbbells']],['בחוץ','outdoor',['none','bar']]];
const NEED={squat:2,hinge:2,push:2,pull:2,shoulders:1,arms:1,core:1};
const DIETS=[['הכול',[]],['ללא חלב',['dairy']],['ללא גלוטן',['gluten']],['צמחוני',['meat','fish']],['טבעוני',['meat','fish','dairy','egg']]];
const MAC={carb:'c',protein:'p',fat:'f'};
const exN=(pl,eqs,pat,L,inj)=>S.pool.filter(e=>e.pat===pat&&(e.place||[]).includes(pl)&&(!eqs||eqs.includes(e.eq))&&(e.lvl||1)<=L&&(!inj||!(e.stress||[]).includes(inj))).length;
const fdN=(mk,cat,ex)=>S.foods.filter(f=>f.cat===cat&&f.meals.includes(mk)&&!f.tags.some(t=>ex.includes(t))&&f[MAC[cat]]>0).length;
function coverage(){
 const gaps=[];
 CTX.forEach(([cn,pl,eqs])=>[1,2,3].forEach(L=>Object.keys(PAT).forEach(pat=>{const n=exN(pl,eqs,pat,L);if(n<NEED[pat])gaps.push({sev:n?1:2,area:'ex',t:`${cn} · ${LVL[L]}: ${n?`רק ${n} תרגיל${n>1?'ים':''}`:'אין תרגיל'} ל${PAT[pat]}`})})));
 CTX.forEach(([cn,pl,eqs])=>Object.keys(STRESS).forEach(inj=>Object.keys(PAT).forEach(pat=>{if(exN(pl,eqs,pat,1)&&!exN(pl,eqs,pat,1,inj))gaps.push({sev:1,area:'ex',t:`${cn} · עם בעיה ב${STRESS[inj]}: אין חלופה ל${PAT[pat]}`})})));
 Object.entries(MEALK).forEach(([mk,ml])=>CATS.forEach(([cat,cl])=>DIETS.forEach(([dn,ex])=>{const n=fdN(mk,cat,ex);if(n<2)gaps.push({sev:n?1:2,area:'food',t:`${ml} · ${cl} · ${dn}: ${n?'רק אפשרות אחת':'אין אפשרויות'}`})})));
 return {gaps,red:gaps.filter(g=>g.sev===2).length,amber:gaps.filter(g=>g.sev===1).length};
}
const cc=(n,need)=>`<td><span class="cv ${n===0?'c0':n<need?'c1':'c2'}">${n}</span></td>`;
// every exercise and how clients see it: Eran's video, a temporary 3D animation, or nothing yet
function poolVid(){
 const st=e=>e.vk||e.link?'own':e.anim?'tmp':'none',all=S.pool.filter(e=>e.name),f=V.vf||'all';
 const n={all:all.length,own:0,tmp:0,none:0};all.forEach(e=>n[st(e)]++);
 const L={all:'הכל',own:'סרטון שלך',tmp:'הדגמה זמנית',none:'בלי הדגמה'},P={own:['ok','▶ סרטון שלך'],tmp:['tmp','3D זמני'],none:['no','אין הדגמה']};
 const rows=m=>all.filter(e=>(f==='all'||st(e)===f)&&(m?muscleKey(e.muscle)===m:!MUSCLES.includes(muscleKey(e.muscle)))).sort((a,b)=>a.name.localeCompare(b.name,'he'));
 return `<p class="mut" style="margin:4px 0 10px">לוחצים על תרגיל כדי לראות מה המתאמנים רואים. סרטון שתעלה (בעריכת התרגיל) מחליף את ההדגמה הזמנית.</p>
 <div class="chips vf">${Object.keys(L).map(k=>`<button class="chip${f===k?' on':''}" data-a="vf" data-t="${k}">${L[k]} <b class="num">${n[k]}</b></button>`).join('')}</div>${srch('חיפוש תרגיל…')}
 <div class="megrp plist">${[...MUSCLES,''].map(m=>{const es=rows(m);if(V.vopen&&es.some(e=>e.id===V.vopen))(V.pgrp=V.pgrp||new Set()).add('vid:'+(m||'אחר'));const nn=es.filter(e=>st(e)!=='own').length;return es.length?pgrp('vid:'+(m||'אחר'),`<b>${m||'אחר'}</b>`,es.length,es.map(e=>{const s2=st(e),o=V.vopen===e.id;return `<div class="card vrow${o?' open':''}" data-s="${esc((e.name+' '+e.muscle).toLowerCase())}"><button class="vhd" data-a="vopen" data-id="${e.id}"><span class="grow">${esc(e.name)}</span><span class="vst ${P[s2][0]}">${P[s2][1]}</span></button>${o?`<div class="vbody">${s2==='none'?'<p class="mut">עדיין אין הדגמה לתרגיל הזה. המתאמנים לא רואים כפתור "איך מבצעים?".</p>':vidEl(e)}<button class="btn s g" style="margin-top:10px" data-a="vEdit" data-id="${e.id}">${s2==='own'?'עריכת התרגיל':'העלאת סרטון'}</button></div>`:''}</div>`}).join(''),nn?`<span class="mep warn">${nn} בלי סרטון</span>`:'<span class="mep ok">✓</span>'):''}).join('')}</div>`;
}
function poolCov(){
 const C=coverage(),nv=S.pool.filter(e=>e.name&&!e.vk&&!e.link),noVid=nv.length,bare=nv.filter(e=>!e.anim),tmp=nv.filter(e=>e.anim);
 const list=(area,sev)=>C.gaps.filter(g=>g.area===area&&g.sev===sev);
 const gl=(arr,cls)=>arr.length?`<ul class="gapl ${cls}">${arr.slice(0,V.covAll?999:8).map(g=>`<li>${esc(g.t)}</li>`).join('')}${arr.length>8&&!V.covAll?`<li><button class="lnk" data-a="covAll">ועוד ${arr.length-8}…</button></li>`:''}</ul>`:'';
 return `<div class="stats three"><div><b style="color:#ff6b6b">${C.red}</b>חסרים</div><div><b style="color:var(--carb)">${C.amber}</b>דלים</div><div><b>${noVid}</b>בלי סרטון שלך</div></div>
 <p class="mut">אדום: התוכנית האוטומטית לא תוכל לשבץ תרגיל או מזון מהסוג הזה. כתום: יש מעט מדי, ולכן פחות גיוון. כדאי להשלים קודם את האדומים.</p>
 ${noVid?`<div class="card row"><span class="grow"><b>סרטונים לצילום</b><span class="mut" style="display:block">${tmp.length} עם הדגמה מונפשת זמנית · ${bare.length} בלי שום הדגמה</span></span><button class="btn s g" data-a="ptab" data-t="vid">לרשימה</button></div>`:''}
 <div class="megrp hgrp">${fold('covOpen','exg','🏋️','#ff5a1f','פערים בתרגילים',`${list('ex',2).length} חסרים · ${list('ex',1).length} דלים`,list('ex',2).length?[`${list('ex',2).length}`,'warn']:['✓','ok'],`${gl(list('ex',2),'r')}${gl(list('ex',1),'a')}${!list('ex',2).length&&!list('ex',1).length?'<p class="okt">אין פערים</p>':''}`)}
 ${fold('covOpen','fdg','🍽️','#ffb020','פערים במזונות',`${list('food',2).length} חסרים · ${list('food',1).length} דלים`,list('food',2).length?[`${list('food',2).length}`,'warn']:['✓','ok'],`${gl(list('food',2),'r')}${gl(list('food',1),'a')}${!list('food',2).length&&!list('food',1).length?'<p class="okt">אין פערים</p>':''}`)}</div>
 <h4 class="meh">טבלאות מפורטות</h4><div class="megrp hgrp">
 ${CTX.map(([cn,pl,eqs],ci)=>fold('covOpen','ctx'+ci,'📊','#5aa9ff',cn,'תרגילים לפי סוג תנועה ורמה',null,`<table class="cov"><thead><tr><th></th>${[1,2,3].map(L=>`<th>${LVL[L]}</th>`).join('')}</tr></thead><tbody>${Object.entries(PAT).map(([pat,pn])=>`<tr><th>${pn}</th>${[1,2,3].map(L=>cc(exN(pl,eqs,pat,L),NEED[pat])).join('')}</tr>`).join('')}</tbody></table>`)).join('')}
 ${Object.entries(MEALK).map(([mk,ml])=>fold('covOpen','meal'+mk,'🍽️','#ffb020',`ארוחת ${ml}`,'מזונות לפי קטגוריה ותזונה',null,`<div class="scroll"><table class="cov"><thead><tr><th></th>${DIETS.map(([dn])=>`<th>${dn}</th>`).join('')}</tr></thead><tbody>${CATS.map(([cat,cl])=>`<tr><th><span class="cl"><i class="cdot" style="background:var(--${cat})"></i>${cl}</span></th>${DIETS.map(([,ex])=>cc(fdN(mk,cat,ex),2)).join('')}</tr>`).join('')}</tbody></table></div>`)).join('')}</div>`;
}

/* ---- import / export ---- */
const EXH=['שם','קבוצת שריר','חדר כושר','בית','בחוץ','ציוד','סוג תנועה','רמה','לא מתאים עם','נמדד ב','דגשים','קישור לסרטון'];
const FDH=['שם','קטגוריה','קק״ל ל-100 גרם','חלבון ל-100 גרם','פחמימה ל-100 גרם','שומן ל-100 גרם','יחידה','יחידה ברבים','גרם ליחידה','בוקר','צהריים','ביניים','ערב','מכיל'];
const HX=[['name',['שם התרגיל','שם']],['muscle',['קבוצת שריר']],['gym',['חדר כושר']],['home',['בית']],['outdoor',['בחוץ']],['eq',['ציוד']],['pat',['סוג תנועה']],['lvl',['רמה']],['stress',['לא מתאים']],['sec',['נמדד']],['cue',['דגשים']],['link',['קישור','סרטון']]];
const HF=[['name',['שם המזון','שם']],['cat',['קטגוריה']],['kcal',['קק״ל','קק"ל','קלוריות']],['p',['חלבון']],['c',['פחמימה','פחמימות']],['f',['שומן']],['unp',['יחידה ברבים']],['un',['יחידה']],['ug',['גרם ליחידה']],['b',['בוקר']],['l',['צהריים']],['s',['ביניים']],['d',['ערב']],['tags',['מכיל']]];
const yes=v=>/^(כן|v|✓|✔|true|1|x|yes)$/i.test(String(v).trim());
function eqKey(v){v=String(v).trim();if(!v)return 'none';for(const[k,l]of Object.entries(EQ))if(v===l)return k;if(/ללא|בלי|משקל גוף/.test(v))return'none';if(/משקול|דמבל/.test(v))return'dumbbells';if(/מתח|מקביל/.test(v))return'bar';if(/גומי/.test(v))return'band';if(/מכונ/.test(v))return'machine';if(/כבל|^פולי( |$)/.test(v))return'cable';if(/מוט|ברבל/.test(v))return'barbell';return null}
function patKey(v){v=String(v).trim();for(const[k,l]of Object.entries(PAT))if(v===l)return k;if(/ירך|ישבן/.test(v))return'hinge';if(/דחיפה|חזה/.test(v))return'push';if(/משיכה|גב/.test(v))return'pull';if(/כתפ/.test(v))return'shoulders';if(/סקוואט|רגל/.test(v))return'squat';if(/יד/.test(v))return'arms';if(/בטן|ליבה/.test(v))return'core';return null}
function lvlKey(v){v=String(v).trim();if(!v||/מתחיל|^1$/.test(v))return 1;if(/בינוני|^2$/.test(v))return 2;if(/מתקדם|^3$/.test(v))return 3;return null}
const splitL=v=>String(v||'').split(/[,،;\/|]+/).map(x=>x.trim()).filter(Boolean);
function stressOf(v){const o=new Set();splitL(v).forEach(x=>{if(/ברך|ברכי/.test(x))o.add('knee');else if(/גב/.test(x))o.add('back');else if(/כתף|כתפ/.test(x))o.add('shoulder')});return [...o]}
function tagsOf(v){const o=new Set(),bad=[];splitL(v).forEach(x=>{if(/^(אין|לא|-)$/.test(x))return;let k=Object.keys(TAGL).find(t=>TAGL[t]===x);if(!k){if(/גלוטן/.test(x))k='gluten';else if(/חלב|לקטוז/.test(x))k='dairy';else if(/ביצ/.test(x))k='egg';else if(/אגוז|בוטנ|שקד/.test(x))k='nuts';else if(/דג/.test(x))k='fish';else if(/סוי/.test(x))k='soy';else if(/שומשום|טחינ/.test(x))k='sesame';else if(/בשר|עוף|הודו/.test(x))k='meat'}k?o.add(k):bad.push(x)});return {tags:[...o],bad}}
const catKey=v=>{v=String(v).trim();return /פחמ/.test(v)?'carb':/חלבון/.test(v)?'protein':/שומן/.test(v)?'fat':null};
const num=v=>{const n=parseFloat(String(v).replace(',','.').replace(/[^\d.\-]/g,''));return isNaN(n)?null:n};
function parseTable(txt){
 if(txt.includes('\t'))return txt.replace(/\r/g,'').split('\n').filter(l=>l.trim()).map(l=>l.split('\t'));
 const rows=[];let row=[],cur='',q=false;
 for(let i=0;i<txt.length;i++){const ch=txt[i];if(q){if(ch==='"'){if(txt[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===','){row.push(cur);cur=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&txt[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=ch}
 if(cur||row.length){row.push(cur);rows.push(row)}
 return rows.filter(r=>r.some(c=>String(c).trim()));
}
function mapHead(head,defs){const m={};head.forEach((h,i)=>{h=String(h).trim();const d=defs.find(([k,ks])=>m[k]==null&&ks.some(x=>h===x||h.startsWith(x)));if(d)m[d[0]]=i});return m}
function buildImport(kind,rows){
 const hi=rows.findIndex(r=>r.some(c=>/^שם( |$)/.test(String(c).trim())));
 if(hi<0)return {kind,err:'לא נמצאה שורת כותרות עם עמודת ״שם״',rows:[]};
 const m=mapHead(rows[hi],kind==='ex'?HX:HF);
 const need=kind==='ex'?[['name','שם'],['muscle','קבוצת שריר'],['eq','ציוד'],['pat','סוג תנועה']]:[['name','שם'],['cat','קטגוריה'],['kcal','קק״ל'],['p','חלבון'],['c','פחמימה'],['f','שומן']];
 const miss=need.filter(([k])=>m[k]==null).map(([,l])=>l);
 if(kind==='ex'&&m.gym==null&&m.home==null&&m.outdoor==null)miss.push('חדר כושר / בית / בחוץ');
 if(kind==='food'&&['b','l','s','d'].every(k=>m[k]==null))miss.push('בוקר / צהריים / ביניים / ערב');
 if(miss.length)return {kind,err:'חסרות עמודות: '+miss.join(', '),rows:[]};
 const out=rows.slice(hi+1).map(r=>{
  const g=k=>m[k]!=null?String(r[m[k]]??'').trim():'';const name=g('name');const er=[];
  if(!name)return null;
  let item;
  if(kind==='ex'){
   const place=['gym','home','outdoor'].filter(k=>yes(g(k)));if(!place.length)er.push('לא סומן מקום');
   const mus=muscleKey(g('muscle'));if(!mus)er.push(`קבוצת שריר לא מוכרת: ${g('muscle')||'ריק'}`);
   const eq=eqKey(g('eq'));if(!eq)er.push(`ציוד לא מוכר: ${g('eq')}`);
   const pat=patKey(g('pat'));if(!pat)er.push(`סוג תנועה לא מוכר: ${g('pat')||'ריק'}`);
   const lvl=lvlKey(g('lvl'));if(!lvl)er.push(`רמה לא מוכרת: ${g('lvl')}`);
   const link=g('link');
   item={name,muscle:mus,place,eq,pat,lvl,stress:stressOf(g('stress')),sec:/שני/.test(g('sec')),cue:g('cue'),link:/^https?:\/\//i.test(link)?link:''};
  }else{
   const cat=catKey(g('cat'));if(!cat)er.push(`קטגוריה לא מוכרת: ${g('cat')||'ריק'}`);
   const v={};['kcal','p','c','f'].forEach(k=>{v[k]=num(g(k));if(v[k]==null)er.push('חסר ערך תזונתי')});
   const meals=['b','l','s','d'].filter(k=>yes(g(k))).join('');if(!meals)er.push('לא סומנה ארוחה');
   const un=g('un'),ug=num(g('ug'))||0;if(un&&!ug)er.push('יש יחידה בלי גרם ליחידה');
   const T=tagsOf(g('tags'));if(T.bad.length)er.push(`לא זוהה ב״מכיל״: ${T.bad.join(', ')}`);
   item={name,cat,kcal:v.kcal,p:v.p,c:v.c,f:v.f,meals,tags:T.tags,un:ug?un:'',unp:ug?(g('unp')||un):'',ug:un?ug:0};
  }
  const bank=kind==='ex'?S.pool:S.foods;
  return {name,item,err:[...new Set(er)].join(' · '),upd:bank.some(x=>x.name.trim()===name)};
 }).filter(Boolean);
 return {kind,rows:out};
}
let XL=null;
const loadXL=()=>XL||(XL=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';sc.onload=()=>res(window.XLSX);sc.onerror=()=>{XL=null;rej()};document.head.appendChild(sc)}));
function bankTSV(kind){
 const cl=v=>String(v??'').replace(/[\t\n\r]+/g,' ');
 const yn=b=>b?'כן':'לא';
 const rows=kind==='ex'?[EXH,...S.pool.map(e=>[e.name,e.muscle,yn(e.place.includes('gym')),yn(e.place.includes('home')),yn(e.place.includes('outdoor')),EQ[e.eq],PAT[e.pat],LVL[e.lvl||1],e.stress.map(x=>STRESS[x]).join(', '),e.sec?'שניות':'חזרות',e.cue,e.link])]
  :[FDH,...S.foods.map(f=>[f.name,Object.fromEntries(CATS)[f.cat],f.kcal,f.p,f.c,f.f,f.un,f.unp,f.ug||'',yn(f.meals.includes('b')),yn(f.meals.includes('l')),yn(f.meals.includes('s')),yn(f.meals.includes('d')),f.tags.map(t=>TAGL[t]).join(', ')])];
 return rows.map(r=>r.map(cl).join('\t')).join('\n');
}
function poolImp(){
 const k=V.impKind||'ex';
 return `<div class="card"><h3>ייבוא מגיליון</h3><ol class="steps"><li>פותחים את קובץ התבנית ב-Google Sheets או ב-Excel.</li><li>ממלאים שורה לכל תרגיל ולכל מזון, בגיליונות ״תרגילים״ ו״מזונות״.</li><li>מעלים כאן את הקובץ (Excel או CSV), או מעתיקים את הטבלה עם שורת הכותרות ומדביקים.</li></ol>
 <p class="mut">שורה עם שם שכבר קיים במאגר מעדכנת אותו. שורה עם שם חדש מתווספת. שום דבר לא נמחק.</p>
 <label class="btn upl">העלאת קובץ Excel / CSV<input type="file" accept=".xlsx,.csv,.tsv,.txt" hidden data-ch="impFile"></label>
 <p class="mut" style="text-align:center;margin:14px 0 4px">או הדבקת טבלה של</p>
 <div class="seg" style="justify-content:center">${[['ex','תרגילים'],['food','מזונות']].map(([x,l])=>`<button data-a="impKind" data-t="${x}" class="${k===x?'on':''}">${l}</button>`).join('')}</div>
 <textarea id="imptxt" dir="auto" style="min-height:110px" placeholder="הדביקו כאן, כולל שורת הכותרות">${esc(V.impTxt||'')}</textarea>
 <button class="btn g wide" data-a="impPaste">בדיקת הטבלה</button></div>
 ${V.imp?impPreview(V.imp):''}
 <div class="card"><h3>ייצוא המאגר</h3><p class="mut">מעתיק את המאגר הנוכחי כטבלה עם אותן כותרות, להדבקה ב-Google Sheets ולעריכה מרוכזת.</p><div class="two"><button class="btn g" data-a="copyBank" data-t="ex">העתקת התרגילים</button><button class="btn g" data-a="copyBank" data-t="food">העתקת המזונות</button></div></div>`;
}
function impPreview(m){
 let okN=0;
 const body=m.sets.map(st=>{const t=st.kind==='ex'?'תרגילים':'מזונות';if(st.err)return `<div class="card warn"><h3>${t}</h3><p>${esc(st.err)}</p></div>`;
  const ok=st.rows.filter(r=>!r.err);okN+=ok.length;
  return `<div class="card"><div class="row"><h3 class="grow">${t}</h3><span class="mut">${ok.filter(r=>!r.upd).length} חדשים · ${ok.filter(r=>r.upd).length} עדכונים · ${st.rows.length-ok.length} שגיאות</span></div>
  ${st.rows.map(r=>`<div class="ln"><span>${r.err?'<b style="color:#ff6b6b">✕</b>':r.upd?'<b class="okt">↻</b>':'<b class="okt">+</b>'} ${esc(r.name)}</span><span class="mut">${r.err?esc(r.err):r.upd?'עדכון':'חדש'}</span></div>`).join('')}</div>`}).join('');
 return body+`<div class="appr"><button class="btn grow" data-a="impDo"${okN?'':' disabled'}>ייבוא ${okN} שורות</button><button class="btn g" data-a="impCancel">ביטול</button></div>`;
}

function poolCfg(){
 const c=S.cfg,n=(k,l,st)=>`<label>${l}<input type="number" step="${st||1}" inputmode="decimal" value="${c[k]}" data-ch="cfg" data-k="${k}"></label>`;
 return `<div class="card"><h3>חישוב קלוריות ומאקרו</h3><p class="mut">חל על כל טיוטה חדשה.</p><div class="two">${n('cut','גירעון בחיטוב (%)')}${n('bulk','עודף במסה (%)')}${n('prot','חלבון (גרם לכל ק״ג)',.1)}${n('fat','שומן (% מהקלוריות)')}</div>
 <p class="mut">איך זה מחושב: חילוף חומרים במנוחה לפי נוסחת Mifflin-St Jeor (משקל, גובה, גיל ומין), כפול מקדם פעילות לפי השאלון (שגרת יום, סוג עבודה ומספר אימונים). מזה מורידים או מוסיפים לפי המטרה. חלבון לפי משקל הגוף, שומן לפי אחוז, והפחמימה משלימה את השאר.</p></div>`;
}
function tFeed(){
 const ns=[...S.notifs].sort((a,b)=>b.t-a.t),IC={workout:['🏋️','#ff5a1f'],meal:['🍽️','#ffb020'],checkin:['⚖️','#3ddc84'],food:['🍫','#ff8a3d'],draft:['📋','#5aa9ff'],join:['👋','#c39bff'],broadcast:['📣','#8a8f9c']};
 const dl=t=>{const d=today(t),y=dayStr(Date.now(),-1);return d===today()?'היום':d===y?'אתמול':new Date(t).toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric'})};
 let last='';const rows=ns.map(n=>{const h=dl(n.t),[icn,col]=IC[n.type]||['🔔','#8a8f9c'],i2=n.text.indexOf(' · '),who=i2>0?n.text.slice(0,i2):'',what=i2>0?n.text.slice(i2+3):n.text;const sep=h!==last?`<h4 class="meh fdh">${h}</h4>`:'';last=h;
  return sep+`<button class="frw${n.read?'':' un'}" data-a="feedOpen" data-id="${n.id}"><span class="mei" style="--c:${col}">${icn}</span><span class="grow">${who?`<b>${esc(who)}</b>`:''}<span>${esc(what)}</span></span><span class="frt">${hm(n.t)}</span>${n.read?'':'<i class="fdot" aria-label="לא נקרא"></i>'}</button>`}).join('');
 return `<div class="thd"><h2>עדכונים</h2>${unread()?'<div class="thb"><button class="tpill g" data-a="markAll">סימון הכול כנקרא</button></div>':''}</div>${pushCard(true)}
 ${rows?`<div class="flist">${rows}</div>`:'<div class="pgempty"><span>🔔</span><b>אין עדיין עדכונים</b><small>דיווחים של מתאמנים יופיעו כאן.</small></div>'}`;
}

/* client */
function cWork(c){
 const all=S.wlogs.filter(l=>l.cid===c.id).sort((a,b)=>b.end-a.end),recent=all.slice(0,5),np=nextPlan(c),g=weekGoals(c,weekStart()),st=streak(c);
 const lastOf=p=>all.find(l=>l.plan===p.id),ago=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<=0?'היום':d===1?'אתמול':`לפני ${d} ימים`};
 const exList=p=>`<ol class="wpx">${p.items.map((it,i)=>{const e=ex(it.ex),a=!e.vk&&!e.link&&e.anim;return `<li><span class="wpn">${i+1}</span>${a?`<img src="${esc(a)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<span class="grow"><b>${esc(e.name)}</b><small>${esc(e.muscle||'')}</small></span><span class="wps num"><bdi dir="ltr">${+it.sets||1}×${esc(it.reps||'')}</bdi>${+it.kg?` · ${esc(it.kg)} ק״ג`:''}</span></li>`}).join('')}</ol>`;
 const plans=c.plans.filter(p=>p.items.length),others=plans.filter(p=>!np||p.id!==np.id);
 if(V.wpOpen===undefined)V.wpOpen=null;
 const hero=np?(()=>{const l=lastOf(np),run=S.active[c.id],o=V.wpOpen===np.id;return `<section class="wphero"><span class="sk-hz" aria-hidden="true"></span>
  <div class="row"><span class="wpk">${run?'אימון פעיל':'הבא בתור'}</span><span class="grow"></span>${l?`<span class="wpl">בוצע ${ago(l.end)}</span>`:''}</div>
  <h2 class="wpt">${esc(np.name)}</h2>
  <div class="wpc"><span>💪 ${np.items.length} תרגילים</span><span>⏱ כ-${estMin(np)} דק׳</span><span>🔁 ${np.items.reduce((a,it)=>a+(+it.sets||1),0)} סטים</span></div>
  <button class="wptog" data-a="wpOpen" data-id="${np.id}" aria-expanded="${o}">${o?'הסתרת התרגילים':'מה באימון?'} <span class="mech${o?' up':''}" aria-hidden="true">${CHEV}</span></button>
  ${o?exList(np):''}
  ${run?`<button class="f2go" data-a="openRun"><span class="f2gl"></span>${ic('play',20)} חזרה לאימון</button>`:`<button class="f2go dark" data-a="start" data-p="${np.id}"><span class="f2gl"></span>${ic('play',20)} התחלת אימון</button>`}
 </section>`})():'';
 const rows=others.map(p=>{const l=lastOf(p),o=V.wpOpen===p.id;return `<div class="mesec${o?' open':''}"><button class="mer" data-a="wpOpen" data-id="${p.id}" aria-expanded="${o}"><span class="mei" style="--c:#ff5a1f">🏋️</span><span class="grow"><b>${esc(p.name)}</b><small>${p.items.length} תרגילים · כ-${estMin(p)} דק׳${l?` · ${ago(l.end)}`:''}</small></span><span class="mech" aria-hidden="true">${CHEV}</span></button>${o?`<div class="meb">${exList(p)}${S.active[c.id]?'':`<button class="f2go sm" data-a="start" data-p="${p.id}"><span class="f2gl"></span>${ic('play',18)} התחלת האימון הזה</button>`}</div>`:''}</div>`}).join('');
 return `<div class="wphd"><h2>האימונים שלי</h2><div class="wpst"><div><b class="num">${g.wo}<small>/${g.woT}</small></b>השבוע</div><div><b class="num">${st}</b>ימי רצף 🔥</div><div><b class="num">${all.length}</b>סה״כ</div></div></div>
 ${plans.length?hero+(rows?`<h4 class="meh">שאר התוכניות</h4><div class="megrp">${rows}</div>`:''):'<div class="pgempty"><span>🏋️</span><b>ערן בונה לך תוכנית אימון</b><small>תקבלו הודעה ברגע שהיא מוכנה.</small></div>'}
 ${recent.length?`<h4 class="meh">אימונים אחרונים</h4>${recent.map(l=>wlogCard(l)).join('')}`:''}`;
}
const runSecs=r=>Math.max(0,Math.floor((Date.now()-r.start-(r.pausedMs||0)-(r.pausedAt?Date.now()-r.pausedAt:0))/1000));
const runBar=r=>`<button class="runbar" data-a="openRun"><span class="dot ${r.pausedAt?'r':''}"></span><b>${r.pausedAt?'אימון מושהה':'אימון פעיל'}</b><span class="num" id="elapsed2">${mmss(runSecs(r))}</span><span class="grow"></span><span>חזרה לאימון ←</span></button>`;
// the last workout (any plan) that had this exercise
// highest weight the client lifted on this exercise in her most recent workout of it
function autoKg(cid,eid){const l=lastSession(cid,eid);if(!l)return null;const kg=Math.max(0,...l.sets.map(s=>+s.w||0));return kg?{kg,t:l.t}:null}
function lastSession(cid,eid){const l=S.wlogs.filter(x=>x.cid===cid&&x.entries.some(e=>e.ex===eid&&e.sets.some(s=>+s.r>0))).sort((a,b)=>b.end-a.end)[0];if(!l)return null;const e=l.entries.find(x=>x.ex===eid);return {t:l.end,sets:e.sets.filter(s=>+s.r>0)}}
const setShort=s=>+s.w?`${s.w}×${s.r}`:`${s.r} חז׳`;
function exHistSheet(m){const e=ex(m.id),cid=m.cid,ls=S.wlogs.filter(l=>l.cid===cid&&l.entries.some(x=>x.ex===m.id&&x.sets.some(s=>+s.r>0))).sort((a,b)=>b.end-a.end),best=bestOf(cid,m.id),h=exHistory(cid,m.id),vals=h.map(x=>+x.set.w?e1rm(x.set):+x.set.r);
 return `<div class="mod sheet"><button class="mbg" data-a="closeModal" aria-label="סגירה" tabindex="-1"></button><div class="mbox exh" role="dialog" aria-modal="true" aria-label="היסטוריה: ${esc(e.name)}">
 <h3>${esc(e.name)}</h3>${best?`<p class="prh">${ic('flame',14)} השיא: <span>${setTxt(best)}</span></p>`:''}${vals.length>1?`<div class="exhch">${lineSpark(vals)}<span class="tiny mut">הסט הטוב בכל אימון</span></div>`:''}
 ${ls.length?ls.slice(0,30).map(l=>{const en=l.entries.find(x=>x.ex===m.id),sets=en.sets.filter(s=>+s.r>0),t=topSet(sets);return `<div class="exhr"><span class="exd">${new Date(l.end).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})}<small>${esc(l.planName||'')}</small></span><span class="exs">${sets.map(s=>`<i class="${best&&s.w==best.w&&s.r==best.r&&t===s?'pr':''}">${esc(setShort(s))}</i>`).join('')}</span></div>`}).join(''):'<p class="mut">עוד אין אימונים עם התרגיל הזה.</p>'}
 <button class="btn wide" data-a="closeModal">סגירה</button></div></div>`}
function lastSet(cid,pid,eid,si){const l=S.wlogs.filter(x=>x.cid===cid&&x.plan===pid&&x.entries.some(e=>e.ex===eid&&e.sets.length)).sort((a,b)=>b.end-a.end)[0];if(!l){const o=lastSession(cid,eid);return o?(o.sets[si]||o.sets[o.sets.length-1]):null}const e=l.entries.find(x=>x.ex===eid);return e.sets[si]||e.sets[e.sets.length-1]}
/* ---- follow-along coach: voice, wake lock, live presence, celebrations ---- */
const VOICE={on:(()=>{try{return localStorage.getItem('etp-voice')!=='0'}catch(e){return true}})(),v:null,none:false};
function heVoice(){if(!('speechSynthesis' in window))return null;if(VOICE.v)return VOICE.v;const vs=speechSynthesis.getVoices();VOICE.v=vs.find(v=>/^he|^iw/i.test(v.lang))||null;VOICE.none=!!vs.length&&!VOICE.v;return VOICE.v}
try{if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=()=>{VOICE.v=null;heVoice()}}catch(e){}
function say(t,now){if(!VOICE.on||!t||!('speechSynthesis' in window))return;try{const v=heVoice();if(VOICE.none)return;if(now)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='he-IL';if(v)u.voice=v;u.rate=1.05;u.pitch=1.05;speechSynthesis.speak(u)}catch(e){}}
const sayEx=(e,it,n)=>`${e.name}. ${n} סטים${it&&it.reps?` של ${it.reps}`:''}`;
let WL=null,wlBusy=false;
async function wakeOn(){if(WL||wlBusy||!navigator.wakeLock||document.visibilityState!=='visible')return;wlBusy=true;try{WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}catch(e){}wlBusy=false}
function wakeOff(){try{WL&&WL.release()}catch(e){}WL=null}
let liveT=0;
function liveSend(run,end){if(!ME||ME.role!=='client'||!run)return;liveT=Date.now();const c=S.clients.find(x=>x.id===ME.id),p=c&&plan(c,run.plan);
 const tot=run.entries.reduce((a,e)=>a+e.sets.length,0),dn=run.entries.reduce((a,e)=>a+e.sets.filter(x=>x.done).length,0),ce=run.entries.find(x=>x.sets.some(y=>!y.done));
 SB.rpc('live_update',{p_plan:(p&&p.name)||'אימון',p_total:tot,p_done:dn,p_cur:ce?ex(ce.ex).name:'',p_end:!!end,p_start:new Date(run.start).toISOString()}).then(()=>{},()=>{})}
const betterSet=(a,b)=>(+a.w||+b.w)?e1rm(a)>e1rm(b)+0.01:+a.r>+b.r;
function confetti(el){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cv=document.createElement('canvas');cv.className='cfcv';el.appendChild(cv);const d=Math.min(2,devicePixelRatio||1),W=cv.width=innerWidth*d,H=cv.height=innerHeight*d,x=cv.getContext('2d');
 const C=['#ff5a1f','#ffd23f','#ffffff','#3ddc84','#5aa9ff','#ff8a3d'],P=Array.from({length:150},()=>({x:W/2+(Math.random()-.5)*W*.2,y:H*.42,vx:(Math.random()-.5)*26*d,vy:(-Math.random()*26-8)*d,r:(4+Math.random()*6)*d,c:C[Math.random()*C.length|0],a:Math.random()*6,va:(Math.random()-.5)*.4,s:Math.random()>.5}));
 const t0=performance.now();(function f(t){x.clearRect(0,0,W,H);for(const q of P){q.vy+=.7*d;q.vx*=.985;q.x+=q.vx;q.y+=q.vy;q.a+=q.va;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle=q.c;if(q.s)x.fillRect(-q.r,-q.r/2.5,q.r*2,q.r/1.25);else{x.beginPath();x.arc(0,0,q.r/1.6,0,7);x.fill()}x.restore()}if(t-t0<3200&&cv.isConnected)requestAnimationFrame(f)})(t0)}
function prBoom(name,set,prev){const old=document.getElementById('prboom');if(old)old.remove();const el=document.createElement('div');el.id='prboom';el.setAttribute('role','alert');
 el.innerHTML=`<div class="pbx"><svg class="ch-burst" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${burst(14,98,74)}" fill="#ffd53d" stroke="#000" stroke-width="3"/><polygon points="${burst(13,88,68)}" fill="#ff5a1f" stroke="#000" stroke-width="3"/><polygon points="${burst(12,77,62)}" fill="#17100b" stroke="#000" stroke-width="3"/></svg><div class="pbin"><span class="pbk">🏆 שיא אישי חדש!</span><b class="num" dir="ltr">${esc(set)}</b><span class="pbn">${esc(name)}</span>${prev?`<span class="pbp">השיא הקודם: <bdi dir="ltr">${esc(prev)}</bdi></span>`:''}</div></div><p class="pbt">לחצו כדי להמשיך</p>`;
 el.addEventListener('click',()=>el.remove());document.body.appendChild(el);confetti(el);buzz([40,60,40,60,120]);say('שיא אישי חדש! אלוף!',true);setTimeout(()=>el.remove(),4200)}
const CHEER_T={'💪':'כוח','🔥':'אש','👏':'כל הכבוד','🚀':'טיל','יאללה':'יאללה!'};
function showCheer(e){const old=document.getElementById('cheerfx');if(old)old.remove();const el=document.createElement('div');el.id='cheerfx';el.setAttribute('role','status');const big=e==='יאללה'?'💥':e;
 el.innerHTML=`<div class="cfb"><span class="cfa">ע</span><span class="grow"><small>ערן שולח לך</small><b>${e==='יאללה'?'יאללה!! 💥':e+' '+CHEER_T[e]}</b></span></div>${Array.from({length:12},(_,i)=>`<i class="cff" style="right:${8+Math.random()*84}%;animation-delay:${(i*0.09).toFixed(2)}s;font-size:${26+Math.random()*22|0}px">${big}</i>`).join('')}`;
 el.addEventListener('click',()=>el.remove());document.body.appendChild(el);buzz([30,50,30]);say(e==='יאללה'?'ערן אומר: יאללה!':'ערן שולח לך '+CHEER_T[e]);setTimeout(()=>el.remove(),3600)}
function liveCard(){const now=Date.now(),xs=(S.live||[]).filter(r=>!r.ended&&now-new Date(r.updated_at).getTime()<30*60000);if(!xs.length)return '';
 return `<div class="card livec"><div class="row"><span class="ldot" aria-hidden="true"></span><b class="grow">באימון עכשיו</b><span class="mut tiny0">${xs.length}</span></div>${xs.map(r=>{const c=S.clients.find(x=>x.id===r.client_id)||{name:'מתאמן'},m=Math.max(1,Math.round((now-new Date(r.started_at).getTime())/60000));
  return `<div class="lvr"><div class="row">${av(r.client_id,c.name,'s')}<span class="grow"><b>${esc(first(c.name))}</b> <span class="mut">· ${esc(r.plan_name)}</span><span class="mut tiny0" style="display:block">${r.cur?`עכשיו: ${esc(r.cur)} · `:''}${r.done}/${r.total} סטים · ${m} דק׳</span></span></div><i class="bar"><i style="width:${r.total?Math.round(100*r.done/r.total):0}%"></i></i>
  <div class="lvb">${['💪','🔥','👏','🚀'].map(e=>`<button data-a="liveCheer" data-id="${r.client_id}" data-e="${e}" aria-label="שליחת ${e} ל${esc(first(c.name))}">${e}</button>`).join('')}<button class="ylla" data-a="liveCheer" data-id="${r.client_id}" data-e="יאללה">יאללה!</button></div></div>`}).join('')}</div>`}
const TIPS=['נשימה עמוקה מהבטן 😮‍💨','לגימה של מים 💧','לשחרר את הכתפיים','להתמקד בתנועה הבאה 🎯','עוד סט אחד קרוב יותר למטרה 💪'];
function focusView(c,run){
 const p=plan(c,run.plan)||{name:'אימון',items:[]},N=run.entries.length;
 const tot=run.entries.reduce((a,e)=>a+e.sets.length,0),dn=run.entries.reduce((a,e)=>a+e.sets.filter(x=>x.done).length,0),all=dn===tot;
 let fx=run.fx;if(!(fx>=0&&fx<N)){fx=run.entries.findIndex(x=>x.sets.some(y=>!y.done));if(fx<0)fx=0}
 const en=run.entries[fx],e=ex(en.ex),it=p.items[fx]||{},exDone=en.sets.every(x=>x.done);
 let si=run.fs!=null&&run.fs<en.sets.length?run.fs:en.sets.findIndex(x=>!x.done);const editing=si>=0&&en.sets[si].done;
 const vol=Math.round(run.entries.reduce((a,x)=>a+x.sets.filter(y=>y.done).reduce((b,y)=>b+(+y.w||0)*(+y.r||0),0),0));
 const head=`<div class="f2h"><button class="ib" data-a="minRun" aria-label="יציאה מהמסך">✕</button><div class="grow f2clock"><span>${esc(p.name)}</span><b class="num" id="elapsed">${mmss(runSecs(run))}</b></div><button class="ib" data-a="voiceT" aria-label="${VOICE.on?'השתקת המאמן הקולי':'הפעלת המאמן הקולי'}" aria-pressed="${VOICE.on}">${VOICE.on?'🔊':'🔇'}</button><button class="ib" data-a="pauseRun" aria-label="${run.pausedAt?'המשך':'השהייה'}">${run.pausedAt?ic('play',18):'❚❚'}</button><button class="ib" data-a="runList" aria-label="תצוגת רשימה לעריכת כל הסטים">${ic('list',18)}</button></div>
 <div class="f2seg" role="img" aria-label="${dn} מתוך ${tot} סטים">${run.entries.map((x,i)=>`<i class="${i===fx?'on':''}"><b style="width:${100*x.sets.filter(y=>y.done).length/x.sets.length}%"></b></i>`).join('')}</div>`;
 if(all)return `<div class="focus f2">${head}<div class="f2done"><div class="f2trophy">🏆</div><h1>כל הסטים הושלמו!</h1><div class="f2stat"><div><b class="num">${dn}</b>סטים</div><div><b class="num">${mmss(runSecs(run))}</b>זמן</div><div><b class="num">${vol>=1000?(vol/1000).toFixed(1)+'ט׳':nf(vol)}</b>נפח</div></div><button class="f2go" data-a="finish"><span class="f2gl"></span>סיום ושליחה לערן 🚀</button><button class="lnk" data-a="runList">בדיקה ועריכה של הסטים</button></div></div>`;
 const cur=si>=0?en.sets[si]:null,prev=si>=0?lastSet(c.id,run.plan,en.ex,si):null,best=bestOf(c.id,en.ex);
 const isLast=!editing&&dn===tot-1;
 const dial=(k,v,lab,st,dd,pv)=>{const dif=pv!=null&&pv!==''&&v!==''&&v!=null?Math.round(((+v)-(+pv))*10)/10:null;
  return `<div class="f2dial"><span class="f2dl">${lab}</span><input type="number" inputmode="decimal" step="${st}" min="0" value="${esc(v)}" data-in="${k}" data-e="${fx}" data-s="${si}" aria-label="${lab}" placeholder="0"><div class="f2db"><button data-a="fstep" data-e="${fx}" data-s="${si}" data-k="${k}" data-v="${-dd}" aria-label="הפחתת ${lab}">−</button><button data-a="fstep" data-e="${fx}" data-s="${si}" data-k="${k}" data-v="${dd}" aria-label="הוספת ${lab}">+</button></div>
  <span class="f2dg">${pv!=null&&pv!==''?`פעם קודמת <b>${esc(pv)}</b>${dif?` <em class="${dif>0?'up':'dn'}">${dif>0?'▲':'▼'} ${Math.abs(dif)}</em>`:''}`:'&nbsp;'}</span></div>`};
 const media=!e.vk&&!e.link&&e.anim;
 return `<div class="focus f2" data-fx="${fx}">${head}
 ${run.pausedAt?`<div class="fpause"><b>האימון מושהה</b><span class="mut">השעון עצר.</span><button class="btn" data-a="pauseRun">${ic('play',16)} המשך</button></div>`:''}
 <section class="f2hero${V.lastFx!==run.start+":"+fx?' in':''}">${(V.lastFx=run.start+":"+fx,'')}
  <div class="f2ht"><span class="f2n">תרגיל ${fx+1}<small>/${N}</small></span>${e.muscle?`<span class="f2m">${esc(e.muscle)}</span>`:''}</div>
  <div class="f2hb"><div class="grow"><h1 class="f2name">${esc(e.name)}</h1><p class="f2meta">${en.sets.length} סטים × ${esc(it.reps||'')} חזרות · מנוחה ${esc(it.rest||60)} שנ׳</p></div>${media?`<button class="f2thumb" data-a="vid" data-id="${e.id}" aria-label="הדגמה של ${esc(e.name)}"><img src="${esc(e.anim)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`:''}</div>
  <div class="f2hn"><button class="ib s" data-a="fx" data-v="-1" ${fx===0?'disabled':''} aria-label="התרגיל הקודם">→</button>${hasVid(e)&&!media?`<button class="f2vb" data-a="vid" data-id="${e.id}">${V.open===e.id?'הסתרת הסרטון':'▶ איך מבצעים?'}</button>`:media?`<button class="f2vb" data-a="vid" data-id="${e.id}">${V.open===e.id?'הסתרה':'▶ הדגמה'}</button>`:'<span></span>'}<button class="ib s" data-a="fx" data-v="1" ${fx===N-1?'disabled':''} aria-label="התרגיל הבא">←</button></div>
 </section>
 ${V.open===e.id?`<div class="fvid">${vidEl(e)}</div>`:''}${e.cue?`<p class="f2cue">💡 ${esc(e.cue)}</p>`:''}
 <div class="f2sets"><div class="f2sl">${cur?`סט <b class="num">${si+1}</b><small>/${en.sets.length}</small>${editing?' <em>עריכה</em>':''}`:'<b>✓ הושלם</b>'}</div><div class="f2pills">${en.sets.map((x,i)=>`<button class="${x.done?'ok':''} ${i===si?'cur':''}" data-a="fset" data-i="${i}" aria-label="סט ${i+1}${x.done?' (בוצע)':''}">${x.done?ic('check',14):i+1}</button>`).join('')}</div></div>
 ${cur?`<div class="f2dials">${dial('w',cur.w,'ק״ג',0.5,2.5,prev?prev.w:null)}${dial('r',cur.r,'חזרות',1,1,prev?prev.r:null)}</div>
 <div class="f2rec">${best?`<span>🏆 השיא: <b>${setTxt(best)}</b></span>`:'<span>✨ פעם ראשונה בתרגיל</span>'}${vol?`<span>🏋️ היום: <b>${vol>=1000?(vol/1000).toFixed(1)+' טון':nf(vol)+' ק״ג'}</b></span>`:''}${best||prev?`<button class="lnk" data-a="exHist" data-id="${en.ex}">היסטוריה</button>`:''}</div>
 ${editing?`<button class="f2go" data-a="fset" data-i="-1"><span class="f2gl"></span>${ic('check',20)} שמירה</button>`
 :`<button class="f2go" data-a="setDone" data-e="${fx}" data-s="${si}"><span class="f2gl"></span>${ic('check',22)} ${isLast?'הסט האחרון!':'סט הושלם'}</button>`}`
 :`<div class="f2exd"><b>${ic('check',18)} התרגיל הושלם</b><span class="mut">אפשר לגעת בסט כדי לתקן.</span>${fx<N-1?`<button class="f2go sm" data-a="fx" data-v="1"><span class="f2gl"></span>לתרגיל הבא ←</button>`:''}</div>`}
 <div class="frow">${fx<N-1&&!exDone?`<button class="lnk" data-a="fx" data-v="1">דילוג על התרגיל ←</button>`:'<span></span>'}<button class="lnk" data-a="finish">סיום ושליחה עכשיו</button></div>
 </div>`;
}
function session(c,run){
 const p=plan(c,run.plan)||{name:'אימון',items:[]};
 const tot=run.entries.reduce((a,e)=>a+e.sets.length,0),dn=run.entries.reduce((a,e)=>a+e.sets.filter(x=>x.done).length,0);
 let ce=-1,cs=-1;for(let i=0;i<run.entries.length&&ce<0;i++){const j=run.entries[i].sets.findIndex(x=>!x.done);if(j>=0){ce=i;cs=j}}
 return `<div class="sess-h"><div class="row"><div class="grow"><span class="kick">אימון פעיל</span><h2>${esc(p.name)}</h2></div><div class="clock num" id="elapsed">${mmss(runSecs(run))}</div></div><span class="meter lt"><i style="width:${tot?100*dn/tot:0}%"></i></span><span class="kick">${dn} מתוך ${tot} סטים${run.pausedAt?' · מושהה':''}</span>
 <div class="runctl"><button class="btn s g" data-a="runFocus">⛶ מסך מלא</button><button class="btn s g" data-a="pauseRun">${run.pausedAt?ic('play',16)+' המשך':'⏸ השהייה'}</button><button class="btn s g" data-a="minRun">יציאה מהמסך</button><button class="btn s" data-a="finish">סיום ושליחה</button></div></div>
 ${run.pausedAt?`<div class="card paused"><b>האימון מושהה</b><p class="mut" style="margin:4px 0 10px">השעון עצר. אפשר להמשיך מתי שרוצים, לסיים ולשלוח, או לבטל.</p><div class="row"><button class="btn grow" data-a="pauseRun">${ic('play',16)} המשך אימון</button><button class="btn g" data-a="cancelRun">ביטול האימון</button></div></div>`:''}
 <div class="${run.pausedAt?'dim':''}">
 ${run.entries.map((en,ei)=>{const e=ex(en.ex),it=p.items[ei]||{},d=en.sets.filter(x=>x.done).length;
  if(d===en.sets.length&&V.exOpen!==ei)return `<button class="card fold" data-a="exOpen" data-e="${ei}"><span class="okic">${ic('check',18)}</span><span class="grow"><b>${esc(e.name)}</b><span class="mut" style="display:block;text-align:right" dir="ltr">${en.sets.map(x=>`${esc(x.w===''?0:x.w)}×${esc(x.r)}`).join(' · ')}</span></span></button>`;
  return `<div class="card ex ${ei===ce?'curx':''}"><div class="row"><div class="grow"><h3>${esc(e.name)}</h3><div class="mut">${en.sets.length} סטים × ${esc(it.reps)} חזרות${+it.kg?` · ${esc(it.kg)} ק״ג`:''} · מנוחה ${esc(it.rest)} שנ׳</div>${(()=>{const b=bestOf(c.id,en.ex);return b?`<div class="prh">${ic('flame',14)} <button class="lnk" data-a="exHist" data-id="${en.ex}">היסטוריה</button> · השיא שלך: <span>${setTxt(b)}</span></div>`:''})()}</div>${hasVid(e)?`<button class="btn s g" data-a="vid" data-id="${e.id}">${V.open===e.id?'הסתרה':'איך מבצעים?'}</button>`:''}</div>
  ${V.open===e.id?vidEl(e):''}${e.cue?`<p class="cue">${esc(e.cue)}</p>`:''}
  <div class="sh"><span>סט</span><span>משקל (ק״ג)</span><span>חזרות</span><span></span></div>
  ${en.sets.map((x,si)=>`<div class="set ${x.done?'ok':''} ${ei===ce&&si===cs?'cur':''} ${V.just===ei+'-'+si?'just':''}"><span class="n num">${si+1}</span><input type="number" inputmode="decimal" step="0.5" min="0" value="${esc(x.w)}" data-in="w" data-e="${ei}" data-s="${si}" aria-label="משקל סט ${si+1}"><input type="number" inputmode="numeric" min="0" value="${esc(x.r)}" data-in="r" data-e="${ei}" data-s="${si}" aria-label="חזרות סט ${si+1}"><button class="btn s" data-a="setDone" data-e="${ei}" data-s="${si}">${x.done?ic('check',18)+' בוצע':'סט הושלם'}</button></div>`).join('')}</div>`}).join('')}
 </div><button class="btn wide" data-a="finish">סיום אימון ושליחה לערן</button><div style="text-align:center"><button class="lnk" data-a="cancelRun">ביטול האימון</button></div>`;
}
const RR=112,RC=2*Math.PI*RR;
function restOv(){
 const r=V.rest;if(!r)return'';
 if(r.done)return `<div class="ov go" role="alertdialog" aria-label="המנוחה הסתיימה"><div class="big">יאללה!</div><p>הבא בתור:</p><h2>${esc(r.next)}</h2>${r.sub?`<p class="gosub">${esc(r.sub)}</p>`:''}<button class="btn wide" data-a="restClose">ממשיכים 💪</button></div>`;
 const ms=Math.max(0,r.end-Date.now());
 return `<div class="ov rest2" role="dialog" aria-label="טיימר מנוחה"><span class="rk">מנוחה</span><div class="ringw"><svg class="ring" viewBox="0 0 260 260"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff5a1f"/></linearGradient></defs><circle class="trk" cx="130" cy="130" r="${RR}"/><circle class="prg" id="rest-r" cx="130" cy="130" r="${RR}" stroke="url(#rg)" stroke-dasharray="${RC}" stroke-dashoffset="${RC*(1-ms/(r.dur*1000))}"/></svg><div class="big num" id="rest-n">${mmss(Math.ceil(ms/1000))}</div></div>
 <p class="rtip">${esc(r.tip||'')}</p>
 <div class="rnext">${r.img?`<img src="${esc(r.img)}" alt="" referrerpolicy="no-referrer">`:'<span class="rni">⚡</span>'}<span class="grow"><small>הבא בתור</small><b>${esc(r.next)}</b>${r.sub?`<span>${esc(r.sub)}</span>`:''}</span></div>
 <div class="row"><button class="btn g" data-a="restAdd">+15 שנ׳</button><button class="btn" data-a="restClose">דילוג על המנוחה</button></div></div>`;
}
async function storyShare(){
 const m=V.sum;if(!m)return;toast('מכינים את התמונה…');
 const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 try{await document.fonts.load('900 italic 100px Rubik');await document.fonts.load('700 60px Heebo')}catch(e){}
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0d06');g.addColorStop(.5,'#0b0b0d');g.addColorStop(1,'#0b0b0d');x.fillStyle=g;x.fillRect(0,0,W,H);
 let rg=x.createRadialGradient(W*.85,H*.12,0,W*.85,H*.12,900);rg.addColorStop(0,'#ff5a1f88');rg.addColorStop(1,'#ff5a1f00');x.fillStyle=rg;x.fillRect(0,0,W,H);
 rg=x.createRadialGradient(W*.1,H*.9,0,W*.1,H*.9,800);rg.addColorStop(0,'#ffd23f40');rg.addColorStop(1,'#ffd23f00');x.fillStyle=rg;x.fillRect(0,0,W,H);
 x.strokeStyle='#ffffff10';x.lineWidth=2;for(let i=-H;i<W;i+=60){x.beginPath();x.moveTo(i,H);x.lineTo(i+H*.45,0);x.stroke()}
 const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='/brand/wordart.webp'});
 if(img){const w=640,h=w*img.height/img.width;x.drawImage(img,(W-w)/2,140,w,h)}
 x.direction='rtl';x.textAlign='center';
 const tape=(t,y,rot,bg,fg,size)=>{x.save();x.translate(W/2,y);x.rotate(rot);x.font=`900 ${size}px Rubik`;const tw=x.measureText(t).width+60;x.fillStyle=bg;x.fillRect(-tw/2,-size*.85,tw,size*1.3);x.fillStyle=fg;x.fillText(t,0,size*.25);x.restore()};
 tape('האימון של היום ✓',640,-.03,'#ffd23f','#0a0a0a',64);
 x.fillStyle='#fff';x.font='900 italic 104px Rubik';let t=m.name;while(x.measureText(t).width>W-140&&t.length>4)t=t.slice(0,-2);if(t!==m.name)t+='…';x.fillText(t,W/2,830);
 x.fillStyle='#ffffffaa';x.font='500 44px Heebo';x.fillText(new Date(m.at||Date.now()).toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'long'}),W/2,910);
 const vol=m.vol>=1000?(m.vol/1000).toFixed(1):nf(m.vol),stats=[[String(m.min),'דקות'],[String(m.sets),'סטים'],[vol,m.vol>=1000?'טון הורמו':'ק״ג הורמו']];
 stats.forEach(([v,l],i)=>{const cx=W-200-i*340,cy=1200;x.fillStyle='#ffffff10';x.beginPath();x.roundRect(cx-150,cy-170,300,300,44);x.fill();x.strokeStyle='#ffffff22';x.lineWidth=3;x.stroke();
  x.fillStyle=i===2?'#ffd23f':'#fff';x.font='900 italic 118px Rubik';x.fillText(v,cx,cy+10);x.fillStyle='#ffffffb0';x.font='600 40px Heebo';x.fillText(l,cx,cy+80)});
 let y=1500;if(m.prs&&m.prs.length){x.fillStyle='#ff5a1f';x.beginPath();x.roundRect(110,y-80,W-220,110+Math.min(3,m.prs.length)*72,40);x.fill();x.fillStyle='#fff';x.font='900 italic 64px Rubik';x.fillText(m.prs.length===1?'🏆 שיא אישי חדש!':`🏆 ${m.prs.length} שיאים אישיים!`,W/2,y);x.font='600 46px Heebo';
  m.prs.slice(0,3).forEach((p,i)=>{x.fillText(`${p.name} · ${setTxt(p.set)}`.slice(0,40),W/2,y+80+i*72)});y+=200+Math.min(3,m.prs.length)*72}
 else{x.fillStyle='#ffffffcc';x.font='800 italic 60px Rubik';x.fillText('עוד אימון בכיס 💪',W/2,y)}
 x.fillStyle='#ff5a1f';x.font='900 italic 54px Rubik';x.fillText('מתחזקים עם ערן פלג',W/2,H-170);x.fillStyle='#ffffff80';x.font='500 36px Heebo';x.fillText('היידה באבי 🔥',W/2,H-110);
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)return toast('לא הצלחנו ליצור תמונה');
 const file=new File([blob],'מתחזקים-אימון.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}return}
 const u=URL.createObjectURL(blob);V.modal={k:'storyImg',u};render();
}
function sumOv(){
 const m=V.sum;if(!m)return'';
 return `<div class="ov sum" role="dialog" aria-label="סיכום אימון"><div class="trophy">${ic('flame',48)}</div><h1 class="h1">כל הכבוד!</h1><p>${esc(m.name)} · נשלח לערן</p><div class="sgrid"><div><b class="num">${m.min}</b>דקות</div><div><b class="num">${m.sets}</b>סטים</div><div><b class="num">${m.vol.toLocaleString('he-IL')}</b>ק״ג נפח</div></div>${m.prs&&m.prs.length?`<div class="prnew"><b>${ic('flame',18)} ${m.prs.length===1?'שיא אישי חדש!':m.prs.length+' שיאים אישיים חדשים!'}</b>${m.prs.map(x=>`<div>${esc(x.name)} · <span>${setTxt(x.set)}</span></div>`).join('')}</div>`:''}<button class="btn wide story" style="max-width:380px" data-a="story">📸 שיתוף לסטורי</button>${m.lid?`<button class="btn g wide" style="max-width:380px" data-a="ask" data-k="workout" data-id="${m.lid}">${ic('chat',18)} שאלה או הערה לערן על האימון</button>`:''}<button class="btn wide" style="max-width:380px" data-a="sumClose">סגירה</button></div>`;
}

/* client home */
function greet(){const h=new Date().getHours();return h<5?'לילה טוב':h<12?'בוקר טוב':h<17?'צהריים טובים':h<21?'ערב טוב':'לילה טוב'}
function nextPlan(c){const ps=c.plans.filter(p=>p.items.length);if(!ps.length)return null;const last=p=>Math.max(0,...S.wlogs.filter(l=>l.cid===c.id&&l.plan===p.id).map(l=>l.end));return ps.slice().sort((a,b)=>last(a)-last(b))[0]}
const estMin=p=>Math.max(10,Math.round(p.items.reduce((a,it)=>a+(+it.sets||1)*(45+(+it.rest||60)),0)/60/5)*5);
function weekDays(c){
 const d0=new Date();d0.setHours(12,0,0,0);d0.setDate(d0.getDate()-d0.getDay());
 return ['א','ב','ג','ד','ה','ו','ש'].map((l,i)=>{const d=new Date(d0);d.setDate(d0.getDate()+i);const ds=today(d.getTime());return {l,t:ds===today(),w:S.wlogs.some(x=>x.cid===c.id&&today(x.end)===ds)}});
}
function spark(ks){const ws=ks.map(k=>+k.w),lo=Math.min(...ws),hi=Math.max(...ws),r=hi-lo||1;return `<svg class="spark" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><polyline vector-effect="non-scaling-stroke" points="${ws.map((w,i)=>`${4+i*112/(ws.length-1)},${4+(hi-w)/r*26}`).join(' ')}"/></svg>`}
function cHome(c){
 const np=nextPlan(c),dm=c.nutrition.filter(m=>S.mlogs.some(l=>l.cid===c.id&&l.meal===m.id&&l.date===today()));
 const ks=cks(c.id),lk=ks[ks.length-1],due=!lk||daysSince(lk.date)>=7,wk=weekDays(c),wc=wk.filter(d=>d.w).length;
 const tg=c.targets,e=eaten(c),b=burned(c),bal=b.total-e.kcal,wd=tg&&tg.tdee?weekDef(c):null;
 const w=waterOn(c),wg=waterGoal(c),st=stepsOn(c.id),sg=10000;
 const trainedToday=S.wlogs.some(l=>l.cid===c.id&&today(l.end)===today());
 const pct=(v,t)=>t?Math.min(100,Math.round(100*v/t)):0;
 const date=new Date().toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric'});
 const first0=ks[0],wDiff=first0&&lk&&ks.length>1?Math.round((lk.w-first0.w)*10)/10:null,sk=streak(c);
 const chk=(done,label,sub,act,now)=>`<button class="sk-li${done?' done':''}${now?' now':''}" ${act}><span class="sk-box" aria-hidden="true">${done?ic('check',16):''}</span><span class="grow">${label}</span><span class="sk-sub">${sub}</span></button>`;
 const items=[...c.nutrition.map(m=>{const l=S.mlogs.find(x=>x.cid===c.id&&x.meal===m.id&&x.date===today());return chk(!!l,esc(m.name),l?hm(l.t):'','data-a="tab" data-t="meals"')}),
  np?chk(trainedToday,trainedToday?'אימון היום':esc(np.name),trainedToday?'בוצע':'עכשיו',`data-a="${S.active[c.id]?'openRun':'start'}" data-p="${np.id}"`,!trainedToday):'',
  chk(w>=wg,'מים',w>=wg?'יעד הושג':`עוד ${lit(wg-w)} ל׳`,'data-a="tab" data-t="meals"'),
  due?chk(false,'שקילה שבועית','לא עודכן',`data-a="tab" data-t="progress"`):''].filter(Boolean);
 const doneN=(items.join('').match(/sk-li done/g)||[]).length;
 const ring=(v,t,sz,sw,col,id)=>{const r=(sz-sw)/2,C=2*Math.PI*r,f=t?Math.min(1,v/t):0;return `<svg class="hring" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" aria-hidden="true">${id?`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff5a1f"/></linearGradient></defs>`:''}<circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--card2)" stroke-width="${sw}"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}" transform="rotate(-90 ${sz/2} ${sz/2})"/></svg>`};
 const mini=(a,icon,l,v,u,t,col)=>`<button class="hmini" ${a}><span class="hmi">${icon}</span><span class="grow"><span class="hml"><b>${l}</b><span class="num">${v}<small>${u}</small></span></span><span class="hmb"><i style="width:${pct(+String(v).replace(/[^0-9.]/g,''),t)}%;background:${col}"></i></span></span></button>`;
 const nextItem=items.find(x=>!/sk-li done/.test(x)),nextLbl=nextItem?(nextItem.match(/<span class="grow">(.*?)<\/span>/)||[])[1]:'';
 if(V.hmOpen===undefined)V.hmOpen=null;
 const fx=(k,icon,col,title,sub,pill,body)=>fold('hmOpen',k,icon,col,title,sub,pill,body);
 return `<div class="hhello"><div class="grow"><span class="mut">${esc(date)}</span><h1>${greet()}, <em>${esc(first(c.name))}</em></h1></div>${sk?`<span class="hfire">🔥<b class="num">${sk}</b></span>`:''}</div>${pushCard(false)}
 ${c.approved&&!c.seen?`<div class="card row newplan"><span class="okic">${ic('flame',18)}</span><span class="grow"><b>התוכנית שלך מוכנה!</b><span class="mut" style="display:block">ערן אישר את תוכנית האימונים והתפריט שלך.</span></span><button class="btn s" data-a="seen">יאללה</button></div>`:''}
 ${c.nutrition.length||tg?`<section class="htoday">
  <div class="hcal" role="img" aria-label="${nf(e.kcal)} קלוריות${tg?` מתוך ${nf(tg.kcal)}`:''}">${ring(e.kcal,tg?tg.kcal:0,132,12,'url(#hcg)','hcg')}<div class="hcin"><b class="num">${nf(e.kcal)}</b><small>${tg?`מתוך ${nf(tg.kcal)}`:'קק״ל'}</small><span>${tg?(e.kcal>tg.kcal?`${nf(e.kcal-tg.kcal)} מעל`:`נשארו ${nf(tg.kcal-e.kcal)}`):''}</span></div></div>
  <div class="hminis">${mini('data-a="tab" data-t="meals"','🥩','חלבון',nf(e.p),tg&&tg.p?` / ${tg.p} ג׳`:' ג׳',tg&&tg.p?tg.p:0,'var(--protein)')}${mini('data-a="fold" data-st="hmOpen" data-k="water"','💧','מים',lit(w),` / ${lit(wg)} ל׳`,wg,'#4fc3f7')}${mini('data-a="fold" data-st="hmOpen" data-k="act"','👟','צעדים',nf(st),` / ${nf(sg/1000)}k`,sg,'#3ddc84')}</div>
  <div class="hfoot"><span>${bal>=0?'גירעון':'עודף'} <b class="num ${bal>=0?'sk-ok':'sk-or'}"><bdi dir="ltr">${bal>=0?'−':'+'}${nf(Math.abs(bal))}</bdi></b></span>${wd?`<span>שבועי <b class="num">${nf(Math.round(wd.tot))}/${nf(wd.wGoal)}</b></span>`:''}<button class="hadd" data-a="foodAdd">${ic('plus',14)} מזון</button></div>
 </section>`:''}
 ${np?`<section class="hwork${trainedToday?' done':''}"><span class="sk-hz" aria-hidden="true"></span><div class="grow"><span class="wpk">${S.active[c.id]?'אימון פעיל':trainedToday?'✓ התאמנת היום · הבא':'האימון של היום'}</span><h2>${esc(np.name)}</h2><span class="hws">${np.items.length} תרגילים · כ-${estMin(np)} דק׳</span></div>
  ${S.active[c.id]?`<button class="hgo" data-a="openRun" aria-label="חזרה לאימון">${ic('play',22)}</button>`:`<button class="hgo" data-a="start" data-p="${np.id}" aria-label="התחלת האימון">${ic('play',22)}</button>`}</section>`
  :`<div class="pgempty"><span>🏋️</span><b>ערן בונה לך תוכנית אישית</b><small>תקבלו הודעה כאן ברגע שהיא מוכנה.</small></div>`}
 <div class="hstats"><button data-a="tab" data-t="workout"><b class="num">${wc}<small>/${weekGoals(c,weekStart()).woT}</small></b><span>אימונים השבוע</span></button><button data-a="tab" data-t="progress"><b class="num"><bdi dir="ltr">${wDiff==null?esc(String(lk?lk.w:(c.q.weight||'–'))):(wDiff>0?'+':wDiff<0?'−':'')+Math.abs(wDiff)}</bdi></b><span>${wDiff==null?'ק״ג עכשיו':'ק״ג מההתחלה'}</span></button><button data-a="tab" data-t="progress" class="${due?'due':''}"><b>${due?'⚖️':'✓'}</b><span>${due?'זמן לשקילה':'שקילה בוצעה'}</span></button></div>
 <div class="megrp hgrp">
 ${items.length?fx('todo','✅','#3ddc84','המשימות של היום',nextLbl?`הבא: ${nextLbl}`:'הכל בוצע 🎉',[`${doneN}/${items.length}`,doneN===items.length?'ok':''],`<div class="sk-list in">${items.join('')}</div>`):''}
 ${fx('goals','🎯','#ff5a1f','היעדים של השבוע',`${wc} אימונים · ${wk.length} ימים`,null,goalsCard(c,wk,wc))}
 <div id="sk-water">${fx('water','💧','#4fc3f7','מים',w>=wg?'עמדת ביעד 🎉':`עוד ${lit(Math.max(0,wg-w))} ל׳ ליעד`,[`${lit(w)}/${lit(wg)}`,w>=wg?'ok':''],waterCard(c))}</div>
 <div id="sk-act">${fx('act','👟','#3ddc84','פעילות היום',st?`${nf(st)} צעדים`:'צעדים ופעילות נוספת',null,actCard(c))}</div>
 </div>
 ${healthCard(c)}${chCard(c)}`;
}
/* ---- motivation: goals, streaks, weekly summary, personal records ---- */
const DAYS=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const DEFP=c=>{const n=Math.min(6,Math.max(1,c.plans.filter(p=>p.items.length).length||parseInt(c.q.perWeek)||3)),wd={1:[0],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5]}[n];return {weigh_day:0,weigh_hour:8,workout_days:wd,workout_hour:17,meal_hour:20,on_weigh:true,on_workout:true,on_meal:true,on_weekly:true,def:true}};
const prefsOf=c=>{const p=S.prefs.find(x=>x.client_id===c.id);return p?{...DEFP(c),...p,def:false}:DEFP(c)};
const dayStr=(base,off)=>{const d=new Date(base);d.setHours(12,0,0,0);d.setDate(d.getDate()+off);return today(d.getTime())};
function activeDays(c){const s=new Set();S.wlogs.forEach(l=>l.cid===c.id&&s.add(today(l.end)));S.mlogs.forEach(l=>l.cid===c.id&&s.add(l.date));cks(c.id).forEach(k=>s.add(k.date));S.acts.forEach(a=>a.cid===c.id&&(a.steps||a.items.length)&&s.add(a.date));return s}
function streak(c){const s=activeDays(c);let n=0,i=s.has(today())?0:-1;while(s.has(dayStr(Date.now(),i))){n++;i--}return n}
function weekGoals(c,wkStart){
 const days=[...Array(7)].map((_,i)=>dayStr(wkStart,i)),set=new Set(days),meals=c.nutrition.length,pr=prefsOf(c);
 const wo=S.wlogs.filter(l=>l.cid===c.id&&set.has(today(l.end))).length,woT=pr.workout_days.length||c.plans.filter(p=>p.items.length).length||3;
 const full=meals?days.filter(d=>new Set(S.mlogs.filter(l=>l.cid===c.id&&l.date===d).map(l=>l.meal)).size>=meals).length:0;
 const wi=cks(c.id).some(k=>set.has(k.date));
 return {wo,woT,full,fullT:5,wi,meals};
}
const weekStart=(t=Date.now())=>{const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()-d.getDay());return d.getTime()};
function weekStreak(c){let n=0;for(let w=1;w<60;w++){const g=weekGoals(c,weekStart(Date.now()-w*7*864e5));if(g.wo>=g.woT)n++;else break}const cur=weekGoals(c,weekStart());return n+(cur.wo>=cur.woT?1:0)}
function goalsCard(c,wk,wc){
 const g=weekGoals(c,weekStart()),st=streak(c),ws=weekStreak(c);
 const row=(l,v,t,ok)=>`<div class="grow1"><div class="row"><span class="grow">${l}</span><span class="num">${v}<small> / ${t}</small>${ok?' '+ic('check',14):''}</span></div><span class="meter mm"><i style="width:${Math.min(100,t?100*v/t:0)}%"></i></span></div>`;
 return `<div class="card goals"><div class="row"><h3 class="grow">היעדים של השבוע</h3>${st?`<span class="fire" title="ימים פעילים ברצף">🔥 ${st} ${st===1?'יום':'ימים'} ברצף</span>`:''}</div>
 <div class="week">${wk.map(d=>`<span><i class="${d.w?'w':''} ${d.t?'t':''}">${d.w?ic('check',16):''}</i>${d.l}</span>`).join('')}</div>
 ${row('אימונים',g.wo,g.woT,g.wo>=g.woT)}${g.meals?row('ימים עם כל הארוחות',g.full,g.fullT,g.full>=g.fullT):''}${row('שקילה שבועית',g.wi?1:0,1,g.wi)}
 ${ws>1?`<p class="mut tiny0" style="margin:8px 0 0">${ws} שבועות ברצף שעמדת ביעד האימונים 💪</p>`:st===0?`<p class="mut tiny0" style="margin:8px 0 0">כל אימון, ארוחה ששלחת או שקילה מתחילים רצף חדש.</p>`:''}</div>`;
}
function periodStats(c,from,days){
 const ds=[...Array(days)].map((_,i)=>dayStr(from,i)),set=new Set(ds);
 const wl=S.wlogs.filter(l=>l.cid===c.id&&set.has(today(l.end)));
 const vol=Math.round(wl.reduce((a,l)=>a+l.entries.reduce((b,e)=>b+e.sets.reduce((x,s)=>x+(+s.w||0)*(+s.r||0),0),0),0));
 const byDay={};S.mlogs.filter(l=>l.cid===c.id&&set.has(l.date)).forEach(l=>{const m=c.nutrition.find(x=>x.id===l.meal),v=l.picks._m||(m&&picksMac(m,l.picks));if(!v)return;const d=byDay[l.date]||(byDay[l.date]={kcal:0,p:0});d.kcal+=v.kcal;d.p+=v.p});
 const md=Object.values(byDay),avg=k=>md.length?Math.round(md.reduce((a,d)=>a+d[k],0)/md.length):null;
 const st=[...set].map(d=>stepsOn(c.id,d)).filter(Boolean),steps=st.length?Math.round(st.reduce((a,x)=>a+x,0)/st.length):null;
 const ks=cks(c.id).filter(k=>set.has(k.date));
 return {wo:wl.length,vol,kcal:avg('kcal'),p:avg('p'),mealDays:md.length,steps,w:ks.length?+ks[ks.length-1].w:null};
}
function weekSummary(c){
 const now=Date.now(),cur=periodStats(c,now-6*864e5,7),prev=periodStats(c,now-13*864e5,7);
 const ks=cks(c.id),lastW=cur.w!=null?cur.w:null,prevW=(()=>{const o=ks.filter(k=>k.date<dayStr(now,-6));return o.length?+o[o.length-1].w:null})();
 const dlt=(a,b,good)=>a==null||b==null||a===b?'':`<small class="${(a>b)===good?'up':'dn'}">${a>b?'▲':'▼'} ${nf(Math.abs(a-b))}</small>`;
 const tile=(l,v,d)=>`<div><span class="mut">${l}</span><b class="num">${v}</b>${d||''}</div>`;
 if(!cur.wo&&!cur.mealDays&&cur.w==null&&cur.steps==null&&!prev.wo)return '';
 return `<div class="card wsum"><div class="row"><h3 class="grow">הסיכום השבועי</h3><span class="mut tiny0">7 ימים אחרונים</span></div>
 <div class="sg">${tile('אימונים',cur.wo,dlt(cur.wo,prev.wo,true))}${tile('נפח (ק״ג)',nf(cur.vol),dlt(cur.vol,prev.vol,true))}
 ${cur.kcal!=null?tile('קק״ל ביום',nf(cur.kcal),''):''}${cur.p!=null?tile('חלבון ביום',cur.p+' ג׳',dlt(cur.p,prev.p,true)):''}
 ${cur.steps!=null?tile('צעדים ביום',nf(cur.steps),dlt(cur.steps,prev.steps,true)):''}${lastW!=null?tile('משקל',lastW,prevW!=null&&prevW!==lastW?`<small class="neu">${lastW>prevW?'▲':'▼'} ${Math.abs(lastW-prevW).toFixed(1)}</small>`:''):''}</div>
 ${cur.kcal!=null&&c.targets?`<p class="mut tiny0" style="margin:8px 0 0">ממוצע הקלוריות מחושב לפי ${cur.mealDays} ימים עם ארוחות ששלחת. היעד: ${nf(c.targets.kcal)} ביום.</p>`:''}</div>`;
}
const e1rm=s=>(+s.w||0)*(1+(+s.r||0)/30);
const setTxt=s=>+s.w?`${s.w} ק״ג · ${s.r} חזרות`:`${s.r} חזרות`;
const topSet=sets=>{const v=(sets||[]).filter(s=>+s.r>0);if(!v.length)return null;return v.reduce((a,b)=>(+b.w||+a.w?e1rm(b)>e1rm(a):+b.r>+a.r)?b:a)};
function exHistory(cid,exId){return S.wlogs.filter(l=>l.cid===cid).sort((a,b)=>a.end-b.end).map(l=>{const e=l.entries.find(x=>x.ex===exId);const t=e&&topSet(e.sets);return t?{t:l.end,set:t}:null}).filter(Boolean)}
function bestOf(cid,exId){const h=exHistory(cid,exId);if(!h.length)return null;return h.reduce((a,b)=>(+b.set.w||+a.set.w?e1rm(b.set)>e1rm(a.set):+b.set.r>+a.set.r)?b:a).set}
function prBlock(c){
 const ids=[...new Set(S.wlogs.filter(l=>l.cid===c.id).flatMap(l=>l.entries.filter(e=>e.sets.length).map(e=>e.ex)))];
 if(!ids.length)return '';
 const rows=ids.map(id=>{const h=exHistory(c.id,id),b=bestOf(c.id,id),bt=h.filter(x=>x.set===b).pop();return {id,h,b,bt:bt?bt.t:0,last:h[h.length-1].t}}).sort((a,b)=>b.last-a.last);
 return `<div class="card prs"><h3>שיאים אישיים</h3>${rows.map(r=>{const open=V.prOpen===r.id,vals=r.h.map(x=>+x.set.w?e1rm(x.set):+x.set.r);
  return `<button class="prrow" data-a="prOpen" data-id="${r.id}" aria-expanded="${open}"><span class="grow"><b>${esc(ex(r.id).name)}</b><span class="mut tiny0" style="display:block">${r.h.length} אימונים · השיא מ-${new Date(r.bt).toLocaleDateString('he-IL')}</span></span><b class="num"><span>${setTxt(r.b)}</span></b></button>
  ${open?`<div class="prd">${vals.length>1?lineSpark(vals):''}${r.h.slice(-8).reverse().map(x=>`<div class="ln"><span>${new Date(x.t).toLocaleDateString('he-IL')}</span><span>${setTxt(x.set)}${x.set===r.b?' 🏆':''}</span></div>`).join('')}</div>`:''}`}).join('')}</div>`;
}
function lineSpark(vs){const lo=Math.min(...vs),hi=Math.max(...vs),r=hi-lo||1;return `<svg class="spark lg" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><polyline vector-effect="non-scaling-stroke" points="${vs.map((v,i)=>`${6+i*288/(vs.length-1)},${6+(hi-v)/r*48}`).join(' ')}"/></svg>`}
function remCard(c){
 const p=prefsOf(c),hrs=(n,v)=>`<select name="${n}">${[6,7,8,9,10,12,14,16,17,18,19,20,21,22].map(h=>`<option value="${h}"${+v===h?' selected':''}>${pad(h)}:00</option>`).join('')}</select>`,tg=(n,on,l)=>`<label class="opt"><input type="checkbox" name="${n}" value="1"${on?' checked':''}>${l}</label>`;
 return `<form class="card rem" data-f="prefs"><h3>תזכורות</h3><p class="mut" style="margin:2px 0 10px">נשלחות כהתראה לטלפון${PUSH==='on'?'':' (צריך להפעיל התראות למעלה)'}.</p>
 ${tg('on_weigh',p.on_weigh,'תזכורת לשקילה השבועית')}<div class="two"><label>ביום${`<select name="weigh_day">${DAYS.map((d,i)=>`<option value="${i}"${+p.weigh_day===i?' selected':''}>${d}</option>`).join('')}</select>`}</label><label>בשעה${hrs('weigh_hour',p.weigh_hour)}</label></div>
 ${tg('on_workout',p.on_workout,'תזכורת בימי אימון')}<div class="wdays">${DAYS.map((d,i)=>`<label><input type="checkbox" name="wd" value="${i}"${p.workout_days.includes(i)?' checked':''}><span aria-label="${d}">${'אבגדהוש'[i]}׳</span></label>`).join('')}</div><label>בשעה${hrs('workout_hour',p.workout_hour)}</label>
 ${c.nutrition.length?`${tg('on_meal',p.on_meal,'תזכורת בערב אם לא שלחת את כל הארוחות')}<label>בשעה${hrs('meal_hour',p.meal_hour)}</label>`:`<input type="hidden" name="meal_hour" value="${p.meal_hour}">`}
 ${tg('on_weekly',p.on_weekly,'הסיכום השבועי במוצאי שבת')}
 <button class="btn wide" style="margin-top:12px">שמירת התזכורות</button>${p.def?'<p class="tiny">אלה הגדרות ברירת מחדל לפי מספר האימונים שלך בשבוע. אפשר לשנות ולשמור.</p>':''}</form>`;
}
/* ---- push notifications ---- */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const pushCapable=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let PUSH='checking';
if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='open')openGo(new URL(e.data.url).searchParams)})}
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function pushCheck(){
 let st;
 if(!pushCapable())st=IOS&&!STANDALONE()?'ios':'none';
 else if(Notification.permission==='denied')st='denied';
 else{try{const r=await navigator.serviceWorker.ready,sub=await r.pushManager.getSubscription();st=sub&&Notification.permission==='granted'?'on':'off';if(st==='on')saveSub(sub)}catch(e){st='off'}}
 if(st!==PUSH){PUSH=st;if(ME&&!typing()&&!V.modal&&!REC)render()}
}
function saveSub(sub){const j=sub.toJSON();if(!j.keys)return;SB.rpc('save_push_sub',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth}).then(()=>{},()=>{})}
async function enablePush(){
 try{
  const perm=await Notification.requestPermission();
  if(perm!=='granted'){PUSH=perm==='denied'?'denied':'off';render();return toast('ההתראות לא אושרו')}
  const k=await SB.rpc('push_public_key');if(k.error||!k.data)throw k.error||new Error('no key');
  const r=await navigator.serviceWorker.ready;let sub=await r.pushManager.getSubscription();
  if(!sub)sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k.data)});
  const j=sub.toJSON(),res=await SB.rpc('save_push_sub',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});if(res.error)throw res.error;
  PUSH='on';render();cheer('ההתראות הופעלו');
 }catch(e){console.error(e);toast('לא הצלחנו להפעיל התראות. נסו שוב בעוד רגע')}
}
// on logout: unlink this phone from the account, but keep the phone subscribed so the next login re-links it automatically
async function dropPush(){try{if(!pushCapable())return;const r=await navigator.serviceWorker.getRegistration(),sub=r&&await r.pushManager.getSubscription();if(sub)await SB.rpc('drop_push_sub',{p_endpoint:sub.endpoint})}catch(e){}}
function pushCard(full){
 const who=ME&&ME.role==='trainer'?'על הודעות ממתאמנים, ארוחות, אימונים ושקילות':'על הודעות מערן ועדכונים בתוכנית שלך';
 if(PUSH==='off')return `<div class="card row pushc"><span class="okic">${ic('bell',18)}</span><span class="grow"><b>התראות לטלפון</b><span class="mut" style="display:block">קבלו התראה ${who}.</span></span><button class="btn s" data-a="pushOn">הפעלה</button></div>`;
 if(PUSH==='ios')return `<div class="card pushc"><b>התראות באייפון</b><p class="mut" style="margin:4px 0 0">כדי לקבל התראות צריך להוסיף את האפליקציה למסך הבית: בספארי לוחצים על כפתור השיתוף ← ״הוספה למסך הבית״, ואז פותחים את האפליקציה מהאייקון ומפעילים כאן התראות.</p></div>`;
 if(!full)return '';
 if(PUSH==='on')return `<div class="card row pushc"><span class="okic">${ic('check',18)}</span><span class="grow"><b>התראות פעילות</b><span class="mut" style="display:block">תקבלו התראה ${who}.</span></span></div>`;
 if(PUSH==='denied')return `<div class="card pushc"><b>ההתראות חסומות</b><p class="mut" style="margin:4px 0 0">אפשר לאפשר אותן בהגדרות הטלפון או הדפדפן, תחת ההרשאות של האתר.</p></div>`;
 return '';
}
function openGo(q){
 const cv=q.get('call');if(cv&&ME&&/^[0-9a-f-]{36}$/.test(cv)){callFromPush(cv);if(!q.get('go'))return}
 const go=q.get('go');if(!go||!ME)return;
 if(go==='live'){if(ME.role==='trainer'){V.scr='t';V.tab='clients';V.cid=null;V.chat=null;V.modal=null;render();window.scrollTo(0,0)}return}
 if(go==='challenge'){const id=q.get('ch');if(id&&/^[0-9a-f-]{36}$/.test(id)){V.modal={k:'chal',id};chBoard(id,true).then(()=>render()).catch(()=>{});render()}return}
 if(ME.role==='trainer'){V.cid=null;if(go==='chat'){V.tab='chat';V.chat=q.get('c')||null;V.scrollEnd=true}else if(go==='feed')V.tab='feed';else V.tab='clients'}
 else if(V.scr==='c'){V.tab=['chat','home','meals','workout','progress'].includes(go)?go:'home';if(go==='chat')V.scrollEnd=true}
 render();
}
/* ---- calls: voice and video over the internet (WebRTC). The call row lives in "calls";
   offer/answer/ICE go over a Realtime broadcast channel named after the call id. ---- */
let CALL=null,ICE=null,ICE_T=0;
const CI={
 ph:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
 vid:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z"/></svg>',
 mic:'<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z"/></svg>',
 flip:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-3l-2-3H9L7 7H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1z"/><path d="M9 13a3 3 0 0 1 5-2.2M15 13a3 3 0 0 1-5 2.2M14 9v2h-2M10 17v-2h2"/></svg>',
 end:'<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1a1 1 0 0 1-.56.9 11.5 11.5 0 0 0-2.66 1.85 1 1 0 0 1-1.4 0L.29 13.08a1 1 0 0 1 0-1.41A16.9 16.9 0 0 1 12 7a16.9 16.9 0 0 1 11.71 4.67 1 1 0 0 1 0 1.41l-2.48 2.48a1 1 0 0 1-1.4 0 11.3 11.3 0 0 0-2.67-1.85 1 1 0 0 1-.56-.9v-3.1A15 15 0 0 0 12 9z"/></svg>'
};
async function iceServers(){
 if(ICE&&Date.now()-ICE_T<4*3600e3)return ICE;
 try{const r=await SB.functions.invoke('turn');if(r.data&&r.data.iceServers){ICE=r.data.iceServers;ICE_T=Date.now();return ICE}}catch(e){}
 return [{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}];
}
const callName=cid=>ME.role==='trainer'?((cl(cid)||{}).name||'מתאמן'):'ערן';
const callAvId=cid=>ME.role==='trainer'?cid:trainerId();
/* ringing sounds: WebAudio beeps (no files) + vibration where supported */
let RING=null;
function ringStart(kind){ringStop();try{const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const beep=()=>{const t=ac.currentTime;const pat=kind==='in'?[[0,.4,880],[.5,.4,660]]:[[0,1,440]];pat.forEach(([s,d,f])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(0,t+s);g.gain.linearRampToValueAtTime(.18,t+s+.03);g.gain.setValueAtTime(.18,t+s+d-.05);g.gain.linearRampToValueAtTime(0,t+s+d);o.connect(g).connect(ac.destination);o.start(t+s);o.stop(t+s+d+.02)});if(kind==='in'&&navigator.vibrate)navigator.vibrate([400,200,400])};beep();RING={ac,iv:setInterval(beep,kind==='in'?2000:3000)}}catch(e){}}
function ringStop(){if(!RING)return;clearInterval(RING.iv);try{RING.ac.close()}catch(e){}RING=null;if(navigator.vibrate)navigator.vibrate(0)}
/* the call screen is its own element, outside render(), so video elements keep their streams */
function callEl(){let el=document.getElementById('callov');if(!el){el=document.createElement('div');el.id='callov';el.setAttribute('role','dialog');el.setAttribute('aria-label','שיחה');document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-ca]');if(b)CA[b.dataset.ca]&&CA[b.dataset.ca]()})}return el}
function callDraw(){
 const c=CALL,el=callEl();if(!c){el.remove();document.body.classList.remove('incall');return}
 document.body.classList.add('incall');
 const st=c.st==='ring'?(c.dir==='in'?(c.video?'שיחת וידאו נכנסת…':'שיחה נכנסת…'):'מצלצל…'):c.st==='conn'?'מתחבר…':c.st==='live'?'<span id="calltm">0:00</span>':c.st==='recon'?'החיבור חלש, מתחבר מחדש…':esc(c.endTxt||'השיחה הסתיימה');
 const btn=(a,icon,label,cls='')=>`<button class="cbtn ${cls}" data-ca="${a}" aria-label="${label}">${icon}<span>${label}</span></button>`;
 const controls=c.dir==='in'&&c.st==='ring'
  ?`<div class="cctl two">${btn('decline',CI.end,'דחייה','red')}${btn('answer',c.video?CI.vid:CI.ph,'מענה','green')}</div>`
  :c.st==='end'?'':`<div class="cctl">${btn('mute',CI.mic,c.muted?'מושתק':'השתקה',c.muted?'on':'')}${btn('cam',CI.vid,c.cam?'מצלמה פעילה':'מצלמה',c.cam?'on':'')}${c.cam?btn('flip',CI.flip,'החלפה'):''}${btn('hang',CI.end,'ניתוק','red')}</div>`;
 if(!el.querySelector('.cstage')){
  el.innerHTML=`<div class="cstage"><video id="callRemote" playsinline autoplay></video><audio id="callAudio" autoplay playsinline></audio><video id="callLocal" playsinline autoplay muted></video>
  <div class="ctop"><div class="cav"></div><h2></h2><p class="cst"></p><small class="cnote"></small></div><div class="cbot"></div></div>`;
 }
 el.className=(c.remoteCam?'rv ':'')+(c.cam?'lv ':'')+'st-'+c.st;
 const cav=el.querySelector('.cav');if(!cav.dataset.cid){cav.dataset.cid=c.cid;cav.innerHTML=av(callAvId(c.cid),callName(c.cid),'xl');const im=cav.querySelector('img[data-av]');if(im){const k=im.dataset.av,set=()=>{if(AVU[k])im.src=AVU[k]};if(AVU[k])set();else signAll('avatars',[k],AVU).then(set).catch(()=>{})}}
 el.querySelector('h2').textContent=callName(c.cid);
 el.querySelector('.cst').innerHTML=st;
 el.querySelector('.cnote').textContent=c.note||'';
 el.querySelector('.cbot').innerHTML=controls;
 const lv=el.querySelector('#callLocal');if(c.local&&lv.srcObject!==c.local)lv.srcObject=c.local;
 const rs=c.remote;if(rs){const rv=el.querySelector('#callRemote'),au=el.querySelector('#callAudio');if(rv.srcObject!==rs){rv.srcObject=rs;rv.muted=true}if(au.srcObject!==rs){au.srcObject=rs;au.play().catch(()=>{})}rv.play().catch(()=>{})}
 callTick();
}
function callTick(){const t=document.getElementById('calltm');if(t&&CALL&&CALL.t0){const s=Math.floor((Date.now()-CALL.t0)/1000);t.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}}
setInterval(()=>{if(CALL&&CALL.st==='live')callTick()},1000);
function callSend(event,payload){if(CALL&&CALL.ch)CALL.ch.send({type:'broadcast',event,payload:{...payload,from:ME.id}}).catch(()=>{})}
async function getMedia(video){
 return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:video?{facingMode:'user',width:{ideal:640},height:{ideal:480}}:false});
}
function callChannel(id){
 const ch=SB.channel('call-'+id,{config:{broadcast:{self:false,ack:false}}});
 ch.on('broadcast',{event:'join'},()=>{if(CALL&&CALL.id===id&&CALL.dir==='out')callOffer()})
   .on('broadcast',{event:'offer'},({payload})=>{if(CALL&&CALL.id===id)callOnOffer(payload)})
   .on('broadcast',{event:'answer'},async({payload})=>{if(!CALL||CALL.id!==id||!CALL.pc)return;try{await CALL.pc.setRemoteDescription(payload.sdp);callFlushIce()}catch(e){}})
   .on('broadcast',{event:'ice'},({payload})=>{if(!CALL||CALL.id!==id)return;if(CALL.pc&&CALL.pc.remoteDescription)CALL.pc.addIceCandidate(payload.c).catch(()=>{});else CALL.pend.push(payload.c)})
   .on('broadcast',{event:'cam'},({payload})=>{if(CALL&&CALL.id===id){CALL.remoteCam=!!payload.on;callDraw()}})
   .on('broadcast',{event:'bye'},({payload})=>{if(CALL&&CALL.id===id)callClose(payload.txt||'השיחה הסתיימה')})
   .subscribe();
 return ch;
}
async function callPc(){
 const c=CALL,pc=new RTCPeerConnection({iceServers:await iceServers()});c.pc=pc;
 pc.onicecandidate=e=>{if(e.candidate)callSend('ice',{c:e.candidate.toJSON()})};
 pc.ontrack=e=>{if(!CALL)return;if(!CALL.remote)CALL.remote=new MediaStream();if(!CALL.remote.getTracks().includes(e.track))CALL.remote.addTrack(e.track);callDraw()};
 pc.onconnectionstatechange=()=>{if(!CALL||CALL.pc!==pc)return;const s=pc.connectionState;
  if(s==='connected'){if(CALL.st!=='live'){CALL.st='live';CALL.t0=CALL.t0||Date.now();ringStop()}CALL.note='';clearTimeout(CALL.failT);callDraw()}
  else if(s==='disconnected'&&CALL.st==='live'){CALL.st='recon';callDraw();clearTimeout(CALL.failT);CALL.failT=setTimeout(()=>{if(CALL&&CALL.pc===pc&&pc.connectionState!=='connected')callHang('ended')},15000)}
  else if(s==='failed'){callHang(CALL.t0?'ended':'failed')}};
 return pc;
}
function callFlushIce(){const c=CALL;if(!c||!c.pc)return;c.pend.splice(0).forEach(x=>c.pc.addIceCandidate(x).catch(()=>{}))}
async function callOffer(){ // caller, once the other side has answered
 const c=CALL;if(!c||c.pc)return;c.st='conn';ringStop();callDraw();
 const pc=await callPc();
 c.local.getAudioTracks().forEach(t=>pc.addTrack(t,c.local));
 c.vtx=pc.addTransceiver('video',{direction:'sendrecv',streams:[c.local]});
 const vt=c.local.getVideoTracks()[0];if(vt)await c.vtx.sender.replaceTrack(vt);
 const o=await pc.createOffer();await pc.setLocalDescription(o);
 callSend('offer',{sdp:pc.localDescription.toJSON?pc.localDescription.toJSON():{type:o.type,sdp:o.sdp}});
 c.failT=setTimeout(()=>{if(CALL===c&&c.st!=='live'){c.note='החיבור לוקח זמן. אולי הרשת חוסמת שיחות.'}callDraw()},12000);
}
async function callOnOffer(p){ // callee
 const c=CALL;if(!c||c.dir!=='in'||!c.local)return;
 const pc=c.pc||await callPc();
 await pc.setRemoteDescription(p.sdp);
 c.local.getAudioTracks().forEach(t=>pc.addTrack(t,c.local));
 c.vtx=pc.getTransceivers().find(t=>t.receiver.track&&t.receiver.track.kind==='video');
 if(c.vtx){c.vtx.direction='sendrecv';const vt=c.local.getVideoTracks()[0];if(vt)await c.vtx.sender.replaceTrack(vt)}
 const a=await pc.createAnswer();await pc.setLocalDescription(a);
 callSend('answer',{sdp:pc.localDescription.toJSON?pc.localDescription.toJSON():{type:a.type,sdp:a.sdp}});
 callFlushIce();
}
function callClean(){const c=CALL;if(!c)return;ringStop();clearTimeout(c.ringT);clearTimeout(c.failT);try{c.pc&&c.pc.close()}catch(e){}if(c.local)c.local.getTracks().forEach(t=>t.stop());if(c.ch)try{SB.removeChannel(c.ch)}catch(e){}}
function callClose(txt){ // the other side ended it
 const c=CALL;if(!c)return;callClean();c.st='end';c.endTxt=txt;callDraw();setTimeout(()=>{if(CALL===c){CALL=null;callDraw()}},1600);
}
async function callHang(status){ // we end it
 const c=CALL;if(!c)return;const live=!!c.t0;
 const st=status||(live?'ended':c.dir==='out'?'missed':'declined');
 callSend('bye',{txt:st==='declined'?'השיחה נדחתה':st==='busy'?'תפוס':live?'השיחה הסתיימה':'השיחה בוטלה'});
 callClean();c.st='end';c.endTxt=st==='failed'?'השיחה לא התחברה':live?'השיחה הסתיימה':st==='missed'&&c.dir==='out'&&c.timedOut?'אין מענה':'השיחה הסתיימה';callDraw();
 if(c.id)SB.rpc('end_call',{p_id:c.id,p_status:st}).then(()=>{});
 setTimeout(()=>{if(CALL===c){CALL=null;callDraw()}},1400);
}
async function callStart(cid,video){
 if(CALL)return toast('כבר יש שיחה פעילה');
 if(!navigator.mediaDevices||!window.RTCPeerConnection)return toast('הדפדפן הזה לא תומך בשיחות');
 const c=CALL={id:null,cid,dir:'out',video:!!video,st:'ring',pend:[],cam:!!video,muted:false};callDraw();
 let ms;try{ms=await getMedia(video)}catch(e){CALL=null;callDraw();return toast(video?'צריך לאשר גישה למיקרופון ולמצלמה':'צריך לאשר גישה למיקרופון')}
 if(CALL!==c){ms.getTracks().forEach(t=>t.stop());return}
 c.local=ms;callDraw();
 const r=await SB.rpc('start_call',{p_client:cid,p_video:!!video});
 if(r.error||!r.data){callClean();CALL=null;callDraw();return toast('לא הצלחנו להתקשר')}
 if(CALL!==c){SB.rpc('end_call',{p_id:r.data,p_status:'missed'});return}
 c.id=r.data;c.ch=callChannel(c.id);ringStart('out');
 c.ringT=setTimeout(()=>{if(CALL===c&&c.st==='ring'){c.timedOut=true;callHang('missed')}},45000);
}
function callIncoming(row){
 if(!row||row.caller===ME.id||row.status!=='ringing')return;
 if(Date.now()-Date.parse(row.created_at)>60000)return;
 if(CALL){if(CALL.id!==row.id)SB.rpc('end_call',{p_id:row.id,p_status:'busy'});return}
 CALL={id:row.id,cid:row.client_id,dir:'in',video:!!row.video,st:'ring',pend:[],cam:false,muted:false};
 CALL.ch=callChannel(row.id);ringStart('in');callDraw();
 const c=CALL;c.ringT=setTimeout(()=>{if(CALL===c&&c.st==='ring')callClose('שיחה שלא נענתה')},50000);
}
async function callFromPush(id){
 const {data}=await SB.from('calls').select('*').eq('id',id).maybeSingle();
 if(data&&data.status==='ringing')callIncoming(data);else if(data)toast('השיחה כבר הסתיימה')
}
const CA={
 answer:async()=>{const c=CALL;if(!c||c.dir!=='in'||c.st!=='ring')return;ringStop();c.st='conn';c.cam=c.video;callDraw();
  let ms;try{ms=await getMedia(c.video)}catch(e){if(c.video){try{ms=await getMedia(false);c.cam=false}catch(e2){}}}
  if(!ms){toast('צריך לאשר גישה למיקרופון');return callHang('declined')}
  if(CALL!==c){ms.getTracks().forEach(t=>t.stop());return}
  c.local=ms;callDraw();
  const r=await SB.rpc('answer_call',{p_id:c.id});
  if(r.error||r.data===false){callClose('השיחה כבר הסתיימה');return}
  await callPc();callSend('join',{});
  c.failT=setTimeout(()=>{if(CALL===c&&c.st!=='live'){c.note='החיבור לוקח זמן. אולי הרשת חוסמת שיחות.';callDraw()}},12000);
 },
 decline:()=>callHang('declined'),
 hang:()=>callHang(),
 mute:()=>{const c=CALL;if(!c||!c.local)return;c.muted=!c.muted;c.local.getAudioTracks().forEach(t=>t.enabled=!c.muted);callDraw()},
 cam:async()=>{const c=CALL;if(!c||!c.local)return;
  if(c.cam){c.local.getVideoTracks().forEach(t=>{t.stop();c.local.removeTrack(t)});if(c.vtx)await c.vtx.sender.replaceTrack(null);c.cam=false;callSend('cam',{on:false});callDraw();return}
  try{const v=await navigator.mediaDevices.getUserMedia({video:{facingMode:c.back?'environment':'user',width:{ideal:640},height:{ideal:480}}});const t=v.getVideoTracks()[0];c.local.addTrack(t);if(c.vtx)await c.vtx.sender.replaceTrack(t);c.cam=true;callSend('cam',{on:true});callDraw()}catch(e){toast('צריך לאשר גישה למצלמה')}},
 flip:async()=>{const c=CALL;if(!c||!c.cam)return;c.back=!c.back;try{const v=await navigator.mediaDevices.getUserMedia({video:{facingMode:c.back?'environment':'user',width:{ideal:640},height:{ideal:480}}});const t=v.getVideoTracks()[0];c.local.getVideoTracks().forEach(o=>{o.stop();c.local.removeTrack(o)});c.local.addTrack(t);if(c.vtx)await c.vtx.sender.replaceTrack(t);callDraw()}catch(e){c.back=!c.back}}
};
/* chat line for a call ("שיחה קולית · 3:12", "שיחה שלא נענתה" + call back) */
function callBub(m){const r=m.ref,miss=['missed','busy','declined','failed'].includes(r.st),mine=m.from===ME.id;
 return `<div class="callln${miss?' miss':''}"><span class="cli">${r.v?CI.vid:CI.ph}</span><span class="grow"><b>${esc(r.t||'שיחה')}</b><small>${r.s?esc(r.s)+' · ':''}${mine?'יוצאת':'נכנסת'}</small></span>${waC(m.cid)?'':`<button class="lnk small" data-a="callStart" data-v="${r.v?1:0}">התקשרות</button>`}</div>`}

/* ---- chat ---- */
const CHAT_PAGE=40;
const msgsOf=cid=>S.msgs.filter(m=>m.cid===cid).sort((a,b)=>a.t-b.t);
const unreadMsgs=cid=>S.msgs.filter(m=>(!cid||m.cid===cid)&&m.from!==ME.id&&!m.read).length;
const dayLbl=t=>{const d=today(t);return d===today()?'היום':d===today(Date.now()-864e5)?'אתמול':new Date(t).toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric'})};
let REC=null;
const EMO=['👍','❤️','😂','💪','🔥','👏','🙏','😮'];
function reactRow(m){const vs=Object.values(m.re||{});if(!vs.length)return '';const g={};vs.forEach(e=>g[e]=(g[e]||0)+1);const mine=(m.re||{})[ME.id];
 return `<button class="reacts" data-a="reactOpen" data-id="${m.id}" aria-label="תגובות: ${Object.keys(g).join(' ')}">${Object.entries(g).map(([e,n])=>`<span class="${e===mine?'mine':''}">${e}${n>1?`<small>${n}</small>`:''}</span>`).join('')}</button>`}
function reactSheet(m){const msg=S.msgs.find(x=>x.id===m.id);if(!msg)return '';if(msg.del)return `<div class="mod sheet"><button class="mbg" data-a="closeModal" aria-label="סגירה" tabindex="-1"></button><div class="mbox rsheet" role="dialog" aria-modal="true"><p class="rprev">ההודעה נמחקה</p></div></div>`;const mine=(msg.re||{})[ME.id];
 return `<div class="mod sheet"><button class="mbg" data-a="closeModal" aria-label="סגירה" tabindex="-1"></button><div class="mbox rsheet" role="dialog" aria-modal="true" aria-label="תגובה להודעה">
 <p class="rprev">${esc(msgPrev(msg).slice(0,120))}</p>
 <div class="emos">${EMO.map(e=>`<button class="${e===mine?'on':''}" data-a="react" data-e="${e}" aria-label="תגובה ${e}${e===mine?' (לחיצה מסירה)':''}">${e}</button>`).join('')}</div>
 ${msg.del?'':`<button class="btn wide" data-a="replyTo">↩︎ תשובה להודעה</button>`}${msg.body&&!msg.del?`<button class="btn g wide" data-a="copyMsg">העתקת הטקסט</button>`:''}${msg.from===ME.id&&!msg.del&&!msg.audio&&!msg.pending&&Date.now()-msg.t<15*60000?`<button class="btn g wide" data-a="editMsg">✏️ עריכה</button>`:''}${msg.from===ME.id&&!msg.del&&!msg.pending?`<button class="btn g wide danger" data-a="delMsg">🗑️ מחיקה לכולם</button>`:''}${mine?`<button class="lnk" data-a="react" data-e="${mine}">הסרת התגובה שלי</button>`:''}</div></div>`}
async function setReact(id,emoji){
 const m=S.msgs.find(x=>x.id===id);if(!m||m.pending)return;
 const prev=(m.re||{})[ME.id],next=prev===emoji?null:emoji;m.re={...(m.re||{})};if(next)m.re[ME.id]=next;else delete m.re[ME.id];
 V.modal=null;render();buzz(10);
 const r=await SB.rpc('react_msg',{p_id:id,p_emoji:next});
 if(r.error){console.error(r.error);if(prev)m.re[ME.id]=prev;else delete m.re[ME.id];render();toast('התגובה לא נשמרה. נסו שוב')}
}
const msgPrev=m=>m.del?'🚫 ההודעה נמחקה':m.audio?'🎤 הודעה קולית':m.mk==='image'?'📷 תמונה'+(m.body?' · '+m.body:''):m.mk==='video'?'🎥 סרטון'+(m.body?' · '+m.body:''):m.ref?'📎 '+(m.ref.t||'')+(m.body?' · '+m.body:''):m.body;
const whoName=(uid,cid)=>uid===ME.id?'את/ה':uid===cid?first((cl(cid)||{}).name||'מתאמן'):'ערן';
const refIcon=k=>k==='meal'?'🍽️':k==='workout'?'🏋️':k==='checkin'?'⚖️':'📎';
const refCard=(r,act)=>`<${act?`button class="refc" ${act}`:'div class="refc"'}><span class="ri">${refIcon(r.k)}</span><span class="grow"><b>${esc(r.t||'')}</b>${r.s?`<small>${esc(r.s)}</small>`:''}</span></${act?'button':'div'}>`;
const QR_DEF=['כל הכבוד! 💪','תעלה משקל באימון הבא','מעולה, ממשיכים ככה 🔥','שלח לי סרטון של הסט הבא','קיבלתי, אחזור אליך בהמשך היום','תזכורת: שקילה ותמונות מחר בבוקר'];
const qrList=()=>S.qr&&S.qr.length?S.qr.map(x=>x.body):QR_DEF;
const DELIC='<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-2px"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.6 5.6l12.8 12.8" stroke="currentColor" stroke-width="2"/></svg>';
// links and phone numbers become tappable
function linkify(t){let h=esc(t);
 h=h.replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/g,u=>{const tail=(u.match(/[).,!?:;]+$/)||[''])[0],url=u.slice(0,u.length-tail.length);return `<a href="${url.startsWith('www.')?'https://'+url:url}" target="_blank" rel="noopener" dir="ltr">${url}</a>${tail}`});
 h=h.replace(/(^|[\s(])((?:\+972[-\s]?|0)(?:5\d|[2-489]|7\d)[-\s]?\d{3}[-\s]?\d{4})(?=$|[\s.,)!?])/g,(x,pre,ph)=>`${pre}<a href="tel:${ph.replace(/[-\s]/g,'')}" dir="ltr">${ph}</a>`);
 return h.replace(/\n/g,'<br>')}
function openUnread(cid){V.newBelow=0;V.unr=cid?firstUnread(cid):null;V.unrN=0;if(V.unr){const all=msgsOf(cid),i=all.findIndex(m=>m.id===V.unr);V.unrN=all.slice(i).filter(m=>m.from!==ME.id&&!m.del).length;V.chatN=Math.max(CHAT_PAGE,all.length-i+6);V.jumpUnr=true;V.scrollEnd=false}else V.scrollEnd=true}
const firstUnread=cid=>{const u=msgsOf(cid).find(m=>m.from!==ME.id&&!m.read&&!m.del);return u?u.id:null};
function chatExtra(cid){
 const r=V.reply&&S.msgs.find(x=>x.id===V.reply),P=V.pend,ref=V.chatRef;
 let h='';
 const ed=V.medit&&S.msgs.find(x=>x.id===V.medit);if(ed)h+=`<div class="cx"><span class="qbar"></span><span class="grow"><b>עריכת הודעה</b><small class="ell">${esc(msgPrev(ed).slice(0,90))}</small></span><button class="icon" data-a="editX" aria-label="ביטול העריכה">✕</button></div>`;
 if(r)h+=`<div class="cx"><span class="qbar"></span><span class="grow"><b>תשובה ל${r.from===ME.id?'הודעה שלך':whoName(r.from,cid)}</b><small class="ell">${esc(msgPrev(r).slice(0,90))}</small></span><button class="icon" data-a="replyX" aria-label="ביטול התשובה">✕</button></div>`;
 if(P)h+=`<div class="cx">${P.kind==='image'?`<img class="cxth" src="${P.url}" alt="תמונה לשליחה">`:`<video class="cxth" src="${P.url}" muted playsinline></video>`}<span class="grow"><b>${P.kind==='image'?'תמונה':'סרטון'} מוכנ${P.kind==='image'?'ה':''} לשליחה</b><small>אפשר להוסיף טקסט ולשלוח</small></span><button class="icon" data-a="pendX" aria-label="הסרה">✕</button></div>`;
 if(ref)h+=`<div class="cx">${refCard(ref)}<button class="icon" data-a="refX" aria-label="הסרה">✕</button></div>`;
 if(V.qrOpen&&ME.role==='trainer')h+=`<div class="cx qrp"><div class="qrs">${qrList().map((t,i)=>`<button class="chip" data-a="qrSend" data-i="${i}">${esc(t)}</button>`).join('')}</div><button class="lnk small" data-a="qrEdit">עריכת התשובות המהירות</button></div>`;
 return h?`<div class="cxw">${h}</div>`:'';
}
/* ---- "ערן מקליד…" / "מקליט הודעה קולית…" — live status over a Realtime broadcast channel per chat (nothing is stored) ---- */
let TCH=null,TCID=null,TST=null,tySent=0,tyStop=null,recPing=0;
function typingJoin(){const cid=inThread()&&ME?chatCid():null;if(cid===TCID)return;if(TCH){if(tySent||REC)sendSt('idle');try{SB.removeChannel(TCH)}catch(e){}TCH=null}TCID=cid;TST=null;tySent=0;if(!cid)return;
 TCH=SB.channel('typing-'+cid,{config:{broadcast:{self:false}}});
 TCH.on('broadcast',{event:'st'},p=>{const d=p.payload||{};if(!d.who||d.who===ME.id)return;TST=d.st==='idle'?null:{st:d.st,at:Date.now()};chatStPaint()});TCH.subscribe()}
function sendSt(st){if(!TCH)return;try{TCH.send({type:'broadcast',event:'st',payload:{who:ME.id,st}})}catch(e){}}
function chatStTxt(){if(!TST)return '';const tr=ME.role!=='trainer',c=tr?null:cl(TCID),f=!tr&&c&&c.q&&c.q.sex==='נקבה',n=tr?'ערן':((c&&c.name||'').split(' ')[0]);
 return `<i class="dots"><b></b><b></b><b></b></i>${esc(n)} ${TST.st==='rec'?(f?'מקליטה הודעה קולית…':'מקליט הודעה קולית…'):(f?'מקלידה…':'מקליד…')}`}
function chatStPaint(){const el=document.getElementById('chatst');if(el)el.innerHTML=chatStTxt();const hd=el&&el.closest('.chathd');if(hd)hd.classList.toggle('live',!!TST)}
setInterval(()=>{if(TST&&Date.now()-TST.at>(TST.st==='rec'?6000:5000)){TST=null;chatStPaint()}if(REC&&TCH&&Date.now()-recPing>2000){recPing=Date.now();sendSt('rec')}},1000);
function typedNow(){if(!TCH)return;const now=Date.now();if(now-tySent>2500){tySent=now;sendSt('typing')}clearTimeout(tyStop);tyStop=setTimeout(()=>{if(tySent){tySent=0;sendSt('idle')}},3500)}
function chatThread(cid,title){
 const allM=msgsOf(cid),CN=V.chatN||CHAT_PAGE,ms=allM.length>CN?allM.slice(-CN):allM,more=allM.length-ms.length;let last='';
 const byId=new Map(S.msgs.map(x=>[x.id,x]));
 const rows=ms.map((m,ix)=>{const d=today(m.t),sep=d!==last?`<div class="dsep"><span>${dayLbl(m.t)}</span></div>`:'';last=d;const me=m.from===ME.id;
  const prevM=ms[ix-1],first=!prevM||prevM.from!==m.from||!!sep,grpStart=!me&&first;
  return sep+(V.unr===m.id?`<div class="unrd" id="unrd"><span>${V.unrN===1?'הודעה אחת שלא נקראה':V.unrN+' הודעות שלא נקראו'}</span></div>`:'')+`<div class="brow ${me?'me':'them'}${first?' first':''}">${!me?(grpStart?av(m.from,m.from===cid?(cl(cid)||{}).name:'ערן','xs'):'<span class="avsp"></span>'):''}<div class="bwrap"><div class="bub ${me?'me':'them'}${first?' tl':''}${m.pending?' pend':''}${m.failed?' fail':''}${m.mk?' hasm':''}${m.wa?' wa':''}" data-mid="${m.id}" id="msg-${m.id}">${!m.del&&m.rep?(()=>{const o=byId.get(m.rep);return `<button class="quote" data-a="jumpMsg" data-id="${m.rep}"><b>${o?esc(whoName(o.from,cid)):''}</b><span class="ell">${o?esc(msgPrev(o).slice(0,90)):'ההודעה נמחקה'}</span></button>`})():''}${m.ref?(m.ref.k==='call'?callBub(m):refCard(m.ref,`data-a="openRef" data-id="${m.id}"`)):''}${m.mk==='image'?`<button class="cimg" data-a="viewChat" data-id="${m.id}" aria-label="פתיחת התמונה"><img data-ck="${esc(m.media)}" alt="תמונה">${m.pending?'<span class="uring" aria-label="עולה…"></span>':''}</button>`:m.mk==='video'?`<button class="cvw cvb" data-a="playVid" data-id="${m.id}" aria-label="ניגון הסרטון">${m.pending&&VURL[m.media]?`<video class="cvid" src="${VURL[m.media]}" muted playsinline preload="metadata"></video>`:`<img class="cvth" data-th="${esc(vthumb(m.media))}" alt="">`}<span class="cvp">${VPLAY}</span>${m.pending?'<span class="uring" aria-label="עולה…"></span>':''}</button>`:''}${m.audio?`<div class="vn${m.played?' pl':''}${me?' mine':''}" data-vn="${m.id}"><span class="vmic" aria-label="${me?(m.played?'נשמעה':'עוד לא נשמעה'):(m.played?'':'חדשה')}">${ic('mic',14)}</span><button class="vplay" data-a="vplay" data-id="${m.id}" data-ak="${esc(m.audio)}" aria-label="ניגון ההודעה הקולית">${VPLAY}</button><button class="vbar" data-a="vseek" data-id="${m.id}" aria-label="מיקום בהקלטה"><i></i><b></b></button><span class="num vt">${mmss(m.dur)}</span><button class="vsp" data-a="vspeed" aria-label="מהירות">${VP.rate}x</button></div>`:''}${m.del?`<p class="delm">${DELIC} ${me?'מחקת את ההודעה הזו':'ההודעה נמחקה'}<span class="tsp"></span><span class="bt">${msgMeta(m)}</span></p>`:m.body?`<p>${linkify(m.body)}<span class="tsp"></span><span class="bt">${msgMeta(m)}</span></p>`:`<span class="bt">${msgMeta(m)}</span>`}</div>${reactRow(m)}</div></div>`}).join('');
 const other=ME.role==='trainer'?cid:trainerId(),oname=ME.role==='trainer'?(cl(cid)||{}).name:'ערן';
 return `<div class="chat${(V.reply||V.pend||V.chatRef||V.qrOpen)?' hasx':''}"><div class="chathd">${av(other,oname,'md')}<div class="chtt"><h2>${title}</h2><span id="chatst" class="chatst">${chatStTxt()}</span></div>${waC(cid)||!cid?'':`<button class="icon callb" data-a="callStart" data-v="1" aria-label="שיחת וידאו">${CI.vid}</button><button class="icon callb" data-a="callStart" data-v="0" aria-label="שיחה קולית">${CI.ph}</button>`}</div>${waC(cid)?waStrip():''}<div class="thread">${more?`<button class="moremsg" data-a="moreMsgs">הודעות קודמות (${more})</button>`:''}${rows||`<p class="empty">${ME.role==='trainer'?'עדיין אין הודעות. כתבו או הקליטו הודעה קולית.':'כאן אפשר לכתוב לערן או להקליט לו הודעה קולית.'}</p>`}</div></div>
 <div class="composer"><button class="tobot" id="tobot" data-a="toBot" aria-label="מעבר להודעה האחרונה"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><i id="tobotn">${V.newBelow||''}</i></button>${REC?'':chatExtra(cid)}${REC?(REC.hold?`<span class="grow rec hold" id="rechold"><i></i><b id="rect" class="num">${mmss(Math.round((Date.now()-REC.t0)/1000))}</b><span class="lv" id="reclv">${'<s></s>'.repeat(18)}</span><span class="slx">‹ החליקו לביטול</span></span><button class="icon mic on" aria-label="משחררים לשליחה">${ic('mic',22)}</button>`:`<button class="icon" data-a="recCancel" aria-label="ביטול ההקלטה">✕</button><span class="grow rec"><i></i><b id="rect" class="num">${mmss(Math.round((Date.now()-REC.t0)/1000))}</b><span class="lv" id="reclv">${'<s></s>'.repeat(18)}</span></span><button class="btn s" data-a="recSend">${ic('send',18)} שליחה</button>`)
 :`<label class="icon att" aria-label="צירוף תמונה או סרטון">${ic('camera',22)}<input type="file" accept="image/*,video/*" hidden data-ch="chatFile"></label>${ME.role==='trainer'?`<button class="icon qrb${V.qrOpen?' on':''}" data-a="qrToggle" aria-label="תשובות מהירות">⚡</button>`:''}<textarea id="msgtxt" rows="1" maxlength="2000" placeholder="${V.pend?'הוספת כיתוב…':'הודעה…'}" aria-label="הודעה">${esc(getDraft(cid))}</textarea><span class="sendmic${getDraft(cid).trim()||V.pend||V.chatRef?' has':''}" id="sendmic"><button class="icon mic" id="micbtn" aria-label="הקלטה: לחיצה להקלטה, או החזקה ושחרור לשליחה">${ic('mic',22)}</button><button class="icon snd" data-a="sendMsg" aria-label="שליחה">${ic('send',22)}</button></span>`}</div>`;
}
function cChat(c){markRead(c.id);return chatThread(c.id,'צ׳אט עם ערן')}
function tChat(){
 if(V.chat){const c=cl(V.chat);if(c){markRead(c.id);return `<button class="back" data-a="chatBack">→ כל השיחות</button>`+chatThread(c.id,esc(c.name))}}
 const list=S.clients.map(c=>{const ms=msgsOf(c.id),l=ms[ms.length-1];return {c,l,u:unreadMsgs(c.id)}}).sort((a,b)=>(b.l?b.l.t:0)-(a.l?a.l.t:0));
 return `<h2>הודעות</h2>${list.map(({c,l,u})=>`<button class="card row crow" data-a="openChat" data-id="${c.id}">${av(c.id,c.name)}<span class="grow"><b>${esc(c.name)}</b><span class="mut ell">${l?(l.from===ME.id?'את/ה: ':'')+esc(msgPrev(l)):'אין הודעות עדיין'}</span></span>${u?`<i class="badge">${u}</i>`:l?`<span class="mut tiny0">${hm(l.t)}</span>`:''}</button>`).join('')||'<p class="empty">עדיין אין מתאמנים.</p>'}`;
}
let readT=null;
function markRead(cid){const mine=S.msgs.filter(m=>m.cid===cid&&m.from!==ME.id&&!m.read);if(!mine.length||document.hidden)return;mine.forEach(m=>m.read=true);clearTimeout(readT);readT=setTimeout(()=>SB.rpc('mark_msgs_read',{p_client:cid}).then(()=>{},()=>{}),400)}
const chatCid=()=>ME.role==='trainer'?V.chat:ME.id;
/* ---- WhatsApp clients: Eran writes here; sending opens WhatsApp with the text ready; Muse copies the group into this chat and posts what he didn't send ---- */
const waC=cid=>ME&&ME.role==='trainer'&&!!(cl(cid)||{}).waOnly;
const waOpenOn=()=>{try{return localStorage.getItem('etp-waopen')!=='0'}catch(e){return true}};
function waOpen(text){if(!text)return;try{navigator.clipboard&&navigator.clipboard.writeText(text).catch(()=>{})}catch(e){}
 const mob=/iphone|ipad|ipod|android/i.test(navigator.userAgent),u=(mob?'whatsapp://send?text=':'https://web.whatsapp.com/send?text=')+encodeURIComponent(text);
 if(mob)location.href=u;else window.open(u,'_blank','noopener')}
function waStrip(){const on=waOpenOn();return `<div class="wastrip"><span class="grow">${on?'בשליחה ייפתח וואטסאפ עם ההודעה: בוחרים את הקבוצה ושולחים. מה שלא תשלחו, Muse ישלח.':'Muse ישלח את ההודעות לקבוצה, תוך שעה לכל היותר.'}</span><button class="lnk small" data-a="waOpenT">${on?'לשלוח רק דרך Muse':'לפתוח וואטסאפ בשליחה'}</button></div>`}
function planText(c){const L=['התוכנית שלך 💪'];
 const ps=c.plans.filter(p=>p.items.length);if(ps.length){L.push('','🏋️ אימונים');ps.forEach(p=>{L.push('',`*${p.name}*`);p.items.forEach(it=>L.push(`• ${ex(it.ex).name} – ${it.sets}×${it.reps}${+it.kg?` · ${it.kg} ק״ג`:''}${+it.rest?` · מנוחה ${it.rest} שנ׳`:''}`))})}
 if(c.nutrition.length){L.push('','🍽️ תזונה');c.nutrition.forEach(m=>{L.push('',`*${m.name}*`);CATS.forEach(([k,l])=>{const o=m.cats[k]||[];if(o.length)L.push(`${l}: ${o.map(optText).join(' / ')}`)});if(m.veg)L.push('ירקות: חופשי (בלי שמן)')})}
 if(c.targets&&c.targets.kcal)L.push('',`יעד יומי: כ־${nf(c.targets.kcal)} קק״ל`);
 L.push('','שלחו לי כאן משקל, ארוחות ואימונים, ואני רושם הכל 👊');return L.join('\n').slice(0,2000)}
async function saveEdit(body,t){const id=V.medit,msg=S.msgs.find(x=>x.id===id);V.medit=null;if(t){t.value='';t.style.height=''}V.msgDraft='';setDraft(chatCid(),'');
 if(!msg||body===msg.body){render();return}if(!body&&!msg.media&&!msg.ref){render();return toast('אי אפשר לשמור הודעה ריקה')}
 const old=msg.body;msg.body=body;msg.ed=true;render();
 const r=await SB.rpc('edit_msg',{p_id:id,p_body:body});if(r.error){console.error(r.error);msg.body=old;render();toast(/cannot edit/.test(r.error.message||'')?'אפשר לערוך רק ב־15 הדקות הראשונות':'העריכה לא נשמרה. נסו שוב')}}
async function postMsg(body,voice){
 V.unr=null;
 clearTimeout(tyStop);if(tySent||voice){tySent=0;sendSt('idle')}
 const cid=chatCid();if(!cid)return;const id=newId(),P=voice?null:V.pend,ref=voice?null:V.chatRef,rep=V.reply||null;
 const m={id,cid,from:ME.id,body,audio:'',dur:voice?voice.dur:0,t:Date.now(),read:false,pending:true,media:'',mk:'',rep,ref:ref||null,re:{},wa:waC(cid)?'wait':''};
 if(m.wa&&!voice&&!P&&waOpenOn())waOpen(ref?[`📎 ${ref.t||''}`,ref.s||'',body].filter(Boolean).join('\n'):body);
 if(voice){const ext=/mp4|aac|m4a/.test(voice.type)?'m4a':/ogg/.test(voice.type)?'ogg':'webm';m.audio=`${cid}/${id}.${ext}`;AURL[m.audio]=URL.createObjectURL(voice.blob)}
 if(P){m.mk=P.kind;m.media=`${cid}/${id}.${P.ext}`;(P.kind==='image'?IMG:VURL)[m.media]=P.url}
 m._pl={voice,P};V.reply=null;if(!voice){V.pend=null;V.chatRef=null}
 setDraft(cid,'');S.msgs.push(m);V.scrollEnd=true;buzz(8);render();
 deliver(m);
}
// uploads + insert; on failure the message stays on screen, marked, with "try again"
async function deliver(m){
 const {voice,P}=m._pl||{};m.pending=true;m.failed=false;
 try{
  if(!navigator.onLine)throw new Error('offline');
  if(voice&&!m._up){const up=await SB.storage.from('voice').upload(m.audio,voice.blob,{contentType:voice.type.split(';')[0]||'audio/webm',upsert:true,cacheControl:'31536000'});if(up.error)throw up.error;m._up=true}
  if(P&&!m._up){const up=await SB.storage.from('chat').upload(m.media,P.blob,{contentType:P.type,upsert:true,cacheControl:'31536000'});if(up.error)throw up.error;m._up=true;if(P.thumb)SB.storage.from('chat').upload(vthumb(m.media),P.thumb,{contentType:'image/jpeg',upsert:true,cacheControl:'31536000'}).then(()=>{},()=>{})}
  const r=await SB.from('messages').insert({id:m.id,client_id:m.cid,body:m.body,audio_path:m.audio||null,dur:m.dur||null,media_path:m.media||null,media_kind:m.mk||null,reply_to:m.rep,ref:m.ref||null,...(m.wa?{wa:'wait'}:{})});if(r.error&&r.error.code!=='23505')throw r.error;
  m.pending=false;delete m._pl;cacheSave();
 }catch(e){console.error(e);m.pending=false;m.failed=true}
 patchMsg(m)||render();
}
function retryFailed(){S.msgs.filter(m=>m.failed&&m.from===ME.id).forEach(m=>{patchMsg(Object.assign(m,{failed:false,pending:true}));deliver(m)})}
window.addEventListener('online',()=>{if(ME)retryFailed()});
// update just one message's status in place (no full redraw = no flicker or jump)
function patchMsg(m){const el=document.getElementById('msg-'+m.id);if(!el)return false;if(!m.pending)el.querySelectorAll('.uring').forEach(x=>x.remove());el.classList.toggle('pend',!!m.pending);el.classList.toggle('fail',!!m.failed);const bt=el.querySelector('.bt');if(bt)bt.innerHTML=msgMeta(m);return true}
const TICK1='<svg class="tk" width="16" height="11" viewBox="0 0 16 11" aria-hidden="true"><path d="M1.5 6l3 3 6.5-7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TICK2='<svg class="tk" width="18" height="11" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3 3 6.5-7.5M7.5 9l.5.5L14.5 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CLOCK='<svg class="tk" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 3.4V6l1.8 1.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
let mdrT=null;
function setDraft(cid,t){S.mdr=S.mdr||{};if(t)S.mdr[cid]=t;else delete S.mdr[cid];clearTimeout(mdrT);mdrT=setTimeout(saveLocal,400)}
const getDraft=cid=>(S.mdr||{})[cid]||'';
function msgMeta(m){const me=m.from===ME.id;if(m.ed&&!m.del&&!(me&&m.failed))return `<span class="edl">נערכה</span> `+msgMeta2(m);return msgMeta2(m)}
function msgMeta2(m){const me=m.from===ME.id;
 if(me&&m.failed)return `<button class="retry" data-a="retryMsg" data-id="${m.id}">לא נשלח · לחצו לשליחה שוב</button>`;
 if(m.wa&&!m.pending){const L={wait:['wt',CLOCK+' ממתין לוואטסאפ','עוד לא הגיע לקבוצה בוואטסאפ. אם לא תשלחו, Muse ישלח'],eran:['ok',TICK1+' וואטסאפ','נשלח בוואטסאפ'],muse:['ok',TICK1+' Muse','Muse שלח לקבוצה'],in:['in','וואטסאפ','מהקבוצה בוואטסאפ']}[m.wa];if(L)return `${hm(m.t)} <span class="was ${L[0]}" title="${L[2]}" aria-label="${L[2]}">${L[1]}</span>`}
 return `${hm(m.t)}${me?` <span class="st${m.read?' rd':''}" aria-label="${m.pending?'נשלח…':m.read?'נקרא':'נשלח'}">${m.pending?CLOCK:m.read?TICK2:TICK1}</span>`:''}`}
function chatPhoto(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,1600/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(b=>b?res(b):rej(),'image/jpeg',.82)};img.onerror=()=>{URL.revokeObjectURL(u);rej()};img.src=u})}
const NOTH={},vthumb=p=>p.replace(/\.[^./]+$/,'')+'.thumb.jpg';
// a small still picture from the video, sent next to it, so the chat never has to download the video to show it
function videoThumb(file){return new Promise(res=>{try{const v=document.createElement('video'),u=URL.createObjectURL(file);let done=false;const fin=b=>{if(done)return;done=true;URL.revokeObjectURL(u);res(b)};v.muted=true;v.playsInline=true;v.preload='auto';v.src=u;
 v.onloadeddata=()=>{try{v.currentTime=Math.min(0.5,(v.duration||1)/3)}catch(e){fin(null)}};
 v.onseeked=()=>{try{const s=Math.min(1,480/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*s);c.height=Math.round(v.videoHeight*s);c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.toBlob(b=>fin(b),'image/jpeg',0.7)}catch(e){fin(null)}};
 v.onerror=()=>fin(null);setTimeout(()=>fin(null),6000)}catch(e){res(null)}})}
// full-screen video player in its own layer, so chat updates never restart or re-download it
async function openVid(m){const key=m.media;let u=VURL[key];if(!u||!linkOk(key,VURL)){try{await signAll('chat',[key],VURL)}catch(e){}u=VURL[key]}if(!u)return toast('הסרטון לא נמצא');if(VP.a&&!VP.a.paused)VP.a.pause();
 const ov=document.createElement('div');ov.className='vidov';ov.innerHTML=`<button class="icon vx" aria-label="סגירה">✕</button><video src="${u}" controls autoplay playsinline></video>`;document.body.appendChild(ov);
 const close=()=>{const v=ov.querySelector('video');try{v.pause();v.removeAttribute('src');v.load()}catch(e){}ov.remove();window.removeEventListener('popstate',close)};ov.querySelector('.vx').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close()})}
async function pickChatFile(file){
 if(!file)return;const vid=/^video\//.test(file.type),img=/^image\//.test(file.type);
 if(!vid&&!img)return toast('אפשר לשלוח רק תמונה או סרטון');
 if(V.pend)URL.revokeObjectURL(V.pend.url);
 if(img){try{const b=await chatPhoto(file);V.pend={kind:'image',blob:b,type:'image/jpeg',ext:'jpg',url:URL.createObjectURL(b)}}catch(e){return toast('לא הצלחנו לפתוח את התמונה')}}
 else{if(file.size>50*1024*1024)return toast('הסרטון גדול מדי (עד 50MB). נסו סרטון קצר יותר');videoThumb(file).then(b=>{if(b&&V.pend&&V.pend.blob===file)V.pend.thumb=b});const t=file.type==='video/quicktime'?'video/quicktime':/webm/.test(file.type)?'video/webm':'video/mp4';V.pend={kind:'video',blob:file,type:t,ext:t==='video/quicktime'?'mov':t==='video/webm'?'webm':'mp4',url:URL.createObjectURL(file)}}
 render();const t2=document.getElementById('msgtxt');if(t2)t2.focus();
}
// share a meal / workout / weigh-in into the chat
function refFor(k,id){
 if(k==='meal'){const l=S.mlogs.find(x=>x.id===id);if(!l)return null;return {k,id,t:'ארוחה: '+l.mealName,s:`${dlong(l.date)} · ${hm(l.t)}${l.picks._m?` · ${nf(l.picks._m.kcal)} קק״ל`:''}`}}
 if(k==='workout'){const l=S.wlogs.find(x=>x.id===id);if(!l)return null;const n=l.entries.reduce((a,e)=>a+e.sets.length,0);return {k,id,t:'אימון: '+l.planName,s:`${dlong(today(l.end))} · ${Math.max(1,Math.round((l.end-l.start)/60000))} דק׳ · ${n} סטים`}}
 if(k==='checkin'){const x=S.checkins.find(c=>c.id===id);if(!x)return null;return {k,id,t:'שקילה · '+dlong(x.date),s:`${x.w} ק״ג`}}
 return null;
}
function askEran(k,id){const r=refFor(k,id);if(!r)return toast('לא מצאנו את הדיווח');V.chatRef=r;V.sum=null;V.modal=null;go({tab:'chat'});V.scrollEnd=true;render();setTimeout(()=>{const t=document.getElementById('msgtxt');if(t)t.focus()},50)}
async function loadQr(){if(ME.role!=='trainer')return;const r=await SB.from('quick_replies').select('id,body,pos').order('pos');if(!r.error){S.qr=r.data||[];S.qrLoaded=true;render()}}
async function qrSeed(){if(S.qr&&S.qr.length||!S.qrLoaded)return;const rows=QR_DEF.map((body,pos)=>({id:newId(),body,pos}));const r=await SB.from('quick_replies').insert(rows);if(!r.error)S.qr=rows}
function qrSheet(){return `<div class="mod sheet"><button class="mbg" data-a="closeModal" aria-label="סגירה" tabindex="-1"></button><div class="mbox" role="dialog" aria-modal="true" aria-label="תשובות מהירות"><h3>תשובות מהירות</h3><p class="mut">לחיצה על ⚡ בצ׳אט שולחת אחת מהן מיד.</p>
 ${qrList().map((t,i)=>`<div class="row qrrow"><span class="grow">${esc(t)}</span><button class="icon" data-a="qrDel" data-i="${i}" aria-label="מחיקה">✕</button></div>`).join('')}
 <form class="addf" data-f="qrAdd"><input name="t" maxlength="300" placeholder="תשובה חדשה…" required aria-label="תשובה חדשה"><button class="btn s">הוספה</button></form><button class="btn g wide" data-a="closeModal">סיום</button></div></div>`}
async function recStart(hold){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)return toast('הדפדפן הזה לא תומך בהקלטה');
 try{
  document.querySelectorAll('audio').forEach(a=>{try{a.pause()}catch(e){}});if(VP.a)try{VP.a.pause()}catch(e){}try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}
  const st=await navigator.mediaDevices.getUserMedia({audio:true});
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  const mr=new MediaRecorder(st,type?{mimeType:type}:undefined),chunks=[];mr.ondataavailable=e=>{if(e.data&&e.data.size){chunks.push(e.data);if(REC&&REC.chunks===chunks){REC.mx=Math.max(REC.mx||1,e.data.size);REC.lv.push(Math.min(1,e.data.size/REC.mx));if(REC.lv.length>18)REC.lv.shift()}}};
  recPing=Date.now();sendSt('rec');
  REC={mr,st,chunks,t0:Date.now(),type:mr.mimeType||type||'audio/webm',hold:!!hold&&!!HOLD,lv:[]};mr.start(250);buzz(15);
  if(hold&&!HOLD){/* finger lifted while the permission prompt was open: carry on as tap-to-record */REC.hold=false}
  REC.tick=setInterval(()=>{if(!REC)return;const n=Math.round((Date.now()-REC.t0)/1000),el=document.getElementById('rect');if(el)el.textContent=mmss(n);recLevels();if(n>=180){toast('הגעתם ל-3 דקות, ההקלטה נשלחת');recStop(true)}},100);
  render();
 }catch(e){console.error(e);HOLD=null;audioAuto();toast('אין גישה למיקרופון. אשרו הרשאת מיקרופון לאתר בהגדרות')}
}
function recStop(send){
 const R=REC;if(!R)return;REC=null;clearInterval(R.tick);if(!send)sendSt('idle');audioAuto();
 R.mr.onstop=()=>{R.st.getTracks().forEach(t=>t.stop());if(!send)return render();const dur=Math.round((Date.now()-R.t0)/1000),blob=new Blob(R.chunks,{type:R.type});if(Date.now()-R.t0<800||!blob.size){render();return toast('ההקלטה קצרה מדי')}postMsg('',{blob,dur,type:R.type})};
 try{R.mr.stop()}catch(e){R.mr.onstop()}
}
// after recording, put the phone back in normal playback mode (iPhone otherwise may keep audio muted/quiet)
function audioPlay(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}
// set playback mode before playing (on the first touch), so voice notes play even with the phone on silent
// 'playback' only while a voice note plays; it must never be set when the mic is needed (iPhone then refuses the microphone)
document.addEventListener('play',e=>{if(e.target&&e.target.tagName==='AUDIO'&&!REC)audioPlay()},true);
function audioAuto(){try{if(navigator.audioSession)navigator.audioSession.type='auto'}catch(e){}}
function recLevels(){const R=REC;if(!R)return;const box=document.getElementById('reclv');if(!box)return;const k=box.children;for(let i=0;i<k.length;i++){const v=R.lv[R.lv.length-k.length+i];k[i].style.height=(v===undefined?12:Math.max(12,Math.round(v*100)))+'%'}}
// hold the mic to record, release to send, slide sideways to cancel; a quick tap = tap-to-record
let HOLD=null;
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#micbtn');if(!b||REC)return;e.preventDefault();HOLD={x:e.clientX,t:Date.now(),id:e.pointerId};recStart(true)},true);
document.addEventListener('pointermove',e=>{if(!HOLD||!REC||!REC.hold)return;const dx=Math.abs(e.clientX-HOLD.x),el=document.getElementById('rechold');if(el){el.style.setProperty('--dx',Math.min(dx,120)+'px');el.classList.toggle('near',dx>60)}if(dx>110){HOLD=null;buzz([10,40,10]);recStop(false);toast('ההקלטה בוטלה')}},{passive:true});
let NOCLICK=0;document.addEventListener('click',e=>{if(Date.now()<NOCLICK){e.preventDefault();e.stopPropagation()}},true);
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,e=>{const h=HOLD;if(!h)return;HOLD=null;NOCLICK=Date.now()+450;const quick=Date.now()-h.t<350;
 if(!REC)return; // permission prompt still open → recStart turns it into tap mode
 if(!REC.hold)return;
 if(quick||ev==='pointercancel'){REC.hold=false;render();return} // quick tap: keep recording, show ✕ / send
 recStop(true)},true));
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#micbtn,.mic.on'))e.preventDefault()},true);
function onMsg(row){
 if(TST&&row&&row.sender!==(ME&&ME.id)&&row.client_id===TCID){TST=null;chatStPaint()}
 const m=mapMsg(row);if(S.msgs.some(x=>x.id===m.id))return;S.msgs.push(m);
 if(m.from!==ME.id&&inThread()&&chatCid()===m.cid&&!atBottom())V.newBelow=(V.newBelow||0)+1;
 const open=(ME.role==='trainer'?V.scr==='t'&&V.tab==='chat'&&V.chat===m.cid:V.tab==='chat')&&!document.hidden;
 if(m.from!==ME.id&&!open){const c=cl(m.cid);toast(ME.role==='trainer'?`הודעה חדשה מ${c?first(c.name):'מתאמן'}`:'הודעה חדשה מערן');buzz(20)}
 if(REC)return;
 const ta=document.getElementById('msgtxt'),had=ta&&document.activeElement===ta;if(ta)V.msgDraft=ta.value;
 if(open)V.scrollEnd=true;
 if(!typing()||had){render();if(had){const t=document.getElementById('msgtxt');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}}
}
/* ---- my day: eaten vs burned (estimates) ---- */
// MET values (Compendium of Physical Activities). Net burn above resting = (MET-1) × kg × hours.
const ACTS={walk:['הליכה מהירה',4.3],run:['ריצה',9],bike:['רכיבה על אופניים',7],swim:['שחייה',7],hiit:['אינטרוולים / HIIT',8],str:['אימון כוח (לא באפליקציה)',5],aero:['שיעור אירובי / סטודיו',6.5],yoga:['יוגה / פילאטיס',3],sport:['כדורגל / כדורסל',7],racket:['טניס / פאדל',7],dance:['ריקוד / זומבה',6],hike:['טיול רגלי',6],card:['אליפטיקל / מדרגות',6]};
const MK=['kcal','p','c','f'];
const curW=c=>{const ks=cks(c.id);return +(ks.length?ks[ks.length-1].w:c.q.weight)||70};
const actDay=(cid,d=today())=>S.acts.find(a=>a.cid===cid&&a.date===d);
/* ---- group challenges: Eran starts one, clients opt in, the board shows members only ---- */
const CHK={steps:{t:'צעדים',ic:'👟',u:n=>nf(n)+' צעדים',g:'צעדים בסך הכל'},workouts:{t:'אימונים',ic:'🏋️',u:n=>n+' אימונים',g:'אימונים'},water:{t:'מים',ic:'💧',u:n=>(n/1000).toFixed(1)+' ליטר',g:'מ״ל בסך הכל'}};
const chList=()=>(S.chal||[]);
const chNow=()=>chList().filter(x=>x.ends>=today());
const chMine=(id,cid=ME.id)=>(S.chm||[]).some(m=>m.challenge_id===id&&m.client_id===cid);
const chCount=id=>(S.chm||[]).filter(m=>m.challenge_id===id).length;
const chDays=x=>{const a=new Date(today()+'T12:00'),s0=new Date(x.starts+'T12:00'),e=new Date(x.ends+'T12:00');return a<s0?{pre:Math.round((s0-a)/864e5)}:{left:Math.round((e-a)/864e5)}};
const chWhen=x=>{const d=chDays(x);return d.pre!=null?(d.pre===1?'מתחיל מחר':`מתחיל בעוד ${d.pre} ימים`):d.left<0?'הסתיים':d.left===0?'יום אחרון!':d.left===1?'נשאר יום אחד':`נשארו ${d.left} ימים`};
const chFmt=(x,n)=>CHK[x.kind].u(n||0);
async function chBoard(id,force){V.board=V.board||{};if(V.board[id]&&!force&&Date.now()-V.board[id].t<60000)return V.board[id].rows;const r=await SB.rpc('challenge_board',{p_id:id});const rows=r.error?null:(r.data||[]);V.board[id]={t:Date.now(),rows};return rows}
function chCard(c){ // client home
 const xs=chNow();const ended=chList().filter(x=>x.ends<today()&&chMine(x.id)).slice(-1);
 if(!xs.length&&!ended.length)return '';
 return [...xs,...ended].map(x=>{const mine=chMine(x.id),K=CHK[x.kind],b=V.board&&V.board[x.id]&&V.board[x.id].rows,rk=b?b.findIndex(r=>r.client_id===ME.id):-1;
  if(mine&&!b)chBoard(x.id).then(()=>render());
  return `<div class="card chal"><div class="row"><span class="chic" aria-hidden="true">${K.ic}</span><span class="grow"><b>${esc(x.title)}</b><span class="mut" style="display:block">${chWhen(x)} · ${chCount(x.id)} משתתפים${x.prize?` · 🎁 ${esc(x.prize)}`:''}</span></span></div>
  ${mine?(b&&rk>=0?`<div class="chme"><span class="rk">${rk<3?['🥇','🥈','🥉'][rk]:'#'+(rk+1)}</span><span class="grow">${chFmt(x,b[rk].score)}${x.goal?`<i class="bar"><i style="width:${Math.min(100,Math.round(100*b[rk].score/x.goal))}%"></i></i>`:''}</span></div>`:'')+`<button class="btn s g" data-a="chOpen" data-id="${x.id}">לטבלה</button>`
  :x.ends>=today()?`<p class="mut" style="margin:8px 0">${x.goal?`היעד: ${chFmt(x,x.goal)}. `:''}הנתונים נאספים לבד מהאפליקציה. בטבלה רואים רק שם פרטי ותוצאה.</p><button class="btn s" data-a="chJoin" data-id="${x.id}">אני בפנים 💪</button>`:''}</div>`}).join('');
}
function chAdmin(){ // trainer, clients tab
 const xs=chNow();
 return `<div class="card chal"><div class="row"><span class="chic" aria-hidden="true">🏆</span><b class="grow">אתגרים</b><button class="btn s" data-a="chNew">+ אתגר</button></div>
 ${xs.length?xs.map(x=>`<button class="row chrow" data-a="chOpen" data-id="${x.id}"><span>${CHK[x.kind].ic}</span><span class="grow"><b>${esc(x.title)}</b><span class="mut" style="display:block">${chWhen(x)} · ${chCount(x.id)} משתתפים</span></span><span aria-hidden="true">←</span></button>`).join(''):'<p class="mut" style="margin:6px 0 0">אין אתגר פעיל. אתגר קבוצתי של שבוע־שבועיים מגביר התמדה.</p>'}</div>`;
}
function chSheet(m){
 const x=chList().find(y=>y.id===m.id);if(!x)return '<h3>האתגר לא נמצא</h3>';
 const b=V.board&&V.board[x.id]&&V.board[x.id].rows;if(!b){chBoard(x.id).then(()=>render())}
 const mx=b&&b.length?Math.max(1,x.goal||0,...b.map(r=>+r.score)):1,tr=ME.role==='trainer';
 return `<h3>${CHK[x.kind].ic} ${esc(x.title)}</h3><p class="mut">${new Date(x.starts+'T12:00').toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})}–${new Date(x.ends+'T12:00').toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})} · ${chWhen(x)}${x.goal?` · יעד ${chFmt(x,x.goal)}`:''}${x.prize?`<br>🎁 ${esc(x.prize)}`:''}</p>
 ${!b?'<p class="mut">טוען…</p>':!b.length?'<p class="mut">עוד אף אחד לא הצטרף.</p>':`<ol class="board">${b.map((r,i)=>`<li class="${r.client_id===ME.id?'me':''}"><span class="rk">${i<3&&+r.score>0?['🥇','🥈','🥉'][i]:i+1}</span>${av(r.client_id,r.name,'s')}<span class="grow"><b>${esc(r.name)}${r.client_id===ME.id?' (את/ה)':''}</b><i class="bar"><i style="width:${Math.round(100*(+r.score)/mx)}%"></i></i></span><span class="num sc">${chFmt(x,+r.score)}</span></li>`).join('')}</ol>`}
 <p class="tiny">${x.kind==='steps'?'הצעדים נספרים ממה שנרשם באפליקציה או מ־Apple Health.':x.kind==='water'?'נספרים המים שנרשמו באפליקציה.':'נספרים אימונים שהסתיימו באפליקציה.'} מתעדכן כל כמה דקות.</p>
 ${tr?`<button class="lnk" data-a="chDel" data-id="${x.id}" style="color:#ff6b6b">מחיקת האתגר</button>`:chMine(x.id)&&x.ends>=today()?`<button class="lnk" data-a="chLeave" data-id="${x.id}">יציאה מהאתגר</button>`:''}`;
}
function chNewForm(){const t=today(),e=dayStr(Date.now(),7);
 return `<h3>אתגר קבוצתי חדש</h3><form data-f="chNew" novalidate>
 <fieldset class="q"><legend>סוג האתגר</legend>${Object.entries(CHK).map(([k,v],i)=>`<label class="opt"><input type="radio" name="kind" value="${k}" ${i?'':'checked'}>${v.ic} ${v.t}</label>`).join('')}</fieldset>
 <label>שם האתגר<input name="title" maxlength="60" placeholder="100 אלף צעדים בשבוע" required></label>
 <div class="row" style="gap:8px"><label class="grow">התחלה<input type="date" name="starts" value="${t}"></label><label class="grow">סיום<input type="date" name="ends" value="${e}"></label></div>
 <label>יעד אישי <span class="mut">(לא חובה · צעדים / אימונים / מ״ל)</span><input type="number" name="goal" inputmode="numeric" min="1" placeholder="100000"></label>
 <label>פרס <span class="mut">(לא חובה)</span><input name="prize" maxlength="120" placeholder="אימון אישי חינם למקום הראשון"></label>
 <button class="btn wide">פתיחת האתגר ושליחת התראה לכולם</button></form>`}
/* ---- Apple Health (synced by an iPhone Shortcut) ---- */
const hDay=(cid,d=today())=>(S.health||[]).find(h=>h.cid===cid&&h.date===d);
const hKey=cid=>(S.hkeys||[]).find(k=>k.client_id===cid);
const stepsOn=(cid,d=today())=>Math.max((actDay(cid,d)||{}).steps||0,(hDay(cid,d)||{}).steps||0);
const HEALTH_SHORTCUT='';// iCloud link of the shared Shortcut
const hmin=m=>m==null?'–':`${Math.floor(m/60)}:${String(Math.round(m%60)).padStart(2,'0')}`;
const agoT=t=>{const m=Math.round((Date.now()-t)/60000);return m<2?'עכשיו':m<60?`לפני ${m} דק׳`:m<1440?`לפני ${Math.round(m/60)} שע׳`:`לפני ${Math.round(m/1440)} ימים`};
// water: default goal 35 ml per kg, rounded to a glass (250 ml), 1.5–4.5 L; Eran can override per client
const waterAuto=c=>Math.min(4500,Math.max(1500,Math.round(curW(c)*35/250)*250));
const waterGoal=c=>c.waterGoal||waterAuto(c);
const waterOn=(c,d=today())=>(actDay(c.id,d)||{}).water||0;
const lit=ml=>(Math.round(ml/50)/20).toLocaleString('he-IL',{maximumFractionDigits:2});
function waterCard(c,trainer){
 const w=waterOn(c),g=waterGoal(c),n=Math.max(1,Math.round(g/250)),full=Math.floor(w/250),pct=Math.min(100,100*w/g),done=w>=g;
 const xt=Math.max(0,Math.ceil(w/250)-n),glasses=Array.from({length:n+Math.min(4,xt)},(_,i)=>`<${trainer?'span':`button data-a="waterSet" data-v="${(i+1)*250===w?i*250:(i+1)*250}" aria-label="${i+1} כוסות"`} class="gl${i<full?' on':''}${i>=n?' xtra':''}">${GLASS}</${trainer?'span':'button'}>`).join('');
 const wk=Array.from({length:7},(_,i)=>{const t=new Date();t.setDate(t.getDate()+i-6);return waterOn(c,today(t.getTime()))}),avg=wk.filter(x=>x).length?Math.round(wk.reduce((a,b)=>a+b,0)/wk.filter(x=>x).length):0;
 return `<div class="card water${done?' done':''}"><div class="row wtop"><h3 class="grow">💧 מים היום</h3><span class="num wbig">${lit(w)}<small> / ${lit(g)} ל׳</small></span></div>
 <span class="meter wm"><i style="width:${pct}%"></i></span>
 <div class="gls" role="group" aria-label="כוסות מים">${glasses}${xt>4?`<span class="glx" dir="ltr">+${xt-4}</span>`:''}</div>
 ${trainer?'':`<div class="row wbtns"><button class="btn s g" data-a="waterAdd" data-v="-250" ${w?'':'disabled'} aria-label="הורדת כוס">−</button><button class="btn s" data-a="waterAdd" data-v="250"><span>+ כוס</span><small>250 מ״ל</small></button><button class="btn s" data-a="waterAdd" data-v="500"><span>+ בקבוק</span><small>500 מ״ל</small></button><button class="btn s" data-a="waterAdd" data-v="750"><span>+ גדול</span><small>750 מ״ל</small></button></div>`}
 <p class="mut wmsg">${done?'עמדת ביעד המים של היום 🎉':w?`עוד ${lit(g-w)} ל׳ ליעד`:trainer?'עוד לא סומנו מים היום.':'כל כוס שתית? לחצו כדי לסמן.'}${avg?` · ממוצע 7 ימים ${lit(avg)} ל׳`:''}</p>
 ${trainer?`<form data-f="waterGoal" class="row ac"><label class="grow">יעד מים יומי (ליטר)<input name="l" type="number" inputmode="decimal" step="0.25" min="0.5" max="8" value="${c.waterGoal?c.waterGoal/1000:''}" placeholder="${lit(waterAuto(c))} (אוטומטי לפי משקל)"></label><button class="btn s">שמירה</button></form>`:''}</div>`;
}
const GLASS='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 3h14l-1.6 17.2A2 2 0 0 1 15.4 22H8.6a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path class="wf" d="M6.2 9h11.6l-1.1 11.1a1 1 0 0 1-1 .9H8.3a1 1 0 0 1-1-.9z"/></svg>';
function optFull(o){if(typeof o==='string')return null;const fd=foodById(o.f);return fd?{kcal:o.g*fd.kcal/100,p:o.g*fd.p/100,c:o.g*fd.c/100,f:o.g*fd.f/100}:null}
function picksMac(m,picks){const t={kcal:0,p:0,c:0,f:0};let any=false;CATS.forEach(([k])=>(picks[k]||[]).forEach(x=>{const o=(m.cats[k]||[]).find(o=>optText(o)===x),v=o&&optFull(o);if(v){any=true;MK.forEach(q=>t[q]+=v[q])}}));return any?t:null}
function eaten(c){const t={kcal:0,p:0,c:0,f:0,n:0};c.nutrition.forEach(m=>{const d=S.drafts[dKey(c.id,m.id)];let v=null;
  if(d&&CATS.some(([k])=>d.picks[k].length))v=picksMac(m,d.picks);
  else{const l=S.mlogs.filter(l=>l.cid===c.id&&l.meal===m.id&&l.date===today()).sort((a,b)=>b.t-a.t)[0];if(l)v=l.picks._m||picksMac(m,l.picks)}
  if(v){t.n++;MK.forEach(q=>t[q]+=v[q])}});flogsOn(c.id).forEach(x=>MK.forEach(q=>t[q]+=x[q]));extMeals(c.id).forEach(x=>{t.n++;MK.forEach(q=>t[q]+=+x.data[q==='kcal'?'kcal':q]||0)});MK.forEach(q=>t[q]=Math.round(t[q]));return t}
const flogsOn=(cid,d=today())=>(S.flogs||[]).filter(x=>x.cid===cid&&x.date===d).sort((a,b)=>a.t-b.t);
// walking burn on top of the resting burn (which is counted separately for the whole day):
// step length ≈ 41.4% of height, net cost of walking ≈ 0.5 kcal per kg per km
const stepKcal=(n,w,h)=>Math.round(0.5*w*(n*0.00414*((+h>=120&&+h<=230)?+h:170)/1000));
// full-day estimate: resting burn for the whole day + steps + activities + app workouts of that day
function burned(c,d=today()){
 const w=curW(c),bmr=calcTargets({...c.q,weight:w}).bmr;
 const a=actDay(c.id,d)||{steps:0,items:[]},h=hDay(c.id,d),stepN=stepsOn(c.id,d);
 const rest=Math.round(bmr),steps=stepKcal(stepN,w,c.q&&c.q.height);
 const items=a.items.map((x,i)=>({...x,i,kcal:Math.round(Math.max(0,(ACTS[x.k]||['',4])[1]-1)*w*x.min/60)}));
 const wk=S.wlogs.filter(l=>l.cid===c.id&&today(l.end)===d).map(l=>{const min=Math.min(150,Math.max(1,Math.round((l.end-l.start)/60000)));return {name:l.planName,min,kcal:Math.round(4*w*min/60)}});
 const act=items.reduce((s,x)=>s+x.kcal,0)+wk.reduce((s,x)=>s+x.kcal,0);
 // Apple Health active energy already holds walking (and workouts measured by a watch): use it instead of our estimate when it's higher, never on top of it
 if(h&&h.active&&h.active>steps+act)return {rest,steps,stepN,items,wk,act,apple:h.active,total:rest+h.active};
 return {rest,steps,stepN,items,wk,act,total:rest+steps+act};
}
const nf=n=>Math.round(n).toLocaleString('he-IL');
function dayCard(c){
 const tg=c.targets,e=eaten(c),b=burned(c),bal=e.kcal-b.total,goalDef=tg&&tg.tdee?tg.tdee-tg.kcal:0;
 const bar=(k,l,v,t)=>`<div class="mrow"><span class="cl"><i class="cdot" style="background:var(--${k})"></i>${l}</span><span class="meter mm"><i style="width:${t?Math.min(100,100*v/t):0}%;background:var(--${k})"></i></span><span class="num">${v}${t?`<small> / ${t}</small>`:''} ג׳</span></div>`;
 return `<div class="card day"><div class="row"><h3 class="grow">היום שלי</h3>${ME.role==='client'?`<button class="btn s g" data-a="foodAdd">${ic('plus',16)} מזון</button>`:'<span class="mut tiny0">הערכה</span>'}</div>
 <div class="dgrid"><div><span class="mut">אכלתי</span><b class="num">${nf(e.kcal)}</b><small class="mut">${tg?`מתוך ${nf(tg.kcal)} קק״ל`:'קק״ל'}</small></div><div><span class="mut">שריפה היום</span><b class="num">${nf(b.total)}</b><small class="mut">קק״ל, הערכה ליום</small></div>
 <div class="dfc ${bal>0?'sur':'def'}"><span class="mut">${bal>0?'עודף קלורי':'גירעון קלורי'} היום</span><b class="num">${nf(Math.abs(bal))}</b><small class="mut">${goalDef>0?`יעד גירעון: ${nf(goalDef)}`:goalDef<0?`יעד עודף: ${nf(-goalDef)}`:'יעד: איזון'}</small></div></div>
 ${tg?`<span class="meter"><i style="width:${Math.min(100,100*e.kcal/tg.kcal)}%"></i></span><p class="mut" style="margin:6px 0 10px">${e.kcal>tg.kcal?`${nf(e.kcal-tg.kcal)} קק״ל מעל היעד`:`נשארו ${nf(tg.kcal-e.kcal)} קק״ל ליעד`} · ${e.n} מתוך ${c.nutrition.length} ארוחות</p>`:''}
 ${bar('protein','חלבון',e.p,tg&&tg.p)}${bar('carb','פחמימה',e.c,tg&&tg.c)}${bar('fat','שומן',e.f,tg&&tg.fat)}
 <p class="mut brk">${b.apple?`שריפה היום: חילוף חומרים במנוחה ${nf(b.rest)} + פעילות לפי Apple Health ${nf(b.apple)}`:`שריפה היום: חילוף חומרים במנוחה ${nf(b.rest)} + צעדים ${nf(b.steps)} + פעילות ואימונים ${nf(b.act)}`}<br>הגירעון = השריפה הצפויה להיום פחות מה שאכלת עד עכשיו. הוא יקטן עם כל ארוחה, ויגדל עם צעדים ופעילות.</p></div>`;
}
function eatenOn(c,d){
 if(d===today()){const e=eaten(c);return {kcal:e.kcal,n:e.n}}
 const by={};S.mlogs.filter(l=>l.cid===c.id&&l.date===d).sort((a,b)=>a.t-b.t).forEach(l=>{const m=c.nutrition.find(x=>x.id===l.meal),v=l.picks._m||(m&&picksMac(m,l.picks));if(v)by[l.meal]=v.kcal});
 const vs=Object.values(by),ex=flogsOn(c.id,d).reduce((a,x)=>a+x.kcal,0),xm=extMeals(c.id,d),xk=xm.reduce((a,x)=>a+(+x.data.kcal||0),0);return {kcal:Math.round(vs.reduce((a,b)=>a+b,0)+ex+xk),n:vs.length+xm.length+(ex&&!vs.length?1:0)};
}
// week runs Thursday → Wednesday (next Thursday starts a new week)
const thuStart=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()-4+7)%7));return d.getTime()};
function weekDef(c){
 const tg=c.targets,goal=tg&&tg.tdee?tg.tdee-tg.kcal:0,st=thuStart(),td=today();
 const days=[...Array(7)].map((_,i)=>{const d=dayStr(st,i);if(d>td)return {d,future:true};const e=eatenOn(c,d),b=burned(c,d);return {d,e:e.kcal,n:e.n,b:b.total,def:e.n?b.total-e.kcal:null}});
 const logged=days.filter(x=>x.def!=null),tot=logged.reduce((a,x)=>a+x.def,0);
 return {goal,days,logged,tot,wGoal:goal*7,td};
}
function weekDefCard(c){
 const {goal,days,logged,tot,td}=weekDef(c);
 const nm=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'],mx=Math.max(1,...logged.map(x=>Math.abs(x.def)),Math.abs(goal));
 return `<div class="card wdef"><div class="row"><h3 class="grow">גירעון שבועי</h3><span class="mut tiny0">חמישי עד חמישי</span></div>
 ${(()=>{const wGoal=goal*7,pct=wGoal>0?Math.max(0,100*tot/wGoal):0;
  return `<div class="wbox ${tot<0?'sur':''}"><span class="mut">${tot<0?'עודף קלורי השבוע':'גירעון קלורי השבוע'}</span>
  <b class="num">${nf(Math.abs(tot))}${wGoal>0?`<small> / ${nf(wGoal)}</small>`:''}</b>
  ${wGoal>0?`<span class="meter"><i style="width:${Math.min(100,pct)}%"></i></span><small class="mut">${tot>=wGoal?`עברת את היעד השבועי${tot>wGoal?` ב-${nf(tot-wGoal)} קק״ל`:''} 🎉`:tot<0?'כרגע יש עודף. עוד אפשר להשלים עד חמישי':`נשארו ${nf(wGoal-tot)} קק״ל ליעד השבועי (${nf(goal)} ביום × 7)`}</small>`:`<small class="mut">${logged.length} ${logged.length===1?'יום':'ימים'} עם תיעוד</small>`}</div>`})()}
 <div class="wbars">${days.map(x=>{const dw=new Date(x.d+'T12:00').getDay();return `<div class="wb ${x.future?'fut':''} ${x.d===td?'td':''}"><span class="num tiny0">${x.def==null?'':(x.def<0?'+':'')+nf(Math.abs(x.def))}</span><i class="${x.def!=null&&x.def<0?'sur':''}" style="height:${x.def==null?0:Math.max(4,48*Math.abs(x.def)/mx)}px"></i><span>${nm[dw]}</span></div>`}).join('')}</div>
 ${logged.length&&tot>0?`<p class="mut tiny0" style="margin:8px 0 0">≈ ${(tot/7700).toFixed(2)} ק״ג שומן לפי ההערכה (7,700 קק״ל לק״ג).</p>`:''}
 <p class="tiny">נספרים רק ימים עם ארוחות מתועדות. ${days.some(x=>x.n===0&&!x.future)?'יום בלי תיעוד לא נכנס לחישוב.':''}</p></div>`;
}
function healthCard(c){
 const k=hKey(c.id),h=hDay(c.id),days=[...Array(7)].map((_,i)=>dayStr(Date.now(),-6+i)).map(d=>({d,h:hDay(c.id,d)}));
 if(!k&&!(S.health||[]).some(x=>x.cid===c.id))return '';
 const last=(S.health||[]).filter(x=>x.cid===c.id).reduce((a,x)=>Math.max(a,x.at),0);
 const tile=(v,l,u)=>`<div class="htile"><b class="num">${v}</b><span>${l}</span>${u?`<small>${u}</small>`:''}</div>`;
 const mx=Math.max(1,...days.map(x=>(x.h&&x.h.steps)||0)),nm=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
 return `<div class="card hcard"><div class="row"><h3 class="grow"><span class="hheart">♥</span> Apple Health</h3><span class="mut tiny0">${last?`סונכרן ${agoT(last)}`:'עוד לא סונכרן'}</span></div>
 <div class="htiles">${tile(h&&h.steps!=null?nf(h.steps):'–','צעדים')}${tile(h&&h.active!=null?nf(h.active):'–','קק״ל פעילות')}${tile(h&&h.ex!=null?h.ex:'–','דק׳ אימון')}${tile(h&&h.sleep?hmin(h.sleep):'–','שינה','הלילה')}</div>
 <div class="hbars">${days.map(x=>{const st=(x.h&&x.h.steps)||0,dw=new Date(x.d+'T12:00').getDay();return `<div class="hb${x.d===today()?' td':''}"><span class="num tiny0">${st?(st>=1000?(st/1000).toFixed(1)+'k':st):''}</span><i style="height:${st?Math.max(3,44*st/mx):0}px"></i><span>${nm[dw]}</span><small class="num">${x.h&&x.h.sleep?hmin(x.h.sleep):''}</small></div>`}).join('')}</div>
 <p class="tiny">צעדים בכל יום, ומתחת: שעות שינה. ${ME.role==='client'?'הנתונים מגיעים מהאייפון שלך דרך קיצור הדרך.':'הנתונים מגיעים מהאייפון של המתאמן.'}</p></div>`;
}
function healthConnCard(c){
 const k=hKey(c.id),nk=V.hkNew;
 return `<div class="card"><h3><span class="hheart">♥</span> חיבור Apple Health</h3>
 <p class="mut" style="margin:4px 0 10px">צעדים, קלוריות פעילות, דקות אימון ושינה, מהאייפון לאפליקציה, כל יום אוטומטית.</p>
 ${k?`<p class="ok-line">✓ מחובר${k.last_used_at?` · סונכרן ${agoT(Date.parse(k.last_used_at))}`:' · ממתין לסנכרון ראשון'}</p>`:''}
 ${nk?`<div class="keynew"><b>המפתח שלך (מוצג פעם אחת):</b><input readonly value="${esc(nk)}" dir="ltr"><button class="btn wide" data-a="copyTxt" data-t="${esc(nk)}">העתקת המפתח</button></div>`:''}
 <ol class="steps hsteps">
 <li>${k||nk?'יש לך מפתח.':`<button class="btn s" data-a="hkNew">יצירת מפתח</button>`} ${k&&!nk?'<button class="lnk small" data-a="hkNew">מפתח חדש</button>':''}</li>
 <li>${HEALTH_SHORTCUT?`<a class="btn s g" href="${HEALTH_SHORTCUT}" target="_blank" rel="noopener">הוספת קיצור הדרך</a>`:'<span class="mut">קיצור הדרך יהיה זמין בקרוב.</span>'} כשהוא שואל, מדביקים את המפתח, ומאשרים גישה ל־Health.</li>
 <li>באפליקציית קיצורים ← אוטומציה ← אוטומציה חדשה ← <b>אפליקציה</b> ← וואטסאפ ← "נפתחת" ← "הפעלה מיידית" ← בוחרים "מתחזקים · Apple Health".</li>
 </ol>
 <p class="tiny">כך הנתונים מתעדכנים בכל פעם שפותחים וואטסאפ. ב־iPhone אי אפשר לקרוא את Health כשהטלפון נעול, ולכן לא מתזמנים לשעת לילה.${k?' <button class="lnk small" data-a="hkOff">ניתוק</button>':''}</p></div>`;
}
function actCard(c){
 const b=burned(c);
 return `<div class="card"><h3>פעילות היום</h3>
 <form data-f="steps" class="row ac"><label class="grow">צעדים היום<input name="steps" type="number" inputmode="numeric" min="0" max="100000" value="${b.stepN||''}" placeholder="למשל 8000"></label><button class="btn s">עדכון</button></form>
 ${b.stepN?`<p class="mut" style="margin:6px 0 0">${nf(b.stepN)} צעדים ≈ ${nf(b.steps)} קק״ל</p>`:''}
 ${b.wk.map(x=>`<div class="ln"><span>${esc(x.name)} · ${x.min} דק׳ <span class="mut">(מהאפליקציה)</span></span><span class="num">≈ ${nf(x.kcal)}</span></div>`).join('')}
 ${b.items.map(x=>`<div class="ln"><span>${esc((ACTS[x.k]||['פעילות'])[0])} · ${x.min} דק׳</span><span class="num">≈ ${nf(x.kcal)} <button class="icon" data-a="delAct" data-i="${x.i}" aria-label="מחיקה">✕</button></span></div>`).join('')}
 <form data-f="addAct" class="row ac" style="margin-top:10px"><label class="grow">סוג פעילות<select name="k">${Object.entries(ACTS).map(([k,[l]])=>`<option value="${k}">${l}</option>`).join('')}</select></label><label style="width:84px">דקות<input name="min" type="number" inputmode="numeric" min="1" max="600" required></label><button class="btn s">הוספה</button></form>
 <p class="tiny">אימונים מהאפליקציה נספרים לבד. אם הליכה כבר נספרת בצעדים, אין צורך להוסיף אותה גם כפעילות.</p></div>`;
}
const dKey=(cid,mid)=>cid+'|'+mid+'|'+today();
const MAXPH=6;
const draft=(cid,mid)=>{const d=S.drafts[dKey(cid,mid)]||(S.drafts[dKey(cid,mid)]={picks:{carb:[],protein:[],fat:[]},photos:[]});if(!Array.isArray(d.photos)){d.photos=d.photo?[d.photo]:[]}delete d.photo;return d};
const pickSig=p=>CATS.map(([k])=>(p[k]||[]).slice().sort().join('|')).join('#');
const photoSig=ph=>(Array.isArray(ph)?ph:ph?[ph]:[]).map(x=>x.length+':'+x.slice(-40)).join('|');
const mealChanged=(d,sent)=>pickSig(d.picks)!==pickSig(sent.picks)||(d.photos.length>0&&photoSig(d.photos)!==(d.photoSent||''));
/* ---------- foods outside the menu + barcode scanner ---------- */
const r1=n=>Math.round(n*10)/10;
const OFFIMG=/^https:\/\/(images|static)\.openfoodfacts\.org\/[A-Za-z0-9\/._-]+$/;
const prodItem=x=>({key:'p:'+x.id,pid:x.id,img:x.img||'',name:x.name,brand:x.brand,kcal:x.kcal,p:x.p,c:x.c,f:x.f,sg:x.sg,sn:x.sn,barcode:x.barcode,mine:x.by===ME.id||ME.role==='trainer'});
const bankItem=f=>({key:'f:'+f.id,fid:f.id,name:f.name,brand:'',kcal:f.kcal,p:f.p,c:f.c,f:f.f,sg:f.ug||0,sn:f.un||'',barcode:f.barcode||'',bank:true});
const foodItems=()=>[...(S.products||[]).map(prodItem),...S.foods.filter(f=>f.name).map(bankItem)];
const itemBy=k=>foodItems().find(x=>x.key===k);
const norm=t=>String(t||'').toLowerCase().replace(/[\u0591-\u05C7"'״׳.,\-]/g,'').replace(/\s+/g,' ').trim();
function findFood(q){const n=norm(q);if(!n)return [];const ws=n.split(' ');return foodItems().map(x=>{const h=norm(x.name+' '+x.brand);if(!ws.every(w=>h.includes(w)))return null;return {x,s:(h.startsWith(n)?0:1)+(x.bank?0:.5)}}).filter(Boolean).sort((a,b)=>a.s-b.s||a.x.name.length-b.x.name.length).slice(0,30).map(o=>o.x)}
let fsT=null,fsQ='';
function remoteFind(q){
 clearTimeout(fsT);const t=norm(q);if(t.length<2)return;fsQ=q;
 fsT=setTimeout(async()=>{
  const w=t.split(' ').filter(x=>x.length>1).slice(0,3);if(!w.length)return;
  let qy=SB.from('products').select('*').limit(40);w.forEach(x=>{const e=x.replace(/[%_,()]/g,'');qy=qy.or(`name.ilike.%${e}%,brand.ilike.%${e}%`)});
  const r=await qy;if(r.error||fsQ!==q)return;
  const have=new Set((S.products||[]).map(x=>x.id));const add=(r.data||[]).filter(x=>!have.has(x.id)).map(mapP);if(!add.length)return;
  S.products=(S.products||[]).concat(add);
  const box=document.getElementById('fres'),inp=document.getElementById('fq');if(box&&inp&&inp.value===q){const res=findFood(q);box.innerHTML=res.length?res.map(itemRow).join(''):box.innerHTML}
 },280);
}
function recentFoods(cid){const seen=new Set(),out=[];[...(S.flogs||[])].filter(x=>x.cid===cid).sort((a,b)=>b.t-a.t).forEach(l=>{const it=l.pid?itemBy('p:'+l.pid):foodItems().find(x=>x.bank&&x.name===l.name);if(it&&!seen.has(it.key)){seen.add(it.key);out.push(it)}});return out.slice(0,8)}
const per=(x,g)=>({kcal:x.kcal*g/100,p:x.p*g/100,c:x.c*g/100,f:x.f*g/100});
const macTxt=v=>`${nf(v.kcal)} קק״ל · ח ${Math.round(v.p)} · פ ${Math.round(v.c)} · ש ${Math.round(v.f)}`;
const itemRow=x=>`<button class="card row fitem" data-a="foodPick" data-k="${x.key}">${x.img?`<img class="fth" src="${esc(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="fth none">${x.bank?'🍽️':'🛒'}</span>`}<span class="grow"><b>${esc(x.name)}</b>${x.brand?` <span class="mut">· ${esc(x.brand)}</span>`:''}<small class="mut">${macTxt(x)} ל-100 ג׳${x.sg?` · ${esc(x.sn||'מנה')} ${r1(x.sg)} ג׳`:''}</small></span>${x.bank?'<span class="badge g">מהתפריט של ערן</span>':x.barcode?`<span class="mut">${ic('scan',16)}</span>`:''}</button>`;
function extraCard(c){
 const ls=flogsOn(c.id),t=ls.reduce((a,x)=>a+x.kcal,0);
 return `<div class="card extra"><div class="row"><h3 class="grow">מחוץ לתפריט היום</h3>${ls.length?`<span class="num">${nf(t)} קק״ל</span>`:''}</div>
 ${ls.length?ls.map(x=>`<div class="ln fl"><span class="grow"><b>${esc(x.name)}</b><small class="mut">${r1(x.g)} ג׳${x.meal?` · ${esc(x.meal)}`:''} · ${hm(x.t)}</small></span><span class="num">${nf(x.kcal)}</span><button class="icon" data-a="foodDel" data-id="${x.id}" aria-label="מחיקת ${esc(x.name)}">✕</button></div>`).join(''):'<p class="mut">אכלתם משהו שלא בתפריט? הוסיפו אותו כאן והוא ייכנס לחישוב של היום.</p>'}
 <div class="row two"><button class="btn g" data-a="foodScan">${ic('scan',18)} סריקת ברקוד</button><button class="btn" data-a="foodAdd">${ic('plus',18)} הוספת מזון</button></div></div>`;
}
function flogDays(cid){const by={};(S.flogs||[]).filter(x=>x.cid===cid).forEach(x=>{(by[x.date]=by[x.date]||[]).push(x)});return Object.entries(by).map(([d,ls])=>({d,ls:ls.sort((a,b)=>a.t-b.t),t:Math.max(...ls.map(x=>x.t))}))}
function flogCard(g){const t=g.ls.reduce((a,x)=>({kcal:a.kcal+x.kcal,p:a.p+x.p}),{kcal:0,p:0});
 return `<div class="card log"><div class="row"><b class="grow">מחוץ לתפריט · ${dlong(g.d)}</b><span class="mut">${nf(t.kcal)} קק״ל · ח ${Math.round(t.p)}</span></div>${g.ls.map(x=>`<div class="ln"><span>${esc(x.name)} <span class="mut">${r1(x.g)} ג׳${x.meal?` · ${esc(x.meal)}`:''} · ${hm(x.t)}</span></span><span>${nf(x.kcal)} קק״ל</span></div>`).join('')}</div>`}
function foodSheet(m){
 const c=curC(),head=t=>`<div class="row fhd"><button class="icon" data-a="${m.step==='find'?'closeModal':'foodBack'}" aria-label="${m.step==='find'?'סגירה':'חזרה'}">${m.step==='find'?'✕':'→'}</button><h3 class="grow">${t}</h3></div>`;
 let body='';
 if(m.step==='find'){
  const res=m.q?findFood(m.q):[],rec=!m.q&&c?recentFoods(c.id):[];
  body=`${head(m.bank?'הוספה למאגר המזון':'הוספת מזון להיום')}<div class="row two"><button class="btn" data-a="foodScan">${ic('scan',18)} סריקת ברקוד</button><button class="btn g" data-a="foodNew">+ מזון חדש</button></div>
  <input id="fq" class="fq" type="search" placeholder="חיפוש: במבה, יוגורט, שניצל…" value="${esc(m.q||'')}" aria-label="חיפוש מזון" autocomplete="off">
  <div id="fres">${m.q?(res.length?res.map(itemRow).join(''):`<p class="mut">לא מצאנו "${esc(m.q)}". אפשר לסרוק את הברקוד או להוסיף מזון חדש.</p>`):rec.length?`<p class="mut">אחרונים</p>${rec.map(itemRow).join('')}`:'<p class="mut">חפשו מזון שכבר נשמר, סרקו ברקוד, או הוסיפו מזון חדש עם הערכים מהתווית.</p>'}</div>`;
 }else if(m.step==='new'){
  const v=m.pre||{};
  body=`${head(v.id?'תיקון ערכים':'מזון חדש')}${v.img?`<figure class="fphoto sm"><img src="${esc(v.img)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"><figcaption>תמונה: Open Food Facts</figcaption></figure>`:''}${m.note?`<p class="note">${esc(m.note)}</p>`:''}
  <form data-f="foodSave" class="ff"><label>שם המוצר<input name="name" required maxlength="120" value="${esc(v.name||'')}" placeholder="למשל: במבה אסם"></label>
  <label>מותג (לא חובה)<input name="brand" maxlength="80" value="${esc(v.brand||'')}"></label>
  ${m.code||v.barcode?`<p class="mut">ברקוד: <bdi>${esc(m.code||v.barcode)}</bdi></p>`:''}
  <p class="mut" style="margin:6px 0 0">ערכים ל-100 גרם (מהתווית)</p>
  <div class="four"><label>קק״ל<input name="kcal" type="number" step="any" inputmode="decimal" min="0" max="950" required value="${v.kcal??''}"></label><label>חלבון<input name="p" type="number" step="any" inputmode="decimal" min="0" max="100" required value="${v.p??''}"></label><label>פחמימה<input name="c" type="number" step="any" inputmode="decimal" min="0" max="100" required value="${v.c??''}"></label><label>שומן<input name="f" type="number" step="any" inputmode="decimal" min="0" max="100" required value="${v.f??''}"></label></div>
  <p class="mut" style="margin:10px 0 0">מנה / יחידה (לא חובה), למשל "שקית" 25 גרם</p>
  <div class="four"><label style="grid-column:span 2">שם המנה<input name="sn" maxlength="40" value="${esc(v.sn||'')}" placeholder="שקית, יחידה, כוס"></label><label style="grid-column:span 2">גרם במנה<input name="sg" type="number" step="any" inputmode="decimal" min="1" max="3000" value="${v.sg||''}"></label></div>
  <button class="btn wide">${v.id?'שמירת התיקון':'שמירה'}</button><p class="tiny">המוצר נשמר לכולם. בסריקה הבאה הוא יימצא מיד.</p></form>`;
 }else if(m.step==='amount'){
  const x=itemBy(m.key);if(!x){m.step='find';return foodSheet(m)}
  const useSv=x.sg&&m.unit!=='g',qty=m.qty??(x.sg?1:100),g=useSv?qty*x.sg:qty,v=per(x,g);
  const meals=[...(c?c.nutrition.map(n=>n.name):[]),'נשנוש','אחר'];
  if(!x.img&&x.pid&&x.barcode)fetchImg(x.pid,x.barcode);
  body=`${head(esc(x.name))}${x.img?`<figure class="fphoto"><img src="${esc(x.img)}" alt="${esc(x.name)}" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"><figcaption>תמונה: Open Food Facts</figcaption></figure>`:''}<p class="mut">${x.brand?esc(x.brand)+' · ':''}${macTxt(x)} ל-100 ג׳</p>
  <div class="qrow"><input id="fqty" type="number" inputmode="decimal" step="any" min="0" value="${qty}" aria-label="כמות">
  ${x.sg?`<div class="seg"><button class="${useSv?'on':''}" data-a="foodUnit" data-u="sv">${esc(x.sn||'מנה')} (${r1(x.sg)} ג׳)</button><button class="${useSv?'':'on'}" data-a="foodUnit" data-u="g">גרם</button></div>`:'<span class="mut">גרם</span>'}</div>
  <p class="fsum" id="fsum">${r1(g)} ג׳ · <b>${macTxt(v)}</b></p>
  <label>לאיזו ארוחה?<select id="fmeal">${meals.map(n=>`<option${(m.meal||'נשנוש')===n?' selected':''}>${esc(n)}</option>`).join('')}</select></label>
  <button class="btn wide" data-a="foodLog">הוספה להיום</button>
  ${x.mine&&x.pid?`<button class="lnk" data-a="foodFix">הערכים לא נכונים? תיקון</button>`:''}`;
 }
 return `<div class="mod full food"><div class="mbox" role="dialog" aria-modal="true" aria-label="הוספת מזון">${body}</div></div>`;
}
// Open Food Facts: free shared product database (has many Israeli products)
async function offLookup(code){
 try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),7000);
  const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_he,generic_name,brands,nutriments,serving_quantity,serving_size,image_front_small_url,image_front_url`,{signal:ctl.signal});clearTimeout(t);
  if(!r.ok)return null;const j=await r.json();if(!j||j.status!==1||!j.product)return null;
  const P=j.product,n=P.nutriments||{},num=k=>{const v=parseFloat(n[k]);return isFinite(v)?v:null};
  let kcal=num('energy-kcal_100g');if(kcal==null&&num('energy_100g')!=null)kcal=num('energy_100g')/4.184;
  const name=(P.product_name_he||P.product_name||P.generic_name||'').trim();
  return {name,brand:String(P.brands||'').split(',')[0].trim(),kcal:kcal==null?'':r1(kcal),p:num('proteins_100g')??'',c:num('carbohydrates_100g')??'',f:num('fat_100g')??'',sg:+P.serving_quantity>0?r1(+P.serving_quantity):'',sn:'',img:[P.image_front_small_url,P.image_front_url].find(u=>OFFIMG.test(u||''))||''};
 }catch(e){return null}
}
const imgTried=new Set();
async function fetchImg(pid,code){
 if(imgTried.has(pid))return;imgTried.add(pid);
 try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);
  const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=image_front_small_url,image_front_url`,{signal:ctl.signal});clearTimeout(t);
  if(!r.ok)return;const j=await r.json(),P=j&&j.product||{};const u=[P.image_front_small_url,P.image_front_url].find(x=>OFFIMG.test(x||''));if(!u)return;
  const pr=(S.products||[]).find(x=>x.id===pid);if(pr)pr.img=u;SB.rpc('set_product_image',{p_id:pid,p_url:u}).then(()=>{},()=>{});
  if(V.modal&&V.modal.k==='food'&&V.modal.key==='p:'+pid){const q=document.getElementById('fqty');if(q)V.modal.qty=q.value===''?'':+q.value;render()}
 }catch(e){}
}
async function lookupCode(code){
 const pr=(S.products||[]).find(x=>x.barcode===code);if(pr)return {item:prodItem(pr)};
 const bf=S.foods.find(f=>f.barcode===code);if(bf)return {item:bankItem(bf)};
 try{const r=await SB.from('products').select('*').eq('barcode',code).maybeSingle();if(r.data){const p=mapP(r.data);S.products=(S.products||[]).concat([p]);return {item:prodItem(p)}}}catch(e){}
 const off=await offLookup(code);return {off};
}
async function onScan(code){
 const m=V.modal&&V.modal.k==='food'?V.modal:(V.modal={k:'food',step:'find',bank:false});
 toast('מחפשים את המוצר…');const r=await lookupCode(code);
 if(m.bank)return bankFromScan(code,r);
 if(r.item){Object.assign(m,{step:'amount',key:r.item.key,qty:null,unit:null});buzz(15)}
 else if(r.off&&(r.off.name||r.off.kcal!=='')){Object.assign(m,{step:'new',code,pre:r.off,note:'מצאנו את המוצר במאגר הפתוח. בדקו שהערכים תואמים לתווית ושמרו.'})}
 else Object.assign(m,{step:'new',code,pre:{},note:'מוצר חדש. מלאו פעם אחת את הערכים מהתווית, ובפעם הבאה הוא יימצא מיד.'});
 render();
}
function bankFromScan(code,r){
 V.modal=null;const ex=S.foods.find(f=>f.barcode===code);
 if(ex){V.tab='pool';V.ptab='food';V.fedit=ex.id;render();return toast('המוצר כבר במאגר שלך')}
 const v=r.item||r.off||{};const P=+v.p||0,C=+v.c||0,Fa=+v.f||0,cat=P*4>=C*4&&P*4>=Fa*9?'protein':Fa*9>C*4?'fat':'carb';
 const f={id:newId(),name:v.name||'',cat,kcal:+v.kcal||0,p:P,c:C,f:Fa,meals:'bld',tags:[],un:v.sn||'',unp:'',ug:+v.sg||0,core:false,barcode:code};
 S.foods.unshift(f);V.tab='pool';V.ptab='food';V.fnew=f.id;V.fedit=f.id;render();window.scrollTo(0,0);
 toast(v.name?'הערכים מולאו מהסריקה. בדקו, בחרו ארוחות ושמרו':'מוצר חדש. מלאו את הערכים מהתווית ושמרו');
}
// camera scanner: its own layer, so app renders don't stop the camera
let SCAN=null;
async function openScanner(onCode){
 closeScanner();
 const el=document.createElement('div');el.className='scanov';el.setAttribute('role','dialog');el.setAttribute('aria-label','סריקת ברקוד');
 el.innerHTML=`<div class="scbar"><button class="icon" data-sc="x" aria-label="סגירה">✕</button><b class="grow">כוונו את המצלמה לברקוד</b></div><div class="scv"><video playsinline muted autoplay></video><i class="scl"></i></div>
 <p class="scmsg">מחפש ברקוד…</p><form class="scman"><input inputmode="numeric" pattern="[0-9]*" maxlength="14" placeholder="או הקלידו את המספר שמתחת לברקוד" aria-label="מספר ברקוד"><button class="btn s">חיפוש</button></form>
 <label class="btn g wide scph">צילום של הברקוד במקום<input type="file" accept="image/*" hidden></label>`;
 document.body.appendChild(el);
 const done=code=>{code=String(code||'').replace(/\D/g,'');if(code.length<6)return;closeScanner();onCode(code)};
 SCAN={el,ctl:null,stream:null,alive:true};
 el.querySelector('[data-sc=x]').onclick=()=>closeScanner();
 el.querySelector('.scman').onsubmit=e=>{e.preventDefault();const v=e.target.querySelector('input').value;if(v.replace(/\D/g,'').length<6)return toast('מספר ברקוד קצר מדי');done(v)};
 el.querySelector('.scph input').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const msg=el.querySelector('.scmsg');msg.textContent='קורא את התמונה…';
  try{const code=await decodeImage(f);if(code)done(code);else msg.textContent='לא זיהינו ברקוד בתמונה. נסו מקרוב ובאור טוב, או הקלידו את המספר.'}catch(err){msg.textContent='לא זיהינו ברקוד בתמונה. נסו שוב או הקלידו את המספר.'}};
 const video=el.querySelector('video'),msg=el.querySelector('.scmsg');
 try{
  if('BarcodeDetector' in window){
   const fm=await BarcodeDetector.getSupportedFormats().catch(()=>[]);
   if(fm.includes('ean_13')){
    const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
    if(!SCAN||!SCAN.alive){st.getTracks().forEach(t=>t.stop());return}
    SCAN.stream=st;video.srcObject=st;await video.play().catch(()=>{});
    const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e'].filter(x=>fm.includes(x))});
    const tick=async()=>{if(!SCAN||!SCAN.alive)return;try{const r=await det.detect(video);if(r&&r[0]){buzz(30);return done(r[0].rawValue)}}catch(e){}setTimeout(tick,180)};tick();return;
   }
  }
  const [{BrowserMultiFormatReader},{DecodeHintType,BarcodeFormat}]=await Promise.all([import('@zxing/browser'),import('@zxing/library')]);
  if(!SCAN||!SCAN.alive)return;
  const hints=new Map([[DecodeHintType.POSSIBLE_FORMATS,[BarcodeFormat.EAN_13,BarcodeFormat.EAN_8,BarcodeFormat.UPC_A,BarcodeFormat.UPC_E]],[DecodeHintType.TRY_HARDER,true]]);
  const reader=new BrowserMultiFormatReader(hints,{delayBetweenScanAttempts:120});
  SCAN.ctl=await reader.decodeFromConstraints({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false},video,(res,err,ctl)=>{if(res){buzz(30);ctl.stop();done(res.getText())}});
  if(!SCAN||!SCAN.alive)SCAN&&SCAN.ctl&&SCAN.ctl.stop();
 }catch(e){console.error(e);msg.textContent=/NotAllowed|Permission/i.test(e&&e.name||'')?'אין גישה למצלמה. אפשר לאשר גישה בהגדרות, לצלם את הברקוד או להקליד את המספר.':'המצלמה לא זמינה. אפשר לצלם את הברקוד או להקליד את המספר.'}
}
function closeScanner(){if(!SCAN)return;SCAN.alive=false;try{SCAN.ctl&&SCAN.ctl.stop()}catch(e){}try{SCAN.stream&&SCAN.stream.getTracks().forEach(t=>t.stop())}catch(e){}SCAN.el.remove();SCAN=null}
async function decodeImage(file){
 const u=URL.createObjectURL(file);
 try{
  if('BarcodeDetector' in window){try{const img=await createImageBitmap(file);const r=await new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']}).detect(img);if(r&&r[0])return r[0].rawValue}catch(e){}}
  const [{BrowserMultiFormatReader},{DecodeHintType,BarcodeFormat}]=await Promise.all([import('@zxing/browser'),import('@zxing/library')]);
  const reader=new BrowserMultiFormatReader(new Map([[DecodeHintType.POSSIBLE_FORMATS,[BarcodeFormat.EAN_13,BarcodeFormat.EAN_8,BarcodeFormat.UPC_A,BarcodeFormat.UPC_E]],[DecodeHintType.TRY_HARDER,true]]));
  const r=await reader.decodeFromImageUrl(u);return r&&r.getText();
 }catch(e){return null}finally{URL.revokeObjectURL(u)}
}
function cMeals(c){
 const tg=c.targets,e=eaten(c),b=burned(c),bal=e.kcal-b.total;
 const sentOf=m=>S.mlogs.filter(l=>l.cid===c.id&&l.meal===m.id&&l.date===today()).sort((a,b)=>b.t-a.t)[0];
 if(V.mealOpen===undefined){const nx=c.nutrition.find(m=>!sentOf(m));V.mealOpen=nx?nx.id:null}
 const pct=(v,t)=>t?Math.min(100,Math.round(100*v/t)):0,R=54,C=2*Math.PI*R;
 const mac=(k,l,v,t)=>`<div class="nmac"><span class="nml"><i class="cdot" style="background:var(--${k})"></i>${l}</span><span class="num nmv">${v}<small>${t?` / ${t}`:''} ג׳</small></span><span class="hmb"><i style="width:${pct(v,t)}%;background:var(--${k})"></i></span></div>`;
 const hero=c.nutrition.length||tg?`<section class="htoday ntoday">
  <div class="hcal" style="width:124px;height:124px"><svg class="hring" width="124" height="124" viewBox="0 0 124 124" aria-hidden="true"><defs><linearGradient id="ncg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff5a1f"/></linearGradient></defs><circle cx="62" cy="62" r="${R}" fill="none" stroke="var(--card2)" stroke-width="11"/><circle cx="62" cy="62" r="${R}" fill="none" stroke="url(#ncg)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-(tg?Math.min(1,e.kcal/tg.kcal):0))}" transform="rotate(-90 62 62)"/></svg><div class="hcin"><b class="num">${nf(e.kcal)}</b><small>${tg?`מתוך ${nf(tg.kcal)}`:'קק״ל'}</small><span>${tg?(e.kcal>tg.kcal?`${nf(e.kcal-tg.kcal)} מעל`:`נשארו ${nf(tg.kcal-e.kcal)}`):''}</span></div></div>
  <div class="hminis">${mac('protein','חלבון',e.p,tg&&tg.p)}${mac('carb','פחמימה',e.c,tg&&tg.c)}${mac('fat','שומן',e.f,tg&&tg.fat)}</div>
  <div class="hfoot"><span>${bal>0?'עודף':'גירעון'} <b class="num ${bal>0?'sk-or':'sk-ok'}">${nf(Math.abs(bal))}</b></span><span>שריפה <b class="num">${nf(b.total)}</b></span><span>${e.n}/${c.nutrition.length} ארוחות</span><button class="hadd" data-a="foodAdd">${ic('plus',14)} מזון</button></div>
 </section>`:'';
 const meals=c.nutrition.map((m,mi)=>{const d=draft(c.id,m.id),sent=sentOf(m),o=V.mealOpen===m.id,v=picksMac(m,d.picks),nPick=CATS.reduce((a,[k])=>a+(d.picks[k]||[]).length,0),chg=sent&&mealChanged(d,sent);
  const st=sent?(chg?['יש שינויים','warn']:[`✓ ${hm(sent.t)}`,'ok']):nPick?[`${nPick} נבחרו`,'']:null;
  const body=`${CATS.map(([k,l])=>(m.cats[k]||[]).length?`<div class="ncat"><span class="ncl"><i class="cdot" style="background:var(--${k})"></i>${l}${pickN(m,k)>1?`<span class="pickc ${d.picks[k].length>=pickN(m,k)?'ok':''}">${d.picks[k].length}/${pickN(m,k)}</span>`:pickLim(m,k)===1&&m.cats[k].length>1?'<span class="pickc one">בוחרים אחת</span>':''}</span><div class="nchips">${m.cats[k].map((o2,i)=>{const ot=optText(o2),on=d.picks[k].includes(ot),vv=optFull(o2);return `<button class="nchip ${on?'on':''}" style="--cc:var(--${k})" aria-pressed="${on}" data-a="pick" data-m="${m.id}" data-c="${k}" data-i="${i}"><b>${on?'✓ ':''}${esc(ot)}</b>${vv?`<small>${nf(vv.kcal)} קק״ל · ח ${Math.round(vv.p)}</small>`:''}</button>`}).join('')}</div></div>`:'').join('')}
   ${m.veg?'<div class="nveg">🥗 <b>ירקות חופשי</b> · סלט או ירקות מבושלים, בלי שמן</div>':''}
   ${v?`<div class="nsum"><b class="num">${nf(v.kcal)}</b> קק״ל · ח ${Math.round(v.p)} · פ ${Math.round(v.c)} · ש ${Math.round(v.f)}</div>`:''}
   <div class="nph">${d.photos.map((u,i)=>`<div class="mth"><img src="${esc(u)}" alt="תמונה ${i+1} של הארוחה"><button class="mx" data-a="rmPhoto" data-m="${m.id}" data-i="${i}" aria-label="הסרת תמונה ${i+1}">✕</button></div>`).join('')}${d.photos.length<MAXPH?`<label class="mth madd" aria-label="הוספת תמונה">${ic('camera',20)}<span>${d.photos.length?'עוד':'תמונה'}</span><input type="file" accept="image/*" multiple hidden data-ch="photo" data-m="${m.id}"></label>`:''}</div>
   ${!sent?`<button class="f2go sm" data-a="sendMeal" data-m="${m.id}"><span class="f2gl"></span>שליחה לערן</button>`:chg?`<button class="f2go sm" data-a="sendMeal" data-m="${m.id}"><span class="f2gl"></span>שליחת השינויים לערן</button>`:`<div class="sentok">${ic('check',18)} נשלח לערן ב-${hm(sent.t)}</div>`}
   ${sent?`<div class="row lnks"><button class="lnk" data-a="ask" data-k="meal" data-id="${sent.id}">${ic('chat',16)} שאלה לערן</button><button class="lnk del" data-a="delMeal" data-m="${m.id}">מחיקת הדיווח</button></div>`:''}`;
  return `<div class="nmeal${o?' open':''}${sent&&!chg?' sent':''}"><button class="nmh" data-a="mealOpen" data-id="${m.id}" aria-expanded="${o}"><span class="nmi">${sent&&!chg?ic('check',18):['🌅','☀️','🍎','🌙','🥗','🍽️'][mi%6]}</span><span class="grow"><b>${esc(m.name)}</b><small>${v?`${nf(v.kcal)} קק״ל · ח ${Math.round(v.p)}`:CATS.filter(([k])=>(m.cats[k]||[]).length).map(([,l])=>l).join(' · ')}</small></span>${st?`<span class="mep ${st[1]}">${st[0]}</span>`:''}<span class="mech" aria-hidden="true">${CHEV}</span></button>${o?`<div class="nmb">${body}</div>`:''}</div>`}).join('');
 const fl=flogsOn(c.id),flt=fl.reduce((a,x)=>a+x.kcal,0);
 return `<h2>התפריט להיום</h2>${hero}
 ${c.nutrition.length?`<div class="nmeals">${meals}</div>`:'<div class="pgempty"><span>🍽️</span><b>ערן בונה לך תוכנית תזונה</b><small>תקבלו הודעה ברגע שהיא מוכנה.</small></div>'}
 <div class="megrp hgrp">
  ${fold('nOpen','extra','🍫','#ff8a3d','מחוץ לתפריט',fl.length?`${fl.length} פריטים היום`:'משהו שאכלתם ולא בתפריט',fl.length?[`${nf(flt)} קק״ל`,'']:null,extraCard(c))}
  <div id="sk-water">${fold('nOpen','water','💧','#4fc3f7','מים',waterOn(c)>=waterGoal(c)?'עמדת ביעד 🎉':`עוד ${lit(Math.max(0,waterGoal(c)-waterOn(c)))} ל׳ ליעד`,[`${lit(waterOn(c))}/${lit(waterGoal(c))}`,waterOn(c)>=waterGoal(c)?'ok':''],waterCard(c))}</div>
  ${c.nutrition.length||tg?fold('nOpen','how','ℹ️','#8a8f9c','איך מחשבים את הגירעון?','שריפה צפויה פחות מה שאכלת',null,`<p class="mut brk" style="margin:0">${b.apple?`שריפה היום: חילוף חומרים במנוחה ${nf(b.rest)} + פעילות לפי Apple Health ${nf(b.apple)}`:`שריפה היום: חילוף חומרים במנוחה ${nf(b.rest)} + צעדים ${nf(b.steps)} + פעילות ואימונים ${nf(b.act)}`}.<br>הגירעון = השריפה הצפויה להיום פחות מה שאכלת עד עכשיו. הוא יקטן עם כל ארוחה, ויגדל עם צעדים ופעילות.</p>`):''}
 </div>`;
}
function cMe(c){
 const q=c.q,lk=cks(c.id).pop(),wt=lk?lk.w:q.weight,bmi=q.height&&wt?(wt/((q.height/100)**2)).toFixed(1):'–',open=k=>V.meOpen===k;
 const pr=prefsOf(c),remN=['on_weigh','on_workout','on_meal','on_weekly'].filter(k=>pr[k]).length,hk=hKey(c.id),ld=(S.health||[]).filter(x=>x.cid===c.id).sort((a,b)=>b.at-a.at)[0];
 const pushSt={on:['פעיל','ok'],off:['כבוי',''],ios:['דורש התקנה','warn'],denied:['חסום','warn']}[PUSH]||['—',''];
 const row=(k,icon,col,title,sub,pill,body)=>`<div class="mesec${open(k)?' open':''}"><button class="mer" data-a="meSec" data-k="${k}" aria-expanded="${open(k)}"><span class="mei" style="--c:${col}">${icon}</span><span class="grow"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span>${pill?`<span class="mep ${pill[1]}">${pill[0]}</span>`:''}<span class="mech" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></button>${open(k)?`<div class="meb">${body}</div>`:''}</div>`;
 const qsec=QS.map((sec,i)=>{const r=sec.f.filter(f=>!['name','age','height','weight'].includes(f.k)&&q[f.k]);if(!r.length)return '';return row('q'+i,['👤','🎯','🍽️','🩺','🏋️','📝','💬'][i]||'📄','#8a8f9c',sec.t,`${r.length} פרטים`,null,`<dl class="medl">${r.map(f=>`<dt>${f.l}</dt><dd>${esc(q[f.k])}</dd>`).join('')}</dl>`)}).join('');
 return `<section class="mehero">
  <label class="meav" aria-label="${ME.avatar?'החלפת תמונת הפרופיל':'הוספת תמונת פרופיל'}">${av(ME.id,ME.name,'xl')}<span class="mecam">${ic('camera',15)}</span><input type="file" accept="image/*" data-ch="avatar" hidden></label>
  <h2 class="men">${esc(c.name)}</h2>
  <p class="mes">${q.goal?`<span class="megoal">🎯 ${esc(q.goal)}</span>`:''}${c.joined?`<span>מתאמן/ת מאז ${new Date(c.joined).toLocaleDateString('he-IL',{month:'long',year:'numeric'})}</span>`:''}</p>
  ${ME.avatar?'<button class="lnk tiny0" data-a="rmAvatar">הסרת התמונה</button>':''}
  <div class="mest"><div><b class="num">${esc(q.age||'–')}</b>גיל</div><div><b class="num">${esc(q.height||'–')}</b>ס״מ</div><div><b class="num">${esc(wt||'–')}</b>ק״ג</div><div><b class="num">${bmi}</b>BMI</div></div>
 </section>
 <h4 class="meh">הגדרות</h4><div class="megrp">
 ${PUSH==='off'?`<div class="mesec"><div class="mer"><span class="mei" style="--c:#ff5a1f">🔔</span><span class="grow"><b>התראות לטלפון</b><small>הודעות מערן ועדכונים בתוכנית</small></span><button class="btn s" data-a="pushOn">הפעלה</button></div></div>`
  :row('push','🔔','#ff5a1f','התראות לטלפון','הודעות מערן ועדכונים בתוכנית',pushSt,pushCard(true))}
 ${row('rem','⏰','#5aa9ff','תזכורות','שקילה, אימונים, ארוחות וסיכום שבועי',[remN?`${remN} פעילות`:'כבויות',remN?'ok':''],remCard(c))}
 ${row('health','❤️','#ff4d6d','Apple Health',ld&&ld.at?`סונכרן ${agoT(ld.at)}`:'צעדים, קלוריות, אימונים ושינה',[hk?'מחובר':'לא מחובר',hk?'ok':''],healthConnCard(c))}
 <div class="mesec"><div class="mer"><span class="mei" style="--c:#ffd23f">🔊</span><span class="grow"><b>מאמן קולי באימון</b><small>מקריא תרגילים וסופר את המנוחה</small></span><button class="tgl${VOICE.on?' on':''}" data-a="voiceT" role="switch" aria-checked="${VOICE.on}" aria-label="מאמן קולי"><i></i></button></div></div>
 </div>
 ${qsec?`<h4 class="meh">הפרטים שלי <span>· לשינוי פנו לערן</span></h4><div class="megrp">${qsec}</div>`:''}
 <button class="melo" data-a="logout">התנתקות</button>${BUILT?`<p class="mever">${verTxt()}</p>`:''}`;
}

/* modal */
function modal(){
 const m=V.modal;if(!m)return'';
 if(m.k==='photo')return phViewer(m);
 if(m.k==='react')return reactSheet(m);
 if(m.k==='food')return foodSheet(m);
 if(m.k==='qr')return qrSheet();
 if(m.k==='me')return `<div class="mod"><div class="mbox" role="dialog" aria-modal="true"><h3>הפרופיל שלי</h3>${meCard()}${ME.role==='trainer'?`<button class="card row" data-a="museOpen" style="width:100%;margin-top:10px"><span class="xi" aria-hidden="true">🔗</span><span class="grow"><b>חיבור Muse</b><span class="mut" style="display:block">דיווחים מוואטסאפ ישר לאפליקציה</span></span><span aria-hidden="true">←</span></button>`:''}<button class="icon" data-a="closeModal" aria-label="סגירה">✕</button></div></div>`;
 const wrap=x=>`<div class="mod"><div class="mbox" role="dialog" aria-modal="true">${x}<button class="icon" data-a="closeModal" aria-label="סגירה">✕</button></div></div>`;
 if(m.k==='invite'&&!m.code)return wrap(`<h3>הזמנת מתאמן חדש</h3><p class="mut">ייווצר קישור אישי. המתאמן ממלא שאלון ונכנס ישר לאפליקציה.</p><form data-f="inviteCreate"><label>שם המתאמן <span class="mut">(לא חובה)</span><input name="name"></label><button class="btn wide">יצירת קישור הזמנה</button></form>`);
 if(m.k==='invite'){const L=linkFor(m.code),inv=S.invites.find(i=>i.code===m.code);
  return wrap(`<h3>הקישור מוכן</h3><p class="mut">שלחו אותו ל${esc(inv&&inv.name||'מתאמן')} בוואטסאפ או ב-SMS.</p><input readonly class="ltr" value="${esc(L)}" aria-label="קישור ההזמנה">
  <div class="row" style="margin-top:12px"><button class="btn grow" data-a="copyLink" data-code="${m.code}">העתקת הקישור</button><a class="btn g grow" href="https://wa.me/?text=${encodeURIComponent('היי! זה הקישור להצטרפות לאפליקציה של ערן פלג: '+L)}" target="_blank" rel="noopener">שליחה בוואטסאפ</a></div>
  <p class="tiny">הקישור טוב להרשמה אחת בלבד.</p>`)}
 if(m.k==='openRun'){const r=S.active[V.cid],h=r?Math.floor((Date.now()-r.start)/3600000):0,then=m.then||'';
  return wrap(`<h3>${then==='logout'?'יש לך אימון פתוח':'נשאר אימון פתוח'}</h3><p class="mut">${then==='logout'?'מה לעשות איתו לפני ההתנתקות?':`האימון התחיל לפני ${h>=24?Math.floor(h/24)+' ימים':h+' שעות'}. כנראה שכחת לסיים אותו.`}</p>
  <div class="mstack"><button class="btn" data-a="runFinishThen" data-then="${then}">סיום ושליחה לערן</button><button class="btn g" data-a="runCancelThen" data-then="${then}">ביטול האימון</button><button class="btn g" data-a="openRun">${then==='logout'?'חזרה לאימון':'להמשיך את האימון'}</button></div>`)}
 if(m.k==='exh')return exHistSheet(m);
 if(m.k==='muse')return wrap(museSheet());
 if(m.k==='chal')return wrap(chSheet(m));
 if(m.k==='pick')return wrap(pickSheet(m));
 if(m.k==='storyImg')return wrap(`<h3>התמונה לסטורי</h3><p class="mut">לחיצה ארוכה על התמונה ← שמירה, ואז מעלים לסטורי.</p><img class="storyimg" src="${m.u}" alt="תמונת סיכום האימון"><a class="btn wide" href="${m.u}" download="מתחזקים-אימון.png">הורדה</a>`);
 if(m.k==='chNew')return wrap(chNewForm());
 if(m.k==='waNew')return wrap(waNewForm());
 if(m.k==='xrev')return wrap(reviewSheet());
 if(m.k==='confirm')return wrap(`<h3>${esc(m.msg)}</h3><div class="row" style="margin-top:16px"><button class="btn" data-a="yes">${esc(m.yes||'כן, למחוק')}</button><button class="btn g" data-a="closeModal">ביטול</button></div>`);
 return '';
}
function saveAct(c,patch){let a=actDay(c.id);if(!a){a={cid:c.id,date:today(),steps:0,water:0,items:[]};S.acts.push(a)}Object.assign(a,patch);put('activity_days',{client_id:c.id,day:a.date,steps:a.steps,water_ml:a.water||0,items:a.items,updated_at:new Date().toISOString()},'client_id,day');save();render()}
const ask=(msg,fn,yes)=>{V.modal={k:'confirm',msg,fn,yes};render()};

// chat: keep the view pinned to the newest message while the person is at the bottom,
// also while photos, videos, voice notes and avatars finish loading and change the height
const inThread=()=>V.tab==='chat'&&(V.scr==='c'||(V.scr==='t'&&!!V.chat));
const VV=window.visualViewport;
const atBottom=()=>window.scrollY+(VV?VV.offsetTop+VV.height:window.innerHeight)>=document.documentElement.scrollHeight-140;
const toBottom=()=>window.scrollTo(0,document.documentElement.scrollHeight);
let PIN=false,pinT=null;
function pinNow(){if(!inThread()||!PIN)return;toBottom();clearTimeout(pinT);pinT=setTimeout(()=>{if(inThread()&&PIN)toBottom()},60)}
function crashView(e){reportErr(e);return `<main class="crash"><h2>משהו השתבש בתצוגה</h2><p class="mut">הנתונים שמורים. אפשר לנסות שוב, ואם זה חוזר, להתנתק ולהיכנס מחדש.</p><p class="tiny" dir="ltr">${esc(String(e&&e.message||e).slice(0,160))}</p><button class="btn wide" data-a="crashHome">חזרה למסך הראשי</button><button class="btn g wide" style="margin-top:8px" onclick="location.reload()">טעינה מחדש</button><button class="lnk" style="margin-top:14px" data-a="logout">התנתקות</button></main>`}
let ERRS=0;function reportErr(e){if(ERRS++>3)return;try{SB.from('client_errors').insert({msg:String(e&&e.message||e).slice(0,500),stack:String(e&&e.stack||'').slice(0,1500),view:String(V&&V.scr||'')+'/'+String(V&&V.tab||''),ver:typeof BUILT!=='undefined'?String(BUILT):''}).then(()=>{},()=>{})}catch(x){}}
function render(){
 const was=inThread(),y=window.scrollY,ae=document.activeElement,typing=ae&&ae.id==='msgtxt',sel=typing?[ae.selectionStart,ae.selectionEnd]:null;if(was&&!V.scrollEnd)PIN=atBottom();
 let html;try{html=views[V.scr]()+modal()+updBar()}catch(e){console.error(e);html=crashView(e);try{html+=modal()}catch(x){}}
 app.innerHTML=html;hydrate();try{typingJoin()}catch(e){}document.body.classList.toggle('inchat',inThread());
 if(typing){const t=document.getElementById('msgtxt');if(t){try{t.focus({preventScroll:true});if(sel&&t.value.length>=sel[1])t.setSelectionRange(sel[0],sel[1])}catch(e){}}}
 if(!inThread()){PIN=false;if(V.scrollEnd)V.scrollEnd=false;return}
 const tp=document.querySelector('.top');if(tp)document.documentElement.style.setProperty('--toph',tp.offsetHeight+'px');
 if(V.jumpUnr){V.jumpUnr=false;const d=document.getElementById('unrd');if(d){window.scrollTo(0,Math.max(0,d.getBoundingClientRect().top+window.scrollY-(tp?tp.offsetHeight:0)-60));PIN=atBottom();if(PIN)toBottom();tobotPaint();return}PIN=true}
 if(V.scrollEnd||!was){V.scrollEnd=false;PIN=true}
 if(PIN){toBottom();requestAnimationFrame(pinNow)}else if(was)window.scrollTo(0,y);
 tobotPaint();
}
function tobotPaint(){const b=document.getElementById('tobot');if(!b)return;const at=atBottom();if(at)V.newBelow=0;b.classList.toggle('show',!at);const n=document.getElementById('tobotn');if(n)n.textContent=V.newBelow?String(V.newBelow):''}
let moreT=0;window.addEventListener('scroll',()=>{if(!inThread())return;PIN=atBottom();tobotPaint();if(window.scrollY<250&&Date.now()-moreT>500&&document.querySelector('.moremsg')){moreT=Date.now();A.moreMsgs()}},{passive:true});
// tabs: light up the pressed tab at once, before the screen is built
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.tabs button[data-a=tab]');if(!b)return;b.parentElement.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on')},true);
// media loading inside the thread grows the page: stay at the bottom if we were there
document.addEventListener('load',e=>{const t=e.target;if(t&&t.closest&&t.closest('.thread'))pinNow()},true);
document.addEventListener('loadedmetadata',e=>{const t=e.target;if(t&&t.closest&&t.closest('.thread'))pinNow()},true);
if('ResizeObserver' in window)new ResizeObserver(()=>pinNow()).observe(app);
window.addEventListener('resize',()=>pinNow());
if(VV){VV.addEventListener('resize',()=>pinNow())}
// tapping send (or the mic) keeps the keyboard open, like WhatsApp, so the screen doesn't shift
['pointerdown','mousedown'].forEach(ev=>document.addEventListener(ev,e=>{const b=e.target.closest&&e.target.closest('[data-a="sendMsg"]');if(b&&document.activeElement&&document.activeElement.id==='msgtxt')e.preventDefault()},true));

/* ---------- actions ---------- */
const go=(o)=>{Object.assign(V,o);render();window.scrollTo(0,0)};
const curC=()=>cl(V.cid);
const tgt=()=>{const c=curC();return V.scr==='t'&&c.draft&&(V.ctab==='draft'||c.draft.edit||(c.approved&&(V.ctab==='workout'||V.ctab==='nutrition')))?c.draft:c};
const clone=o=>JSON.parse(JSON.stringify(o));
// for writes: the first change to an approved client's plan opens an edit draft; the client keeps the current plan until Eran sends
const tgtW=()=>{const c=curC();if(V.scr==='t'&&c.approved&&!c.draft&&(V.ctab==='workout'||V.ctab==='nutrition')){c.draft={t:Date.now(),edit:true,plans:clone(c.plans),nutrition:clone(c.nutrition),calc:clone(c.targets||calcTargets(c.q)),warn:[],warnW:[]};setTimeout(()=>{if(!document.querySelector('#app input:focus'))render();else document.addEventListener('focusout',()=>setTimeout(render,0),{once:true})},0);toast('נפתחה טיוטה. השינויים יישלחו רק כשתלחץ "שליחה"')}return tgt()};
/* ---------- celebration after sending something to Eran ---------- */
const burst=(n,r1,r2)=>Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n-Math.PI/2,r=i%2?r2:r1;return `${(100+r*Math.cos(a)).toFixed(1)},${(100+r*Math.sin(a)).toFixed(1)}`}).join(' ');
const SMILE=`<svg class="ch-smile" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="#ffd53d" stroke="#000" stroke-width="6"/><ellipse cx="42" cy="46" rx="7" ry="10" fill="#000"/><ellipse cx="78" cy="46" rx="7" ry="10" fill="#000"/><circle cx="28" cy="70" r="8" fill="#ff8a3d" opacity=".7"/><circle cx="92" cy="70" r="8" fill="#ff8a3d" opacity=".7"/><path d="M30 68 Q60 108 90 68 Z" fill="#000" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M44 86 Q60 100 76 86 Q60 92 44 86Z" fill="#ff5a3d"/></svg>`;
let cheerT;
function cheer(sub){
 const old=document.getElementById('cheer');if(old)old.remove();
 const el=document.createElement('div');el.id='cheer';el.setAttribute('role','alert');
 el.innerHTML=`<div class="ch-box"><svg class="ch-burst" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${burst(14,98,74)}" fill="#ffd53d" stroke="#000" stroke-width="3"/><polygon points="${burst(13,88,68)}" fill="#ff5a1f" stroke="#000" stroke-width="3"/><polygon points="${burst(12,77,62)}" fill="#17100b" stroke="#000" stroke-width="3"/></svg>
  <div class="ch-in">${SMILE}<div class="ch-t">היידה באבי</div><img class="ch-wa" src="/brand/wordart-sm.webp" alt="מתחזקים"><div class="ch-t ch-o">אווו!!</div></div></div>${sub?`<p class="ch-sub">${esc(sub)}</p>`:''}`;
 el.addEventListener('click',()=>el.remove());
 document.body.appendChild(el);buzz([20,40,20,40,60]);
 clearTimeout(cheerT);cheerT=setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),350)},2800);
}
async function doLogout(){await sync();if(ME)await IDB.del('boot-'+ME.id);await dropPush();await SB.auth.signOut();location.hash='';location.reload()}
const A={
 logout:()=>{if(ME&&ME.role==='client'&&S.active[ME.id]){V.modal={k:'openRun',then:'logout'};return render()}ask('להתנתק מהאפליקציה?',doLogout,'כן, להתנתק')},
 toLogin:()=>{history.replaceState(null,'',location.pathname);V={scr:'login'};render()},
 forgot:async()=>{const em=(app.querySelector('input[name=email]')||{}).value;if(!em)return toast('כתבו את האימייל ואז לחצו שוב');const r=await SB.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});toast(r.error?'לא הצלחנו לשלוח. בדקו את הכתובת':'שלחנו קישור לאיפוס הסיסמה למייל')},
 mode:()=>{MODE=MODE==='light'?'dark':'light';try{localStorage.setItem('etp-mode',MODE)}catch(e){}applyMode();render()},
 exOpen:d=>{V.exOpen=V.exOpen===+d.e?null:+d.e;render()},
 sumClose:()=>{V.sum=null;go({tab:'home'})},
 sendCk:()=>{
  const c=curC(),d=V.ck,w=+d.w;
  if(!(w>=20&&w<=400))return toast('הזינו משקל תקין בק״ג');
  if(!d.date)return toast('בחרו תאריך');
  const doit=async()=>{
   const ph={};toast('שולחים…');
   try{for(const [k] of PH)if(d.ph[k])ph[k]=await upPhoto(d.ph[k],'checkin-'+k)}catch(e){console.error(e);return toast('העלאת התמונות נכשלה. בדקו את החיבור ונסו שוב')}
   const old=S.checkins.find(k=>k.cid===c.id&&k.date===d.date);
   const prev=cks(c.id).filter(k=>k.date<d.date).pop();
   const rec={id:old?old.id:newId(),cid:c.id,date:d.date,t:Date.now(),w:Math.round(w*10)/10,ph:old?{...old.ph,...ph}:ph};
   if(old)Object.assign(old,rec);else S.checkins.push(rec);
   put('checkins',{id:rec.id,client_id:c.id,day:rec.date,weight:rec.w,photos:rec.ph},'client_id,day');
   notify(c.id,'checkin',rec.id,`${c.name} · שקילה שבועית: ${rec.w} ק״ג${prev?` (${sgn(rec.w-prev.w)})`:''}${Object.keys(ph).length?' + תמונות':''}`);
   V.ck=null;V.ckForm=false;V.pgOpen=null;save();render();cheer(old?'השקילה עודכנה ונשלחה לערן':'השקילה נשלחה לערן');
  };
  const miss=PH.filter(([k])=>!d.ph[k]).map(([,l])=>l);
  if(miss.length)ask(`לשלוח בלי תמונה של: ${miss.join(', ')}?`,doit,'כן, לשלוח');else doit();
 },
 tab:d=>{if(V.scr==='t')V.cid=null;V.edit=null;if(REC)recStop(false);if(d.t==='chat'){if(V.scr==='t'&&V.tab==='chat')V.chat=null;V.tab='chat';V.chatN=CHAT_PAGE;V.medit=null;openUnread(V.scr==='c'?V.cid:V.chat);return render()}go({tab:d.t})},
 openClient:d=>{V.pOpenEc=null;V.mOpenEc=null;V.tpOpen=null;V.pgOpen=undefined;const c=cl(d.id);if(c&&c.draft)readFor(c.id);go({cid:d.id,ctab:c&&c.draft?'draft':c&&c.approved?'today':'profile'})},
 ptab:d=>go({ptab:d.t,edit:null,fedit:null}),
 goNewFood:d=>{V.cid=null;V.tab='pool';V.ptab='food';V.edit=null;A.newFood();if(d.c){S.foods[0].cat=d.c;render()}},
 vf:d=>{V.vf=d.t;V.vopen=null;render()},
 meSec:d=>{V.meOpen=V.meOpen===d.k?null:d.k;render()},
 fold:d=>{V[d.st]=V[d.st]===d.k?null:d.k;render()},
 itOpen:d=>{V.itOpen=V.itOpen===d.k?null:d.k;render()},
 pgrp:d=>{const g=V.pgrp=V.pgrp||new Set();g.has(d.g)?g.delete(d.g):g.add(d.g);render()},
 pickEx:d=>{V.modal={k:'pick',kind:'ex',p:d.p};render();setTimeout(()=>{const i=document.getElementById('pksrch');if(i)i.focus()},60)},
 pickFood:d=>{V.modal={k:'pick',kind:'food',m:d.m,c:d.c};render();setTimeout(()=>{const i=document.getElementById('pksrch');if(i)i.focus()},60)},
 pkEx:d=>{const m=V.modal;if(!m)return;const pl=plan(tgtW(),m.p);if(!pl)return;pl.items.push({ex:d.id,sets:3,reps:10,rest:90});V.modal=null;save();render();toast(`נוסף: ${ex(d.id).name}`)},
 pkFood:d=>{const m=V.modal;if(!m)return;V.aof={m:m.m,c:m.c,f:d.id};V.modal=null;render();const i=app.querySelector(`form[data-m="${m.m}"][data-c="${m.c}"] input[name=amt]`);if(i){i.focus();i.select()}},
 wpOpen:d=>{V.wpOpen=V.wpOpen===d.id?null:d.id;render()},
 mealOpen:d=>{V.mealOpen=V.mealOpen===d.id?null:d.id;render()},
 pOpenE:d=>{V.pOpenE=V.pOpenE===d.id?null:d.id;render()},
 mOpenE:d=>{V.mOpenE=V.mOpenE===d.id?null:d.id;render()},
 mlOpen:d=>{V.mlOpen=V.mlOpen||new Set();V.mlOpen.has(d.id)?V.mlOpen.delete(d.id):V.mlOpen.add(d.id);render()},
 ckOpen:d=>{V.ckOpen=V.ckOpen||new Set();V.ckOpen.has(d.id)?V.ckOpen.delete(d.id):V.ckOpen.add(d.id);render()},
 ckForm:()=>{V.ckForm=!V.ckForm;render()},
 wlOpen:d=>{V.wlOpen=V.wlOpen||new Set();V.wlOpen.has(d.id)?V.wlOpen.delete(d.id):V.wlOpen.add(d.id);render()},
 chNew:()=>{V.modal={k:'chNew'};render()},
 chOpen:d=>{V.modal={k:'chal',id:d.id};chBoard(d.id,true).then(()=>render());render()},
 chJoin:async d=>{const r=await SB.rpc('challenge_join',{p_id:d.id,p_join:true});if(r.error)return toast('לא הצלחנו לצרף');S.chm=(S.chm||[]).concat([{challenge_id:d.id,client_id:ME.id}]);toast('הצטרפת! בהצלחה 💪');V.modal={k:'chal',id:d.id};await chBoard(d.id,true);render()},
 chLeave:async d=>{if(!confirm('לצאת מהאתגר?'))return;const r=await SB.rpc('challenge_join',{p_id:d.id,p_join:false});if(r.error)return toast('שגיאה');S.chm=(S.chm||[]).filter(m=>!(m.challenge_id===d.id&&m.client_id===ME.id));V.modal=null;render()},
 chDel:async d=>{if(!confirm('למחוק את האתגר? הטבלה תימחק לכולם.'))return;const r=await SB.rpc('challenge_delete',{p_id:d.id});if(r.error)return toast('שגיאה');S.chal=(S.chal||[]).filter(x=>x.id!==d.id);V.modal=null;render();toast('האתגר נמחק')},
 vopen:d=>{V.vopen=V.vopen===d.id?null:d.id;render()},
 vEdit:d=>{go({ptab:'ex',edit:d.id,fedit:null});setTimeout(()=>{const el=document.querySelector('form[data-f=saveEx]');if(el)window.scrollTo(0,Math.max(0,el.getBoundingClientRect().top+scrollY-90))},60)},
 covAll:()=>{V.covAll=true;render()},
 impKind:d=>{V.impKind=d.t;render()},
 impPaste:()=>{const t=(V.impTxt||'').trim();if(!t)return toast('הדביקו טבלה קודם');V.imp={sets:[buildImport(V.impKind||'ex',parseTable(t))]};render()},
 impCancel:()=>{V.imp=null;render()},
 impDo:()=>{let n=0;V.imp.sets.forEach(st=>{const bank=st.kind==='ex'?S.pool:S.foods;st.rows.filter(r=>!r.err).forEach(r=>{const ex=bank.find(x=>x.name.trim()===r.name);if(ex)Object.assign(ex,r.item);else bank.push({id:newId(),...r.item});n++})});V.imp=null;V.impTxt='';save();go({ptab:'cov'});toast(`יובאו ${n} שורות. כך נראה הכיסוי עכשיו`)},
 copyBank:d=>{try{navigator.clipboard.writeText(bankTSV(d.t)).then(()=>toast('הועתק. הדביקו בתא A1 בגיליון'),()=>toast('ההעתקה נחסמה בדפדפן'))}catch(e){toast('ההעתקה נחסמה בדפדפן')}},
 gen:()=>{const c=curC();c.draft=genDraft(c);save();render();toast('הטיוטה נוצרה')},
 regen:()=>ask('ליצור את הטיוטה מחדש? שינויים שעשיתם בה יימחקו.',()=>{const c=curC(),o=c.draft&&c.draft.calc&&c.draft.calc.manual?c.draft.calc.kcal:null;c.draft=genDraft(c);if(o)rebuildNut(c,o)},'כן, ליצור מחדש'),
 draftKcalAuto:()=>{const c=curC();rebuildNut(c,null);save();render();toast('חזרה ליעד המחושב. התפריט נבנה מחדש')},
 approve:()=>{const c=curC(),ed=c.draft&&c.draft.edit;ask(ed?`לשלוח ל${c.name} את התוכנית המעודכנת?`:`לאשר ולשלוח את התוכנית ל${c.name}?`,()=>{const d=c.draft;c.plans=d.plans;c.nutrition=d.nutrition;c.targets=d.calc;c.draft=null;c.approved=Date.now();c.seen=false;if(!ed||V.ctab==='draft')V.ctab=c.waOnly?'profile':'workout';setTimeout(()=>toast(c.waOnly?'התוכנית אושרה. אפשר לשלוח אותה בוואטסאפ מכאן':ed?`התוכנית המעודכנת נשלחה ל${c.name}`:`התוכנית נשלחה ל${c.name}`),50)},'כן, לשלוח')},
 dropEdit:()=>{const c=curC();ask('לבטל את כל השינויים שלא נשלחו? התוכנית תחזור למה שהמתאמן רואה עכשיו.',()=>{c.draft=null;toast('השינויים בוטלו')},'כן, לבטל')},
 seen:()=>{curC().seen=true;render();SB.rpc('mark_seen').then(()=>{})},
 newFood:()=>{const f={id:newId(),name:'',cat:'carb',kcal:0,p:0,c:0,f:0,meals:'bld',tags:[],un:'',unp:'',ug:0};S.foods.unshift(f);V.fnew=f.id;V.fedit=f.id;render();window.scrollTo(0,0)},
 editFood:d=>{V.fedit=d.id;V.fnew=null;render()},
 cancelFood:()=>{if(V.fnew)S.foods=S.foods.filter(f=>f.id!==V.fnew);V.fedit=V.fnew=null;render()},
 delFood:d=>ask('למחוק את המזון מהמאגר?',()=>{S.foods=S.foods.filter(f=>f.id!==d.id);V.fedit=V.fnew=null}),
 back:()=>go({cid:null}),
 ctab:d=>{if(d.t==='log'||d.t==='progress'||d.t==='draft')readFor(V.cid);go({ctab:d.t})},
 feedOpen:d=>{const n=S.notifs.find(x=>x.id===d.id);if(!n)return;readFor(n.cid);go({tab:'clients',cid:n.cid,ctab:n.type==='checkin'?'progress':n.type==='draft'?'draft':n.type==='join'?'profile':'log'})},
 markAll:()=>{S.notifs.forEach(n=>n.read=true);save();render()},
 invite:()=>{V.modal={k:'invite'};render()},
 showInvite:d=>{V.modal={k:'invite',code:d.code};render()},
 closeModal:()=>{V.modal=null;render();if(NEWVER)setTimeout(applyUpdate,300)},
 yes:()=>{const f=V.modal&&V.modal.fn;V.modal=null;f&&f();save();render()},
 copyLink:d=>{try{navigator.clipboard.writeText(linkFor(d.code)).then(()=>toast('הקישור הועתק'),()=>toast('סמנו את הקישור והעתיקו ידנית'))}catch(e){toast('סמנו את הקישור והעתיקו ידנית')}},
 addPlan:()=>{tgtW().plans.push({id:uid(),name:'תוכנית חדשה',items:[]});save();render()},
 delPlan:d=>ask('למחוק את התוכנית?',()=>{const c=tgtW();c.plans=c.plans.filter(p=>p.id!==d.p)}),
 delItem:d=>{plan(tgtW(),d.p).items.splice(+d.i,1);save();render()},
 addMeal:()=>{tgtW().nutrition.push({id:uid(),name:'ארוחה חדשה',cats:{carb:[],protein:[],fat:[]}});save();render()},
 delMealE:d=>ask('למחוק את הארוחה?',()=>{const c=tgtW();c.nutrition=c.nutrition.filter(m=>m.id!==d.m)}),
 delOpt:d=>{tgtW().nutrition.find(m=>m.id===d.m).cats[d.c].splice(+d.i,1);save();render()},
 newEx:()=>{const e={id:newId(),name:'',muscle:'',cue:'',link:'',place:['gym'],eq:'none',pat:'push',lvl:1,stress:[],sec:false};S.pool.unshift(e);V.isNew=e.id;V.edit=e.id;render();window.scrollTo(0,0)},
 editEx:d=>{V.edit=d.id;V.isNew=null;render()},
 cancelEx:()=>{if(V.isNew)S.pool=S.pool.filter(e=>e.id!==V.isNew);V.edit=V.isNew=null;render()},
 delEx:d=>ask('למחוק את התרגיל מהמאגר? הוא יוסר גם מתוכניות קיימות.',()=>{S.pool=S.pool.filter(e=>e.id!==d.id);S.clients.forEach(c=>c.plans.forEach(p=>p.items=p.items.filter(i=>i.ex!==d.id)));V.edit=V.isNew=null}),
 rmVid:d=>{const e=S.pool.find(x=>x.id===d.id);if(e){delete e.vk;save();render()}},
 start:d=>{const c0=curC();if(S.active[c0.id]){V.min=false;render();return toast('יש אימון פעיל. סיימו או בטלו אותו לפני אימון חדש')}V.min=false;V.exOpen=null;V.just=null;const c=curC(),p=plan(c,d.p);S.active[c.id]={plan:p.id,start:Date.now(),mode:'focus',fx:0,entries:p.items.map(it=>({ex:it.ex,sets:Array.from({length:Math.max(1,+it.sets||1)},(_,si)=>({w:(()=>{const w=prevW(c.id,p.id,it.ex,si);return w!==''&&w!=null?w:(+it.kg?String(it.kg):'')})(),r:it.reps,done:false}))}))};save();V.open=null;render();window.scrollTo(0,0);{const r=S.active[c.id],e0=ex(r.entries[0].ex);say('יאללה, מתחילים! תרגיל ראשון: '+sayEx(e0,p.items[0],r.entries[0].sets.length),true);liveSend(r);wakeOn()}},
 vid:d=>{V.open=V.open===d.id?null:d.id;render()},
 setDone:d=>{
  const c=curC(),run=S.active[c.id],p=plan(c,run.plan),en=run.entries[+d.e],s=en.sets[+d.s];
  s.done=!s.done;save();V.just=s.done?d.e+'-'+d.s:null;buzz(s.done?[15,40,15]:8);
  if(s.done){
   const pb=bestOf(c.id,en.ex),earlier=en.sets.filter((x,i)=>i!==+d.s&&x.done&&+x.r>0);
   const isPR=+s.r>0&&pb&&betterSet(s,pb)&&earlier.every(x=>betterSet(s,x));
   en.sets.forEach((x,i)=>{if(i>+d.s&&!x.done&&(x.w===''||x.w==null)&&s.w!=='')x.w=s.w});
   const si=en.sets.findIndex(x=>!x.done);let next=null,sub='',img='',sayN='';
   const setSub=(ee,k)=>{const x=ee.sets[k];return `סט ${k+1} מתוך ${ee.sets.length}${x?` · ${+x.w?x.w+' ק״ג × ':''}${x.r} חזרות`:''}`};
   if(si>=0){const e0=ex(en.ex);next=e0.name;sub=setSub(en,si);img=(!e0.vk&&!e0.link&&e0.anim)||'';sayN=`יאללה! סט ${si+1}`}
   else{const ne=run.entries.findIndex(x=>x.sets.some(y=>!y.done));if(ne>=0){const e1=ex(run.entries[ne].ex),k=run.entries[ne].sets.findIndex(y=>!y.done);next=e1.name;sub=setSub(run.entries[ne],k);img=(!e1.vk&&!e1.link&&e1.anim)||'';sayN='יאללה! התרגיל הבא: '+sayEx(e1,p.items[ne],run.entries[ne].sets.length)}}
   run.fs=null;if(si<0){const ne=run.entries.findIndex(x=>x.sets.some(y=>!y.done));if(ne>=0)run.fx=ne}save();liveSend(run);
   if(next){const rest=Math.max(5,+((p.items[+d.e]||{}).rest)||60);V.rest={end:Date.now()+rest*1000,dur:rest,next,sub,img,say:sayN,tip:TIPS[Math.random()*TIPS.length|0],done:false};if(!isPR)say(si>=0?`מעולה. ${rest} שניות מנוחה`:`תרגיל הושלם! ${rest} שניות מנוחה`,true)}
   else{toast('כל הסטים הושלמו! אפשר לסיים ולשלוח לערן');if(!isPR)say('כל הסטים הושלמו! אלוף. עכשיו סיום ושליחה לערן',true)}
   if(isPR)setTimeout(()=>prBoom(ex(en.ex).name,setShort(s),setShort(pb)),60);
  }else liveSend(run);
  render();
 },
 restAdd:()=>{if(V.rest){V.rest.end+=15000;V.rest.dur+=15}},
 restClose:()=>{V.rest=null;render()},
 runList:()=>{const r=S.active[V.cid];if(r){r.mode='list';save()}render();window.scrollTo(0,0)},
 runFocus:()=>{const r=S.active[V.cid];if(r){r.mode='focus';r.fs=null;save()}render();window.scrollTo(0,0)},
 fx:d=>{const r=S.active[V.cid];if(!r)return;const n=r.entries.length,cur=r.fx>=0?r.fx:0;r.fx=Math.min(n-1,Math.max(0,cur+(+d.v)));r.fs=null;V.open=null;save();render();window.scrollTo(0,0);if(r.fx!==cur){const c=curC(),p=plan(c,r.plan)||{items:[]};say(sayEx(ex(r.entries[r.fx].ex),p.items[r.fx],r.entries[r.fx].sets.length),true)}},
 voiceT:()=>{VOICE.on=!VOICE.on;try{localStorage.setItem('etp-voice',VOICE.on?'1':'0')}catch(e){}if(VOICE.on){heVoice();if(VOICE.none)toast('אין קול בעברית בטלפון הזה. אפשר להוסיף בהגדרות ← נגישות ← תוכן מוקרא');else say('המאמן הקולי פועל',true)}else try{speechSynthesis.cancel()}catch(e){}render()},
 liveCheer:async d=>{buzz(12);const r=await SB.rpc('live_cheer',{p_client:d.id,p_emoji:d.e});if(r.error)return toast('לא נשלח. נסו שוב');const c=S.clients.find(x=>x.id===d.id);toast(`${d.e==='יאללה'?'יאללה!':d.e} נשלח ל${c?first(c.name):'מתאמן'}`)},
 story:()=>storyShare(),
 fset:d=>{const r=S.active[V.cid];if(!r)return;r.fs=+d.i<0?null:+d.i;save();render()},
 fstep:d=>{const r=S.active[V.cid];if(!r)return;const st=r.entries[+d.e].sets[+d.s];const v=Math.max(0,Math.round(((+st[d.k]||0)+(+d.v))*10)/10);st[d.k]=v;save();render()},
 finish:()=>{
  const c=curC(),run=S.active[c.id],p=plan(c,run.plan)||{name:'אימון'};
  const entries=run.entries.map(e=>({ex:e.ex,sets:e.sets.filter(s=>s.done).map(s=>({w:s.w,r:s.r}))}));
  const n=entries.reduce((a,e)=>a+e.sets.length,0),tot=run.entries.reduce((a,e)=>a+e.sets.length,0);
  if(!n)return toast('עדיין לא סימנת אף סט כבוצע');
  const prs=entries.map(e=>{const nb=topSet(e.sets);if(!nb)return null;const ob=bestOf(c.id,e.ex);return (!ob||e1rm(nb)>e1rm(ob)+0.01||(!+nb.w&&!+ob.w&&+nb.r>+ob.r))&&ob?{name:ex(e.ex).name,set:nb}:null}).filter(Boolean);
  const l={id:newId(),cid:c.id,plan:run.plan,planName:p.name,start:run.start,end:Date.now(),entries};
  S.wlogs.push(l);put('workout_logs',{id:l.id,client_id:c.id,plan_id:l.plan,plan_name:l.planName,started_at:new Date(l.start).toISOString(),ended_at:new Date(l.end).toISOString(),entries});notify(c.id,'workout',l.id,`${c.name} · סיום אימון: ${p.name} (${n}/${tot} סטים)${prs.length?` · ${prs.length===1?'שיא אישי חדש':prs.length+' שיאים אישיים חדשים'} 🏆`:''}`);
  const vol=Math.round(entries.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+(+x.w||0)*(+x.r||0),0),0));
  V.sum={lid:l.id,name:p.name,min:Math.max(1,Math.round(runSecs(run)/60)),sets:n,vol,prs};V.min=false;
  liveSend(run,true);wakeOff();V.sum.at=l.end;V.sum.prsN=prs.length;delete S.active[c.id];V.rest=null;V.exOpen=null;save();render();window.scrollTo(0,0);cheer('האימון נשלח לערן');say('כל הכבוד! האימון נשלח לערן',true);
 },
 cancelRun:()=>ask('לבטל את האימון? הסטים שסומנו לא יישמרו.',()=>{liveSend(S.active[V.cid],true);wakeOff();delete S.active[V.cid];V.rest=null;V.min=false},'כן, לבטל'),
 pauseRun:()=>{const r=S.active[V.cid];if(!r)return;if(r.pausedAt){r.pausedMs=(r.pausedMs||0)+(Date.now()-r.pausedAt);r.pausedAt=null}else{r.pausedAt=Date.now();V.rest=null}save();render()},
 minRun:()=>{V.min=true;V.rest=null;V.tab='home';render();window.scrollTo(0,0)},
 openRun:()=>{V.min=false;V.modal=null;render();window.scrollTo(0,0)},
 runFinishThen:d=>{V.modal=null;const before=!!S.active[V.cid];A.finish();if(before&&!S.active[V.cid]&&d.then==='logout')doLogout()},
 runCancelThen:d=>{liveSend(S.active[V.cid],true);wakeOff();delete S.active[V.cid];V.rest=null;V.min=false;V.modal=null;save();if(d.then==='logout')doLogout();else{render();toast('האימון בוטל')}},
 pick:d=>{const c=curC(),m=c.nutrition.find(x=>x.id===d.m),o=optText(m.cats[d.c][+d.i]),dr=draft(c.id,m.id),a=dr.picks[d.c];buzz(8);const i=a.indexOf(o),n=pickLim(m,d.c);if(i>=0)a.splice(i,1);else{a.push(o);if(n)while(a.length>n)a.shift()}save();render()},
 pushOn:()=>enablePush(),
 reactOpen:d=>{V.modal={k:'react',id:d.id};render()},
 react:d=>{const m=V.modal;if(m&&m.k==='react')setReact(m.id,d.e)},
 editMsg:()=>{const m=V.modal,msg=m&&S.msgs.find(x=>x.id===m.id);if(!msg)return;V.modal=null;V.reply=null;V.medit=msg.id;setDraft(msg.cid,msg.body);V.msgDraft=msg.body;render();const t=document.getElementById('msgtxt');if(t){t.value=msg.body;t.focus();t.style.height='auto';t.style.height=Math.min(140,t.scrollHeight)+'px';const sm=document.getElementById('sendmic');if(sm)sm.classList.add('has')}},
 editX:()=>{const cid=chatCid();V.medit=null;setDraft(cid,'');V.msgDraft='';render()},
 delMsg:()=>{const m=V.modal,id=m&&m.id;V.modal=null;ask('למחוק את ההודעה לכולם?',async()=>{const msg=S.msgs.find(x=>x.id===id);if(!msg)return;const bak={...msg};Object.assign(msg,{del:true,body:'',ref:null,re:{}});if(VP.id===id&&VP.a){VP.a.pause();VP.id=null}render();
  const r=await SB.rpc('delete_msg',{p_id:id});if(r.error){console.error(r.error);Object.assign(msg,bak);render();return toast('לא הצלחנו למחוק. נסו שוב')}
  Object.assign(msg,{audio:'',media:'',mk:''});const f=r.data||{};if(f.audio)SB.storage.from('voice').remove([f.audio]).then(()=>{},()=>{});if(f.media)SB.storage.from('chat').remove([f.media,vthumb(f.media)]).then(()=>{},()=>{});render()},'כן, למחוק')},
 copyMsg:()=>{const m=V.modal,msg=m&&S.msgs.find(x=>x.id===m.id);if(!msg)return;(navigator.clipboard?navigator.clipboard.writeText(msg.body):Promise.reject()).then(()=>toast('הטקסט הועתק'),()=>toast('לא הצלחנו להעתיק'));V.modal=null;render()},
 myProfile:()=>{V.modal={k:'me'};render()},
 rmAvatar:()=>ask('להסיר את תמונת הפרופיל?',async()=>{const old=ME.avatar;const r=await SB.rpc('set_avatar',{p_path:null});if(r.error)return toast('לא הצלחנו להסיר. נסו שוב');ME.avatar='';if(S.people[ME.id])S.people[ME.id].avatar=null;if(old)SB.storage.from('avatars').remove([old]).then(()=>{},()=>{});render()},'הסרה'),
 doUpdate:async()=>{try{if(ME&&ME.role==='trainer')await sync()}catch(e){}save();location.reload()},
 delMeal:d=>{const c=curC(),m=c&&c.nutrition.find(x=>x.id===d.m);if(!m)return;
  ask(`למחוק את הדיווח על ${m.name} מהיום? הוא יימחק גם אצל ערן, כולל התמונה.`,async()=>{
   const logs=S.mlogs.filter(l=>l.cid===c.id&&l.meal===m.id&&l.date===today()),ids=logs.map(l=>l.id);if(!ids.length)return;
   await flush();
   const r=await SB.rpc('delete_meal_logs',{p_ids:ids});if(r.error){console.error(r.error);return toast('לא הצלחנו למחוק. בדקו את החיבור ונסו שוב')}
   const paths=(r.data||[]).filter(Boolean);if(paths.length)SB.storage.from('photos').remove(paths).then(()=>{},()=>{});
   S.mlogs=S.mlogs.filter(l=>!ids.includes(l.id));const dr=draft(c.id,m.id);dr.photoSent='';save();render();toast('הדיווח נמחק');
  },'מחיקה')},
 viewMeal:d=>{const l=S.mlogs.find(x=>x.id===d.id);if(!l||!l.photos.length)return;const list=l.photos.map((k,i)=>({key:k,label:`${l.mealName}${l.photos.length>1?` · ${i+1}/${l.photos.length}`:''}`,date:l.date,pos:'meal',w:''}));V.modal={k:'photo',list,i:Math.min(+d.i||0,list.length-1)};render()},
 viewPh:d=>{const c=curC();if(!c)return;const list=phList(c.id);let i=list.findIndex(x=>x.key===d.k);if(i<0){list.unshift({key:d.k,label:'תמונה',date:today(),pos:'photo',w:''});i=0}V.modal={k:'photo',list,i};render()},
 phNav:d=>{const m=V.modal;if(!m||m.k!=='photo')return;m.i=Math.min(m.list.length-1,Math.max(0,m.i+(+d.v)));render()},
 dlPh:()=>{const m=V.modal;if(m&&m.k==='photo'){const c=curC();dlPhoto(m.list[m.i],c&&c.name)}},
 prOpen:d=>{V.prOpen=V.prOpen===d.id?null:d.id;render()},
 openChat:d=>{V.cid=null;V.tab='chat';V.chat=d.id;V.chatN=CHAT_PAGE;V.msgDraft='';V.medit=null;openUnread(d.id);render()},
 chatBack:()=>{V.chat=null;V.msgDraft='';V.medit=null;V.unr=null;render();window.scrollTo(0,0)},
 skTo:d=>{V.hmOpen=d.id==='sk-water'?'water':d.id==='sk-act'?'act':V.hmOpen;render();const el=document.getElementById(d.id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},
 waterAdd:d=>{const c=curC(),w=waterOn(c),n=Math.max(0,Math.min(15000,w+(+d.v)));if(n===w)return;buzz(8);const g=waterGoal(c);saveAct(c,{water:n});if(w<g&&n>=g)cheer('עמדת ביעד המים 💧')},
 waterSet:d=>{const c=curC(),w=waterOn(c),n=Math.max(0,Math.min(15000,+d.v));buzz(8);saveAct(c,{water:n});const g=waterGoal(c);if(w<g&&n>=g)cheer('עמדת ביעד המים 💧')},
 foodAdd:()=>{closeScanner();V.modal={k:'food',step:'find',q:'',bank:false};render();setTimeout(()=>{const i=document.getElementById('fq');if(i)i.focus()},60)},
 foodScan:()=>{if(!V.modal||V.modal.k!=='food')V.modal={k:'food',step:'find',q:'',bank:false};render();openScanner(onScan)},
 bankScan:()=>{V.modal={k:'food',step:'find',q:'',bank:true};openScanner(onScan)},
 foodNew:()=>{const m=V.modal;Object.assign(m,{step:'new',code:'',pre:{name:m.q||''},note:''});render()},
 foodBack:()=>{const m=V.modal;if(!m)return;m.step=m.step==='new'&&m.key?'amount':'find';m.note='';render()},
 foodPick:d=>{const m=V.modal;Object.assign(m,{step:'amount',key:d.k,qty:null,unit:null});render()},
 foodUnit:d=>{const m=V.modal,x=itemBy(m.key);const q=+(document.getElementById('fqty')||{}).value||0;if(x&&x.sg){m.qty=d.u==='g'&&m.unit!=='g'?r1(q*x.sg):d.u==='sv'&&m.unit==='g'?r1(q/x.sg):q}m.meal=(document.getElementById('fmeal')||{}).value;m.unit=d.u;render()},
 foodFix:()=>{const m=V.modal,x=itemBy(m.key);if(!x)return;Object.assign(m,{step:'new',code:'',pre:{id:x.pid,name:x.name,brand:x.brand,kcal:x.kcal,p:x.p,c:x.c,f:x.f,sg:x.sg,sn:x.sn,barcode:x.barcode},note:''});render()},
 foodLog:async()=>{const m=V.modal,c=curC(),x=itemBy(m.key);if(!x||!c)return;const q=+(document.getElementById('fqty')||{}).value;if(!(q>0))return toast('הכניסו כמות');
  const useSv=x.sg&&m.unit!=='g',g=r1(useSv?q*x.sg:q);if(g>5000)return toast('כמות גדולה מדי');const v=per(x,g),meal=(document.getElementById('fmeal')||{}).value||'';
  const l={id:newId(),cid:c.id,date:today(),t:Date.now(),meal,name:x.name+(x.brand&&!x.name.includes(x.brand)?' '+x.brand:''),g,kcal:Math.round(v.kcal),p:r1(v.p),c:r1(v.c),f:r1(v.f),pid:x.pid||null,barcode:x.barcode||''};
  S.flogs=(S.flogs||[]).concat([l]);put('food_logs',{id:l.id,client_id:c.id,day:l.date,meal,name:l.name,grams:g,kcal:l.kcal,p:l.p,c:l.c,f:l.f,product_id:l.pid,barcode:l.barcode||null});
  notify(c.id,'food',l.id,`${c.name} · מחוץ לתפריט: ${l.name} ${g} ג׳ (${nf(l.kcal)} קק״ל)${meal?` · ${meal}`:''}`);
  V.modal=null;save();render();toast(`נוסף: ${l.name} · ${nf(l.kcal)} קק״ל`)},
 foodDel:d=>{const c=curC(),l=(S.flogs||[]).find(x=>x.id===d.id);if(!l)return;ask(`למחוק את "${l.name}" מהיום?`,async()=>{await flush();const r=await SB.rpc('delete_food_log',{p_id:l.id});if(r.error){console.error(r.error);return toast('לא הצלחנו למחוק. נסו שוב')}S.flogs=S.flogs.filter(x=>x.id!==l.id);render();toast('נמחק')},'מחיקה')},
 retryMsg:d=>{const m=S.msgs.find(x=>x.id===d.id);if(!m||!m._pl&&!m.failed)return;if(!m._pl)m._pl={};patchMsg(Object.assign(m,{failed:false,pending:true}));deliver(m)},
 sendMsg:()=>{const t=document.getElementById('msgtxt'),body=(t?t.value:'').trim();if(V.medit)return saveEdit(body,t);if(!body&&!V.pend&&!V.chatRef)return;if(t){t.value='';t.style.height=''}V.msgDraft='';postMsg(body)},
 replyTo:()=>{const m=V.modal;if(!m||m.k!=='react')return;V.reply=m.id;V.modal=null;render();const t=document.getElementById('msgtxt');if(t)t.focus()},
 replyX:()=>{V.reply=null;render()},pendX:()=>{if(V.pend)URL.revokeObjectURL(V.pend.url);V.pend=null;render()},refX:()=>{V.chatRef=null;render()},
 vplay:d=>vpPlay(d.id),
 vseek:()=>{},
 vspeed:()=>{VP.rate=VP.rate===1?1.5:VP.rate===1.5?2:1;if(VP.a)VP.a.playbackRate=VP.rate;document.querySelectorAll('.vsp').forEach(x=>x.textContent=VP.rate+'x')},
 toBot:()=>{PIN=true;V.newBelow=0;window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'});setTimeout(()=>{if(inThread()){toBottom();tobotPaint()}},450)},
 playVid:d=>{const m=S.msgs.find(x=>x.id===d.id);if(m&&m.media&&!m.pending)openVid(m)},
 cmpPose:d=>{V.cmpP=d.k;render()},cmpMode:()=>{V.cmpM=(V.cmpM||'slide')==='slide'?'side':'slide';render()},
 exHist:d=>{const c=curC();if(!c)return;V.modal={k:'exh',id:d.id,cid:c.id};render()},
 waNew:()=>{V.modal={k:'waNew'};render()},
 museOpen:()=>{V.newKey=null;V.modal={k:'muse'};render()},
 xReview:()=>{V.modal={k:'xrev'};render()},
 copyTxt:d=>{try{navigator.clipboard.writeText(d.t).then(()=>toast('הועתק'),()=>toast('סמנו והעתיקו ידנית'))}catch(e){toast('סמנו והעתיקו ידנית')}},
 keyNew:async()=>{if(V.busy)return;V.busy=true;render();const r=await SB.rpc('create_api_key',{p_name:'Muse'});V.busy=false;if(r.error){render();return toast(/too many/.test(r.error.message)?'יש כבר 5 מפתחות פעילים. בטלו אחד קודם':'לא הצלחנו ליצור מפתח')}V.newKey=r.data.key;const k=await SB.from('api_keys').select('id,name,prefix,created_at,last_used_at,revoked_at').order('created_at');if(!k.error)S.keys=k.data;render()},
 keyRevoke:d=>ask('לבטל את המפתח? Muse יפסיק לרשום דיווחים עד שתחברו מפתח חדש.',async()=>{const r=await SB.rpc('revoke_api_key',{p_id:d.id});if(r.error)return toast('לא הצלחנו לבטל');const k=(S.keys||[]).find(x=>x.id===d.id);if(k)k.revoked_at=new Date().toISOString();V.modal={k:'muse'};render();toast('המפתח בוטל')},'כן, לבטל'),
 xUndo:d=>ask('לבטל את הרישום הזה? מה שהוא שינה (משקל, מים, אימון) יחזור למצב הקודם.',async()=>{const r=await SB.rpc('ext_log_undo',{p_id:d.id});if(r.error)return toast('לא הצלחנו לבטל');const x=(S.ext||[]).find(y=>y.id===d.id);if(x)x.status='undone';await refresh();toast('הרישום בוטל')},'כן, לבטל'),
 xOk:async d=>{const r=await SB.rpc('ext_log_approve',{p_id:d.id});if(r.error)return toast('לא הצלחנו לאשר');const x=(S.ext||[]).find(y=>y.id===d.id);if(x)x.status='ok';render();toast('אושר')},
 moreMsgs:()=>{const h=document.documentElement.scrollHeight,y=window.scrollY;V.chatN=(V.chatN||CHAT_PAGE)+CHAT_PAGE;PIN=false;render();window.scrollTo(0,y+document.documentElement.scrollHeight-h)},
 jumpMsg:d=>{let el=document.getElementById('msg-'+d.id);if(!el){const m=S.msgs.find(x=>x.id===d.id);if(m){const all=msgsOf(m.cid),i=all.indexOf(m);V.chatN=Math.max(V.chatN||CHAT_PAGE,all.length-i+5);PIN=false;render();el=document.getElementById('msg-'+d.id)}}if(!el)return toast('ההודעה המקורית לא נמצאה');el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1300)},
 viewChat:d=>{const m=S.msgs.find(x=>x.id===d.id);if(!m)return;const list=msgsOf(m.cid).filter(x=>x.mk==='image'&&x.media&&!x.pending).map(x=>({key:x.media,label:'תמונה מהצ׳אט',date:today(x.t),pos:'chat',w:'',b:'chat'}));let i=list.findIndex(x=>x.key===m.media);if(i<0){list.push({key:m.media,label:'תמונה מהצ׳אט',date:today(m.t),pos:'chat',w:'',b:'chat'});i=list.length-1}V.modal={k:'photo',list,i};render()},
 openRef:d=>{const m=S.msgs.find(x=>x.id===d.id),r=m&&m.ref;if(!r)return;if(ME.role==='trainer'){go({cid:m.cid,ctab:r.k==='checkin'?'progress':'log'})}else go({tab:r.k==='checkin'?'progress':r.k==='meal'?'meals':'home'})},
 ask:d=>askEran(d.k,d.id),
 qrToggle:()=>{const t=document.getElementById('msgtxt');if(t)V.msgDraft=t.value;V.qrOpen=!V.qrOpen;render()},
 hkNew:async()=>{const r=await SB.rpc('create_health_key');if(r.error)return toast('לא הצלחנו ליצור מפתח');V.hkNew=r.data;S.hkeys=(S.hkeys||[]).filter(k=>k.client_id!==ME.id).concat([{client_id:ME.id,prefix:String(r.data).slice(0,9),created_at:new Date().toISOString(),last_used_at:null}]);render()},
 hkOff:async()=>{if(!confirm('לנתק את Apple Health? הנתונים שכבר נשמרו נשארים.'))return;const r=await SB.rpc('revoke_health_key');if(r.error)return toast('שגיאה');S.hkeys=(S.hkeys||[]).filter(k=>k.client_id!==ME.id);V.hkNew=null;render();toast('נותק')},
 callStart:d=>callStart(chatCid(),d.v==='1'),
 crashHome:()=>{V.modal=null;V.chat=null;if(ME&&ME.role==='trainer'){V.scr='t';V.cid=null;V.tab='clients'}else{if(ME&&!['c','noclient'].includes(V.scr))V.scr='c';V.tab='home'}render()},
 waOpenT:()=>{try{localStorage.setItem('etp-waopen',waOpenOn()?'0':'1')}catch(e){}render()},
 waPlan:d=>{const c=cl(d.id);if(!c)return;if(!(c.approved&&c.plans.length))return toast('קודם מאשרים את התוכנית');V.cid=null;V.tab='chat';V.chat=c.id;V.chatN=CHAT_PAGE;V.medit=null;V.reply=null;V.pend=null;V.chatRef=null;postMsg(planText(c))},
 qrSend:d=>{const t=qrList()[+d.i];if(!t)return;V.qrOpen=false;postMsg(t)},
 qrEdit:()=>{V.qrOpen=false;V.modal={k:'qr'};render()},
 qrDel:async d=>{await qrSeed();const x=S.qr[+d.i];if(!x)return;S.qr.splice(+d.i,1);render();const r=await SB.from('quick_replies').delete().eq('id',x.id);if(r.error){toast('לא נשמר. נסו שוב');loadQr()}},
 recStart:()=>recStart(),
recSend:()=>recStop(true),recCancel:()=>recStop(false),
 delAct:d=>{const c=curC(),a=actDay(c.id);if(!a)return;saveAct(c,{items:a.items.filter((x,i)=>i!==+d.i)})},
 rmPhoto:d=>{draft(V.cid,d.m).photos.splice(+d.i||0,1);save();render()},
 sendMeal:async d=>{
  const c=curC(),m=c.nutrition.find(x=>x.id===d.m),dr=draft(c.id,m.id);
  if(!CATS.some(([k])=>dr.picks[k].length)&&!dr.photos.length)return toast('סמנו לפחות אפשרות אחת או צרפו תמונה');
  let path='';
  let paths=[];if(dr.photos.length){toast(dr.photos.length>1?`שולחים ${dr.photos.length} תמונות…`:'שולחים…');try{paths=await Promise.all(dr.photos.map(u=>upPhoto(u,'meal')));path=paths[0]}catch(e){console.error(e);if(paths.length)SB.storage.from('photos').remove(paths).then(()=>{},()=>{});return toast('העלאת התמונות נכשלה. בדקו את החיבור ונסו שוב')}}
  const l={id:newId(),cid:c.id,meal:m.id,mealName:m.name,date:today(),t:Date.now(),picks:JSON.parse(JSON.stringify(dr.picks)),photo:path,photos:paths};{const v=picksMac(m,dr.picks);if(v)l.picks._m=Object.fromEntries(MK.map(q=>[q,Math.round(v[q])]))}
  S.mlogs.push(l);put('meal_logs',{id:l.id,client_id:c.id,meal_id:l.meal,meal_name:l.mealName,day:l.date,picks:l.picks,photo_path:path||null,photo_paths:paths});notify(c.id,'meal',l.id,`${c.name} · דיווח ארוחה: ${m.name}${paths.length>1?` (עם ${paths.length} תמונות)`:paths.length?' (עם תמונה)':''}`);
  dr.photoSent=photoSig(dr.photos);{const c2=curC(),nx=c2&&c2.nutrition.find(x=>!S.mlogs.some(l=>l.cid===c2.id&&l.meal===x.id&&l.date===today()));V.mealOpen=nx?nx.id:null}save();render();cheer('הארוחה נשלחה לערן');
 }
};
function qGo(i){
 const st=[...app.querySelectorAll('.step')],n=st.length;if(i<0||i>=n)return;
 st.forEach((s,j)=>s.hidden=j!==i);
 app.querySelector('#qprev').hidden=i===0;app.querySelector('#qnext').hidden=i===n-1;app.querySelector('#qsend').hidden=i!==n-1;
 app.querySelector('#qbar').style.width=(100*(i+1)/n)+'%';app.querySelector('#qstep').textContent=`שלב ${i+1} מתוך ${n} · ${(QS[i]||{t:'יצירת חשבון'}).t}`;window.scrollTo(0,0);
}
const qCur=()=>[...app.querySelectorAll('.step')].findIndex(s=>!s.hidden);
A.qNext=()=>{const i=qCur();for(const el of app.querySelectorAll('.step')[i].querySelectorAll('input,select,textarea'))if(!el.checkValidity()){el.reportValidity();return}qGo(i+1)};
A.qPrev=()=>qGo(qCur()-1);
function readFor(cid){V.fresh=S.notifs.filter(n=>n.cid===cid&&!n.read).map(n=>n.ref);S.notifs.forEach(n=>{if(n.cid===cid)n.read=true});save()}
function prevW(cid,pid,eid,si){
 const x=lastSet(cid,pid,eid,si);return x?x.w:'';
}
function shrink(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,720/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);res(cv.toDataURL('image/jpeg',.72))};img.onerror=()=>{URL.revokeObjectURL(u);rej()};img.src=u})}

const CH={
 chatFile:(d,el)=>{const f=el.files&&el.files[0];el.value='';pickChatFile(f)},
 avatar:(d,el)=>{const f=el.files&&el.files[0];el.value='';if(f)setAvatar(f)},
 planName:(d,el)=>{plan(tgtW(),d.p).name=el.value.trim()||'תוכנית ללא שם';save()},
 item:(d,el)=>{const it=plan(tgtW(),d.p).items[+d.i],v=String(el.value).trim();if(v===''||isNaN(+v)){el.value=it[d.k];return}it[d.k]=d.k==='rest'?Math.max(0,Math.round(+v)):Math.max(1,Math.round(+v));if(String(el.value)!==String(it[d.k]))el.value=it[d.k];save()},
 itemKg:(d,el)=>{const v=Math.round(Math.max(0,Math.min(500,+el.value||0))*4)/4;const it=plan(tgtW(),d.p).items[+d.i];if(v)it.kg=v;else delete it.kg;save();render()},
 addItem:(d,el)=>{if(!el.value)return;plan(tgt(),d.p).items.push({ex:el.value,sets:3,reps:10,rest:90});save();render()},
 mealPick:(d,el)=>{const m=tgtW().nutrition.find(m=>m.id===d.m);m.pick=Object.assign({},m.pick,{[d.c]:+el.value||0});save();render()},
 mealVeg:(d,el)=>{const m=tgtW().nutrition.find(m=>m.id===d.m);if(el.checked)m.veg=true;else delete m.veg;save();render()},
 mealName:(d,el)=>{tgtW().nutrition.find(m=>m.id===d.m).name=el.value.trim()||'ארוחה';save()},
 ck:(d,el)=>{if(V.ck)V.ck[d.k]=el.value},
 impFile:async(d,el)=>{
  const f=el.files&&el.files[0];if(!f)return;
  try{
   let sets=[];
   if(/\.xlsx$/i.test(f.name)){
    toast('קורא את הקובץ…');const X=await loadXL();const wb=X.read(await f.arrayBuffer());
    wb.SheetNames.forEach(n=>{const kind=/תרגיל/.test(n)?'ex':/מזונ|אוכל/.test(n)?'food':null;if(kind)sets.push(buildImport(kind,X.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:'',raw:false})))});
    if(!sets.length)sets=[buildImport(V.impKind||'ex',X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:'',raw:false}))];
   }else sets=[buildImport(V.impKind||'ex',parseTable(await f.text()))];
   V.imp={sets};render();
  }catch(e){toast('לא הצלחנו לקרוא את הקובץ')}
 },
 cfg:(d,el)=>{S.cfg[d.k]=Math.max(0,+el.value||0);save()},
 aofPick:(d,el)=>{V.aof=el.value?{m:d.m,c:d.c,f:el.value}:null;render();const i=app.querySelector(`form[data-m="${d.m}"][data-c="${d.c}"] input[name=amt]`);if(i){i.focus();i.select()}},
 muscleSel:(d,el)=>{const p=MUSCLE_PAT[el.value],ps=el.form&&el.form.querySelector('select[name=pat]');if(p&&ps)ps.value=p},
 cmp:(d,el)=>{V['cmp'+d.k]=el.value;render()},
 ckPhoto:async(d,el)=>{const f=el.files&&el.files[0];if(!f||!V.ck)return;try{V.ck.ph[d.k]=await shrink(f);render()}catch(e){toast('לא הצלחנו לקרוא את התמונה')}},
 photo:async(d,el)=>{const fs=[...(el.files||[])];el.value='';if(!fs.length)return;const dr=draft(V.cid,d.m),room=MAXPH-dr.photos.length;if(room<=0)return toast(`אפשר עד ${MAXPH} תמונות לארוחה`);let bad=0;for(const f of fs.slice(0,room)){try{dr.photos.push(await shrink(f))}catch(e){bad++}}if(fs.length>room)toast(`נוספו ${room} תמונות. אפשר עד ${MAXPH} לארוחה`);else if(bad)toast('חלק מהתמונות לא נקראו');try{save()}catch(e){}render()}
};
function rebuildNut(c,over){const d=c.draft;if(!d)return;const n=genNut(c,over);d.nutrition=n.nutrition;d.calc=n.calc;d.warn=(d.warnW||[]).concat(n.warn)}
const F={
 draftKcal:(d,fd)=>{const c=curC(),v=Math.round(+fd.get('kcal')||0);if(!(v>=800&&v<=6000))return toast('יעד בין 800 ל-6,000 קק״ל');rebuildNut(c,v);save();render();toast(`היעד עודכן ל-${nf(v)}. התפריט נבנה מחדש`)},
 chNew:async(d,fd)=>{const kind=fd.get('kind')||'steps',title=String(fd.get('title')||'').trim()||({steps:'אתגר צעדים',workouts:'אתגר אימונים',water:'אתגר מים'})[kind],st=fd.get('starts'),en=fd.get('ends'),goal=+fd.get('goal')||null,prize=String(fd.get('prize')||'').trim();
  if(!st||!en||en<st)return toast('תאריך הסיום צריך להיות אחרי ההתחלה');if((new Date(en)-new Date(st))/864e5>92)return toast('עד 3 חודשים לאתגר');
  const r=await SB.rpc('challenge_create',{p_title:title,p_kind:kind,p_starts:st,p_ends:en,p_goal:goal,p_prize:prize||null});if(r.error)return toast('לא הצלחנו לפתוח את האתגר');
  S.chal=(S.chal||[]).concat([{id:r.data,title,kind,starts:st,ends:en,goal,prize:prize||null}]);V.modal={k:'chal',id:r.data};render();toast('האתגר נפתח ונשלחה התראה למתאמנים 🏆')},
 waSave:async(d,fd)=>{const r=await SB.rpc('set_client_wa',{p_client:d.id,p_phone:String(fd.get('phone')||''),p_group:String(fd.get('group')||'')});if(r.error)return toast(/duplicate|unique/i.test(r.error.message)?'המספר כבר שייך למתאמן אחר':/check/i.test(r.error.message)?'המספר לא תקין':'לא הצלחנו לשמור');await refresh();toast('נשמר')},
 waNew:async(d,fd)=>{if(V.busy)return;const q={};QF.forEach(f=>{if(!WA_KEYS.includes(f.k))return;q[f.k]=f.t==='check'?fd.getAll(f.k).join(', '):String(fd.get(f.k)||'').trim()});
  V.busy=true;render();const r=await SB.functions.invoke('wa-client',{body:{questionnaire:q,phone:q.phone,group:String(fd.get('group')||'').trim()}});V.busy=false;
  if(r.error||!r.data||!r.data.id){let m='';try{m=(await r.error.context.json()).error}catch(e){}render();return toast(m&&/belongs/.test(m)?'המספר כבר שייך למתאמן אחר':'לא הצלחנו ליצור את המתאמן'+(m?': '+m:''))}
  V.modal=null;await refresh();autoDrafts();V.cid=r.data.id;V.ctab='draft';render();toast('המתאמן נוצר. התוכנית האוטומטית מחכה לאישור')},
 foodSave:async(d,fd)=>{const m=V.modal;if(!m)return;const num=k=>{const v=String(fd.get(k)||'').trim();return v===''?null:+v};
  const row={name:String(fd.get('name')||'').trim(),brand:String(fd.get('brand')||'').trim(),kcal:num('kcal'),p:num('p')??0,c:num('c')??0,f:num('f')??0,serving_g:num('sg'),serving_name:String(fd.get('sn')||'').trim()};
  if(!row.name||row.kcal==null||!(row.kcal>=0&&row.kcal<=950)||[row.p,row.c,row.f].some(v=>!(v>=0&&v<=100)))return toast('בדקו את הערכים: קק״ל עד 950, חלבון/פחמימה/שומן עד 100 ל-100 גרם');
  if(row.p+row.c+row.f>100.5)return toast('חלבון + פחמימה + שומן לא יכולים לעבור 100 גרם ל-100 גרם');
  if(row.serving_g!=null&&!(row.serving_g>=1&&row.serving_g<=3000))row.serving_g=null;
  const id=m.pre&&m.pre.id;let r;
  if(id)r=await SB.from('products').update({...row,updated_at:new Date().toISOString()}).eq('id',id).select().single();
  else{if(m.pre&&OFFIMG.test(m.pre.img||''))row.image_url=m.pre.img;row.barcode=m.code||null;row.source=m.note&&/פתוח/.test(m.note)?'off':'user';r=await SB.from('products').insert(row).select().single();
   if(r.error&&r.error.code==='23505'&&row.barcode)r=await SB.from('products').select('*').eq('barcode',row.barcode).single()}
  if(r.error||!r.data){console.error(r.error);return toast('לא נשמר. בדקו את החיבור ונסו שוב')}
  const p=mapP(r.data);S.products=(S.products||[]).filter(x=>x.id!==p.id).concat([p]);
  if(m.bank){return bankFromScan(m.code,{item:prodItem(p)})}
  Object.assign(m,{step:'amount',key:'p:'+p.id,qty:null,unit:null,note:''});render();toast(id?'הערכים תוקנו':'המוצר נשמר')},
 waterGoal:(d,fd)=>{const c=curC(),v=String(fd.get('l')||'').trim();let ml=0;if(v){ml=Math.round(+v*4)*250;if(!(ml>=500&&ml<=8000))return toast('יעד בין 0.5 ל-8 ליטר')}c.waterGoal=ml;save();render();toast(ml?`יעד המים עודכן ל-${lit(ml)} ל׳`:'היעד חזר לאוטומטי לפי משקל')},
 qrAdd:async(d,fd)=>{const t=String(fd.get('t')||'').trim();if(!t)return;await qrSeed();const row={id:newId(),body:t,pos:(S.qr||[]).length};S.qr=(S.qr||[]).concat([row]);render();const r=await SB.from('quick_replies').insert(row);if(r.error){toast('לא נשמר. נסו שוב');loadQr()}},
 prefs:(d,fd)=>{const c=curC(),row={client_id:c.id,weigh_day:+fd.get('weigh_day'),weigh_hour:+fd.get('weigh_hour'),workout_days:fd.getAll('wd').map(Number),workout_hour:+fd.get('workout_hour'),meal_hour:+fd.get('meal_hour'),on_weigh:fd.get('on_weigh')==='1',on_workout:fd.get('on_workout')==='1',on_meal:fd.get('on_meal')==='1',on_weekly:fd.get('on_weekly')==='1',updated_at:new Date().toISOString()};
  S.prefs=S.prefs.filter(x=>x.client_id!==c.id).concat([row]);put('client_prefs',row,'client_id');save();render();cheer('התזכורות נשמרו')},
 steps:(d,fd)=>{const c=curC(),n=Math.round(+fd.get('steps')||0);if(n<0||n>100000)return toast('מספר צעדים לא תקין');saveAct(c,{steps:n});toast('הצעדים עודכנו')},
 addAct:(d,fd)=>{const c=curC(),k=String(fd.get('k')),min=Math.round(+fd.get('min')||0);if(!ACTS[k]||min<1||min>600)return toast('בחרו פעילות ומספר דקות');const a=actDay(c.id)||{items:[]};saveAct(c,{items:[...a.items,{k,min}]});cheer('הפעילות נוספה')},
 inviteCreate:(d,fd)=>{const code=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');S.invites.push({code,name:String(fd.get('name')||'').trim(),t:Date.now(),used:false});save();V.modal={k:'invite',code};render()},
 addOpt:(d,fd)=>{const food=foodById(String(fd.get('f')||''));const a=+fd.get('amt');if(!food)return toast('בחרו מזון מהמאגר');if(!(a>0))return toast('הזינו כמות');const g=food.ug?a*food.ug:a;tgtW().nutrition.find(m=>m.id===d.m).cats[d.c].push({f:food.id,g,t:amountText(food,g)});V.aof=null;save();render()},
 join:async(d,fd)=>{
  if(V.busy)return;
  const st=[...app.querySelectorAll('.step')];
  for(let i=0;i<st.length;i++)for(const el of st[i].querySelectorAll('input,select,textarea'))if(!el.checkValidity()){qGo(i);el.reportValidity();return}
  const q={};QF.forEach(f=>q[f.k]=f.t==='check'?fd.getAll(f.k).join(', '):String(fd.get(f.k)||'').trim());
  V.busy=true;render();qGo(st.length-1);
  try{
   if(!V.hasSession){
    if(fd.get('pw')!==fd.get('pw2')){V.busy=false;render();qGo(st.length-1);return toast('הסיסמאות לא זהות')}
    const r=await SB.auth.signUp({email:q.email,password:String(fd.get('pw')),options:{data:{name:q.name}}});
    if(r.error)throw {msg:/registered|exists/i.test(r.error.message)?'האימייל הזה כבר רשום. היכנסו עם הסיסמה ואז פתחו שוב את הקישור':'ההרשמה נכשלה: '+r.error.message};
    if(!r.data.session)throw {msg:'נשלח אליכם מייל לאישור. אשרו אותו, היכנסו ופתחו שוב את הקישור'};
   }
   const x=await SB.rpc('redeem_invite',{p_code:V.code,p_questionnaire:q});
   if(x.error)throw {msg:'הקישור אינו בתוקף. בקשו מערן קישור חדש'};
   history.replaceState(null,'',location.pathname);
   V.busy=false;await boot();toast('ברוכים הבאים! ערן קיבל את השאלון');
  }catch(e){console.error(e);V.busy=false;render();qGo(st.length-1);toast(e.msg||'משהו השתבש. נסו שוב')}
 },
 login:async(d,fd)=>{
  V.busy=true;render();
  const r=await SB.auth.signInWithPassword({email:String(fd.get('email')).trim(),password:String(fd.get('pw'))});
  V.busy=false;if(r.error){render();return toast('האימייל או הסיסמה שגויים')}
  await boot();
 },
 newpw:async(d,fd)=>{const r=await SB.auth.updateUser({password:String(fd.get('pw'))});if(r.error)return toast('לא הצלחנו לשמור את הסיסמה');toast('הסיסמה עודכנה');await boot()},
 saveFood:(d,fd)=>{
  const f=S.foods.find(x=>x.id===d.id);if(!f)return;
  f.name=String(fd.get('name')).trim();if(!f.name)return toast('חסר שם');
  f.cat=fd.get('cat');['kcal','p','c','f'].forEach(k=>f[k]=Math.max(0,+fd.get(k)||0));
  f.un=String(fd.get('un')||'').trim();f.unp=String(fd.get('unp')||'').trim()||f.un;f.ug=f.un?Math.max(0,+fd.get('ug')||0):0;if(!f.ug)f.un=f.unp='';
  f.meals=fd.getAll('meals').join('');f.tags=fd.getAll('tags');f.core=fd.get('core')==='1';
  if(!f.meals)return toast('בחרו לפחות ארוחה אחת');
  V.fedit=V.fnew=null;save();render();toast('המזון נשמר');
 },
 saveEx:async(d,fd)=>{
  const e=S.pool.find(x=>x.id===d.id);if(!e)return;
  const name=String(fd.get('name')||'').trim().replace(/\s+/g,' ');
  if(!name)return toast('חסר שם לתרגיל');
  if(S.pool.some(x=>x.id!==e.id&&x.name.trim()===name))return toast('כבר יש תרגיל בשם הזה במאגר');
  const muscle=String(fd.get('muscle')||'');if(!MUSCLES.includes(muscle))return toast('בחרו שריר עיקרי');
  const place=fd.getAll('place');if(!place.length)return toast('בחרו לפחות מקום אחד');
  const link=String(fd.get('link')||'').trim();if(link&&!/^https:\/\/\S+$/i.test(link))return toast('הקישור לסרטון צריך להתחיל ב-https://');
  Object.assign(e,{name,muscle,place,cue:String(fd.get('cue')||'').trim(),eq:fd.get('eq'),pat:fd.get('pat'),lvl:+fd.get('lvl'),sec:fd.get('sec')==='1',stress:fd.getAll('stress'),link,core:fd.get('core')==='1'});
  const file=fd.get('file');
  if(file&&file.size){
   if(file.size>50*1024*1024)return toast('הסרטון גדול מ-50MB. קצרו אותו או השתמשו בקישור ליוטיוב');
   toast('מעלה את הסרטון…');const ext=(file.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'')||'mp4';
   const path=`${e.id}/${newId()}.${ext}`;const up=await SB.storage.from('videos').upload(path,file,{contentType:file.type||'video/mp4'});
   if(up.error){console.error(up.error);return toast('העלאת הסרטון נכשלה')}
   VURL[path]=URL.createObjectURL(file);e.vk=path;
  }
  V.edit=V.isNew=null;save();render();toast('התרגיל נשמר');
 }
};

app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a!=='vplay')unlock();const f=A[b.dataset.a];if(f){e.preventDefault();f(b.dataset,b)}});
app.addEventListener('change',e=>{const el=e.target,f=CH[el.dataset.ch];if(f)f(el.dataset,el)});
app.addEventListener('input',e=>{const el=e.target;if(el.id==='slr'){V.cmpX=+el.value;const b=document.getElementById('slcmp');if(b)b.style.setProperty('--x',el.value+'%');return}if(el.id==='fq'&&V.modal&&V.modal.k==='food'){V.modal.q=el.value;remoteFind(el.value);const box=document.getElementById('fres'),res=findFood(el.value);if(box)box.innerHTML=el.value.trim()?(res.length?res.map(itemRow).join(''):`<p class="mut">לא מצאנו "${esc(el.value)}". אפשר לסרוק את הברקוד או להוסיף מזון חדש.</p>`):'<p class="mut">חפשו מזון שכבר נשמר, סרקו ברקוד, או הוסיפו מזון חדש עם הערכים מהתווית.</p>';return}
 if(el.id==='fqty'&&V.modal&&V.modal.k==='food'){const m=V.modal,x=itemBy(m.key),q=+el.value||0;m.qty=el.value===''?'':q;if(!x)return;const g=x.sg&&m.unit!=='g'?q*x.sg:q,o=document.getElementById('fsum');if(o)o.innerHTML=`${r1(g)} ג׳ · <b>${macTxt(per(x,g))}</b>`;return}
 if(el.id==='fmeal'&&V.modal){V.modal.meal=el.value;return}
 if(el.id==='imptxt'){V.impTxt=el.value;return}if(el.id==='psrch'){filterPool(el.value);return}if(el.id==='pksrch'){filterPick(el.value);return}if(el.id==='msgtxt'){V.msgDraft=el.value;if(el.value.trim())typedNow();setDraft(chatCid(),el.value);el.style.height='auto';el.style.height=Math.min(140,el.scrollHeight)+'px';const sm=document.getElementById('sendmic');if(sm)sm.classList.toggle('has',!!el.value.trim()||!!V.pend||!!V.chatRef);pinNow();return}if(!el.dataset.in)return;const run=S.active[V.cid];if(!run)return;const s=run.entries[+el.dataset.e].sets[+el.dataset.s];s[el.dataset.in]=el.value===''?'':+el.value;save()});
app.addEventListener('submit',e=>{const f=F[e.target.dataset.f];if(f){e.preventDefault();f(e.target.dataset,new FormData(e.target),e.target)}});
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#join-'))boot()});

setInterval(()=>{
 const r=V.rest;
 if(r&&!r.done){const left=Math.max(0,Math.ceil((r.end-Date.now())/1000));const n=document.getElementById('rest-n'),g=document.getElementById('rest-r');if(n)n.textContent=mmss(left);if(g)g.setAttribute('stroke-dashoffset',RC*(1-Math.max(0,r.end-Date.now())/(r.dur*1000)));if(r.said!==left){r.said=left;if(left===10&&r.dur>15)say('עוד עשר שניות');else if(left>=1&&left<=3)say(['','אחת','שתיים','שלוש'][left],true)}if(left<=0){r.done=true;beep();buzz([60,40,60]);say(r.say||'יאללה!',true);render()}}
 if(ME&&ME.role==='client'){const run=S.active[ME.id];if(run&&!run.pausedAt&&!V.min)wakeOn();else if(WL)wakeOff();if(run&&Date.now()-liveT>240000)liveSend(run)}
 if(V.scr==='c'){const run=S.active[V.cid];if(run)for(const id of ['elapsed','elapsed2']){const el=document.getElementById(id);if(el)el.textContent=mmss(runSecs(run))}}
},250);

/* ---------- start ---------- */
function autoDrafts(){let n=0;S.clients.forEach(c=>{if(!c.draft&&!c.plans.length&&!c.approved){c.draft=genDraft(c);n++}});if(n)save()}
const typing=()=>{const a=document.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&app.contains(a)};
let refreshing=false;
/* ---- new app version: pick it up without logging out ---- */
const BUILD=document.querySelector('script[type=module][src*="/assets/index-"]')?.getAttribute('src')||'';
let NEWVER=false,verAt=0;
// the chat box doesn't block updates: its draft is saved and comes back after the reload
const typingForm=()=>{const a=document.activeElement;return typing()&&!(a&&a.id==='msgtxt')};
const safeToReload=()=>!typingForm()&&!S.msgs.some(m=>m.pending)&&!V.modal&&!REC&&!V.busy&&!V.rest&&!(V.scr==='c'&&S.active[V.cid]&&!V.min);
async function checkVersion(force){
 if(!BUILD||NEWVER||(!force&&Date.now()-verAt<60000))return;verAt=Date.now();
 try{const h=await (await fetch('/?ver='+Date.now(),{cache:'no-store'})).text(),m=h.match(/\/assets\/index-[\w-]+\.js/);if(m&&m[0]!==BUILD){NEWVER=true;applyUpdate()}}catch(e){}
}
async function applyUpdate(){
 if(!NEWVER)return;
 if(safeToReload()){try{if(ME&&ME.role==='trainer')await sync()}catch(e){}const t=document.getElementById('msgtxt');if(t&&ME)setDraft(chatCid(),t.value);save();location.reload();return}
 render();
}
const updBar=()=>NEWVER?`<button class="updbar" data-a="doUpdate">${ic('download',16)} גרסה חדשה של האפליקציה מוכנה · לחצו לעדכון</button>`:'';
async function refresh(){
 if(!ME||refreshing)return;refreshing=true;
 try{if(ME.role==='trainer')await sync();await loadActivity();cacheSave();if(ME.role==='trainer'){autoDrafts();if(!dirty())snapshot()}else flush();if(!typing()&&!V.modal)render()}
 catch(e){console.error(e)}finally{refreshing=false}
}
let chan=null;
let xT=null;
function subscribe(){
 if(chan)return;
 chan=SB.channel('live-'+ME.id);
 chan.on('postgres_changes',{event:'INSERT',schema:'public',table:'calls'},p=>callIncoming(p.new));
 chan.on('postgres_changes',{event:'*',schema:'public',table:'live_runs'},p=>{const r=p.new;if(!r||!r.client_id||ME.role!=='trainer')return;S.live=(S.live||[]).filter(x=>x.client_id!==r.client_id).concat([r]);if(V.tab==='clients'&&!V.modal){clearTimeout(hT);hT=setTimeout(()=>{if(!document.querySelector('input:focus,textarea:focus'))render()},400)}});
 chan.on('postgres_changes',{event:'INSERT',schema:'public',table:'live_cheers'},p=>{const r=p.new;if(r&&ME.role==='client'&&r.client_id===ME.id&&S.active[ME.id]&&Date.now()-new Date(r.created_at).getTime()<60000)showCheer(r.emoji)});
 chan.on('postgres_changes',{event:'*',schema:'public',table:'challenges'},p=>{const r=p.new;if(p.eventType==='DELETE'){S.chal=(S.chal||[]).filter(x=>x.id!==(p.old||{}).id)}else if(r&&r.id){S.chal=(S.chal||[]).filter(x=>x.id!==r.id).concat([r])}clearTimeout(hT);hT=setTimeout(()=>{if(!document.querySelector('input:focus,textarea:focus'))render()},600)});
 chan.on('postgres_changes',{event:'*',schema:'public',table:'challenge_members'},p=>{const r=p.new&&p.new.challenge_id?p.new:p.old;if(!r)return;if(p.eventType==='DELETE')S.chm=(S.chm||[]).filter(m=>!(m.challenge_id===r.challenge_id&&m.client_id===r.client_id));else if(!chMine(r.challenge_id,r.client_id))S.chm=(S.chm||[]).concat([r]);if(V.board)delete V.board[r.challenge_id];clearTimeout(hT);hT=setTimeout(()=>{if(!document.querySelector('input:focus,textarea:focus'))render()},600)});
 chan.on('postgres_changes',{event:'UPDATE',schema:'public',table:'calls'},p=>{const r=p.new;if(CALL&&r&&r.id===CALL.id&&r.status==='active'&&CALL.dir==='in'&&CALL.st==='ring')return callClose('נענתה במכשיר אחר');if(CALL&&r&&r.id===CALL.id&&!['ringing','active'].includes(r.status)&&CALL.st!=='end')callClose(r.status==='declined'?'השיחה נדחתה':r.status==='busy'?'תפוס':CALL.t0?'השיחה הסתיימה':'השיחה הסתיימה')});
 chan.on('postgres_changes',{event:'*',schema:'public',table:'health_days'},p=>{const r=p.new;if(!r||!r.client_id)return;S.health=S.health||[];const h=mapH(r),i=S.health.findIndex(x=>x.cid===h.cid&&x.date===h.date);if(i<0)S.health.push(h);else S.health[i]=h;const k=hKey(h.cid);if(k)k.last_used_at=r.synced_at;clearTimeout(hT);hT=setTimeout(()=>{if(!document.querySelector('input:focus,textarea:focus'))render()},800)});
 if(ME.role==='trainer'){chan.on('postgres_changes',{event:'*',schema:'public',table:'ext_logs'},p=>{const r=p.new;if(!r||!r.id)return;S.ext=S.ext||[];const x=mapX(r),i=S.ext.findIndex(y=>y.id===x.id);if(i<0)S.ext.push(x);else S.ext[i]=x;clearTimeout(xT);xT=setTimeout(()=>refresh(),1200)})}
 if(ME.role==='trainer')chan.on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications'},p=>{toast(p.new.text);buzz(20);refresh()});
 chan.on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},p=>onMsg(p.new));
 chan.on('postgres_changes',{event:'DELETE',schema:'public',table:'meal_logs'},p=>{const id=p.old&&p.old.id;if(!id)return;S.mlogs=S.mlogs.filter(l=>l.id!==id);if(ME.role==='trainer')S.notifs=S.notifs.filter(n=>n.ref!==id);if(!typing()&&!V.modal)render()});
 chan.on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages'},p=>{const m=S.msgs.find(x=>x.id===p.new.id);if(!m)return;let ch=false,rd=false;if(p.new.read_at&&!m.read){m.read=true;rd=true}if((p.new.wa||'')!==(m.wa||'')){m.wa=p.new.wa||'';rd=true}if(p.new.played_at&&!m.played){m.played=true;const v=document.querySelector(`.vn[data-vn="${m.id}"]`);if(v)v.classList.add('pl')}if(p.new.deleted_at&&!m.del){Object.assign(m,{del:true,body:'',audio:'',media:'',mk:'',ref:null,re:{}});if(VP.id===m.id&&VP.a){VP.a.pause();VP.id=null}ch=true}else if(p.new.edited_at&&(p.new.body||'')!==m.body){m.body=p.new.body||'';m.ed=true;ch=true}if(p.new.reactions&&JSON.stringify(p.new.reactions)!==JSON.stringify(m.re)){const was=Object.keys(m.re||{}).length;m.re=p.new.reactions;ch=true;const o=Object.entries(m.re).find(([u])=>u!==ME.id);if(o&&m.from===ME.id&&Object.keys(m.re).length>=was&&document.hidden===false&&!(V.tab==='chat'))toast(`${o[1]} תגובה להודעה שלך`)}if(ch&&!REC&&!V.modal)render();else if(rd)patchMsg(m);cacheSave()});
 chan.subscribe();
}
async function loadInvite(code){
 V.inv=undefined;render();
 const r=await SB.rpc('invite_info',{p_code:code});
 V.inv=r.data&&r.data[0]?{name:r.data[0].name,valid:r.data[0].valid}:null;render();
}
/* ---- instant start: the last state is kept on the phone (IndexedDB) and shown at once, then synced ---- */
const IDB={db:null,open(){if(this.db)return this.db;this.db=new Promise((res,rej)=>{try{const r=indexedDB.open('etp-cache',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});return this.db},
 async get(k){try{const db=await this.open();return await new Promise(res=>{const t=db.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>res(null)})}catch(e){return null}},
 async set(k,v){try{const db=await this.open();await new Promise(res=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=res})}catch(e){}},
 async del(k){try{const db=await this.open();await new Promise(res=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=res;t.onerror=res})}catch(e){}}};
const CACHE_KEYS=['pool','foods','cfg','clients','invites','wlogs','mlogs','checkins','acts','msgs','prefs','people','notifs','flogs','qr','ext','health','hkeys','chal','chm'];
let cacheT=null;
function cacheSave(){if(!ME)return;clearTimeout(cacheT);cacheT=setTimeout(()=>{const snap={v:1,at:Date.now(),ME,S:{}};CACHE_KEYS.forEach(k=>{if(S[k]!==undefined)snap.S[k]=k==='msgs'?S.msgs.filter(m=>!m.pending&&!m.failed):S[k]});snap.S.products=(S.products||[]).slice(-600);IDB.set('boot-'+ME.id,snap)},800)}
function startView(code){
 if(ME.role==='trainer')V={scr:'t',tab:'clients'};
 else if(cl(ME.id)){V={scr:'c',cid:ME.id,tab:'home'};const r=S.active[ME.id];if(r){V.min=true;if(Date.now()-r.start>3*3600000)V.modal={k:'openRun'}}}
 else V={scr:'noclient'};
 const q=new URLSearchParams(location.search);if((q.get('go')||q.get('call'))&&(V.scr==='t'||V.scr==='c')){render();openGo(q);history.replaceState(null,'',location.pathname)}
}
async function boot(){
 const {data:{session}}=await SB.auth.getSession();
 const h=location.hash.slice(1),code=h.startsWith('join-')?h.slice(5):null;
 if(!session){if(code){V={scr:'join',code,hasSession:false};return loadInvite(code)}V={scr:'login'};return render()}
 // 1) instant: what this phone saw last time
 let fromCache=false;
 if(!code){const c=await IDB.get('boot-'+session.user.id);
  if(c&&c.ME&&c.ME.id===session.user.id&&c.S&&Date.now()-c.at<14*864e5){ME=c.ME;Object.assign(S,c.S);loadLocal();fromCache=true;
   if(ME.role==='trainer')snapshot();startView(code);render()}}
 if(!fromCache){V={scr:'loading'};render()}
 // 2) fresh from the server, quietly when we already show the cached screen
 try{
  const p=must(await SB.from('profiles').select('*').eq('id',session.user.id).single());
  ME={id:p.id,role:p.role,name:p.name,email:session.user.email,avatar:p.avatar||''};
  if(!fromCache)loadLocal();
  await loadBanks();await loadActivity();loadQr();
  if(ME.role==='trainer'){if(!fromCache||!dirty())snapshot();restorePend();autoDrafts();subscribe()}
  else if(cl(ME.id)){flush();subscribe()}
  if(code){if(ME.role!=='trainer'&&!cl(ME.id)){V={scr:'join',code,hasSession:true};return loadInvite(code)}history.replaceState(null,'',location.pathname)}
  if(!fromCache||V.scr==='noclient'||(V.scr==='c'&&!cl(ME.id)))startView(code);
  cacheSave();pushCheck();
 }catch(e){console.error(e);if(fromCache){toast('אין חיבור כרגע. מוצג המידע האחרון שנשמר בטלפון');return}toast('לא הצלחנו לטעון את הנתונים. בדקו את החיבור');V={scr:'login'}}
 if(!typing())render();
}
SB.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){V={scr:'newpw'};render()}});
function commitField(){const el=document.activeElement;if(el&&el.matches&&el.matches('#app input[data-ch], #app textarea[data-ch], #app select[data-ch]'))el.dispatchEvent(new Event('change',{bubbles:true}))}
window.addEventListener('pagehide',()=>{commitField();if(ME&&ME.role==='trainer'){savePend();sync()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){commitField();if(ME&&ME.role==='trainer')savePend();if(tySent||REC){tySent=0;sendSt('idle')}clearTimeout(syncT);sync()}else{if(NEWVER)applyUpdate();else checkVersion(true);refresh();pushCheck()}});
// while open: check for a new version and fresh data every few minutes
setInterval(()=>{if(document.hidden)return;if(NEWVER)applyUpdate();else checkVersion();if(ME&&!typing()&&!V.modal)refresh()},120000);
setTimeout(()=>checkVersion(true),15000);
window.addEventListener('online',()=>{flush();refresh()});
// a media file failed (e.g. link expired while the app sat open): get a new link once and retry
document.addEventListener('error',e=>{const el=e.target;if(!el||!el.dataset||el.dataset.rt)return;
 const k=el.dataset.ak||el.dataset.cv||el.dataset.ck||el.dataset.vk||el.dataset.pk;if(!k)return;
 const c=el.dataset.ak?AURL:(el.dataset.cv||el.dataset.vk)?VURL:IMG;if(/^(blob|data):/.test(c[k]||''))return;
 el.dataset.rt='1';delete SEXP[k];delete c[k];hydrate()},true);
// chat: long-press (or right-click / double-tap) a message to react
let lpT=null,lpXY=null,lastTap={id:null,t:0};
app.addEventListener('pointerdown',e=>{const b=e.target.closest('.bub[data-mid]');if(!b||e.target.closest('audio,button'))return;lpXY=[e.clientX,e.clientY];clearTimeout(lpT);lpT=setTimeout(()=>{lpT=null;buzz(15);V.modal={k:'react',id:b.dataset.mid};render()},450)});
let swB=null;
app.addEventListener('pointermove',e=>{if(lpT&&lpXY&&Math.hypot(e.clientX-lpXY[0],e.clientY-lpXY[1])>10){clearTimeout(lpT);lpT=null}
 if(!lpXY||e.pointerType==='mouse')return;const b=e.target.closest('.bub[data-mid]');const dx=e.clientX-lpXY[0],dy=e.clientY-lpXY[1];
 if(!swB&&b&&dx>14&&Math.abs(dy)<12)swB=b;if(swB){const x=Math.max(0,Math.min(80,dx));swB.style.transform=`translateX(${x}px)`;swB.classList.toggle('swok',x>=60)}});
['pointerup','pointercancel'].forEach(ev=>window.addEventListener(ev,()=>{const b=swB;swB=null;lpXY=null;if(!b)return;const ok=b.classList.contains('swok');b.style.transform='';b.classList.remove('swok');if(ok&&!b.classList.contains('pend')){buzz(12);V.reply=b.dataset.mid;const t=document.getElementById('msgtxt');if(t)V.msgDraft=t.value;render();const t2=document.getElementById('msgtxt');if(t2)t2.focus()}},true));
['pointerup','pointercancel','scroll'].forEach(ev=>window.addEventListener(ev,()=>{clearTimeout(lpT);lpT=null},true));
app.addEventListener('contextmenu',e=>{const b=e.target.closest('.bub[data-mid]');if(!b||e.target.closest('audio'))return;e.preventDefault();clearTimeout(lpT);lpT=null;V.modal={k:'react',id:b.dataset.mid};render()});
app.addEventListener('dblclick',e=>{const b=e.target.closest('.bub[data-mid]');if(!b||e.target.closest('audio,button'))return;e.preventDefault();setReact(b.dataset.mid,'❤️')});
// photo viewer: swipe and keyboard
let phX=null;
document.addEventListener('touchstart',e=>{if(V.modal&&V.modal.k==='photo'&&e.target.closest('#phvimg'))phX=e.touches[0].clientX},{passive:true});
document.addEventListener('touchend',e=>{if(phX==null)return;const dx=e.changedTouches[0].clientX-phX;phX=null;if(Math.abs(dx)>50)A.phNav({v:dx>0?1:-1})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&V.modal&&V.modal.k!=='photo'&&['react','me','qr'].includes(V.modal.k)){V.modal=null;render();return}if(!(V.modal&&V.modal.k==='photo'))return;if(e.key==='Escape'){V.modal=null;render()}else if(e.key==='ArrowLeft')A.phNav({v:1});else if(e.key==='ArrowRight')A.phNav({v:-1})});
boot();
}

