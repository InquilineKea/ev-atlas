import React, { useMemo, useState } from "react";
import sources from "./data/sources.json";
import { vesicles } from "./data/vesicles";
import { uptake, journey } from "./data/uptake";
import { secretomes } from "./data/secretomes";
import { organoidEdges } from "./data/organoid-communication";
import { sizeBands, methods, separation, isev } from "./data/sizeclasses";
import { statuses } from "./data/glyphs";
import { Status, Sources as SourceList } from "./common";

export function citations() {
  const by = {};
  const add = (id, where) => ((by[id] ||= new Set()).add(where));
  for (const v of vesicles) {
    v.size.src.forEach((s) => add(s, v.short));
    v.claims.forEach((c) => c.src.forEach((s) => add(s, v.short)));
  }
  uptake.forEach((u) => u.src.forEach((s) => add(s, "Uptake")));
  journey.forEach((u) => u.src.forEach((s) => add(s, "Uptake")));
  secretomes.forEach((u) => u.src.forEach((s) => add(s, "Secretomes")));
  organoidEdges.forEach((e) => e.src.forEach((s) => add(s, "Organoid communication")));
  [...sizeBands, ...methods, ...separation, ...isev.flatMap((g) => g.items)].forEach((u) => u.src.forEach((s) => add(s, "Size & ISEV")));
  ["yang2026","wallis2021","evtrack2017","welsh2020","lucien2023","flow2025","norman2021","puzar2018"].forEach(id => add(id, "Aging & replication audit"));
  return by;
}

// Every evidence-labelled statement in the atlas as one flat list.
export function allClaims() {
  const out = [];
  for (const v of vesicles) {
    out.push({ text: `Diameter ${v.size.lo}–${v.size.hi} nm.${v.size.note ? ` ${v.size.note}` : ""}`, status: v.size.status, src: v.size.src, where: v.short, ev: v.id });
    for (const c of v.claims) out.push({ ...c, where: v.short, ev: v.id });
  }
  for (const u of uptake) out.push({ text: `${u.ligand} → ${u.receptor} (${u.cell}): ${u.outcome}.`, status: u.status, src: u.src, where: "Uptake", uptake: u.id });
  for (const e of organoidEdges) out.push({text: `${e.title}: ${e.effect} ${e.boundary}`, status:e.status, src:e.src, where:"Organoid communication"});
  for (const g of isev) for (const c of g.items) out.push({ ...c, where: "ISEV guidance" });
  for (const m of [...methods, ...separation]) out.push({ text: `${m.name}: ${m.note || m.what}`, status: m.status, src: m.src, where: "Sizing methods" });
  return out;
}

function Claims({ onSelect, onUptake }) {
  const [q, setQ] = useState("");
  const [on, setOn] = useState([]);
  const [n, setN] = useState(60);
  const all = useMemo(allClaims, []);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = all.filter((c) => (!on.length || on.includes(c.status)) && words.every((w) => `${c.text} ${c.where}`.toLowerCase().includes(w)));
  const count = (k) => all.filter((c) => c.status === k).length;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Every claim, by strength of evidence ({list.length} of {all.length})</h2>
        <input className="plain-input" value={q} onChange={(e) => { setQ(e.target.value); setN(60); }} placeholder="Filter claims" aria-label="Filter claims" />
      </div>
      <div className="toggles" role="group" aria-label="Evidence label">
        {Object.keys(statuses).map((k) => (
          <button key={k} className={on.includes(k) ? "on" : ""} aria-pressed={on.includes(k)} title={statuses[k].text} onClick={() => { setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k]); setN(60); }}>
            {k} <span className="numeric">{count(k)}</span>
          </button>
        ))}
        {on.length > 0 && <button onClick={() => setOn([])}>Show all</button>}
      </div>
      <ul className="claims all-claims">
        {list.slice(0, n).map((c, i) => (
          <li key={i}>
            <Status s={c.status} />
            {c.ev ? <button className="linklike where" onClick={() => onSelect(c.ev)}>{c.where}</button> : c.uptake ? <button className="linklike where" onClick={() => onUptake(c.uptake)}>{c.where}</button> : <span className="where muted">{c.where}</span>}
            <span>{c.text}</span> <SourceList ids={c.src} />
          </li>
        ))}
        {!list.length && <li className="muted">No claims match.</li>}
      </ul>
      {list.length > n && <button className="linklike" onClick={() => setN(n + 200)}>Show {Math.min(200, list.length - n)} more</button>}
    </section>
  );
}

export default function Sources({ onSelect, onUptake }) {
  const [q, setQ] = useState("");
  const cited = useMemo(citations, []);
  const shortToId = Object.fromEntries(vesicles.map((v) => [v.short, v.id]));
  const list = Object.values(sources)
    .filter((s) => cited[s.id])
    .filter((s) => !q || `${s.first} ${s.year} ${s.title} ${s.journal}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.first.localeCompare(b.first) || a.year - b.year);
  const counts = {};
  vesicles.forEach((v) => v.claims.forEach((c) => (counts[c.status] = (counts[c.status] || 0) + 1)));
  return (
    <div className="page">
      <header className="page-head">
        <h1>Evidence & sources</h1>
        <p>Every claim carries an evidence label and links to its DOI. Nothing here is medical advice.</p>
      </header>
      <div className="two-col">
        <section className="card">
          <h2>Evidence labels</h2>
          <table className="table">
            <tbody>{Object.entries(statuses).map(([k, s]) => <tr key={k}><td><Status s={k} /></td><td>{s.text}</td><td className="numeric">{counts[k] || 0} claims</td></tr>)}</tbody>
          </table>
        </section>
        <section className="card">
          <h2>Method</h2>
          <ul className="method">
            <li>Nomenclature follows MISEV2023: "exosome" only when endosomal origin is shown, otherwise small/large EV.</li>
            <li>Sizes are literature ranges for each preparation; methods (NTA, TEM, AF4, flow) disagree and ranges overlap.</li>
            <li>The 3-D viewer draws the ~5 nm bilayer and each molecule at real size relative to the vesicle (textbook approximate dimensions), and states the enlargement factor where a vesicle is too large for that. Shapes are simplified surfaces, not solved structures; counts mark how often cargo is reported, not copies per vesicle.</li>
            <li>Bulk EV preparations co-isolate lipoproteins, exomeres and protein; several "EV cargo" reports (dsDNA, Ago2, some miRNA) have been revised by high-resolution isolation.</li>
            <li>Citation metadata was resolved from Crossref by DOI; claims were checked against Europe PMC abstracts.</li>
          </ul>
        </section>
      </div>
      <Claims onSelect={onSelect} onUptake={onUptake} />
      <section className="card">
        <div className="card-head">
          <h2>Bibliography ({list.length})</h2>
          <input className="plain-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter sources" aria-label="Filter sources" />
        </div>
        <ol className="biblio">
          {list.map((s) => (
            <li key={s.id}>
              <a href={s.doi ? `https://doi.org/${s.doi}` : s.url} target="_blank" rel="noreferrer">{s.first} {s.year}. {s.title}</a>
              <small> {s.journal}{s.doi ? ` · doi:${s.doi}` : ""}</small>
              <span className="cited">
                {[...cited[s.id]].map((w) => shortToId[w] ? <button key={w} className="linklike" onClick={() => onSelect(shortToId[w])}>{w}</button> : <span key={w}>{w}</span>)}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
