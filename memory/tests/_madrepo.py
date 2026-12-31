import json,base64,os,re,time
from urllib.parse import unquote,urlparse,parse_qs
R='/tmp/tm2/'
class Repo:
  def __init__(s,role='admin',signed=True): s.role=role; s.signed=signed; s.br={'main':{}}; s.prs=[]; s.log=[]; s.miss=[]; s.verified=True; s.reqs=[]
  def read(s,b,p):
    if p in s.br.get(b,{}): return s.br[b][p]
    return open(R+p,encoding='utf-8').read() if os.path.isfile(R+p) else None
  def sess(s): return {'signedIn':s.signed,'role':s.role if s.signed else None,'login':'TreeshWoodz','repo':'TreeshWoodz/Treesh','oauth':True,'activity':True,'expires':int(time.time()*1000)+9e8,'artistId':'1' if s.role=='icon' and s.signed else None,'version':'2026-10-10','features':{}}
  async def __call__(s,rt):
    q=rt.request; u=urlparse(q.url); p=unquote(u.path).replace('/api/github',''); m=q.method; b={}
    try: b=q.post_data_json or {}
    except Exception: pass
    J=lambda d,c=200: rt.fulfill(status=c,json=d)
    if p=='/session':
      if m=='POST':
        if b.get('passcode')!='correct-horse-1': return await J({'message':'Wrong passcode. 4 tries left before a 15 min lock.','code':'passcode'},401)
        s.signed=True; s.role='admin'
      if m=='DELETE': s.signed=False
      return await J(s.sess())
    if p=='/icon-session':
      if not s.verified: return await J({'message':'nv','code':'icon_unverified','name':'Nova','requested':bool(s.reqs)},403)
      s.signed=True; s.role='icon'; return await J({**s.sess(),'artistId':'1'})
    if p=='/icon-request': s.reqs.append(b); return await J({'ok':True})
    if p=='/icon-admin': return await J({'requests':[],'approved':[]} if m=='GET' else {'ok':True})
    if p=='/activity': return await J({'events':[],'log':[],'activity':[]})
    if p.startswith('/imagekit') or p.startswith('/cloudinary'): s.log.append(p); return await J({'message':'Uploads off in test'},503)
    if p in('/alert-test','/link-report'): return await J({'ok':True,'to':'t***@x.co','from':'mad@treesh.app','checked':0,'broken':[]})
    if not p.startswith('/repo'): s.miss.append((m,p)); return await J({'message':'nope'},404)
    p=p[5:]; Q=parse_qs(u.query)
    if m!='GET': s.log.append((m,p,b.get('branch') or b.get('head') or b.get('ref') or ''))
    if p=='': return await J({'permissions':{'push':True},'default_branch':'main','full_name':'TreeshWoodz/Treesh'})
    if p.startswith('/contents/'):
      f=p[10:]
      if m=='PUT': s.br.setdefault(b['branch'],{})[f]=base64.b64decode(b['content']).decode(); return await J({'content':{'sha':'n'},'commit':{'sha':'c1','html_url':'https://github.com/x'}})
      br=(Q.get('ref')or['main'])[0]; t=s.read(br,f)
      if t is None:
        if os.path.isdir(R+f): return await J([{'name':n,'path':f+'/'+n,'type':'file'} for n in os.listdir(R+f)])
        return await J({'message':'Not Found'},404)
      return await J({'content':base64.b64encode(t.encode()).decode(),'sha':'s'+str(len(t))})
    if p.startswith('/git/ref/'): return await J({'object':{'sha':'abc'}})
    if p=='/git/refs': n=b['ref'][11:]; s.br[n]=dict(s.br['main']); return await J({'ref':b['ref']})
    if p=='/pulls':
      if m=='POST':
        n=len(s.prs)+901; x={'number':n,'title':b['title'],'body':b.get('body',''),'state':'open','html_url':f'https://github.com/x/pull/{n}','head':{'ref':b['head']},'base':{'ref':'main'},'created_at':'2026-12-31T12:00:00Z','updated_at':'2026-12-31T12:00:00Z','merged_at':None,'closed_at':None,'user':{'login':'TreeshWoodz'}}; s.prs.insert(0,x); return await J(x)
      return await J(s.prs)
    if p.startswith('/pulls/'):
      n=int(p.split('/')[2]); x=next(y for y in s.prs if y['number']==n)
      if p.endswith('/files'): return await J([{'filename':f,'patch':'@@ -1 +1 @@\n-a\n+b','status':'modified'} for f in s.br[x['head']['ref']]])
      if p.endswith('/merge'): s.br['main'].update(s.br[x['head']['ref']]); x.update(state='closed',merged_at='2026-12-31T13:00:00Z',closed_at='2026-12-31T13:00:00Z'); return await J({'merged':True})
      x.update(state=b.get('state','open'),body=b.get('body',x['body']),closed_at='2026-12-31T13:00:00Z'); return await J(x)
    if p=='/commits': return await J([])
    if '/comments' in p: return await J({'id':1})
    s.miss.append((m,p)); return await J({'message':'nope'},404)
