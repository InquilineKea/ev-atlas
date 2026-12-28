import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { vesicles, families, byId } from "../src/data/vesicles.js";
import { glyphs, statuses, lifeStages } from "../src/data/glyphs.js";
import { uptake, uptakeById, uptakeGroups, journey } from "../src/data/uptake.js";
import { secretomes } from "../src/data/secretomes.js";
import { sizeBands, bandOf, methods, separation, isev } from "../src/data/sizeclasses.js";

const sources = JSON.parse(readFileSync(new URL("../src/data/sources.json", import.meta.url), "utf8"));
const life = new Set(lifeStages.map((l) => l.id));
const flags = new Set(["toxic", "immune", "clearance", "diet", "product"]);

test("every vesicle is complete and internally consistent", () => {
  assert.equal(new Set(vesicles.map((v) => v.id)).size, vesicles.length);
  for (const v of vesicles) {
    assert.ok(families.includes(v.family), v.id);
    assert.ok(v.size.lo > 0 && v.size.hi > v.size.lo && v.size.hi <= 20000, `${v.id} size`);
    assert.ok(statuses[v.size.status], `${v.id} size status`);
    for (const k of ["name", "short", "membrane", "origin", "summary"]) assert.ok(typeof v[k] === "string" && v[k].length > 2, `${v.id}.${k}`);
    for (const k of ["machinery", "lipids", "secretedBy", "lumen", "life", "claims"]) assert.ok(Array.isArray(v[k]) && v[k].length, `${v.id}.${k}`);
    assert.ok(Array.isArray(v.surface), `${v.id}.surface`);
    for (const s of [...v.surface, ...v.lumen]) assert.ok(glyphs[s.glyph] && s.label && s.n > 0, `${v.id} glyph ${s.glyph}`);
    for (const u of v.uptake) assert.ok(uptakeById[u], `${v.id} uptake ${u}`);
    for (const l of v.life) assert.ok(life.has(l), `${v.id} life ${l}`);
    for (const f of v.flags) assert.ok(flags.has(f), `${v.id} flag ${f}`);
    for (const c of v.claims) {
      assert.ok(statuses[c.status], `${v.id} claim status ${c.status}`);
      // Only "Unproven" claims may stand without a citation: they assert an absence of evidence.
      assert.ok(c.src.length || c.status === "Unproven", `${v.id} uncited: ${c.text}`);
      for (const s of c.src) assert.ok(sources[s], `${v.id} source ${s}`);
    }
    for (const s of v.size.src) assert.ok(sources[s], `${v.id} size source ${s}`);
  }
});

test("requested classes are present", () => {
  for (const id of ["exosome", "exo-s", "exo-l", "exomere", "supermere", "microvesicle", "apoptotic", "exopher-neuron", "exopher-cardiac", "migrasome", "mitovesicle", "human-milk-ev", "bovine-milk-ev", "rejuvenation-product", "cosmetic-exo", "senescent-ev", "aged-plasma-ev", "esc-ev", "embryo-ev", "tau-ev", "abeta-ev", "asyn-ev", "prion-ev", "dc-exo"]) assert.ok(byId[id], id);
  for (const l of life) assert.ok(vesicles.some((v) => v.life.includes(l)), l);
  for (const f of flags) assert.ok(vesicles.some((v) => v.flags.includes(f)), f);
});

test("uptake routes, journey and secretomes cite known sources", () => {
  for (const u of uptake) {
    assert.ok(uptakeGroups.includes(u.group) && statuses[u.status], u.id);
    assert.ok(u.src.length && u.src.every((s) => sources[s]), `${u.id} sources`);
  }
  for (const j of journey) assert.ok(j.src.every((s) => sources[s]), j.id);
  for (const p of secretomes) {
    assert.ok(life.has(p.life) && statuses[p.status], p.id);
    assert.ok(p.src.length && p.src.every((s) => sources[s]), `${p.id} sources`);
    assert.ok(p.evs.every((id) => byId[id]), `${p.id} evs`);
  }
});

test("sources have a DOI or URL", () => {
  for (const s of Object.values(sources)) assert.ok((s.doi || s.url) && s.title && s.first && s.year, s.id);
});

test("size bands cover every vesicle and ISEV guidance is cited", () => {
  for (const v of vesicles) assert.ok(bandOf(v), `${v.id} has no size band`);
  for (const r of [...sizeBands, ...methods, ...separation, ...isev.flatMap((g) => g.items)]) {
    assert.ok(r.src.length, `uncited: ${r.name || r.text}`);
    for (const s of r.src) assert.ok(sources[s], `missing source ${s}`);
    if (r.status) assert.ok(statuses[r.status], r.status);
  }
  for (const m of methods) assert.ok(m.lo > 0 && m.hi > m.lo, m.name);
});
