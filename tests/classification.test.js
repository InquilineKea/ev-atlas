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
