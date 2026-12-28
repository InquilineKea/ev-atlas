import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {summarize,positiveLog2,markerPerturbation,markerFilter,crossTime,pearsonPairs} from '../src/marker-model.js';
const raw=JSON.parse(fs.readFileSync(new URL('../src/data/mathieu-marker-evidence.json',import.meta.url),'utf8'));
const older=JSON.parse(fs.readFileSync(new URL('../src/data/blebbisome-proteomics.json',import.meta.url),'utf8'));
test('source rows and detection-only codes preserved without invented effects',()=>{
 assert.equal(raw.records.length,730);assert.equal(new Set(raw.records.map(r=>r.accession)).size,454);
 for(const [t,n] of [[3,333],[24,397]])assert.equal(raw.records.filter(r=>r.time===t).length,n);
 const only=raw.records.filter(r=>r.log2===null);assert.equal(only.length,346);
 assert.ok(only.every(r=>Math.abs(r.rawLog2)===1000&&r.p===null&&r.category.endsWith('-only')));
 assert.ok(raw.records.filter(r=>r.log2!==null).every(r=>Math.abs(Math.log2(r.rawRatio)-r.log2)<1e-8));
 assert.equal(markerFilter(raw.records,{time:3,query:'TSG101'})[0].category,'CD9-only');
 assert.ok(markerFilter(raw.records,{time:3,maxP:.05}).every(r=>r.log2!==null&&r.p<=.05));
});
test('time and cross-study matches only on exact accessions',()=>{
 let x=crossTime(raw.records);assert.equal(x.both.length,276);assert.equal(x.finite.length,157);
 assert.equal(x.only3.length,57);assert.equal(x.only24.length,121);
 assert.ok(Math.abs(pearsonPairs(x.finite)-.16680570236596465)<1e-12);
 const m=new Set(older.rows.map(r=>r[1]));assert.equal(new Set(raw.records.filter(r=>m.has(r.accession)).map(r=>r.accession)).size,269);
 const bsg=x.both.find(r=>r.accession==='P35613');assert.ok(bsg.a.log2<0&&bsg.b.log2>0);
});
test('actual source control green selection and simple-rule discrepancy',()=>{
 assert.equal(raw.controls.length,1653);assert.equal(raw.controls.filter(r=>r.selected).length,894);
 assert.equal(raw.controls.filter(r=>r.selected!==r.simpleRule).length,5);
 assert.deepEqual(['CD63 3h','CD9 3h','CD63 24h','CD9 24h'].map(s=>raw.controls.filter(r=>r.sample===s&&r.selected).length),[234,186,247,227]);
});
test('native IP shares and live tracking measured source dimensions',()=>{
 assert.equal(raw.figures.track.length,62);assert.equal(raw.figures.track[0].time,-4);assert.equal(raw.figures.track.at(-1).time,118);
 assert.equal(raw.figures.rab7.length,47);
 for(const r of raw.figures.ip)for(let i=0;i<3;i++)assert.ok(Math.abs(r.ip[i]+r.flowThrough[i]-100)<1e-8);
 let v=raw.figures.ip.find(r=>r.capture==='CD63'&&r.marker==='CD9');assert.ok(Math.abs(summarize(v.ip).mean-54.21370036404793)<1e-10);
});
test('paired lysate correction and source missingness never impute zero',()=>{
 const cd63=raw.figures.perturb.find(r=>r.symbol==='CD63'),lamp=raw.figures.perturb.find(r=>r.symbol==='LAMP1'),ache=raw.figures.perturb.find(r=>r.symbol==='ACHE');
 assert.equal(summarize(markerPerturbation(cd63,'Baf','10')).n,0);
 assert.equal(summarize(markerPerturbation(ache,'Baf','200')).n,0);
 assert.equal(summarize(markerPerturbation(ache,'Baf','200',false)).n,3);
 assert.ok(Math.abs(summarize(markerPerturbation(lamp,'Baf','200')).mean-5.104168800236603)<1e-12);
 assert.equal(positiveLog2(null),null);assert.equal(positiveLog2(0),null);
 assert.equal(raw.figures.particles.filter(r=>r.values[0]!==null).length,6);
 assert.equal(raw.figures.particles.filter(r=>r.values[2]!==null).length,3);
});
