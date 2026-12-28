"""Extract selected public numeric workbook columns, not authors' paths or embedded code.
Source: Jeppesen, Sanchez et al., Nature Cell Biology 2025, DOI 10.1038/s41556-025-01621-0,
CC BY 4.0. Supply the original MOESM18 xlsx downloaded through the PMC open-data bucket.
Transforms: selected columns, explicit missing values, group IDs preserved, no images.
"""
import json, hashlib, sys
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as E
src=Path(sys.argv[1]); dest=Path(sys.argv[2] if len(sys.argv)>2 else 'src/data/blebbisome-data.json')
ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
with ZipFile(src) as z:
 ss=[''.join(si.itertext()) for si in E.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns)]
 rel={e.get('Id'):e.get('Target').lstrip('/') for e in E.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
 wb=E.fromstring(z.read('xl/workbook.xml'));data={}
 for s in wb.findall('.//m:sheet',ns):
  name=s.get('name'); f=rel[s.get('{'+ns['r']+'}id')]; f=f if f.startswith('xl/') else 'xl/'+f
  rows=[]
  for row in E.fromstring(z.read(f)).findall('.//m:row',ns):
   n=int(row.get('r')); cells={}
   for c in row.findall('m:c',ns):
    v=c.find('m:v',ns);val=v.text if v is not None else None
    if c.get('t')=='s' and val is not None:val=ss[int(val)]
    elif val is not None:
     try:val=float(val);val=int(val) if val.is_integer() else val
     except ValueError:pass
    if val is not None:cells[c.get('r').rstrip('0123456789')]=val
   if cells:rows.append((n,cells))
  data[name]=rows
def num(v): return v if isinstance(v,(int,float)) else None
def select(name,cols,pred):
 return [[row]+[r.get(c) for c in cols] for row,r in data[name] if pred(r)]
obj={
 'source':{'doi':'10.1038/s41556-025-01621-0','paper':'https://pmc.ncbi.nlm.nih.gov/articles/PMC11906356/','workbook':'https://pmc-oa-opendata.s3.amazonaws.com/PMC11906356.1/41556_2025_1621_MOESM18_ESM.xlsx','license':'https://creativecommons.org/licenses/by/4.0/','sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'transformation':'Selected original numeric and categorical columns from source-data workbook; source row number preserved; paths and embedded code omitted. No imputation.'},
 'knockdown':{'sheet':'ExtendedDataFig3_BlebbisomeKDs','columns':['sourceRow','treatment','experiment','blebbisomes','cells','ratio'],'rows':select('ExtendedDataFig3_BlebbisomeKDs','ABCDE',lambda r:num(r.get('B')) is not None and num(r.get('C')) is not None)},
 'formation':{'sheet':'ExtendedDataFig9_formation','columns':['sourceRow','experiment','field','type','events','vesicles','vesiclesPerCell','vesiclesPerEvent'],'rows':select('ExtendedDataFig9_formation','NOPQRST',lambda r:r.get('P') in ['Blebbisome','Migrasome'])},
 'uptake':{'sheet':'Fig 5 Exosome','columns':['sourceRow','cellLine','experiment','rawPuncta','rawPresence','adjustedPuncta','adjustedPresence','rawDiameter','adjustedDiameter'],'rows':select('Fig 5 Exosome','BCDEHIFG',lambda r:num(r.get('C')) is not None and r.get('B') in ['B16','DKO','MDA','Enriched Blebbisomes'])},
 'tmre':{'sheet':'Fig 1G,H TMRE ','columns':['sourceRow','timepoint','object','type','normalized'],'rows':select('Fig 1G,H TMRE ','ABIJ',lambda r:num(r.get('A')) is not None and r.get('I') in ['Cell','Blebbisome'] and num(r.get('J')) is not None)},
 'oncosome':{'sheet':'Fig3 TMRE_EVs','columns':['sourceRow','experiment','object','type','area','diameter','normalizedMitotracker','normalizedTmreMax','mitochondriaPresent'],'rows':select('Fig3 TMRE_EVs','BCDEFLNP',lambda r:r.get('D') in ['Blebbisome','Oncosome'])},
 'organelle':{'sheet':'Table 1 Organelle','columns':['sourceRow','experiment','object','marker','present','mvb'],'rows':select('Table 1 Organelle','BCDEF',lambda r:num(r.get('B')) is not None and num(r.get('E')) is not None)},
 'size':{'sheet':'Fig 1b Size ','columns':['sourceRow','cellLine','experiment','rawDiameter','adjustedDiameter','rawArea','adjustedArea'],'rows':select('Fig 1b Size ','BCDEFH',lambda r:r.get('B') in ['B16','DKO','MDA','Enriched Blebbisomes'] and num(r.get('C')) is not None)}
}
# An authored blank cached string is missing, not a numerical zero.
for table in obj.values():
 if 'rows' in table: table['rows']=[[None if x=='' else x for x in row] for row in table['rows']]
dest.write_text(json.dumps(obj,separators=(',',':'),ensure_ascii=False)+'\n')
print({k:len(v['rows']) for k,v in obj.items() if 'rows' in v})
