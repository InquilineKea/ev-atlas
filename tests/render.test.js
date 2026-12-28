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
  } finally {
    await server.close();
  }
});
