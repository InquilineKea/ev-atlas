"""Reproduce source-data subset from Mathieu et al. (2021), DOI 10.1038/s41467-021-24384-2.
Arguments: MOESM4.xlsx (GFP/NT), MOESM5.xlsx (CD9/CD63), MOESM6.xlsx (figures), output.
No raw MS reprocessing. Preserve native ratios, p-values, missing fields, row provenance,
authors' highlighted control selections, and detection-only sentinels as categories.
"""
import sys,json,math,hashlib
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET
ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
def workbook(path):
    with ZipFile(path) as z:
        ss=[''.join(x.itertext()) for x in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns)]
        rel={x.get('Id'):x.get('Target').lstrip('/') for x in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
        styles=ET.fromstring(z.read('xl/styles.xml')).find('m:cellXfs',ns)
        data={}
        for sheet in ET.fromstring(z.read('xl/workbook.xml')).findall('.//m:sheet',ns):
            target=rel[sheet.get('{'+ns['r']+'}id')]
            root=ET.fromstring(z.read(target if target.startswith('xl/') else 'xl/'+target));rows={};fills={}
            for row in root.findall('.//m:row',ns):
                n=int(row.get('r'));cells={}
                for c in row.findall('m:c',ns):
                    col=c.get('r').rstrip('0123456789')
                    v=c.find('m:v',ns);val=v.text if v is not None else None
                    if c.get('t')=='s' and val is not None:val=ss[int(val)]
                    elif c.get('t')=='inlineStr':val=''.join(c.find('m:is',ns).itertext())
                    elif val is not None:
                        try:val=float(val);val=int(val) if val.is_integer() else val
                        except ValueError:pass
                    if val is not None:
                        cells[col]=val
                        if col=='A':fills[n]=int(styles[int(c.get('s','0'))].get('fillId','0'))
                if cells:rows[n]=cells
            data[sheet.get('name')]=(rows,fills)
        return data
paths=list(map(Path,sys.argv[1:4]));out=Path(sys.argv[4] if len(sys.argv)>4 else 'src/data/mathieu-marker-evidence.json')
controls,quant,figs=map(workbook,paths)
def contrast_rows(sheet):
    time=3
    for row,d in sheet[0].items():
        if d.get('A')=='24h':time=24
        if isinstance(d.get('C'),(int,float)) and isinstance(d.get('D'),(int,float)):
            yield (time,row,d)
membership={}
for title,side in [('Enriched with CD63','CD63'),('Enriched with CD9','CD9')]:
    for t,r,d in contrast_rows(quant[title]):
        membership[(t,d['A'])]=(side,d.get('J'),d.get('K'),r)
records=[]
for t,r,d in contrast_rows(quant['Quantified proteins']):
    side,loc,manual,source_row=membership.get((t,d['A']),(None,None,None,None))
    sentinel=d['D'] in (-1000,1000)
    if sentinel:
        assert d['C'] in (.001,1000) and d.get('E') is None
        category='CD9-only' if d['D']>0 else 'CD63-only'
        assert side==category.split('-')[0]
    else:
        assert abs(math.log2(d['C'])-d['D'])<1e-8
        category=side+'-enriched' if side else 'within-2fold' if abs(d['D'])<1 else 'other-quantified'
    records.append(dict(time=t,row=r,accession=d['A'],symbols=d['B'],description=d.get('I'),rawRatio=d['C'],rawLog2=d['D'],log2=None if sentinel else d['D'],p=d.get('E'),cv=d.get('F'),peptides=d['G'],mw=d['H'],category=category,annotation=loc,manual=manual,enrichedRow=source_row))
assert len(records)==730 and len(set((d['time'],d['accession']) for d in records))==730
control_records=[]
for title,(rows,fills) in controls.items():
    for row,d in rows.items():
        if not isinstance(d.get('D'),(int,float)):continue
        sentinel=d['D'] in (-1000,1000)
        assert not sentinel or d['C'] in (.001,1000)
        cr=d.get('J')
        found=int(cr.split('/')[0]) if isinstance(cr,str) and '/' in cr else None
        rule=d['D']>0 and (found is None or found<=200)
        selected=fills[row]==3
        control_records.append(dict(sample=title,row=row,accession=d['A'],symbols=d['B'],rawRatio=d['C'],rawLog2=d['D'],p=d.get('E'),cv=d.get('F'),peptides=d['G'],crapome=cr,found=found,selected=selected,simpleRule=rule,avgSC=d.get('K'),maxSC=d.get('L')))
def col(i):
    s=''
    while i:
        i,r=divmod(i-1,26);s=chr(65+r)+s
    return s
def vals(d,indices):
    return [d.get(col(i)) for i in indices]
def matrix(sheet,start,end,cols,labels):
    rows=figs[sheet][0];return [{'label':label,'row':i,'values':vals(rows[i],cols)} for i,label in zip(range(start,end+1),labels)]
f1=figs['Figure 1 c'][0]
ip=[]
for i,cap in [(4,'IgG'),(6,'CD63'),(8,'CD9')]:
    for j,measure in [(5,'CD63'),(6,'CD9')]:
        ip.append(dict(capture=cap,marker=measure,row=i,ip=vals(f1[i],[j,j+4,j+8]),flowThrough=vals(f1[i+1],[j,j+4,j+8])))
track=[]
for row,d in figs['Figure 2 b'][0].items():
    if not isinstance(d.get('A'),(int,float)):continue
    track.append(dict(row=row,time=d['A'],golgi63=vals(d,[2,3,4]),golgi9=vals(d,[5,6,7]),large63=vals(d,[8,9,10]),small63=vals(d,[11,12,13]),small9=vals(d,[14,15,16]),pearson=vals(d,[17,18,19])))
rab7=[dict(row=r,replicate=1 if r<28 else 2,values=vals(d,[4,5,6])) for r,d in figs['Figure 2 d'][0].items() if isinstance(d.get('D'),(int,float))]
# Fig5c construct responses and Fig7e endogenous marker treated/control source ratios.
mutant=matrix('Figure 5 c',3,5,[2,3,4],['Replicate 1','Replicate 2','Replicate 3'])
viability=matrix('Figure 7 b',3,8,[2,3,4],[f'Replicate {n}' for n in range(1,7)])
particles=matrix('Figure 7 c',3,8,[2,3,4,5],[f'Replicate {n}' for n in range(1,7)])
perturb=[]
for row,d in figs['Figure 7 e'][0].items():
    if row<3:continue
    perturb.append(dict(row=row,marker=d['A'],symbol={'Syntenin':'SDCBP','Lamp1':'LAMP1','Basigin':'BSG','AChe':'ACHE'}.get(d['A'],d['A']),**{k:vals(d,range(2+i*6,8+i*6)) for i,k in enumerate(['Baf200','GW200','Baf10','GW10','BafCL','GWCL'])}))
assert len(track)==62 and len(ip)==6 and len(rab7)==47 and len(perturb)==8
src={'paper':'https://pmc.ncbi.nlm.nih.gov/articles/PMC8289845/','doi':'10.1038/s41467-021-24384-2','license':'https://creativecommons.org/licenses/by/4.0/','pride':'https://www.ebi.ac.uk/pride/archive/projects/PXD021515','workbooks':[{'id':n,'url':f'https://pmc-oa-opendata.s3.amazonaws.com/PMC8289845.1/41467_2021_24384_MOESM{n}_ESM.xlsx','sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for n,p in zip([4,5,6],paths)]}
result=dict(source=src,records=records,controls=control_records,figures=dict(ip=ip,track=track,rab7=rab7,mutant=mutant,viability=viability,particles=particles,perturb=perturb))
out.write_text(json.dumps(result,separators=(',',':'),ensure_ascii=False)+'\n')
from collections import Counter
print('comparison records',len(records),'unique accessions',len({x['accession'] for x in records}),'category by time',Counter((x['time'],x['category']) for x in records))
print('controls',len(control_records),'selection',Counter((x['sample'],x['selected']) for x in control_records),'simple-rule discrepancies',[(x['sample'],x['row'],x['accession']) for x in control_records if x['selected']!=x['simpleRule']])
print('figure rows',[(k,len(v)) for k,v in result['figures'].items()])
