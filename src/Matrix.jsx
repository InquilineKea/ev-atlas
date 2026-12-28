import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import { vesicles, families, byId } from "./data/vesicles";
import { glyphs, statuses } from "./data/glyphs";
import { uptakeById } from "./data/uptake";
import { typical } from "./data/sizeclasses";
import { Status, Sources, SizeBar, sizeText, familyColor, lifeById, flagLabels } from "./common";

const cols = Object.keys(glyphs);
const surfaceCols = cols.filter((k) => glyphs[k].place === "surface");
const lumenCols = cols.filter((k) => glyphs[k].place !== "surface");

// Emphasis (0–5+) and the labels behind it for one vesicle × glyph cell.
export function cell(v, k) {
  const hits = [...v.surface, ...v.lumen].filter((s) => s.glyph === k);
  let n = hits.reduce((a, s) => a + s.n, 0);
  const labels = hits.map((s) => s.label);
  if (k === "ps" && !hits.length && v.viz?.ps) {
    n = Math.max(1, Math.round(v.viz.ps * 5));
    labels.push("Phosphatidylserine exposed");
  }
  return { n, labels };
}

function Heat({ picked, toggle, onSelect }) {
  const [sort, setSort] = useState("family");
  const [fam, setFam] = useState("");
  const rows = useMemo(() => {
    const list = vesicles.filter((v) => !fam || v.family === fam);
    if (sort === "size") return list.slice().sort((a, b) => typical(a) - typical(b));
    if (sort === "family") return list;
    return list.slice().sort((a, b) => cell(b, sort).n - cell(a, sort).n);
  }, [sort, fam]);
  const used = (k) => vesicles.filter((v) => cell(v, k).n).length;
  const head = (k) => (
    <th key={k} className={`mx-col ${sort === k ? "on" : ""}`}>
      <button onClick={() => setSort(sort === k ? "family" : k)} title={`${glyphs[k].label}: in ${used(k)} of ${vesicles.length}. Click to sort by it.`}>
        <span>{glyphs[k].label.replace(/ \(.*/, "")}</span>
      </button>
    </th>
  );
  return (
    <section className="card">
      <div className="card-head">
        <h2>Cargo and marker matrix</h2>
        <div className="mx-controls">
          <select value={fam} onChange={(e) => setFam(e.target.value)} aria-label="Family in matrix">
            <option value="">All catalog groups</option>
            {families.map((f) => <option key={f}>{f}</option>)}
          </select>
          <select value={cols.includes(sort) ? "col" : sort} onChange={(e) => setSort(e.target.value)} aria-label="Row order">
            <option value="family">Order by family</option>
            <option value="size">Order by size</option>
            {cols.includes(sort) && <option value="col">Order by {glyphs[sort].label.replace(/ \(.*/, "")}</option>}
          </select>
        </div>
      </div>
      <p className="small muted">Rows are particles, columns are the {cols.length} marker and cargo classes. Darker cells mean the cargo is reported more prominently, not more copies. Click a column to sort by it, a name to open it, or tick up to four rows to compare below.</p>
      <div className="mx-wrap">
        <table className="mx">
          <thead>
            <tr>
              <th className="mx-name" />
              <th colSpan={surfaceCols.length} className="mx-group">On the surface</th>
              <th colSpan={lumenCols.length} className="mx-group">Packaged inside</th>
            </tr>
            <tr>
              <th className="mx-name" />
              {surfaceCols.map(head)}
              {lumenCols.map(head)}
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id} className={picked.includes(v.id) ? "picked" : ""}>
                <th className="mx-name">
                  <input type="checkbox" checked={picked.includes(v.id)} onChange={() => toggle(v.id)} disabled={!picked.includes(v.id) && picked.length >= 4} aria-label={`Compare ${v.short}`} />
                  <i style={{ background: familyColor[v.family] }} />
                  <button className="linklike" onClick={() => onSelect(v.id)} title={`${v.name} · ${sizeText(v.size)}`}>{v.short}</button>
                </th>
                {[...surfaceCols, ...lumenCols].map((k, i) => {
                  const c = cell(v, k);
                  return (
                    <td key={k} className={i === surfaceCols.length ? "mx-split" : ""} title={c.n ? `${v.short}: ${c.labels.join("; ")}` : undefined}>
                      {c.n ? <b style={{ background: glyphs[k].color, opacity: 0.3 + 0.7 * Math.min(1, c.n / 5) }} /> : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const statusOrder = Object.keys(statuses);

function Compare({ picked, toggle, onSelect, onUptake }) {
  const vs = picked.map((id) => byId[id]).filter(Boolean);
  if (!vs.length) return (
    <section className="card"><h2>Side-by-side comparison</h2><p className="muted">Tick two to four rows in the matrix to compare them here.</p></section>
  );
  // A glyph class is "shared" when every compared vesicle has it.
  const shared = new Set(cols.filter((k) => vs.length > 1 && vs.every((v) => cell(v, k).n)));
  const marks = (v, arr) => (
    <div className="chips">
      {arr.map((s) => (
        <span key={s.label} className={`chip ${shared.has(s.glyph) ? "shared" : ""}`} title={`${glyphs[s.glyph].label}${shared.has(s.glyph) ? " · shared by all compared" : vs.length > 1 ? " · not in all compared" : ""}`}>
          <i style={{ background: glyphs[s.glyph].color }} />{s.label}
        </span>
      ))}
      {!arr.length && <span className="muted small">None</span>}
    </div>
  );
  const list = (arr) => <ul className="cmp-list">{arr.map((x) => <li key={x}>{x}</li>)}</ul>;
  const rows = [
    ["Diameter", (v) => <><span className="numeric">{sizeText(v.size)}</span> <Status s={v.size.status} /><SizeBar size={v.size} color={familyColor[v.family]} /></>],
    ["Family", (v) => <span style={{ color: familyColor[v.family] }}>{v.family}</span>],
    ["Membrane", (v) => v.membrane],
    ["Origin", (v) => v.origin],
    ["Biogenesis machinery", (v) => list(v.machinery)],
    ["Surface markers", (v) => marks(v, v.surface)],
    ["Packaged cargo", (v) => marks(v, v.lumen)],
    ["Lipids", (v) => list(v.lipids)],
    ["Secreted by", (v) => list(v.secretedBy)],
    ["Uptake routes", (v) => v.uptake.length ? (
      <ul className="cmp-list">{v.uptake.map((id) => <li key={id}><button className="linklike" onClick={() => onUptake(id)}>{uptakeById[id].ligand} → {uptakeById[id].receptor}</button></li>)}</ul>
    ) : <span className="muted small">None described</span>],
    ["Life stage", (v) => <div className="chips">{v.life.map((l) => <span key={l} className="chip" style={{ borderColor: lifeById[l].color }}><i style={{ background: lifeById[l].color }} />{lifeById[l].label}</span>)}{v.flags.map((f) => <span key={f} className={`chip flag-${f}`}>{flagLabels[f]}</span>)}</div>],
    ["Evidence", (v) => <div className="chips">{statusOrder.filter((s) => v.claims.some((c) => c.status === s)).map((s) => <span key={s} className="cmp-ev"><Status s={s} /> {v.claims.filter((c) => c.status === s).length}</span>)}</div>],
    ["Key claims", (v) => <ul className="claims">{v.claims.slice(0, 4).map((c) => <li key={c.text}><Status s={c.status} /> <span>{c.text}</span> <Sources ids={c.src} /></li>)}</ul>],
  ];
  return (
    <section className="card">
      <h2>Side-by-side comparison</h2>
      {vs.length > 1 && <p className="small muted">Solid chips are marker or cargo classes every compared particle has; dashed chips are not shared by all.</p>}
      <div className="mx-wrap">
        <table className="table cmp" style={{ minWidth: 160 + vs.length * 240 }}>
          <thead>
            <tr>
              <th />
              {vs.map((v) => (
                <th key={v.id}>
                  <button className="linklike" onClick={() => onSelect(v.id)}>{v.name}</button>
                  <button className="cmp-x" onClick={() => toggle(v.id)} aria-label={`Remove ${v.short}`}><X size={13} /></button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, f]) => <tr key={label}><th>{label}</th>{vs.map((v) => <td key={v.id}>{f(v)}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Matrix({ picked, setPicked, onSelect, onUptake }) {
  const toggle = (id) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(0, 4));
  return (
    <div className="page">
      <header className="page-head">
        <h1>Compare cargo & markers</h1>
        <p>What each particle carries and displays, all at once. No single marker identifies a vesicle type; the pattern across markers does.</p>
      </header>
      <Heat picked={picked} toggle={toggle} onSelect={onSelect} />
      <Compare picked={picked} toggle={toggle} onSelect={onSelect} onUptake={onUptake} />
    </div>
  );
}
