// In-browser stand-in for Supabase, used only by the automated test build.
const K='mock-db';
const load=()=>{try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}};
let D=load()||{users:[],session:null,profiles:[],invites:[],clients:[],exercises:[],foods:[],settings:[{id:1,cfg:{cut:20,bulk:10,prot:2,fat:25}}],workout_logs:[],meal_logs:[],checkins:[],activity_days:[],messages:[],quick_replies:[],products:[],food_logs:[],client_prefs:[],notifications:[],files:{}};
const save=()=>localStorage.setItem(K,JSON.stringify(D));
const uuid=()=>crypto.randomUUID();
const now=()=>new Date().toISOString();
const defaults={products:{created_by:D.session,created_at:now,brand:'',serving_name:'',source:'user'},food_logs:{created_at:now,client_id:D.session},quick_replies:{},messages:{created_at:now,read_at:null,media_path:null,media_kind:null,reply_to:null,ref:null},client_prefs:{},activity_days:{},exercises:{video_path:null,link:'',cue:'',muscle:'',created_at:now},foods:{created_at:now},invites:{created_at:now,used_by:null},workout_logs:{},meal_logs:{created_at:now},checkins:{created_at:now},notifications:{read:false,created_at:now}};
function withDefaults(t,r){const d=defaults[t]||{};const o={id:uuid()};for(const k in d)o[k]=typeof d[k]==='function'?d[k]():d[k];return {...o,...r}}
class Q{
 constructor(t){this.t=t;this.f=[];this.op='select';this.ord=null;this.lim=null;this.one=null}
 select(){return this}
 order(c,o){this.ord=[c,o&&o.ascending===false];return this}
 limit(n){this.lim=n;return this}
 eq(c,v){this.f.push(r=>r[c]===v);return this}
 gte(c,v){this.f.push(r=>String(r[c])>=String(v));return this}
 lte(c,v){this.f.push(r=>String(r[c])<=String(v));return this}
 neq(c,v){this.f.push(r=>r[c]!==v);return this}
 or(expr){const parts=expr.split(',').map(x=>{const [c,op,...v]=x.split('.');return {c,op,v:v.join('.')}});this.f.push(r=>parts.some(({c,op,v})=>op==='ilike'?String(r[c]||'').toLowerCase().includes(v.replace(/%/g,'').toLowerCase()):String(r[c])===v));return this}
 in(c,vs){this.f.push(r=>vs.includes(r[c]));return this}
 single(){this.one='single';return this}
 maybeSingle(){this.one='maybe';return this}
 insert(rows){this.op='insert';this.rows=[].concat(rows);return this}
 upsert(rows,o){this.op='upsert';this.rows=[].concat(rows);this.conf=o&&o.onConflict;return this}
 update(v){this.op='update';this.v=v;return this}
 delete(){this.op='delete';return this}
 then(res,rej){const d=+localStorage.getItem('mock-delay')||0;const go=()=>{try{res(this.run())}catch(e){rej(e)}};d&&this.op!=='insert'&&this.op!=='update'&&this.op!=='delete'?setTimeout(go,d):go()}
 run(){
  const T=D[this.t]||(D[this.t]=[]);
  if(this.op==='select'){let r=T.filter(x=>this.f.every(f=>f(x)));if(this.ord){const [c,d]=this.ord;r=[...r].sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*(d?-1:1))}if(this.lim)r=r.slice(0,this.lim);
   if(this.one)return r.length?{data:r[0],error:null}:this.one==='maybe'?{data:null,error:null}:{data:null,error:{message:'no rows'}};return {data:JSON.parse(JSON.stringify(r)),error:null}}
  if(this.op==='insert'){for(const r of this.rows){if(r.id&&T.some(x=>x.id===r.id))return {error:{code:'23505',message:'dup'}};if(this.t==='exercises'||this.t==='foods'){if(T.some(x=>x.name===r.name))return {error:{code:'23505',message:'dup name'}}}const nr=withDefaults(this.t,this.t==='messages'?{...r,sender:D.session}:r);if(this.t==='products'&&!nr.id)nr.id=crypto.randomUUID();if(this.t==='products'&&nr.barcode&&T.some(x=>x.barcode===nr.barcode))return {error:{code:'23505',message:'dup barcode'}};T.push(nr);this.last=nr}save();return this.one?{data:this.last,error:null}:{error:null}}
  if(this.op==='upsert'){for(const r of this.rows){const keys=this.conf?this.conf.split(','):[this.t==='invites'?'code':'id'];const ex=T.find(x=>keys.every(k=>x[k]===r[k]));if(ex)Object.assign(ex,r);else T.push(withDefaults(this.t,r))}save();return {error:null}}
  if(this.op==='update'){const hit=T.filter(x=>this.f.every(f=>f(x)));hit.forEach(x=>Object.assign(x,this.v));save();return this.one?{data:hit[0]||null,error:null}:{error:null}}
  if(this.op==='delete'){D[this.t]=T.filter(x=>!this.f.every(f=>f(x)));save();return {error:null}}
 }
}
const listeners=[];
window.__bridgeRecv=(name,ev,payload)=>(window.__mockCh||[]).filter(c=>c._name===name).forEach(c=>c._h.forEach(x=>{if(x.ev===ev)x.cb({payload:JSON.parse(payload)})}));
window.__pgEmit=(table,event,row)=>(window.__mockCh||[]).forEach(c=>c._pg.forEach(x=>{if(x.f.table===table&&(x.f.event==='*'||x.f.event===event))x.cb({new:row,eventType:event})}));
const sess=()=>D.session?{user:{id:D.session,email:D.users.find(u=>u.id===D.session).email}}:null;
export const SB={
 functions:{invoke:async(name,{body})=>{if(name!=='wa-client')return {error:{message:'no fn'}};const q=body.questionnaire||{};if(!q.name)return {error:{context:{json:async()=>({error:'name is required'})}}};let ph=String(body.phone||'').replace(/[^0-9+]/g,'');if(ph&&!ph.startsWith('+'))ph='+972'+ph.replace(/^0/,'');if(ph&&D.clients.some(c=>c.wa_phone===ph))return {data:null,error:{context:{json:async()=>({error:'the number already belongs to x'})}}};const id=uuid();D.users.push({id,email:'wa-'+id+'@whatsapp-client.invalid',password:null});D.profiles.push({id,role:'client',name:q.name});D.clients.push({id,name:q.name,questionnaire:q,plans:[],nutrition:[],targets:null,draft:null,approved_at:null,seen_approval:true,joined_at:now(),wa_phone:ph||null,wa_group:body.group||null,wa_only:true});D.notifications.push(withDefaults('notifications',{client_id:id,type:'draft',ref:id,text:q.name+' · מתאמן וואטסאפ חדש'}));save();return {data:{id},error:null}}},
 from:t=>new Q(t),
 rpc:async(fn,a)=>{
  D.ext_logs=D.ext_logs||[];D.api_keys=D.api_keys||[];
  D.health_keys=D.health_keys||[];D.health_days=D.health_days||[];
  D.live_runs=D.live_runs||[];D.live_cheers=D.live_cheers||[];
  if(fn==='live_update'){D.live_runs=D.live_runs.filter(x=>x.client_id!==D.session);D.live_runs.push({client_id:D.session,plan_name:a.p_plan,started_at:a.p_start,total:a.p_total,done:a.p_done,cur:a.p_cur,ended:!!a.p_end,updated_at:now()});save();return {data:null,error:null}}
  if(fn==='live_cheer'){D.live_cheers.push({id:uuid(),client_id:a.p_client,emoji:a.p_emoji,created_at:now()});save();return {data:null,error:null}}
  D.calls=D.calls||[];D.challenges=D.challenges||[];D.challenge_members=D.challenge_members||[];
  if(fn==='challenge_create'){const r={id:uuid(),title:a.p_title,kind:a.p_kind,starts:a.p_starts,ends:a.p_ends,goal:a.p_goal,prize:a.p_prize,created_at:now()};D.challenges.push(r);save();return {data:r.id,error:null}}
  if(fn==='challenge_delete'){D.challenges=D.challenges.filter(x=>x.id!==a.p_id);D.challenge_members=D.challenge_members.filter(m=>m.challenge_id!==a.p_id);save();return {data:null,error:null}}
  if(fn==='challenge_join'){D.challenge_members=D.challenge_members.filter(m=>!(m.challenge_id===a.p_id&&m.client_id===D.session));if(a.p_join)D.challenge_members.push({challenge_id:a.p_id,client_id:D.session,joined_at:now()});save();return {data:null,error:null}}
  if(fn==='challenge_board'){const c=D.challenges.find(x=>x.id===a.p_id);if(!c)return {data:[],error:null};const rows=D.challenge_members.filter(m=>m.challenge_id===c.id).map(m=>{const cl=(D.clients||[]).find(x=>x.id===m.client_id)||{};let score=0,days=0;
   if(c.kind==='workouts'){const w=(D.workout_logs||[]).filter(x=>x.client_id===m.client_id&&String(x.ended_at).slice(0,10)>=c.starts&&String(x.ended_at).slice(0,10)<=c.ends);score=w.length;days=new Set(w.map(x=>String(x.ended_at).slice(0,10))).size}
   else{const ad=(D.activity_days||[]).filter(x=>x.client_id===m.client_id&&x.day>=c.starts&&x.day<=c.ends);score=ad.reduce((s,x)=>s+(c.kind==='water'?(x.water_ml||0):(x.steps||0)),0);days=ad.length}
   return {client_id:m.client_id,name:String(cl.name||'מתאמן').split(' ')[0],avatar:null,score,days}}).sort((x,y)=>y.score-x.score);return {data:rows,error:null}}
  if(fn==='start_call'){const r={id:uuid(),client_id:a.p_client,caller:D.session,video:!!a.p_video,status:'ringing',created_at:now(),answered_at:null,ended_at:null};D.calls.push(r);save();window.__lastCall=r;return {data:r.id,error:null}}
  if(fn==='answer_call'){const c=D.calls.find(x=>x.id===a.p_id);if(c){c.status='active';c.answered_at=now();save()}return {data:true,error:null}}
  if(fn==='end_call'){const c=D.calls.find(x=>x.id===a.p_id);if(c&&['ringing','active'].includes(c.status)){let st=a.p_status||'ended';if(c.status==='ringing'&&st==='ended')st='missed';if(c.status==='active'&&['missed','declined','busy'].includes(st))st='ended';const d=c.answered_at?Math.round((Date.now()-Date.parse(c.answered_at))/1000):0;c.status=st;c.ended_at=now();
   const t={missed:'שיחה שלא נענתה',declined:'שיחה שנדחתה',busy:'שיחה שלא נענתה (תפוס)',failed:'השיחה לא התחברה'}[st]||(c.video?'שיחת וידאו':'שיחה קולית');
   D.messages.push({id:uuid(),client_id:c.client_id,sender:c.caller,body:'',ref:{k:'call',t,s:d?Math.floor(d/60)+':'+String(d%60).padStart(2,'0'):'',st,v:c.video,id:c.id,dur:d},created_at:now(),read_at:null,reactions:{}});save()}return {data:null,error:null}}
  if(fn==='create_health_key'){const k='hk_'+[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');D.health_keys=D.health_keys.filter(x=>x.client_id!==D.session);D.health_keys.push({client_id:D.session,prefix:k.slice(0,9),created_at:now(),last_used_at:null});save();return {data:k,error:null}}
  if(fn==='revoke_health_key'){D.health_keys=D.health_keys.filter(x=>x.client_id!==D.session);save();return {data:null,error:null}}
  if(fn==='create_api_key'){const k='mtz_'+[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');const r={id:uuid(),trainer_id:D.session,name:a.p_name||'Muse',prefix:k.slice(0,10),key_hash:'h',created_at:now(),last_used_at:null,revoked_at:null};D.api_keys.push(r);save();return {data:{id:r.id,key:k,prefix:r.prefix},error:null}}
  if(fn==='revoke_api_key'){const k=D.api_keys.find(x=>x.id===a.p_id);if(k)k.revoked_at=now();save();return {data:null,error:null}}
  if(fn==='ext_log_approve'){const x=D.ext_logs.find(y=>y.id===a.p_id);if(x&&x.status==='review')x.status='ok';save();return {data:null,error:null}}
  if(fn==='ext_log_undo'){const x=D.ext_logs.find(y=>y.id===a.p_id);if(!x)return {error:{message:'not found'}};if(x.link&&x.link.table==='checkins'){const c=D.checkins.find(k=>k.id===x.link.id);if(c){if(x.link.prev)c.weight=x.link.prev.weight;else D.checkins=D.checkins.filter(k=>k!==c)}}if(x.link&&x.link.table==='workout_logs')D.workout_logs=D.workout_logs.filter(w=>w.id!==x.link.id);if(x.link&&x.link.table==='activity_days'){const d=(D.activity_days||[]).find(r=>r.client_id===x.client_id&&r.day===x.day);if(d)d.water_ml=Math.max(0,d.water_ml-(x.data.ml||0))}x.status='undone';save();return {data:{id:x.id,status:'undone'},error:null}}
  if(fn==='set_client_wa'){let ph=String(a.p_phone||'').replace(/[^0-9+]/g,'');if(ph&&!ph.startsWith('+'))ph='+972'+ph.replace(/^0/,'');if(ph&&D.clients.some(c=>c.wa_phone===ph&&c.id!==a.p_client))return {error:{message:'duplicate key value violates unique constraint'}};const c=D.clients.find(x=>x.id===a.p_client);if(c){c.wa_phone=ph||null;c.wa_group=(a.p_group||'').trim()||null}save();return {data:null,error:null}}
  if(fn==='invite_info'){const i=D.invites.find(x=>x.code===a.p_code);return {data:i?[{name:i.name,valid:!i.used_by}]:[],error:null}}
  if(fn==='redeem_invite'){const i=D.invites.find(x=>x.code===a.p_code);if(!i||i.used_by)return {error:{message:'invalid invite'}};const name=a.p_questionnaire.name||'מתאמן';i.used_by=D.session;D.profiles.find(p=>p.id===D.session).name=name;
   D.clients.push({id:D.session,name,questionnaire:a.p_questionnaire,plans:[],nutrition:[],targets:null,draft:null,approved_at:null,seen_approval:true,joined_at:now()});
   D.notifications.push(withDefaults('notifications',{client_id:D.session,type:'draft',ref:D.session,text:name+' · הצטרפות – תוכנית אוטומטית ממתינה לאישור'}));save();return {error:null}}
  if(fn==='mark_msgs_read'){(D.messages||[]).filter(m=>m.client_id===a.p_client&&m.sender!==D.session&&!m.read_at).forEach(m=>m.read_at=now());save();return {error:null}}
  if(fn==='set_product_image'){const p=(D.products||[]).find(x=>x.id===a.p_id);if(p&&!p.image_url)p.image_url=a.p_url;save();return {data:null,error:null}}
  if(fn==='delete_food_log'){D.food_logs=(D.food_logs||[]).filter(x=>!(x.id===a.p_id&&x.client_id===D.session));D.notifications=(D.notifications||[]).filter(n=>!(n.type==='food'&&n.ref===a.p_id));save();return {data:null,error:null}}
  if(fn==='delete_meal_logs'){const ids=a.p_ids;const gone=(D.meal_logs||[]).filter(m=>ids.includes(m.id)&&m.client_id===D.session);D.meal_logs=D.meal_logs.filter(m=>!gone.includes(m));D.notifications=(D.notifications||[]).filter(n=>!(n.type==='meal'&&ids.includes(n.ref)));save();return {data:[...new Set(gone.flatMap(m=>[...(m.photo_paths||[]),m.photo_path]))],error:null}}
  if(fn==='mark_played'){const m=(D.messages||[]).find(x=>x.id===a.p_id);if(m&&m.sender!==D.session){m.played_at=new Date().toISOString();save()}return {data:null,error:null}}
  if(fn==='edit_msg'){const m=(D.messages||[]).find(x=>x.id===a.p_id);if(!m||m.sender!==D.session||Date.now()-new Date(m.created_at)>15*60000)return {error:{message:'cannot edit'}};m.body=a.p_body;m.edited_at=new Date().toISOString();save();return {data:null,error:null}}
  if(fn==='delete_msg'){const m=(D.messages||[]).find(x=>x.id===a.p_id);if(!m||m.sender!==D.session)return {error:{message:'cannot delete'}};const r={audio:m.audio_path,media:m.media_path};Object.assign(m,{body:'',audio_path:null,media_path:null,media_kind:null,ref:null,reactions:{},deleted_at:new Date().toISOString()});save();return {data:r,error:null}}
  if(fn==='react_msg'){const m=(D.messages||[]).find(x=>x.id===a.p_id);if(!m)return {error:{message:'nf'}};m.reactions={...(m.reactions||{})};if(a.p_emoji)m.reactions[D.session]=a.p_emoji;else delete m.reactions[D.session];save();return {error:null}}
  if(fn==='set_avatar'){const pr=D.profiles.find(x=>x.id===D.session);if(pr)pr.avatar=a.p_path;save();return {error:null}}
  if(fn==='push_public_key')return {data:'BPW1WxgHycmAvycA6qp-Mcm36mUjwO0aYKhwJyfIzoW3j600OLaHX7GU8KRWfJ5bnzA5Z9Y3vWgAgr3m5XyGq4U',error:null};
  if(fn==='save_push_sub'||fn==='drop_push_sub'){(D.push||(D.push=[])).push([fn,a.p_endpoint]);save();return {error:null}}
  if(fn==='mark_seen'){const c=D.clients.find(x=>x.id===D.session);if(c)c.seen_approval=true;save();return {error:null}}
 },
 auth:{
  getSession:async()=>({data:{session:sess()}}),
  signUp:async({email,password,options})=>{if(D.users.some(u=>u.email===email))return {error:{message:'User already registered'}};const id=uuid();D.users.push({id,email,password});D.profiles.push({id,role:'client',name:options.data.name||'',created_at:now()});D.session=id;save();return {data:{session:sess()},error:null}},
  signInWithPassword:async({email,password})=>{const u=D.users.find(x=>x.email===email&&x.password===password);if(!u)return {error:{message:'bad'}};D.session=u.id;save();return {data:{session:sess()},error:null}},
  signOut:async()=>{D.session=null;save();return {error:null}},
  resetPasswordForEmail:async()=>({error:null}),
  updateUser:async()=>({error:null}),
  onAuthStateChange:f=>{listeners.push(f);return {data:{subscription:{unsubscribe(){}}}}}
 },
 storage:{from:b=>({
  upload:async(path,blob)=>{const buf=await blob.arrayBuffer();let s='';new Uint8Array(buf).forEach(x=>s+=String.fromCharCode(x));D.files[b+'/'+path]='data:'+(blob.type||'image/jpeg')+';base64,'+btoa(s);save();return {data:{path},error:null}},
  remove:async paths=>{paths.forEach(p=>delete D.files[b+'/'+p]);save();return {data:paths,error:null}},
  createSignedUrl:async p=>({data:{signedUrl:D.files[b+'/'+p]||null},error:null}),
  createSignedUrls:async paths=>({data:paths.map(p=>({signedUrl:D.files[b+'/'+p]||null}))})
 })},
 channel:(name)=>{const bc=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('mock-'+name):null,h=[],pg=[];if(bc)bc.onmessage=e=>h.forEach(x=>{if(x.ev===e.data.event)x.cb({payload:e.data.payload})});
  const ch={on(t,f,cb){if(t==='broadcast')h.push({ev:f.event,cb});if(t==='postgres_changes')pg.push({f,cb});return this},subscribe(){return this},send(m){if(bc)bc.postMessage({event:m.event,payload:m.payload});if(window.__bridgeSend)window.__bridgeSend(name,m.event,JSON.stringify(m.payload));return Promise.resolve('ok')},_bc:bc,_name:name,_h:h,_pg:pg};
  (window.__mockCh=window.__mockCh||[]).push(ch);return ch},
  removeChannel:(c)=>{window.__mockCh=(window.__mockCh||[]).filter(x=>x!==c);try{c&&c._bc&&c._bc.close()}catch(e){}}
};
// test helper: seed the trainer and banks
window.__mockSeed=(ex,fd)=>{if(D.users.length)return;const id=uuid();D.users.push({id,email:'eran@test.co',password:'eran12345'});D.profiles.push({id,role:'trainer',name:'ערן פלג'});D.exercises=ex.map(e=>withDefaults('exercises',e));D.foods=fd.map(f=>withDefaults('foods',f));save()};
export const SB_URL='https://mock.supabase.co';
