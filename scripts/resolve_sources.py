import json,urllib.request,urllib.parse,sys,unicodedata,time,os
def norm(s):
    s=s.replace("’","").replace("'","")
    return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).lower()
out=json.load(open('src/data/sources.json')) if os.path.exists('src/data/sources.json') else {}
for line in open('scripts/sources.txt'):
    line=line.strip()
    if not line: continue
    sid,au,yr,q=line.split('|',3)
    if sid in out: continue
    if q.startswith('doi:'):
        m=json.load(urllib.request.urlopen('https://api.crossref.org/works/'+q[4:],timeout=40))['message']
        out[sid]=dict(id=sid,doi=m['DOI'],title=m['title'][0],first=m['author'][0]['family'],year=m['issued']['date-parts'][0][0],journal=(m.get('container-title') or [''])[0]); print('OK ',sid); json.dump(out,open('src/data/sources.json','w'),indent=1,ensure_ascii=False); continue
    url='https://api.crossref.org/works?rows=25&mailto=simfish@gmail.com&select=DOI,title,author,issued,container-title&query.bibliographic='+urllib.parse.quote(q+' '+au+' '+yr)
    try: items=json.load(urllib.request.urlopen(url,timeout=40))['message']['items']
    except Exception as e: print('ERR',sid,e); continue
    hit=None
    for it in items:
        fa=(it.get('author') or [{}])[0].get('family','')
        y=(it.get('issued',{}).get('date-parts') or [[0]])[0][0]
        t=(it.get('title') or [''])[0]
        qw=set(norm(q).split()); tw=set(norm(t).split())
        ov=len(qw&tw)/max(1,len(qw))
        if norm(au) in norm(fa) and abs((y or 0)-int(yr))<=1 and ov>0.6:
            hit=dict(id=sid,doi=it['DOI'],title=t,first=fa,year=y,journal=(it.get('container-title') or [''])[0]); break
    if hit: out[sid]=hit; print('OK ',sid,hit['year'],hit['journal'][:30],'|',hit['title'][:80])
    else:
        print('MISS',sid,[( (i.get('author') or [{}])[0].get('family'),(i.get('issued',{}).get('date-parts') or [[0]])[0][0],(i.get('title') or [''])[0][:70]) for i in items[:3]])
    json.dump(out,open('src/data/sources.json','w'),indent=1,ensure_ascii=False)
