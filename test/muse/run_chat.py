import json,subprocess,time,urllib.request,base64,os
import datetime
iso=lambda s: datetime.datetime.utcfromtimestamp(s).isoformat()+'Z'
sd=json.load(open('seed.json'));N=time.time()
sd['messages']=[
 {'id':'00000000-0000-4000-8000-000000000001','client_id':'C1','sender':'T1','body':'איך היה האימון היום?','wa':'wait','created_at':iso(N-1200),'deleted_at':None},
 {'id':'00000000-0000-4000-8000-000000000002','client_id':'C1','sender':'T1','body':'אל תשכחי לשתות מים','wa':'wait','created_at':iso(N-60),'deleted_at':None},
 {'id':'00000000-0000-4000-8000-000000000003','client_id':'C1','sender':'T1','body':'','audio_path':'C1/v.m4a','dur':12,'wa':'wait','created_at':iso(N-30),'deleted_at':None},
 {'id':'00000000-0000-4000-8000-000000000004','client_id':'C1','sender':'T1','body':'נמחקה','wa':'wait','created_at':iso(N-3000),'deleted_at':iso(N-2000)},
 {'id':'00000000-0000-4000-8000-000000000005','client_id':'C1','sender':'T1','body':'מחר שקילה בבוקר ותמונות בבקשה','wa':'wait','created_at':iso(N-900),'deleted_at':None},
]
json.dump(sd,open('/tmp/seed_chat.json','w'),ensure_ascii=False)
env=dict(os.environ,SUPABASE_URL='http://x',SUPABASE_SERVICE_ROLE_KEY='x',MOCK_SEED='/tmp/seed_chat.json',NO_PROXY='*')
p=subprocess.Popen(['deno','run','-A','--no-remote','--import-map','import_map.json','../../supabase/functions/muse/index.ts'],env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
time.sleep(4)
KEY=open('key.txt').read()
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def post(body):
    req=urllib.request.Request('http://127.0.0.1:8000/',data=json.dumps(body).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer '+KEY})
    try: r=op.open(req,timeout=20);t=r.read().decode()
    except urllib.error.HTTPError as e: t=e.read().decode()
    return json.loads(t) if t else None
n=[0]
def call(name,args):
    n[0]+=1;r=post({'jsonrpc':'2.0','id':n[0],'method':'tools/call','params':{'name':name,'arguments':args}})
    res=r['result'];return ('ERR: ' if res['isError'] else '')+res['content'][0]['text']
def db(): return json.loads(op.open('http://127.0.0.1:8001/').read())
try:
    r=post({'jsonrpc':'2.0','id':1,'method':'tools/list'});print('tools:',len(r['result']['tools']))
    print('client text:',call('relay_message',{'client':'דנה × ערן','from':'client','text':'שקלתי 82.4 בוקר טוב','message_id':'w1'}))
    print('dup:',call('relay_message',{'client':'C1','from':'client','text':'שקלתי 82.4 בוקר טוב','message_id':'w1'}))
    img=base64.b64encode(open('/tmp/t.jpg','rb').read()).decode()
    print('photo:',call('relay_message',{'client':'C1','from':'client','text':'ארוחת צהריים','photo_base64':img,'message_id':'w2'}))
    print('voice:',call('relay_message',{'client':'C1','from':'client','voice_base64':base64.b64encode(b'OggS'*50).decode(),'voice_mime':'audio/ogg; codecs=opus','voice_seconds':7,'transcript':'היה אימון קשה היום','message_id':'w3'}))
    print('empty:',call('relay_message',{'client':'C1','from':'client','message_id':'w4'}))
    print('bad from:',call('relay_message',{'client':'C1','from':'muse','text':'x','message_id':'w5'}))
    # Eran wrote 2 messages in the app, one 20 minutes ago, one just now; plus a voice note
    T='T1'
    now=time.time()
    import datetime
    iso=lambda s: datetime.datetime.utcfromtimestamp(s).isoformat()+'Z'
    d=db()
    tr=[k for k in json.load(open('seed.json'))['api_keys']][0]['trainer_id']
    print('eran sent #5 himself (slightly different spacing):',call('relay_message',{'client':'C1','from':'eran','text':'מחר  שקילה בבוקר ותמונות בבקשה ','message_id':'w7'}))
    print('eran same again later (no dup):',call('relay_message',{'client':'C1','from':'eran','text':'מחר שקילה בבוקר ותמונות בבקשה','message_id':'w8'}))
    o=json.loads(call('get_outbox',{}));print('outbox:',[(x['id'][-1],x['post_text'],bool(x['voice_url'])) for x in o['messages']])
    o2=json.loads(call('get_outbox',{'include_recent':True}));print('outbox+recent:',[x['id'][-1] for x in o2['messages']])
    print('mark:',call('mark_posted',{'ids':[x['id'] for x in o['messages']]+['bad']}))
    print('mark again:',call('mark_posted',{'ids':[x['id'] for x in o['messages']]}))
    print('outbox after:',[x['id'][-1] for x in json.loads(call('get_outbox',{'include_recent':True}))['messages']])
    print('eran posts #1 text in group after muse posted (no dup):',call('relay_message',{'client':'C1','from':'eran','text':'איך היה האימון היום?','message_id':'w9'}))
    # push rows directly via a relay-free path: use messages table in seed via debug? (no write endpoint) -> use relay as eran first to test new insert
    print('eran new in group:',call('relay_message',{'client':'C1','from':'eran','text':'כל הכבוד דנה!','message_id':'w6'}))
    d=db();print('messages:',[(m['sender']==tr and 'eran' or 'client',m['wa'],m['body'][:25],m.get('media_path'),m.get('audio_path'),m.get('dur')) for m in d['messages']])
    print('files:',d.get('files'))
finally:
    p.kill();print(p.stdout.read().decode()[-1500:])
