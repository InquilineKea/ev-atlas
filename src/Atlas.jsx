import React, { Suspense, lazy, useMemo, useState } from "react";
import { Search, X, ChevronLeft, ChevronRight, Link2, Grid3x3, Check } from "lucide-react";
import { bandOf, typical } from "./data/sizeclasses";
import { vesicles, families } from "./data/vesicles";
import { glyphs, lifeStages, statuses } from "./data/glyphs";
import { uptakeById } from "./data/uptake";
const Viewer = lazy(() => import("./Viewer"));
import { PathwayPassport } from "./Pathway";
import { ClassificationBadge } from "./Classification";
import { nm, Sources, Status, LifeDots, Thumb, SizeBar, sizeText, flagLabels, familyColor, lifeById } from "./common";

export function filterVesicles(list, { q = "", family = "", life = [], flags = [], glyph = "" }) {
  const t = q.trim().toLowerCase();
  return list.filter((v) => {
    if (family && v.family !== family) return false;
    if (life.length && !life.some((l) => v.life.includes(l))) return false;
    if (flags.length && !flags.every((f) => v.flags.includes(f))) return false;
    if (glyph && ![...v.surface, ...v.lumen].some((s) => s.glyph === glyph) && !(glyph === "ps" && v.viz?.ps)) return false;
    if (!t) return true;
    const hay = [v.name, v.short, v.family, v.summary, v.origin, ...(v.aliases || []), ...v.machinery, ...v.secretedBy, ...v.surface.map((s) => s.label), ...v.lumen.map((s) => s.label), ...v.claims.map((c) => c.text)].join(" ").toLowerCase();
    return t.split(/\s+/).every((w) => hay.includes(w));
  });
}

function Legend({ v, highlight, setHighlight }) {
  const rows = (arr, where) => arr.map((s) => (
    <button key={where + s.label} className={`legend-row ${highlight === s.label ? "on" : ""}`} onClick={() => setHighlight(highlight === s.label ? null : s.label)} aria-pressed={highlight === s.label}>
      <i style={{ background: glyphs[s.glyph].color }} />
      <span>{s.label}<small>{glyphs[s.glyph].label} · ~{glyphs[s.glyph].nm >= 1000 ? `${glyphs[s.glyph].nm / 1000} µm` : `${glyphs[s.glyph].nm} nm`}</small></span>
      <em>{"●".repeat(Math.min(5, Math.ceil(s.n / 2)))}</em>
    </button>
  ));
  return (
    <div className="legend">
      <h3>{v.id === "plant-eln" ? "Preparation-associated markers (schematic)" : "On the surface"}</h3>
      {rows(v.surface, "s")}
      {!v.surface.length && !v.viz?.ps && <p className="muted small">No membrane: nothing is displayed on a bilayer.</p>}
      {v.viz?.ps && !v.surface.some((x) => x.glyph === "ps") ? <div className="legend-row static"><i style={{ background: glyphs.ps.color }} /><span>Phosphatidylserine exposed<small>Eat-me signal; drawn as pink patches</small></span></div> : null}
      <h3>{v.id === "plant-eln" ? "Reported preparation cargo (location unresolved)" : v.id === "plant-apoplast" ? "EV-associated protein cargo (schematic)" : "Packaged inside"}</h3>
      {rows(v.lumen, "l")}
      <p className="muted small">Dots show relative emphasis in the literature, not copy number. Click a row to isolate it in 3-D.</p>{v.id.startsWith("plant-") && <p className="muted small">Illustrative marker geometry only. {v.id === "plant-apoplast" ? "Alternative populations are drawn together for comparison, not demonstrated colocalization." : "The bilayer cutaway is representative; neither intact bilayers nor cargo enclosure are proven for all particles."}</p>}
    </div>
  );
}

const strength = Object.keys(statuses);
const classes = (v) => new Set([...v.surface, ...v.lumen].map((s) => s.glyph));
// Particles sharing the most marker and cargo classes (Jaccard overlap of the classes recorded here).
export function similar(v, n = 4) {
  const a = classes(v);
  if (!a.size) return [];
  return vesicles.filter((x) => x.id !== v.id).map((x) => {
    const b = classes(x), shared = [...a].filter((k) => b.has(k));
    return { x, shared, score: shared.length / (a.size + b.size - shared.length) };
  }).filter((r) => r.shared.length > 1).sort((p, q) => q.score - p.score).slice(0, n);
}

function Detail({ v, onUptake, onSelect, onCompare, prev, next }) {
  const [copied, setCopied] = useState(false);
  const counts = strength.map((k) => [k, v.claims.filter((c) => c.status === k).length]).filter(([, n]) => n);
  const claims = [...v.claims].sort((a, b) => strength.indexOf(a.status) - strength.indexOf(b.status));
  const band = bandOf(v), like = similar(v);
  const copy = () => navigator.clipboard?.writeText(window.location.href).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <div className="detail">
      <div className="detail-head">
        <div>
          <p className="eyebrow" style={{ color: familyColor[v.family] }}>{v.family}</p>
          <h2>{v.name}</h2>
        </div>
        <div className="detail-actions">
          <button className="button-link" disabled={!prev} onClick={() => onSelect(prev.id)} title={prev ? `Previous: ${prev.short}` : undefined} aria-label="Previous vesicle"><ChevronLeft size={14} /></button>
          <button className="button-link" disabled={!next} onClick={() => onSelect(next.id)} title={next ? `Next: ${next.short}` : undefined} aria-label="Next vesicle"><ChevronRight size={14} /></button>
          <button className="button-link" onClick={() => onCompare([v.id, ...like.slice(0, 2).map((r) => r.x.id)])}><Grid3x3 size={14} /> Compare</button>
          <button className="button-link" onClick={copy}>{copied ? <Check size={14} /> : <Link2 size={14} />} {copied ? "Copied" : "Copy link"}</button>
        </div>
        <div className="chips">
          {v.life.map((l) => <span key={l} className="chip" style={{ borderColor: lifeById[l].color }}><i style={{ background: lifeById[l].color }} />{lifeById[l].label}</span>)}
          {v.flags.map((f) => <span key={f} className={`chip flag-${f}`}>{flagLabels[f]}</span>)}
        </div>
      </div>
      <p className="summary">{v.summary}</p>
      {v.id.startsWith("plant-") && <section className="fact wide" aria-label="Plant-derived extracellular vesicle discussion"><h3>PDEVs: discussion &amp; further reading</h3><p><a href="https://www.rapamycin.news/t/plant-derived-extracellular-vesicles-pdevs/27135" target="_blank" rel="noreferrer">Alex K. Chen’s Rapamycin News discussion (October 2026)</a> — research questions and leads, not peer-reviewed evidence. <a href="https://doi.org/10.20517/evcna.2026.139" target="_blank" rel="noreferrer">Cheng et al., 2026 review</a> covers gut–liver communication and evidence gaps.</p><p>Plant-derived particle preparations may include nonvesicular impurities. Oral uptake of intact vesicles and cross-kingdom action in humans remain unestablished.</p><p><a href="./library/plant-eln.html#pdev-discussion">Plant evidence and original sources →</a></p></section>}
      <dl className="glance">
        <div><dt>Typical diameter</dt><dd className="numeric">{nm(Math.round(typical(v)))}</dd></div>
        <div><dt>Size band</dt><dd>{band.name}</dd></div>
        <div><dt>Surface markers</dt><dd className="numeric">{v.surface.length}</dd></div>
        <div><dt>Cargo types</dt><dd className="numeric">{v.lumen.length}</dd></div>
        <div><dt>Uptake routes</dt><dd className="numeric">{v.uptake.length}</dd></div>
        <div><dt>Evidence</dt><dd className="glance-ev">{counts.map(([k, n]) => <span key={k}><Status s={k} /> {n}</span>)}</dd></div>
      </dl>
      <section className="facts">
        <div className="fact wide">
          <h3>Diameter <span className="numeric">{sizeText(v.size)}</span> <Status s={v.size.status} /> <Sources ids={v.size.src} /></h3>
          <SizeBar size={v.size} color={familyColor[v.family]} />
          {v.size.note && <p className="small">{v.size.note}</p>}
        </div>
        <div className="fact"><h3>Membrane</h3><p>{v.membrane}</p></div>
        <div className="fact"><h3>Origin</h3><p>{v.origin}</p></div>
        <div className="fact"><h3>Biogenesis machinery</h3><ul>{v.machinery.map((m) => <li key={m}>{m}</li>)}</ul></div>
        <div className="fact"><h3>Lipids</h3><ul>{v.lipids.map((m) => <li key={m}>{m}</li>)}</ul></div>
        <div className="fact"><h3>Secreted by</h3><ul>{v.secretedBy.map((m) => <li key={m}>{m}</li>)}</ul></div>
      </section>
      <section>
        <h3>How it docks, fuses or is taken up</h3>
        {!v.uptake.length && <p className="muted">No recipient-cell uptake route is described in this record; its fate remains unresolved.</p>}
        <div className="pairs">
          {v.uptake.map((id) => {
            const u = uptakeById[id];
            return (
              <button key={id} className="pair" onClick={() => onUptake(id)}>
                <span className="lig">{u.ligand}</span>
                <span className="arrow">→</span>
                <span className="rec">{u.receptor}</span>
                <small>{u.cell} · {u.route}</small>
              </button>
            );
          })}
        </div>
      </section>
      <section>
        <h3>Evidence</h3>
        <ul className="claims">
          {claims.map((c) => (
            <li key={c.text}><Status s={c.status} /> <span>{c.text}</span> <Sources ids={c.src} /></li>
          ))}
        </ul>
      </section>
      {like.length > 0 && (
        <section>
          <h3>Closest by markers and cargo</h3>
          <p className="muted small">Particles sharing the most marker and cargo classes recorded in this atlas. Overlap in what is reported, not proof of a shared origin.</p>
          <div className="pairs">
            {like.map(({ x, shared }) => (
              <button key={x.id} className="pair like" onClick={() => onSelect(x.id)}>
                <span className="lig"><Thumb v={x} size={22} /> {x.short}</span>
                <small>{sizeText(x.size)} · shares {shared.map((k) => glyphs[k].label.toLowerCase()).join(", ")}</small>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function Atlas({ selected, onSelect, onUptake, onCompare, onLifecycle }) {
  const [q, setQ] = useState("");
  const [family, setFamily] = useState("");
  const [life, setLife] = useState([]);
  const [flags, setFlags] = useState([]);
  const [glyph, setGlyph] = useState("");
  const [cmp, setCmp] = useState("");
  const [highlight, setHighlight] = useState(null);
  const list = useMemo(() => filterVesicles(vesicles, { q, family, life, flags, glyph }), [q, family, life, flags, glyph]);
  const v = vesicles.find((x) => x.id === selected) || vesicles[0];
  const toggle = (arr, set, x) => set(arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);
  const select = (id) => { setHighlight(null); onSelect(id); };
  const openPlant = (id) => { setQ(""); setFamily(""); setLife([]); setFlags([]); setGlyph(""); setCmp(""); select(id); };
  const order = families.flatMap((f) => list.filter((x) => x.family === f));
  const onKeys = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const i = order.findIndex((x) => x.id === v.id);
    const next = order[Math.max(0, Math.min(order.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (!next) return;
    e.preventDefault();
    select(next.id);
    e.currentTarget.querySelector(`[data-id="${next.id}"]`)?.focus();
  };
  const filtered = q || family || life.length || flags.length || glyph;
  return (
    <div className="atlas">
      <aside className="library">
        <label className="search">
          <Search size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cargo, marker, cell…" aria-label="Search vesicles" />
          {q && <button onClick={() => setQ("")} aria-label="Clear search"><X size={14} /></button>}
        </label>
        <div className="filters">
          <select value={family} onChange={(e) => setFamily(e.target.value)} aria-label="Catalog group">
            <option value="">All catalog groups</option>
            {families.map((f) => <option key={f}>{f}</option>)}
          </select>
          <select value={glyph} onChange={(e) => setGlyph(e.target.value)} aria-label="Contains cargo or marker">
            <option value="">Any cargo or marker</option>
            {Object.entries(glyphs).map(([k, g]) => <option key={k} value={k}>{g.label}</option>)}
          </select>
          <div className="toggles" role="group" aria-label="Life stage">
            {lifeStages.map((l) => (
              <button key={l.id} className={life.includes(l.id) ? "on" : ""} onClick={() => toggle(life, setLife, l.id)} aria-pressed={life.includes(l.id)}>
                <i style={{ background: l.color }} />{l.label}
              </button>
            ))}
          </div>
          <div className="toggles" role="group" aria-label="Properties">
            {Object.entries(flagLabels).map(([k, l]) => (
              <button key={k} className={flags.includes(k) ? "on" : ""} onClick={() => toggle(flags, setFlags, k)} aria-pressed={flags.includes(k)}>{l}</button>
            ))}
          </div>
          <div className="count">
            {list.length} of {vesicles.length} atlas records
            {filtered && <button className="linklike" onClick={() => { setQ(""); setFamily(""); setLife([]); setFlags([]); setGlyph(""); }}>Clear filters</button>}
          </div>
        </div>
        <div className="list" onKeyDown={onKeys}>
          {families.map((f) => {
            const items = list.filter((x) => x.family === f);
            return items.length ? (
              <div key={f}>
                <p className="eyebrow list-group" style={{ color: familyColor[f] }}>{f}</p>
                {items.map((x) => (
                  <button key={x.id} data-id={x.id} className={`list-item ${x.id === v.id ? "active" : ""}`} onClick={() => select(x.id)} aria-current={x.id === v.id ? "true" : undefined}>
                    <Thumb v={x} size={36} />
                    <span><strong>{x.short}</strong><small className="numeric">{sizeText(x.size)}</small></span>
                    <LifeDots life={x.life} />
                  </button>
                ))}
              </div>
            ) : null;
          })}
          {!list.length && <p className="muted pad">No atlas records match these filters.</p>}
        </div>
      </aside>
      <main className="atlas-main">
        <section className="plant-kingdom" aria-label="Plant kingdom EV explorer">
          <div className="plant-kicker"><span aria-hidden="true">✳</span> PLANT KINGDOM · PDEVs</div>
          <h2>Plant extracellular vesicles and plant-derived nanoparticles</h2>
          <p>Same membrane-scale question, very different evidence. Naturally released apoplastic EVs are not interchangeable with juice-derived nanoparticles.</p>
          <div className="plant-choice-grid">
            <button type="button" aria-pressed={v.id === "plant-apoplast"} onClick={() => openPlant("plant-apoplast")}><strong>Plant EVs · apoplast</strong><small>Native secretion · TET8 / PEN1 · plant immunity</small></button>
            <button type="button" aria-pressed={v.id === "plant-eln"} onClick={() => openPlant("plant-eln")}><strong>Food-derived ELNs / PDNVs</strong><small>Juice or tissue processing · origin uncertain</small></button>
          </div>
          <div className="plant-links"><button type="button" className="button-link" onClick={() => onCompare(["exosome","plant-apoplast","plant-eln"])}>Compare animal exosome + both plant records</button><a href="./library/plant-eln.html#pdev-discussion">Primary literature & discussion →</a></div>
        </section>
        <ClassificationBadge v={v}/>
        <PathwayPassport v={v}/>
        <label className="compare-pick">Compare at the same scale with
          <select value={cmp} onChange={(e) => setCmp(e.target.value)}>
            <option value="">nothing</option>
            {families.map((f) => <optgroup key={f} label={f}>{vesicles.filter((x) => x.family === f && x.id !== v.id).map((x) => <option key={x.id} value={x.id}>{x.short} ({sizeText(x.size)})</option>)}</optgroup>)}
          </select>
        </label>
        <div className="viewer-row">
          <Suspense fallback={<div className="viewer viewer-loading">Loading 3-D view…</div>}>
            <Viewer vesicle={v} highlight={highlight} onHighlight={setHighlight} compare={cmp && cmp !== v.id ? vesicles.find((x) => x.id === cmp) : undefined} />
          </Suspense>
          <Legend v={v} highlight={highlight} setHighlight={setHighlight} />
        </div>
        <Detail key={v.id} v={v} onUptake={onUptake} onSelect={select} onCompare={onCompare} prev={order[order.findIndex((x) => x.id === v.id) - 1]} next={order[order.findIndex((x) => x.id === v.id) + 1]} />
        <p className="muted small statuses-key">{Object.entries(statuses).map(([k, s]) => <span key={k}><Status s={k} /> {s.text}</span>)}</p>
      </main>
    </div>
  );
}
