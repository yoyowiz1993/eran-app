import json,subprocess,time,urllib.request,base64,os,sys
env=dict(os.environ,SUPABASE_URL='http://x',SUPABASE_SERVICE_ROLE_KEY='x',MOCK_SEED='seed.json',NO_PROXY='*')
p=subprocess.Popen(['deno','run','-A','--no-remote','--import-map','import_map.json','../../supabase/functions/muse/index.ts'],env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
time.sleep(4)
KEY=open('key.txt').read()
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def post(body,key=KEY,raw=False):
    req=urllib.request.Request('http://127.0.0.1:8000/',data=json.dumps(body).encode(),headers={'Content-Type':'application/json','Accept':'application/json, text/event-stream',**({'Authorization':'Bearer '+key} if key else {})})
    try: r=op.open(req,timeout=20);c=r.status;t=r.read().decode()
    except urllib.error.HTTPError as e: c=e.code;t=e.read().decode()
    return c,(json.loads(t) if t else None)
n=[0]
def call(name,args):
    n[0]+=1;c,r=post({'jsonrpc':'2.0','id':n[0],'method':'tools/call','params':{'name':name,'arguments':args}})
    res=r['result'];txt=res['content'][0]['text']
    return ('ERR: ' if res['isError'] else '')+txt
def db(): return json.loads(op.open('http://127.0.0.1:8001/').read())
try:
    print('no key:',post({'jsonrpc':'2.0','id':1,'method':'initialize','params':{}},key=None)[0])
    print('revoked key:',post({'jsonrpc':'2.0','id':1,'method':'initialize','params':{}},key='mtz_'+'cd'*24)[0])
    c,r=post({'jsonrpc':'2.0','id':1,'method':'initialize','params':{'protocolVersion':'2025-06-18','capabilities':{},'clientInfo':{'name':'muse','version':'1'}}});print('init:',c,r['result']['protocolVersion'],r['result']['serverInfo']['name'])
    print('initialized notif:',post({'jsonrpc':'2.0','method':'notifications/initialized'})[0])
    c,r=post({'jsonrpc':'2.0','id':2,'method':'tools/list'});print('tools:',[t['name'] for t in r['result']['tools']])
    print('list:',call('list_clients',{}))
    print('by group:',call('log_weight',{'client':'דנה × ערן','weight_kg':82.4,'source_ref':'g1:m1'}))
    print('dup:',call('log_weight',{'client':'C1','weight_kg':82.4,'source_ref':'g1:m1'}))
    print('by phone, same day replaces:',call('log_weight',{'client':'050-1234567','weight_kg':'82,1','source_ref':'g1:m2'}))
    print('ambiguous:',call('log_weight',{'client':'משה','weight_kg':90}))
    print('unknown:',call('log_weight',{'client':'יוסי','weight_kg':90}))
    print('bad weight:',call('log_weight',{'client':'C1','weight_kg':900}))
    print('future:',call('log_weight',{'client':'C1','weight_kg':80,'date':'2099-01-01'}))
    img=base64.b64encode(open('/tmp/t.jpg','rb').read()).decode()
    print('meal photo:',call('log_meal',{'client':'דנה','description':'חזה עוף, אורז וסלט','kcal':550,'protein_g':45,'photo_base64':img,'photo_mime':'image/jpeg','source_ref':'g1:m3'}))
    print('meal low:',call('log_meal',{'client':'C1','description':'משהו בצלחת','confidence':'low','source_ref':'g1:m4'}))
    print('workout:',call('log_workout',{'client':'C1','summary':'אימון רגליים','exercises':[{'name':'סקוואט','sets':[{'weight_kg':60,'reps':8}]*3},{'name':'דדליפט','sets':[{'weight_kg':80,'reps':5}]}],'source_ref':'g1:m5'}))
    print('water:',call('log_water',{'client':'C1','ml':1000,'source_ref':'g1:m6'}),call('log_water',{'client':'C1','ml':500,'source_ref':'g1:m7'}))
    print('note flag:',call('add_note',{'client':'C1','text':'כואב לי קצת הברך','needs_attention':True,'source_ref':'g1:m8'}))
    print('who:',call('who_hasnt_reported',{}))
    print('summary:',call('client_summary',{'client':'C1','days':7})[:300])
    d=db();w=[x for x in d['ext_logs'] if x['kind']=='water'][0]
    print('undo water:',call('undo_log',{'log_id':w['id']}))
    wk=[x for x in d['ext_logs'] if x['kind']=='weight'][0]
    print('undo first weight:',call('undo_log',{'log_id':wk['id']}))
    d=db()
    print('checkins:',[(c['day'],c['weight']) for c in d['checkins']])
    print('water now:',[a['water_ml'] for a in d['activity_days']])
    print('workout entries:',[(x['plan_name'],[(e['ex'],len(e['sets'])) for e in x['entries']]) for x in d['workout_logs']])
    print('files:',d.get('files'),'| notifs:',[x['text'] for x in d['notifications']])
    print('statuses:',[(x['kind'],x['status']) for x in d['ext_logs']])
    c,r=post({'jsonrpc':'2.0','id':99,'method':'nope'});print('unknown method:',r['error'])
finally:
    p.terminate();out=p.stdout.read().decode();print('server log:',out[-1500:])
