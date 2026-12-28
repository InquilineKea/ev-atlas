import test from "node:test";
import assert from "node:assert/strict";
import {sphericalGeometry,concentrationCopies,occupancy,fate} from "../src/lifecycle-model.js";
test("geometry respects bilayer thickness and volumes",()=>{
 const g=sphericalGeometry(100);
 assert.ok(Math.abs(g.lumen/g.outer-.9**3)<1e-12);
 assert.ok(Math.abs(g.surfaceVolume-60)<1e-12);
 assert.ok(Math.abs(g.shell+g.lumen-g.outer)<1e-9);
 assert.equal(sphericalGeometry(10),null);
 assert.equal(sphericalGeometry(100,-2),null);
 assert.ok(Math.abs(concentrationCopies(g,1)-g.lumen*1e-24*1e-6*6.02214076e23)<1e-12);
});
test("cargo occupancy is a complete Poisson partition",()=>{
 for(const mu of [0,.001,.1,1,10,100]){
 const p=occupancy(mu);
 assert.ok(Math.abs(p.empty+p.one+p.multiple-1)<1e-12);
 assert.ok(Math.abs(p.some-1+p.empty)<1e-12);
 }
 assert.equal(occupancy(-1),null);
});
test("fate partition conserves particles across boundary and intermediate probabilities",()=>{
 for (const b of [0,.6,1])for(const e of [0,.65,1])for(const x of [0,.05,1])for(const r of [0,.2,1]){
 const f=fate(10000,b,e,x,r,.1);
 assert.ok(Math.abs(f.unbound+f.surface+f.cytosol+f.recycled+f.retained-f.n)<1e-7);
 assert.ok(Math.abs(f.cytosol-10000*b*e*x)<1e-9);
 assert.ok(f.positive<=f.cytosol+1e-9);
 }
 assert.equal(fate(100,1.01,1,1,1),null);
});
