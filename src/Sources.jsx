import React, { useMemo, useState } from "react";
import sources from "./data/sources.json";
import { vesicles } from "./data/vesicles";
import { uptake, journey } from "./data/uptake";
import { secretomes } from "./data/secretomes";
import { sizeBands, methods, separation, isev } from "./data/sizeclasses";
import { statuses } from "./data/glyphs";
import { Status } from "./common";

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
  [...sizeBands, ...methods, ...separation, ...isev.flatMap((g) => g.items)].forEach((u) => u.src.forEach((s) => add(s, "Size & ISEV")));
  return by;
}

export default function Sources({ onSelect }) {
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
