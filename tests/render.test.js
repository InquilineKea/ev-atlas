import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";

test("every tab and every vesicle detail view renders", async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  try {
    const { default: App, tabs } = await server.ssrLoadModule("/src/App.jsx");
    const { vesicles } = await server.ssrLoadModule("/src/data/vesicles.js");
    const { filterVesicles } = await server.ssrLoadModule("/src/Atlas.jsx");
    const { buildVesicle } = await server.ssrLoadModule("/src/Viewer.jsx");
    for (const [tab] of tabs) {
      global.window = { location: { search: `?tab=${tab}&ev=exosome` } };
      const html = renderToString(React.createElement(App));
      assert.ok(html.includes("Extracellular vesicle atlas"), tab);
      assert.ok(!html.includes("undefined") && !html.includes("NaN"), tab);
    }
    for (const v of vesicles) {
      global.window = { location: { search: `?tab=atlas&ev=${v.id}` } };
      const html = renderToString(React.createElement(App));
      assert.ok(!html.includes("undefined") && !html.includes("NaN"), v.id);
      for (const cut of [true, false]) {
        const { items } = buildVesicle(v, { cut });
        assert.equal(items.length, v.surface.length + v.lumen.length + (v.viz?.ps && !v.surface.some((x) => x.glyph === "ps") ? 1 : 0), v.id);
        assert.ok(items.every((s) => s.objects.length > 0), `${v.id} draws every cargo item`);
      }
    }
    assert.ok(filterVesicles(vesicles, { q: "tau" }).some((v) => v.id === "tau-ev"));
    assert.ok(filterVesicles(vesicles, { life: ["embryonic"] }).every((v) => v.life.includes("embryonic")));
    assert.ok(filterVesicles(vesicles, { flags: ["toxic", "immune"] }).every((v) => v.flags.includes("toxic") && v.flags.includes("immune")));
    assert.ok(filterVesicles(vesicles, { glyph: "aggregate" }).length >= 4);
    const { cell } = await server.ssrLoadModule("/src/Matrix.jsx");
    const { searchAll } = await server.ssrLoadModule("/src/Search.jsx");
    const { allClaims } = await server.ssrLoadModule("/src/Sources.jsx");
    for (const v of vesicles) for (const s of [...v.surface, ...v.lumen]) assert.ok(cell(v, s.glyph).n > 0, `${v.id} matrix ${s.glyph}`);
    const idx = [{ kind: "Vesicle", title: "Exosome", ev: "exosome", w: 3, low: "exosome mvb" }, { kind: "Claim", title: "Tau spreads", ev: "tau-ev", w: 1, low: "tau spreads in exosome" }];
    assert.equal(searchAll(idx, "exosome")[0].ev, "exosome");
    assert.equal(searchAll(idx, "tau exo").length, 1);
    assert.equal(searchAll(idx, " ").length, 0);
    const { kindOf, kindText, modeOf } = await server.ssrLoadModule("/src/Docking.jsx");
    const { uptake } = await server.ssrLoadModule("/src/data/uptake.js");
    for (const u of uptake) { assert.ok(kindText[kindOf(u)], u.id); assert.ok(modeOf(u), u.id); }
    assert.equal(kindOf(uptake.find((u) => u.id === "mfge8")), "integrin");
    assert.equal(kindOf(uptake.find((u) => u.id === "hspg")), "hspg");
    assert.equal(kindOf(uptake.find((u) => u.id === "liver-uptake")), "unknown");
    const { similar } = await server.ssrLoadModule("/src/Atlas.jsx");
    assert.ok(similar(vesicles[0]).every((r) => r.x.id !== vesicles[0].id && r.score > 0 && r.score <= 1));
    assert.ok(allClaims().every((c) => c.text && c.status && Array.isArray(c.src)));
    assert.ok(allClaims().length > vesicles.length * 3);
  } finally {
    await server.close();
  }
});
