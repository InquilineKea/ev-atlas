import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {organoidEdges, scopes, channelTypes, routeStages, causalChecks} from "../src/data/organoid-communication.js";
import {byId} from "../src/data/vesicles.js";
import {statuses} from "../src/data/glyphs.js";
const sources=JSON.parse(readFileSync(new URL("../src/data/sources.json",import.meta.url),"utf8"));
test("organoid evidence records are complete and refer to existing records and sources",()=>{
  assert.equal(new Set(organoidEdges.map(e=>e.id)).size,organoidEdges.length);
  for(const e of organoidEdges){
    assert.ok(scopes[e.scope]&&statuses[e.status],e.id);
    for(const f of ["donor","receiver","platform","carrier","origin","cargo","transport","effect","evidence","boundary","soluble"]) assert.ok(typeof e[f]==="string"&&e[f].length>5,e.id+":"+f);
    assert.ok(e.src.length&&e.src.every(s=>sources[s]),e.id);
    assert.ok(e.related.length&&e.related.every(id=>byId[id]),e.id);
  }
  assert.equal(organoidEdges.filter(e=>e.scope==="paired").length,3);
  assert.equal(organoidEdges.find(e=>e.id==="msc-kidney-liver").scope,"external");
  assert.equal(organoidEdges.find(e=>e.id==="brain-matrix").scope,"profiling");
  assert.equal(organoidEdges.find(e=>e.id==="kidney-development").scope,"developmental");
  assert.equal(new Set(channelTypes.map(c=>c.id)).size,4);
  assert.equal(routeStages.length,5);
  assert.ok(causalChecks.length>=5);
});
import {evidenceGates,gates,gateStates,numericPanels,gliomaConditions} from "../src/data/organoid-evidence.js";
test("claim-specific evidence matrix covers every study; negative results distinct from unknown",()=>{
 assert.equal(evidenceGates.length,6);
 assert.equal(Object.keys(gates).length,organoidEdges.length);
 for(const e of organoidEdges) {
  assert.equal(gates[e.id].length,6,e.id);
  assert.ok(gates[e.id].every(g=>gateStates[g.state]&&g.detail.length>10),e.id);
  assert.equal(gates[e.id][5].state,"unresolved",e.id);
 }
 assert.equal(gates["glioma-cortex"][3].state,"negative");
 assert.equal(gates["brain-matrix"][1].state,"not-applicable");
 assert.equal(gates["tspan6-intestine"][1].state,"unresolved");
 assert.equal(gates["tspan6-intestine"][4].state,"shown");
 assert.equal(gliomaConditions.filter(c=>c[1]==="not-detected").length,3);
});
test("reported ELISA and NTA values are unit-specific; nondetect remains a bound",()=>{
 assert.equal(numericPanels["tspan6-intestine"][0].rows[1].mean,293.1);
 assert.equal(numericPanels["tspan6-intestine"][1].rows[2].upper,.05);
 assert.equal(numericPanels["tspan6-intestine"][1].rows[2].mean,undefined);
 assert.deepEqual(numericPanels["spinal-pattern"][0].rows.map(r=>r.mean),[278,294,210]);
});
