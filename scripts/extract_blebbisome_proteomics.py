"""Reproduce compact public supplementary Table 1 protein-count matrix + PCA.
Args: original MOESM3.xlsx, official HGNC complete TSV, optional output path.
Source: Jeppesen, Sanchez et al. (2025), DOI 10.1038/s41556-025-01621-0,
public data CC BY 4.0. No raw mass spectrometer reprocessing or inference.
"""
from pathlib import Path
import sys,json,csv,hashlib
from collections import defaultdict
from zipfile import ZipFile
import xml.etree.ElementTree as E
import numpy as np
src,hg=map(Path,sys.argv[1:3]);out=Path(sys.argv[3] if len(sys.argv)>3 else 'src/data/blebbisome-proteomics.json')
ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
mapping=defaultdict(list)
with hg.open() as f:
 for r in csv.DictReader(f,delimiter='\t'):
  if r['status']!='Approved':continue
  for acc in r['uniprot_ids'].split('|'):
   if acc:mapping[acc].append((r['hgnc_id'],r['symbol'],r['name']))
with ZipFile(src) as z:
 ss=[''.join(si.itertext()) for si in E.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns)]
 root=E.fromstring(z.read('xl/worksheets/sheet1.xml'))
 rows=[];headers=None
 for row in root.findall('.//m:row',ns):
  n=int(row.get('r'));cells={}
  for c in row.findall('m:c',ns):
   v=c.find('m:v',ns);val=v.text if v is not None else None
   if c.get('t')=='s' and val is not None:val=ss[int(val)]
   elif val is not None:
    try:val=float(val);val=int(val) if val.is_integer() else val
    except ValueError:pass
   if val is not None:cells[c.get('r').rstrip('0123456789')]=val
  if n==1:headers=[cells[c] for c in 'CDEFGHIJKLMN'];continue
  acc=cells['A'].split('|')[1];entry=cells['A'].split('|')[2];genes=mapping.get(acc,[])
  vals=[cells[c] for c in 'CDEFGHIJKLMN'];assert all(isinstance(x,int) and x>=0 for x in vals)
  rows.append([n,acc,entry,cells['B'],[g[1] for g in genes],[g[0] for g in genes],[g[2] for g in genes],*vals])
assert len(rows)==2950 and len({r[1] for r in rows})==2950 and headers==['Cell 1','Cell 2','Cell 3','Bleb 1','Bleb 2','Bleb 3','lEV 1','lEV 2','lEV 3','sEV 1','sEV 2','sEV 3']
X=np.asarray([r[7:] for r in rows],dtype=float).T;totals=X.sum(axis=1)
Xnorm=X/totals[:,None]*10000
def pca(D):
 y=D-D.mean(axis=0);u,s,v=np.linalg.svd(y,full_matrices=False)
 # deterministic sign anchored at largest absolute loading
 for j in range(3):
  idx=np.argmax(np.abs(v[j]))
  if v[j,idx]<0:u[:,j]*=-1;v[j]*=-1
 coords=u[:,:3]*s[:3];variance=(s*s/(s*s).sum())[:3]
 order=[]
 for j in range(3):
  idx=np.argsort(np.abs(v[j]))[::-1][:30];order.append([[int(i),float(v[j,i])] for i in idx])
 return {'scores':coords.round(8).tolist(),'explained':variance.tolist(),'topLoadings':order,'pearson':np.corrcoef(D).round(8).tolist()}
result={'source':{'paper':'https://pmc.ncbi.nlm.nih.gov/articles/PMC11906356/','doi':'10.1038/s41556-025-01621-0','workbook':'https://pmc-oa-opendata.s3.amazonaws.com/PMC11906356.1/41556_2025_1621_MOESM3_ESM.xlsx','workbookSHA256':hashlib.sha256(src.read_bytes()).hexdigest(),'hgnc':'https://storage.googleapis.com/public-download-files/hgnc/tsv/tsv/hgnc_complete_set.txt','hgncSHA256':hashlib.sha256(hg.read_bytes()).hexdigest(),'license':'https://creativecommons.org/licenses/by/4.0/','sheet':'Spectral counts for MDA-MB-231','normalization':'10000 * spectral count / sum across all 2950 source protein rows within each sample. No absolute abundance inference. PCA centered per protein, no scaling, computed across all 12 samples.'},'columns':['sourceRow','accession','entry','molecularWeight','symbols','hgncIds','geneNames',*headers],'samples':headers,'totals':totals.astype(int).tolist(),'rows':rows,'pca':{'linear':pca(Xnorm),'log':pca(np.log1p(Xnorm))}}
out.write_text(json.dumps(result,separators=(',',':'),ensure_ascii=False)+'\n')
print('rows',len(rows),'mapped',sum(bool(r[4]) for r in rows),'unique symbol',sum(len(r[4])==1 for r in rows),'unmapped',sum(not r[4] for r in rows),'multimapped',sum(len(r[4])>1 for r in rows),'totals',totals)
print('PCA linear explained',result['pca']['linear']['explained'],'log',result['pca']['log']['explained'])
print('PCA scores (log)',result['pca']['log']['scores'])
for gene in ['TSG101','SDCBP','PDCD6IP','CD63','CD9','CD81','MYH10','TUFM','TOMM20','COX4I1','NQO1','SMPD3','VPS4A','VPS4B','TSPAN4','MERTK','HGS','RAB27A','RAB27B','RAB11A','VPS37C']:
 for r in rows:
  if gene in r[4]:
   a=rows.index(r);print(gene,r[1],r[7:],np.round([np.mean(Xnorm[i:i+3,a]) for i in range(0,12,3)],2).tolist())
