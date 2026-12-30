// Independent axes for nomenclature; deliberately a curated record-level index,
// not a particle-level annotation or a classifier trained on marker abundance.
import {routeForRecord} from './pathways.js';
import {modules} from './machinery.js';
import {originTrailFor} from './origin-trails.js';
export const originNames={endosomal:'Endosomal',surface:'Plasma membrane',autophagy:'Autophagy-associated',ciliary:'Ciliary membrane',fragment:'Bulk extrusion / fragmentation',migration:'Retraction fiber',organelle:'Organelle-associated',bacterial:'Bacterial membrane',unresolved:'Unresolved / mixed',nonvesicular:'Not applicable (non-vesicular)'};
export const evidenceNames={direct:'Origin-linked experimental model',context:'Context-dependent / candidate origin',partial:'Partial mechanism',unknown:'Subcellular origin unresolved',nonvesicular:'Non-EV entity'};
const routeOrigin={exosome:'endosomal',rab11:'endosomal',lc3:'autophagy',ectosome:'surface',armm:'surface',platelet:'surface',rbc:'surface',matrix:'surface',ciliary:'ciliary',midbody:'fragment',apoptotic:'fragment',oncosome:'fragment',blebbisome:'fragment',exopher:'fragment',muscle:'fragment',cardiac:'autophagy',migrasome:'migration',mito:'organelle',omv:'bacterial',senescent:'endosomal',tau:'endosomal',bcell:'endosomal'};
const fraction=new Set(['exo-s','exo-l']);
export const classificationFor=v=>{
 const p=routeForRecord(v.id);
 const non=p.id==='nonvesicular';
 const unresolved=p.id==='mixed'||p.id==='arc'||p.id==='plant-food'||fraction.has(v.id);
 const special=v.id==='lc3-ev';
 const origin=non?'nonvesicular':unresolved?'unresolved':routeOrigin[p.id]||'unresolved';
 const basis=non?'nonvesicular':unresolved?'unknown':p.level==='Partial mechanism'?'partial':p.level==='Context-dependent analogy'||special?'context':'direct';
 const audit=originTrailFor(v,basis);
 const evidence=audit.grade;
 // Module associations are keyed to teaching routes, not measured in each record.
 const linked=unresolved||non?[]:modules.filter(m=>m.edges.some(e=>e.route===p.id)).map(m=>m.id);
 const density=v.membrane.match(/~?[\d.]+(?:–|-)[\d.]+\s*g\/mL/)?.[0]||null;
 const entity=non?'nonvesicular':(v.flags.includes('product')||v.id==='plant-eln')?'preparation':'ev';
 const note=fraction.has(v.id)?'Historical Exo-S/Exo-L AF4 fractions: size separation and proteomic enrichment do not establish origin.':p.id==='arc'?'Arc capsid is cargo; the origin of its membrane is not established by cargo identity.':non?'No delimiting lipid bilayer; not an EV.':special?'LC3-dependent cargo loading is a pathway association; not every LC3-positive sample has a proven single release route.':p.note;
 return {origin,evidence,entity,linked,density,note,route:p.id,audit};
};
export const sizeRelation=(lo,hi,cutoff)=>hi<cutoff?'below':lo>=cutoff?'above':'crosses';
export const examples=[
 {id:'exo',label:'Endosomal sEV / exosome',lo:30,hi:150,origin:'endosomal',entity:'ev',record:'exosome',note:'Released ILV; endosomal origin must be shown.'},
 {id:'s-ecto',label:'Small ectosome',lo:30,hi:150,origin:'surface',entity:'ev',record:'small-ecto',note:'Direct plasma-membrane budding; same illustrative size interval.'},
 {id:'l-ecto',label:'Larger ectosome',lo:150,hi:1000,origin:'surface',entity:'ev',record:'microvesicle',note:'Size does not make a separate mechanism; can exceed 1 µm.'},
 {id:'ilv',label:'Intraluminal vesicle (ILV)',lo:30,hi:150,origin:'endosomal',entity:'intracellular',note:'Inside an endosome; not yet an EV.'},
 {id:'endo',label:'Endosome / MVB',lo:200,hi:1500,origin:'endosomal',entity:'intracellular',note:'Intracellular organelle; diameter varies substantially.'},
];
export const matchesDiameter=(rows,n)=>rows.filter(x=>x.lo<=n&&x.hi>=n);
export function filterRecords(records,{origin='all',evidence='all',entity='all',size='all',cutoff=200,machinery='all',density='all',q=''}={}){
 return records.filter(v=>{
  const c=classificationFor(v);
  return (origin==='all'||c.origin===origin)&&(evidence==='all'||c.evidence===evidence)&&(entity==='all'||c.entity===entity)&&(size==='all'||sizeRelation(v.size.lo,v.size.hi,cutoff)===size)&&(machinery==='all'||c.linked.includes(machinery))&&(density==='all'||(density==='reported')===Boolean(c.density))&&(!q||[v.name,v.short,v.origin,...v.machinery,...v.lipids].join(' ').toLowerCase().includes(q.toLowerCase()));
 });
}
// Explicit teaching rules: known diameter cannot compensate for missing release,
// enclosure or origin evidence. At the chosen threshold, size is operational.
export function suggestName({released,bilayer,origin,proof,diameter,cutoff}){
 if(!released)return 'Intracellular structure — not an EV';
 if(!bilayer)return 'Extracellular particle — EV identity not established';
 const size=diameter<cutoff?'small EV':'medium/large EV';
 if(!proof||origin==='unresolved')return size+' (operational designation)';
 if(origin==='endosomal')return 'Exosome (demonstrated endosomal origin)';
 if(origin==='surface')return 'Ectosome (demonstrated plasma-membrane origin)';
 return size+' with demonstrated '+originNames[origin].toLowerCase()+' association; specify exact route';
}
export const machineryTable=[
 ['ESCRT-0','HRS/HGS · STAM1/2','Ubiquitin and PI(3)P-dependent cargo capture','escrt0','zero','early sorting; not scission'],
 ['ESCRT-I','TSG101 · VPS28 · VPS37A–D','Adaptor recruitment, bud formation','escrt1','one','also used in ARRDC1-mediated surface budding'],
 ['ESCRT-II','VPS25 · VPS36 · SNF8/VPS22','Bud stabilization and ESCRT-III recruitment','escrt2','two','complex-level evidence, not every paralog independently'],
 ['ESCRT-III','CHMP proteins · IST1','Neck remodeling and scission','chmp','three','other reverse-topology events use related machinery'],
 ['VPS4','VPS4A/B','ATP-driven remodeling and recycling of ESCRT-III','vps4','four','not an exosome-specific marker'],
 ['Alternative recruitment','ALIX/PDCD6IP · SDCBP/syntenin','Cargo sorting and budding via syndecan–syntenin–ALIX','alix','zero','may recruit ESCRT; not necessarily ESCRT-independent'],
 ['Lipid-dependent','SMPD3/nSMase2 · ceramide','Lipid-domain formation / ILV budding in defined contexts','ceramide','two','not all routes depend on SMPD3'],
 ['Tetraspanin','CD63 · CD9 · CD81','Membrane organization and cargo sorting; location differs by model','cd63','early','marker enrichment is not route proof'],
 ['MVB docking','RAB27A/B','Docking and secretion in studied cells','rab27','late','docking is distinct from membrane fusion'],
 ['MVB fusion','STX4 · SNAP23 · VAMP7','SNARE-mediated fusion in studied cancer cell models','snare','release','different SNARE complexes can act in other systems'],
];
