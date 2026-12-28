import React, { useState } from "react";
import { vesicles, families } from "./data/vesicles";
import { familyColor, logPos, nm, sizeText, Status, Thumb, Sources } from "./common";
import { sizeBands, bandOf, typical, methods, separation, isev } from "./data/sizeclasses";

// Familiar objects for scale (rounded textbook values).
const refs = [
  { label: "HDL", n: 10 },
  { label: "Ribosome", n: 25 },
  { label: "HIV-1 virion", n: 120 },
  { label: "E. coli width", n: 1000 },
  { label: "Platelet", n: 2500 },
  { label: "Red blood cell", n: 7500 },
];

// Routes drawn on the cell schematic; ids are vesicles opened on click.
const routes = [
  { id: "microvesicle", label: "Microvesicles", sub: "Outward plasma-membrane budding", x: 260, y: 16, anchor: "middle", bud: [260, 52, 7], path: "M260 96 L260 60" },
  { id: "exopher-neuron", label: "Exophers", sub: "Extrusion of aggregates + organelles", x: 150, y: 70, anchor: "end", bud: [170, 82, 11], path: "M200 122 L178 92" },
  { id: "migrasome", label: "Migrasomes", sub: "Left on retraction fibres", x: 120, y: 166, anchor: "end", bud: [136, 172, 8], path: "M176 172 L144 172" },
  { id: "apoptotic", label: "Apoptotic bodies", sub: "Cell-death fragmentation", x: 150, y: 262, anchor: "end", bud: [168, 252, 8], path: "M200 224 L174 246" },
  { id: "mitovesicle", label: "Mitovesicles", sub: "Double membrane, from mitochondria", x: 372, y: 70, anchor: "start", bud: [358, 80, 5], path: "M292 142 L354 84" },
  { id: "exosome", label: "Exosomes", sub: "MVB fuses with plasma membrane", x: 384, y: 166, anchor: "start", bud: [370, 170, 4], path: "M316 196 L366 172" },
  { id: "exomere", label: "Exomeres / supermeres", sub: "Non-vesicular, route unknown", x: 372, y: 262, anchor: "start", bud: [358, 256, 2], path: "M310 232 L354 254" },
];

function CellMap({ onSelect }) {
  return (
    <svg className="cellmap" viewBox="-50 0 620 290" role="img" aria-label="Where each EV type comes from in a cell">
      <ellipse cx="260" cy="172" rx="84" ry="76" className="cell" />
      <circle cx="236" cy="184" r="24" className="nucleus" />
      <text x="236" y="187" className="tiny" textAnchor="middle">nucleus</text>
      <circle cx="304" cy="204" r="16" className="mvb" />
      {[[-6, -4], [5, -6], [0, 6], [7, 5], [-7, 6]].map(([dx, dy], i) => <circle key={i} cx={304 + dx} cy={204 + dy} r="3" className="ilv" />)}
      <text x="304" y="232" className="tiny" textAnchor="middle">MVB</text>
      <ellipse cx="284" cy="148" rx="12" ry="6" className="mito" transform="rotate(-25 284 148)" />
      {routes.map((r) => (
        <g key={r.id} className="route" onClick={() => onSelect(r.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onSelect(r.id)}>
          <path d={r.path} />
          <circle cx={r.bud[0]} cy={r.bud[1]} r={r.bud[2]} className="bud" />
          <text x={r.x} y={r.y} textAnchor={r.anchor}>{r.label}</text>
          <text x={r.x} y={r.y + 12} className="tiny" textAnchor={r.anchor}>{r.sub}</text>
        </g>
      ))}
    </svg>
  );
}

// Every particle drawn as a circle of its typical (geometric-mean) diameter at one linear scale.
function Lineup({ onSelect }) {
  const [z, setZ] = useState(-0.7); // log10 of px per nm
  const ppn = 10 ** z;
  const all = [
    ...vesicles.map((v) => ({ id: v.id, label: v.short, d: Math.sqrt(v.size.lo * v.size.hi), color: familyColor[v.family], v })),
    ...refs.map((r) => ({ id: "ref-" + r.label, label: r.label, d: r.n, ref: true })),
    { id: "ref-cell", label: "Typical mammalian cell", d: 15000, ref: true },
  ].sort((a, b) => a.d - b.d);
  const H = 300, base = 232;
  let x = 30;
  const placed = all.map((p) => {
    const px = p.d * ppn, w = Math.max(px, 24);
    const o = { ...p, px, cx: x + w / 2 };
    x += w + 8;
    return o;
  });
  const barNm = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].reverse().find((n) => n * ppn <= 140) || 1;
  return (
    <section className="card">
      <div className="card-head">
        <h2>To-scale lineup</h2>
        <label className="zoom">Zoom <input type="range" min="-2.2" max="1" step="0.02" value={z} onChange={(e) => setZ(+e.target.value)} aria-label="Zoom" /></label>
      </div>
      <p className="small muted">Linear scale, smallest to largest, each drawn at its typical diameter. Dashed outlines are familiar objects for reference. Zoom out to fit a whole cell; scroll sideways.</p>
      <div className="lineup">
        <svg width={x + 30} height={H} role="img" aria-label="All particles drawn to one linear scale">
          <line x1="30" x2={30 + barNm * ppn} y1={H - 14} y2={H - 14} className="lu-bar" />
          <text x={36 + barNm * ppn} y={H - 10} className="lu-barlabel">{nm(barNm)}</text>
          {placed.map((p) => {
            const r = Math.max(p.px / 2, 0.75), cy = Math.max(base - r, base - 2000);
            return (
              <g key={p.id} className={p.ref ? "lu-ref" : "lu-ev"} onClick={p.v ? () => onSelect(p.v.id) : undefined}>
                <title>{`${p.label}: ~${nm(Math.round(p.d))}`}</title>
                <circle cx={p.cx} cy={cy} r={r} fill={p.ref ? "none" : p.color} />
                <text x={p.cx} y={base + 12} transform={`rotate(40 ${p.cx} ${base + 12})`}>{p.label.length > 24 ? p.label.slice(0, 23) + "…" : p.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

// The whole atlas regrouped by typical diameter instead of by family.
function BySize({ onSelect }) {
  const [fam, setFam] = useState("");
  return (
    <section className="card">
      <div className="card-head">
        <h2>The atlas by size</h2>
        <select value={fam} onChange={(e) => setFam(e.target.value)} aria-label="Catalog group in size view">
          <option value="">All catalog groups</option>
          {families.map((f) => <option key={f}>{f}</option>)}
        </select>
      </div>
      <p className="small muted">All {vesicles.length} particles, binned by typical diameter (geometric mean of the reported range) and sorted smallest first. Dot colour represents the catalog group (not a biological lineage). "Spans" marks ranges that cross the 200 nm small/large cut-off.</p>
      {sizeBands.map((b) => {
        const rows = vesicles.filter((v) => bandOf(v) === b && (!fam || v.family === fam)).sort((x, y) => typical(x) - typical(y));
        return (
          <div key={b.id} className="band">
            <div className="band-head">
              <b className="numeric">{b.name}</b>
              <span>{b.term}</span>
              <span className="numeric muted">{rows.length}</span>
            </div>
            <p className="small muted">{b.note} <Sources ids={b.src} /></p>
            <div className="band-items">
              {rows.map((v) => (
                <button key={v.id} className="band-item" onClick={() => onSelect(v.id)} title={`${v.name}: ${sizeText(v.size)} (${v.size.status})`}>
                  <i style={{ background: familyColor[v.family] }} />
                  <span>{v.short}</span>
                  <em className="numeric">{sizeText(v.size)}</em>
                  {v.size.lo < 200 && v.size.hi > 200 && <small>spans</small>}
                </button>
              ))}
              {!rows.length && <span className="small muted">None in this catalog group.</span>}
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default function Sizes({ onSelect }) {
  const [fam, setFam] = useState("");
  const rows = vesicles.filter((v) => !fam || v.family === fam).slice().sort((a, b) => a.size.lo - b.size.lo || a.size.hi - b.size.hi);
  return (
    <div className="page">
      <header className="page-head">
        <h1>Size & biogenesis</h1>
        <p>Some EV names describe origin; others describe physical properties or samples. Ranges overlap heavily, which is why MISEV recommends "small EV" / "large EV" with explicit method and cut-off unless subcellular origin is shown.</p>
      </header>
      <div className="two-col">
        <section className="card">
          <h2>Where they come from</h2>
          <CellMap onSelect={onSelect} />
          <p className="small muted">Schematic. Click a route to open that vesicle in the atlas.</p>
        </section>
        <section className="card">
          <h2>Operational diameter bins</h2>
          <a className="button-link" href="?tab=classification">Explore independent classification axes →</a>
          <table className="table">
            <thead><tr><th>Typical diameter</th><th>ISEV term</th><th className="numeric">In atlas</th></tr></thead>
            <tbody>
              {sizeBands.map((b) => (
                <tr key={b.id}><td className="numeric">{b.name}</td><td>{b.term}</td><td className="numeric">{vesicles.filter((v) => bandOf(v) === b).length}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="small muted">MISEV asks that "small" and "large" be defined by a stated cut-off and method (commonly 200 nm), not treated as fixed classes. <Status s="Approximate" /> <Sources ids={["misev2018", "misev2023"]} /></p>
        </section>
      </div>
      <BySize onSelect={onSelect} />
      <Lineup onSelect={onSelect} />
      <section className="card">
        <div className="card-head">
          <h2>Every vesicle on one log scale</h2>
          <select value={fam} onChange={(e) => setFam(e.target.value)} aria-label="Catalog group">
            <option value="">All catalog groups</option>
            {families.map((f) => <option key={f}>{f}</option>)}
          </select>
        </div>
        <div className="ruler">
          <div className="ruler-axis">
            {[10, 30, 100, 300, 1000, 3000, 10000].map((t) => <span key={t} style={{ left: `${logPos(t)}%` }}>{nm(t)}</span>)}
          </div>
          <div className="ruler-refs">
            {refs.map((r) => <span key={r.label} style={{ left: `${logPos(r.n)}%` }} title={`${r.label} ≈ ${nm(r.n)}`}>{r.label}</span>)}
          </div>
          {rows.map((v) => (
            <button key={v.id} className="ruler-row" onClick={() => onSelect(v.id)} title={`${v.name}: ${sizeText(v.size)}`}>
              <span className="ruler-label"><Thumb v={v} size={20} />{v.short}</span>
              <span className="ruler-track">
                {[10, 100, 1000, 10000].map((t) => <i key={t} className="grid" style={{ left: `${logPos(t)}%` }} />)}
                <span className={`ruler-bar ${v.size.status === "Approximate" ? "approx" : ""}`} style={{ left: `${logPos(v.size.lo)}%`, width: `${Math.max(logPos(v.size.hi) - logPos(v.size.lo), 0.8)}%`, background: familyColor[v.family] }} />
                <em className="numeric" style={{ left: `calc(${logPos(v.size.hi)}% + 6px)` }}>{sizeText(v.size)}</em>
              </span>
            </button>
          ))}
        </div>
        <div className="family-key">{families.map((f) => <span key={f}><i style={{ background: familyColor[f] }} />{f}</span>)}</div>
      </section>
      <section className="card">
        <h2>What each sizing method can see</h2>
        <p className="small muted">A reported EV size depends on the instrument. Bars show the rounded working range; the shaded column is the small-EV window (50–200 nm).</p>
        <div className="methods">
          {methods.map((m) => (
            <div key={m.name} className="method">
              <div className="method-name"><b>{m.name}</b><span className="small muted">{m.sees}</span></div>
              <div className="ruler-track method-track">
                <i className="sev-window" style={{ left: `${logPos(50)}%`, width: `${logPos(200) - logPos(50)}%` }} />
                {[10, 100, 1000, 10000].map((t) => <i key={t} className="grid" style={{ left: `${logPos(t)}%` }} />)}
                <span className="ruler-bar" style={{ left: `${logPos(m.lo)}%`, width: `${logPos(m.hi) - logPos(m.lo)}%`, background: "var(--accent)" }} />
              </div>
              <p className="small">{m.note} <Status s={m.status} /> <Sources ids={m.src} /></p>
            </div>
          ))}
        </div>
        <div className="method-axis">
          {[10, 100, 1000, 10000].map((t) => <span key={t} style={{ left: `${logPos(t)}%` }}>{nm(t)}</span>)}
        </div>
      </section>
      <div className="two-col">
        <section className="card">
          <h2>How size-based separation shapes the result</h2>
          <table className="table">
            <tbody>
              {separation.map((m) => <tr key={m.name}><td><b>{m.name}</b></td><td>{m.what} <Status s={m.status} /> <Sources ids={m.src} /></td></tr>)}
            </tbody>
          </table>
        </section>
        <section className="card">
          <h2>ISEV guidance</h2>
          <p className="small muted">Position papers of the International Society for Extracellular Vesicles that this atlas follows for names, sizes and claims.</p>
          {isev.map((g) => (
            <div key={g.group} className="isev-group">
              <h3>{g.group}</h3>
              <ul>{g.items.map((c) => <li key={c.text}>{c.text} <Status s={c.status} /> <Sources ids={c.src} /></li>)}</ul>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
