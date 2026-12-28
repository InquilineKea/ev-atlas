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
  assert.equal(organoidEdges.filter(e=>e.scope==="paired").length,2);
  assert.equal(organoidEdges.find(e=>e.id==="msc-kidney-liver").scope,"external");
  assert.equal(organoidEdges.find(e=>e.id==="brain-matrix").scope,"profiling");
  assert.equal(organoidEdges.find(e=>e.id==="kidney-development").scope,"developmental");
  assert.equal(new Set(channelTypes.map(c=>c.id)).size,4);
  assert.equal(routeStages.length,5);
  assert.ok(causalChecks.length>=5);
});
