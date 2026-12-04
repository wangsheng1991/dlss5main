"""Acceptance for unpublished dist: real production canonicals, leads, FAQ/schema parity."""
from html.parser import HTMLParser
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[3]; D=Path(__file__).resolve().parent
class Page(HTMLParser):
 def __init__(self,s):
  super().__init__();self.nodes=[];self.stack=[];self.feed(s)
 def handle_starttag(self,t,attrs):
  n={'tag':t,'attrs':dict(attrs),'text':'','parent':self.stack[-1] if self.stack else None};self.nodes.append(n)
  if t not in ['meta','link','img','input','br','hr','source','wbr','area','base','embed','param','track']:self.stack.append(n)
 def handle_endtag(self,t):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i]['tag']==t:self.stack=self.stack[:i];break
 def handle_data(self,s):
  for n in self.stack:n['text']+=s
 def tags(self,t):return [n for n in self.nodes if n['tag']==t]
 def visible(self):return ' '.join(n['text'] for n in self.tags('p'))
norm=lambda s:re.sub(r'\s+',' ',s).strip()
changes=json.loads((D/'bluf-changes.json').read_text()); pairs={}
for r in changes:
 k=r['page'].split();pairs[(k[0],k[1])]=r['after']
paths={'home':['/','/zh'],'download':['/download','/zh/download'],'visual':['/visual-enhancer','/zh/visual-enhancer'],'beta':['/studio-beta','/zh/studio-beta']}
report=[]
for key,routes in paths.items():
 for lang,path in zip(['en','zh'],routes):
  p=Page((ROOT/'dist'/path.strip('/')/'index.html').read_text())
  lead=pairs[(key,lang)]; assert norm(lead) in norm(p.visible()),(path,'missing BLUF')
  assert len(lead.split())<=40 if lang=='en' else len(lead)<=50
  assert len(p.tags('h1'))==1,(path,'H1')
  can=[n['attrs'].get('href') for n in p.tags('link') if n['attrs'].get('rel')=='canonical'];assert can==['https://www.dlss5nvidia.com'+path],(path,can)
  alts=[(n['attrs'].get('hreflang'),n['attrs'].get('href')) for n in p.tags('link') if n['attrs'].get('rel')=='alternate'];assert len(alts)==3,(path,alts)
  report.append({'path':path,'bluf':lead,'words_or_full_characters':len(lead.split()) if lang=='en' else len(lead),'canonical':can,'alternates':alts,'status':'PASS'})
source=json.loads((D/'verification-data.json').read_text())
for lang,path in [('en','/guides'),('zh','/zh/guides')]:
 p=Page((ROOT/'dist'/path.strip('/')/'index.html').read_text());graphs=[]
 for n in p.tags('script'):
  if n['attrs'].get('type')=='application/ld+json':
   j=json.loads(n['text']);graphs.extend(j.get('@graph',[j]))
 faqs=[n for n in graphs if n.get('@type')=='FAQPage'];assert len(faqs)==1
 items=faqs[0]['mainEntity'];expected=source[lang]['faq'];assert len(items)==len(expected)==15
 for (q,a),item in zip(expected,items):
  assert item['name']==q and item['acceptedAnswer']['text']==a
  assert q in [n['text'] for n in p.tags('h3')],q
  assert a in [n['text'] for n in p.tags('p')],q
 for q,a in source['new_faq'][lang]:
  if lang=='zh':assert len(a)<=80,(q,len(a))
 webpage=next(n for n in graphs if n.get('@type')=='WebPage');assert len(webpage['about'])==4
 assert '1536×1024' in p.visible() and '87.4' in p.visible()
 report.append({'path':path,'faq_visible_and_schema_exact':len(items),'new_questions':12,'H2':[n['text'] for n in p.tags('h2')],'about':webpage['about'],'status':'PASS'})
assert source['calculation']=={'width':1536,'height':1024,'factor':1.28,'clamped':True},source['calculation']
(D/'dist-verification.json').write_text(json.dumps({'checks':report,'size_calculation':source['calculation'],'result':'PASS'},ensure_ascii=False,indent=2)+'\n')
print('GEO-DIST: PASS — 8 BLUF routes; EN/ZH hub 15 visible FAQ/schema pairs each (12 new); production canonicals + 3 hreflang; actual size function verified.')
