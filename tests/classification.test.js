import test from 'node:test';
import assert from 'node:assert/strict';
import {vesicles,byId} from '../src/data/vesicles.js';
import {classificationFor,examples,matchesDiameter,sizeRelation,filterRecords,suggestName,originNames,evidenceNames,machineryTable} from '../src/data/classification.js';
import {byModule} from '../src/data/machinery.js';
import {routeForRecord} from '../src/data/pathways.js';
test('same 100-nm diameter spans endosomal, surface and intracellular examples',()=>{
 const hits=matchesDiameter(examples,100);assert.deepEqual(hits.map(x=>x.id),['exo','s-ecto','ilv']);assert.equal(hits.filter(x=>x.entity==='ev').length,2);assert.equal(hits.find(x=>x.id==='ilv').entity,'intracellular');
 assert.equal(sizeRelation(30,150,200),'below');assert.equal(sizeRelation(50,200,200),'crosses');assert.equal(sizeRelation(200,300,200),'above');
});
test('evidence not a function of markers or diameter; AF4 labels are not classified as exosomes',()=>{
 assert.equal(classificationFor(byId.exosome).origin,'endosomal');assert.equal(classificationFor(byId['small-ecto']).origin,'surface');
 for(const k of ['exo-s','exo-l','arc','young-plasma-ev']){assert.equal(classificationFor(byId[k]).origin,'unresolved');assert.equal(classificationFor(byId[k]).evidence,'unknown')}
 for(const k of ['exo-s','exo-l']){assert.equal(routeForRecord(k).id,'mixed');assert.equal(byId[k].family,'Operational size fractions')}
 const copy={...byId['young-plasma-ev'],size:byId.exosome.size,machinery:byId.exosome.machinery};assert.equal(classificationFor(copy).origin,'unresolved');
 assert.equal(classificationFor(byId.exomere).entity,'nonvesicular');
});
test('independent filter intersections and unknown route evidence stay intact',()=>{
 for(const v of vesicles){const c=classificationFor(v);assert.ok(originNames[c.origin]&&evidenceNames[c.evidence]&&c.note);assert.ok(c.linked.every(k=>byModule[k]));if(c.evidence==='unknown')assert.deepEqual(c.linked,[])}
 const f=filterRecords(vesicles,{origin:'surface',size:'below',cutoff:200,machinery:'escrt1'});assert.ok(f.some(v=>v.id==='armm'));assert.ok(f.every(v=>classificationFor(v).origin==='surface'&&v.size.hi<200&&classificationFor(v).linked.includes('escrt1')));
 assert.ok(filterRecords(vesicles,{density:'reported'}).length>0);assert.ok(filterRecords(vesicles,{density:'missing'}).length>0);
});
test('naming rule needs demonstrated origin and a released membrane-bounded particle',()=>{
 const x={released:true,bilayer:true,origin:'endosomal',proof:false,diameter:100,cutoff:200};
 assert.match(suggestName(x),/small EV/);assert.match(suggestName({...x,proof:true}),/Exosome/);
 assert.match(suggestName({...x,origin:'surface',proof:true}),/Ectosome/);assert.match(suggestName({...x,released:false,proof:true}),/not an EV/);assert.match(suggestName({...x,bilayer:false,proof:true}),/not established/);assert.match(suggestName({...x,diameter:220}),/medium\/large EV/);
});
test('endosomal molecular table references actual modules and distinct fusion from docking',()=>{
 assert.equal(machineryTable.length,10);for(const row of machineryTable)assert.ok(byModule[row[3]]);
 assert.ok(byModule.snare.genes.includes('VAMP7'));assert.ok(byModule.rab27.genes.includes('RAB27A'));assert.equal(byModule.cd63.edges.length,2);
});

test('record origin audits never upgrade a size, marker or cargo-defined unknown; all records have auditable fields',async()=>{
 const {readFileSync}=await import('node:fs');
 const sources=JSON.parse(readFileSync(new URL('../src/data/sources.json',import.meta.url),'utf8'));
 const unresolved=filterRecords(vesicles,{origin:'unresolved'});
 assert.equal(unresolved.length,31); // adds native plant EVs with heterogeneous, unresolved subcellular origins
 for(const v of vesicles){
   const c=classificationFor(v),a=c.audit;
   assert.ok(a.model&&a.preparation&&a.observation&&a.scope&&a.verification);
   assert.equal(a.grade,c.evidence);
   assert.ok(a.refs.length>0,v.id+' needs a citation or an explicit no-source record');
   for(const r of a.refs) assert.ok(typeof r==='string' ? sources[r]?.doi||sources[r]?.url : /^https:\/\/doi.org\//.test(r.url),v.id+' origin trail source invalid');
   if(c.evidence==='direct') assert.match(a.verification,/Primary observation checked/);
   if(c.evidence==='unknown') {
     assert.equal(c.origin,'unresolved'); assert.deepEqual(c.linked,[]);
     const changed={...v,size:byId.exosome.size,machinery:byId.exosome.machinery,surface:byId.exosome.surface,lumen:byId.exosome.lumen};
     assert.equal(classificationFor(changed).evidence,'unknown');
   }
 }
 for(const id of ['exo-s','exo-l']){
  const a=classificationFor(byId[id]).audit;
  assert.match(a.preparation,/AF4/);assert.match(a.scope,/origin|endosomal/);
  assert.equal(a.grade,'unknown');assert.ok(a.refs.includes('zhang2018'));
 }
 assert.match(classificationFor(byId['small-ecto']).audit.observation,/CD9/);
 assert.match(classificationFor(byId['armm']).audit.observation,/PSAP/);
 assert.equal(classificationFor(byId['rbc-ev']).evidence,'context');
 assert.equal(classificationFor(byId['matrix-vesicle']).evidence,'context');
 assert.equal(classificationFor(byId['oncogene-mv']).evidence,'context');
 assert.equal(classificationFor(byId.arc).evidence,'unknown');
 assert.match(classificationFor(byId.arc).audit.refs[0].url,/2017\.12\.024/);
});

test('pathway grade agrees with origin audit when evidence is not source-tracked',()=>{
 for(const id of ['rbc-ev','matrix-vesicle','oncogene-mv','lc3-ev'])assert.equal(routeForRecord(id).level,'Context-dependent analogy');
 assert.equal(routeForRecord('arc').level,'Origin unresolved');
 for(const id of ['exomere','supermere','lipoprotein'])assert.equal(routeForRecord(id).level,'Non-EV entity');
});

test('native plant EVs and food-derived preparations are separate and neither is assigned a universal endosomal origin',()=>{
 const native = byId['plant-apoplast'], food=byId['plant-eln'];
 assert.equal(native.family,food.family);
 assert.ok(native.aliases.includes('PDEVs') && food.aliases.includes('PDEVs'));
 const a=classificationFor(native), b=classificationFor(food);
 assert.equal(a.origin,'unresolved'); assert.equal(a.evidence,'context'); assert.equal(a.entity,'ev');
 assert.equal(b.origin,'unresolved'); assert.equal(b.evidence,'unknown'); assert.equal(b.entity,'preparation');
 assert.equal(routeForRecord(native.id).id,'plant-native'); assert.equal(routeForRecord(food.id).id,'plant-food');
 assert.ok(native.claims.some(c=>c.status==='Contested'&&c.src.includes('koch2025')&&c.src.includes('cai2018plant')));
 assert.ok(b.audit.refs.includes('thieron2024'));
});
