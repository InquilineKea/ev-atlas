import React from "react";
import { vesicles } from "./data/vesicles";
import { uptake, uptakeById } from "./data/uptake";
import { glyphs } from "./data/glyphs";
import { Sources, Status, Thumb, sizeText } from "./common";

const toxicGlyphs = ["aggregate", "xeno", "viral", "mtdna", "mito", "dsdna", "checkpoint", "lps", "cytokine"];

function Card({ v, onSelect }) {
  const bad = [...v.surface, ...v.lumen].filter((s) => toxicGlyphs.includes(s.glyph));
  const routes = v.uptake.map((id) => uptakeById[id]);
  return (
    <article className="tox-card">
      <button className="tox-head" onClick={() => onSelect(v.id)}>
        <Thumb v={v} size={46} />
        <span><strong>{v.short}</strong><small>{v.family} · <span className="numeric">{sizeText(v.size)}</span></small></span>
      </button>
      <ul className="cargo">{(bad.length ? bad : v.lumen.slice(0, 2)).map((s) => <li key={s.label}><i style={{ background: glyphs[s.glyph].color }} />{s.label}</li>)}</ul>
      {routes.length > 0 && <p className="small"><b>Taken up by</b> {[...new Set(routes.map((u) => u.cell))].join("; ")}</p>}
    </article>
  );
}

export default function Toxic({ onSelect, onUptake }) {
  const toxic = vesicles.filter((v) => v.flags.includes("toxic"));
  const eaten = vesicles.filter((v) => v.flags.includes("clearance") || v.flags.includes("immune"));
  const eat = uptake.filter((u) => u.group === "Immune clearance & eat-me");
  return (
    <div className="page">
      <header className="page-head">
        <h1>Toxic cargo & immune uptake</h1>
        <p>Vesicles that carry misfolded proteins, oncogenes, viral material, drugs or danger signals, and the macrophages, microglia and dendritic cells that take them up. Clearance can protect tissue, or spread cargo when phagocytes re-release it.</p>
      </header>
      <section className="card">
        <h2>Eat-me vs don't-eat-me</h2>
        <div className="eatme">
          <div className="eat-col eat">
            <h3>Eat-me / capture</h3>
            {eat.filter((u) => u.id !== "cd47").map((u) => (
              <button key={u.id} className="pair" onClick={() => onUptake(u.id)}>
                <span className="lig">{u.ligand}</span><span className="arrow">→</span><span className="rec">{u.receptor}</span>
                <small>{u.cell}</small>
              </button>
            ))}
          </div>
          <div className="eat-col dont">
            <h3>Don't-eat-me</h3>
            {eat.filter((u) => u.id === "cd47").map((u) => (
              <button key={u.id} className="pair" onClick={() => onUptake(u.id)}>
                <span className="lig">{u.ligand}</span><span className="arrow">⊣</span><span className="rec">{u.receptor}</span>
                <small>{u.outcome}</small>
              </button>
            ))}
            <p className="small">PS exposure on the outer leaflet drives clearance; CD47 on exosomes reduces monocyte uptake and lengthens circulation. <Status s="Animal" /> <Sources ids={["kamerkar2017"]} /></p>
            <p className="small">In mice, intravenously injected EVs (including engineered and therapeutic ones) leave the blood within minutes, mostly to liver and spleen macrophages. <Status s="Animal" /> <Sources ids={["imai2015", "wiklander2015"]} /></p>
          </div>
        </div>
      </section>
      <section className="card">
        <h2>Toxic and pathogenic cargo ({toxic.length})</h2>
        <div className="tox-grid">{toxic.map((v) => <Card key={v.id} v={v} onSelect={onSelect} />)}</div>
      </section>
      <section className="card">
        <h2>Taken up by, or made by, immune cells ({eaten.length})</h2>
        <div className="tox-grid">{eaten.map((v) => <Card key={v.id} v={v} onSelect={onSelect} />)}</div>
      </section>
    </div>
  );
}
