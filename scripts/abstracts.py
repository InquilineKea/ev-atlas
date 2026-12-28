import json,urllib.request,urllib.parse,sys
d=json.load(open('src/data/sources.json'))
for k in sys.argv[1:]:
    doi=d[k]['doi']
    u='https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&query='+urllib.parse.quote('DOI:"%s"'%doi)
    r=json.load(urllib.request.urlopen(u,timeout=40))['resultList']['result']
    print('##',k, (r[0].get('abstractText','') if r else 'NONE')[:2200].replace('<i>','').replace('</i>',''),'\n')
