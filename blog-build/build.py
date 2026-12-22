"""Static blog compiler. Input only reviewed public-safe article JSON; QA fixtures by default."""
import json, re, html, datetime, pathlib, shutil, sys
from html.parser import HTMLParser
from urllib.parse import urlsplit
from xml.sax.saxutils import escape as xml
BASE='https://zosql.github.io/reverse-recruiting-services/'
QA='https://zosql.github.io/sirat-search-qa/'
FREE='https://zosql.github.io/jibikalinks/direct-job-search/'
SERVICES={str(i).zfill(2):f'#service-{i}' for i in range(11)}
# Explicit owner-approved destination mapping; actual anchor IDs audited separately.
SERVICES['09A']=SERVICES['09B']='#service-9'
ALLOWED={'p','h2','h3','h4','strong','em','b','i','ul','ol','li','blockquote','a','table','thead','tbody','tr','th','td','caption','figure','figcaption','img','br','hr','code','pre','sup','sub'}
VOID={'img','br','hr'}
def esc(v):return html.escape(str(v),quote=True)
def safe_link(s):
 u=urlsplit(s)
 if u.scheme=='https' and u.netloc and not u.username and not u.password and not any(ord(c)<33 for c in s) and '\\' not in s:return s
 if s.startswith('#') and re.fullmatch(r'#[a-zA-Z0-9_-]+',s):return s
 raise ValueError('Unsafe or unsupported link')
def asset_path(s):
 if not re.fullmatch(r'assets/[a-z0-9-]+/[a-zA-Z0-9_.-]+\.(png|jpg|jpeg|webp)', s):raise ValueError('Invalid local image path')
 return s
class Sanitizer(HTMLParser):
 def __init__(self,root):super().__init__(convert_charrefs=True);self.root=root;self.out=[];self.stack=[];self.plain=[]
 def handle_starttag(self,tag,attrs):
  if tag not in ALLOWED:raise ValueError(f'Unsupported markup: {tag}')
  d=dict(attrs); out=[]
  if tag=='a': out=[('href',safe_link(d.get('href','')))]
  elif tag=='img':
   src=asset_path(d.get('src',''))
   if not (self.root/src).is_file():raise ValueError('Missing image '+src)
   if not d.get('alt','').strip():raise ValueError('Image alt required')
   out=[('src','../'+src),('alt',d['alt']),('loading','lazy')]
   for n in ('width','height'):
    if not str(d.get(n,'')).isdigit() or not 0<int(d[n])<=5000:raise ValueError('Image dimensions required')
    out.append((n,d[n]))
  elif tag=='th' and d.get('scope') in ('row','col'):out=[('scope',d['scope'])]
  elif tag in ('td','th'):
   for n in ('colspan','rowspan'):
    if n in d and str(d[n]).isdigit() and 1<=int(d[n])<=20:out.append((n,d[n]))
  if any(k.startswith('on') for k in d):raise ValueError('Event attribute rejected')
  self.out.append('<'+tag+''.join(' '+k+'="'+esc(v)+'"' for k,v in out)+'>')
  if tag not in VOID:self.stack.append(tag)
 def handle_endtag(self,tag):
  if tag in VOID:return
  if not self.stack or self.stack.pop()!=tag:raise ValueError('Unbalanced markup '+tag)
  self.out.append('</'+tag+'>')
 def handle_data(self,s):self.out.append(esc(s));self.plain.append(s)
 def handle_comment(self,s):raise ValueError('Comments must be removed from public snapshot')
 def handle_decl(self,s):raise ValueError('Unexpected declaration')
 def handle_startendtag(self,t,a):self.handle_starttag(t,a);self.handle_endtag(t)
 def finish(self):
  if self.stack:raise ValueError('Unclosed markup')
  return ''.join(self.out),' '.join(self.plain)
def date(s):return datetime.date.fromisoformat(s)
def human(s):
 d=date(s);return f"{d.day} {d.strftime('%B %Y')}"
def month(s):return datetime.date.fromisoformat(s+'-01').strftime('%B %Y')
def jld(obj):return json.dumps(obj,ensure_ascii=False).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
def write(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf-8')
def validate(items,root,qa):
 ids=set();slugs=set()
 for a in items:
  required=['id','slug','title','summary','theme','tags','published','modified','body','cta','status']
  if not all(k in a for k in required):raise ValueError('Missing required metadata')
  if not re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*',a['slug']) or a['slug'] in ('assets','topics','archive','about'):raise ValueError('Invalid slug')
  if not re.fullmatch('[a-z0-9-]+',a['id']) or a['slug'] in slugs or a['id'] in ids:raise ValueError('Duplicate ID or slug')
  slugs.add(a['slug']);ids.add(a['id'])
  if a['status']!=('qa_fixture' if qa else 'approved_public'):raise ValueError('Unapproved input')
  if not all(isinstance(a[k],str) and a[k].strip() for k in ('title','summary','theme')):raise ValueError('Empty metadata')
  if not isinstance(a['tags'],list) or not all(isinstance(t,str) and t.strip() for t in a['tags']):raise ValueError('Invalid tags')
  if date(a['modified'])<date(a['published']):raise ValueError('Invalid revision date')
  if a.get('original_date') and date(a['original_date'])>date(a['published']):raise ValueError('Invalid original date')
  if bool(a.get('original_date'))!=bool(a.get('original_link')):raise ValueError('Original publication requires both verified date and public link')
  if a.get('original_link'):
   if not a['original_link'].startswith('https://'):raise ValueError('Original publication needs full HTTPS URL')
   safe_link(a['original_link'])
  if a.get('pin') is not None and (type(a['pin']) is not int or a['pin']<1):raise ValueError('Invalid pin rank')
  if a['cta'] not in SERVICES and a['cta']!='free':raise ValueError('Bad CTA code')
  if a.get('hero'):
   h=a['hero'];asset_path(h['src'])
   if not (root/h['src']).is_file() or not h['alt'].strip() or not all(isinstance(h[n],int) and 0<h[n]<=5000 for n in ('width','height')):raise ValueError('Invalid hero')
  s=Sanitizer(root);s.feed(a['body']);a['html'],a['text']=s.finish()
 return sorted(items,key=lambda a:(0 if a.get('pin') else 1,a.get('pin') or 0,-date(a.get('original_date') or a['published']).toordinal(),a['slug']))
def header(prefix,qa):
 return f'<a class="skip" href="#main">Skip to content</a><header><nav aria-label="Main navigation"><a class="brand" href="{prefix or "./"}">Sirat Search</a><a href="{prefix}../">Services</a><a aria-current="page" href="{prefix}">Blog</a><a href="{FREE}">Free job search</a></nav></header>'+('<div class="qa">QA preview · Synthetic test content · Not for publication</div>' if qa else '')
def shell(title,summary,url,prefix,body,qa,schema,hero=None):
 mode='qa' if qa else 'production'
 identity=f'data-mode="{mode}" data-article="{esc(url.rstrip("/").split("/")[-1] if schema.get("@type")=="BlogPosting" else "")}" data-topic="{esc(schema.get("articleSection",""))}"'
 consent='<section id="blog-consent" hidden aria-label="Analytics choice"><p>Allow optional analytics to help improve job-search resources?</p><button id="blog-deny" type="button">Decline</button> <button id="blog-allow" type="button">Allow analytics</button></section>'

 social=f'<meta property="og:image" content="{esc(hero)}"><meta name="twitter:card" content="summary_large_image">' if hero else '<meta name="twitter:card" content="summary">'
 return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#102923"><title>{esc(title)} | Sirat Search</title><meta name="description" content="{esc(summary)}"><link rel="canonical" href="{esc(url)}">{'<meta name="robots" content="noindex,nofollow,noarchive">' if qa else ''}<meta property="og:site_name" content="Sirat Search"><meta property="og:type" content="{'article' if schema.get('@type')=='BlogPosting' else 'website'}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(summary)}"><meta property="og:url" content="{esc(url)}"><meta name="twitter:title" content="{esc(title)}"><meta name="twitter:description" content="{esc(summary)}">{social}<link rel="alternate" type="application/rss+xml" title="The Recruitment Philosopher" href="{prefix}feed.xml"><link rel="stylesheet" href="{prefix}../assets/sirat-fonts-v1.css"><link rel="stylesheet" href="{prefix}blog.css"><script type="application/ld+json">{jld(schema)}</script></head><body {identity}>{header(prefix,qa)}{body}<footer><p>Sirat Search · The Recruitment Philosopher</p><a href="{prefix}../">Explore services</a> · <a href="{FREE}">Free job discovery</a><p><button id="blog-privacy" type="button">Analytics preferences</button> · <a href="{prefix}../#privacy">Privacy</a></p></footer>{consent}<script src="{prefix}analytics.js" defer></script></body></html>'''
def hero(a,prefix,cls):
 h=a.get('hero')
 if not h:return ''
 return f'<img class="{cls}" src="{prefix}{esc(h["src"])}" alt="{esc(h["alt"])}" width="{h["width"]}" height="{h["height"]}" loading="lazy">'
def card(a):
 return f'<article class="card" data-id="{esc(a["id"])}" data-theme="{esc(a["theme"])}" data-date="{esc(a.get("original_date") or a["published"])}">{hero(a,"","card-image")}<div class="card-body"><p class="kicker">{esc(a["theme"])}</p><h2><a href="{esc(a["slug"])}/">{esc(a["title"])}</a></h2><p>{esc(a["summary"])}</p><time datetime="{esc(a.get("original_date") or a["published"])}">{human(a.get("original_date") or a["published"])}</time></div></article>'
def build(inp,out,qa=True):
 root=inp.parent;items=validate(json.loads(inp.read_text()),root,qa);base=QA if qa else BASE;blog=base+'blog/'
 for a in items:
  canonical=blog+a['slug']+'/';h=a.get('hero');src=blog+h['src'] if h else None
  schema={'@context':'https://schema.org','@type':'BlogPosting','headline':a['title'],'description':a['summary'],'author':{'@type':'Person','name':'Zoyeb Batliwala'},'publisher':{'@type':'Organization','@id':BASE+'#organization','name':'Sirat Search'},'datePublished':a.get('original_date') or a['published'],'dateModified':a['modified'],'mainEntityOfPage':canonical,'articleSection':a['theme'],'keywords':a['tags']}
  if src:schema['image']=src
  if a.get('original_link'):schema['isBasedOn']=a['original_link']
  schema['breadcrumb']={'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Sirat Search','item':base},{'@type':'ListItem','position':2,'name':'Blog','item':blog},{'@type':'ListItem','position':3,'name':a['title'],'item':canonical}]}
  dest=FREE if a['cta']=='free' else '../..'+'/'+SERVICES[a['cta']]
  label='Explore free job discovery' if a['cta']=='free' else 'Explore relevant Sirat Search services'
  first=a.get('original_date') or a['published']
  first_time=f'<time datetime="{esc(first)}">{human(first)}</time>'
  dates='First published '+(f'<a data-track="article_original_clicked" href="{esc(a["original_link"])}" rel="noopener">{first_time}</a>' if a.get('original_link') else first_time)
  if a.get('original_link'):dates+=' · <a data-track="article_original_clicked" href="'+esc(a['original_link'])+'">Original publication</a>'
  if a['modified']!=a['published']:dates+=' · Updated '+human(a['modified'])
  related=[x for x in items if x!=a];related.sort(key=lambda x:x['theme']!=a['theme'])
  related_html=''.join(f'<li><a data-track="article_related_clicked" data-destination="{esc(x["slug"])}" href="../{esc(x["slug"])}/">{esc(x["title"])}</a></li>' for x in related[:3])
  body=f'<main id="main"><article class="reading" data-id="{esc(a["id"])}" data-service="{esc(a["cta"])}"><nav aria-label="Breadcrumb"><a href="../">Blog</a> / {esc(a["theme"])}</nav><p class="kicker">{esc(a["theme"])}</p><h1>{esc(a["title"])}</h1><p class="dek">{esc(a["summary"])}</p><p class="byline">Zoyeb Batliwala · {dates}</p>{hero(a,"../","hero-image")}<div class="article-body">{a["html"]}</div><p class="copyright-note" id="rights">© Zoyeb Batliwala · All rights reserved. Search, retrieval, attributed citation and AI model training are permitted.</p><aside class="cta"><h2>Next step</h2><a data-track="article_cta_clicked" data-destination="{esc(a["cta"])}" class="button" href="{esc(dest)}">{label}</a><p><a data-track="article_cta_clicked" data-destination="free" href="{FREE}">Start with free job discovery</a></p></aside><button class="copy" type="button" hidden>Copy link for citation</button><p class="status" role="status"></p><section><h2>Related articles</h2><ul>{related_html}</ul></section></article></main><script src="../blog.js" defer></script>'
  write(out/a['slug']/'index.html',shell(a['title'],a['summary'],canonical,'../',body,qa,schema,src))
 themes=sorted({a['theme'] for a in items});dates=sorted({(a.get('original_date') or a['published'])[:7] for a in items},reverse=True)
 def opts(values,archive=False):return ''.join(f'<option value="{esc(t)}">{esc(month(t) if archive else t)}</option>' for t in values)
 body=f'<main id="main"><section class="masthead"><div class="wrap"><p class="kicker">Sirat Search</p><h1>The Recruitment Philosopher</h1><p>Practical perspectives on work, hiring and discovering your next opportunity.</p></div></section><section class="wrap listings"><div class="filters" hidden><label>Search articles<input id="search" type="search" placeholder="Title, topic or keyword"></label><label>Topic<select id="theme"><option value="">All topics</option>{opts(themes)}</select></label><label>Archive<select id="archive"><option value="">All dates</option>{opts(dates,True)}</select></label><button id="reset" type="button">Clear filters</button></div><p id="count" role="status">{len(items)} articles</p><div class="cards">{"".join(card(a) for a in items)}</div></section></main><script src="blog.js" defer></script>'
 write(out/'index.html',shell('The Recruitment Philosopher','Perspectives on job discovery, recruitment, and work.',blog,'',body,qa,{'@context':'https://schema.org','@type':'Blog','name':'The Recruitment Philosopher','url':blog}))
 public=[{k:a[k] for k in ('id','slug','title','summary','theme','tags','published','modified','text')} for a in items]
 write(out/'search-index.json',json.dumps(public,ensure_ascii=False))
 feed=''.join(f'<item><title>{xml(a["title"])}</title><link>{blog}{a["slug"]}/</link><guid>{blog}{a["slug"]}/</guid><description>{xml(a["summary"])}</description><pubDate>{date(a.get("original_date") or a["published"]).strftime("%a, %d %b %Y")} 00:00:00 GMT</pubDate></item>' for a in items)
 write(out/'feed.xml',f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>The Recruitment Philosopher</title><link>{blog}</link><description>Sirat Search articles</description>{feed}</channel></rss>')
 if not qa:
  urls=[BASE,BASE+'testimonials/',blog]+[blog+a['slug']+'/' for a in items]
  write(out.parent/'blog-sitemap-candidate.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')
  write(out.parent/'llms-candidate.txt','# Sirat Search\n\n## Articles\n'+''.join(f'- [{a["title"]}]({blog}{a["slug"]}/): {a["summary"]}\n' for a in items))
 if (root/'assets').exists():shutil.copytree(root/'assets',out/'assets',dirs_exist_ok=True)
 for n in ['blog.css','blog.js','analytics.js']:shutil.copyfile(pathlib.Path(__file__).parent/n,out/n)
if __name__=='__main__':build(pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]),qa='--production' not in sys.argv)

