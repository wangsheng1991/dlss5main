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
for lang,path in [('en','/style-conversion-help'),('zh','/zh/style-conversion-help')]:
 p=Page((ROOT/'dist'/path.strip('/')/'index.html').read_text());graphs=[]
 for n in p.tags('script'):
  if n['attrs'].get('type')=='application/ld+json':
   j=json.loads(n['text']);graphs.extend(j.get('@graph',[j]))
 for t in ['FAQPage','WebPage','BreadcrumbList']:assert sum(n.get('@type')==t for n in graphs)==1,(path,t)
 items=next(n for n in graphs if n.get('@type')=='FAQPage')['mainEntity'];expected=source['new_faq'][lang];assert len(items)==len(expected)==12
 for (q,a),item in zip(expected,items):
  assert item['name']==q and item['acceptedAnswer']['text']==a
  assert q in [n['text'] for n in p.tags('h3')],q
  assert a in [n['text'] for n in p.tags('p') if 'data-help-answer' in n['attrs']],q
  assert len(a)<=80 if lang=='zh' else len(a.split())<=80
 can=[n['attrs'].get('href') for n in p.tags('link') if n['attrs'].get('rel')=='canonical'];assert can==['https://www.dlss5nvidia.com'+path]
 alts={n['attrs'].get('hreflang'):n['attrs'].get('href') for n in p.tags('link') if n['attrs'].get('rel')=='alternate'}
 assert alts=={'en':'https://www.dlss5nvidia.com/style-conversion-help','zh-CN':'https://www.dlss5nvidia.com/zh/style-conversion-help','x-default':'https://www.dlss5nvidia.com/style-conversion-help'}
 imgs=p.tags('img');assert len(imgs)==4
 for n in imgs:
  att=n['attrs'];assert att.get('alt') and int(att['width'])>0 and int(att['height'])>0
  assert (ROOT/'public'/att['src'].lstrip('/')).is_file()
  expected_image=next(img for group in source['images'].values() for img in group if img['src']==att['src'])
  assert int(att['width'])==expected_image['width'] and int(att['height'])==expected_image['height']
 group_navs=[n for n in p.tags('nav') if n['attrs'].get('aria-label')!='Breadcrumb'];assert len(group_navs)==3
 assert all('/style-conversion-help' not in n['attrs'].get('href','') for n in p.tags('a'))
 assert '87.4' in p.visible() and '1536' in p.visible() and '59' in p.visible()
 sitemap=(ROOT/'public/sitemap.xml').read_text();assert '<loc>https://www.dlss5nvidia.com'+path+'</loc>' in sitemap
 guide=Page((ROOT/'dist'/('zh/guides' if lang=='zh' else 'guides')/'index.html').read_text())
 assert any(n['attrs'].get('href')==path for n in guide.tags('a'))
 assert len(guide.tags('h3'))==3, 'original guide FAQs only'
 report.append({'path':path,'faq_visible_and_schema_exact':len(items),'images':len(imgs),'group_navigation_blocks':len(group_navs),'original_guide_faqs':len(guide.tags('h3')),'status':'PASS'})
assert source['calculation']=={'width':1536,'height':1024,'factor':1.28,'clamped':True},source['calculation']
rewrites=json.loads((ROOT/'vercel.json').read_text())['rewrites']
for path in ['/style-conversion-help','/zh/style-conversion-help']:assert {'source':path,'destination':path+'/index.html'} in rewrites
script=(ROOT/'scripts/prerender-seo.ts').read_text();assert "../src/pages/StyleConversionHelp" not in script
assert 'style-conversion-help' in (ROOT/'public/llms.txt').read_text()
assert 'style-conversion-help' in (ROOT/'src/components/Footer.tsx').read_text()
(D/'dist-verification.json').write_text(json.dumps({'checks':report,'size_calculation':source['calculation'],'result':'PASS'},ensure_ascii=False,indent=2)+'\n')
print('GEO-DIST: PASS — 8 retained BLUF routes; new EN/ZH hub 12 exact FAQ/schema pairs + 4 images each; guides restored to 3 FAQ + inbound link; routes/rewrites/sitemap/llms/canonical/hreflang verified.')
