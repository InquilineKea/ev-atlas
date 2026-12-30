import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search as Icon } from "lucide-react";
import { vesicles } from "./data/vesicles";
import { uptake } from "./data/uptake";
import { organoidEdges, channelTypes, scopes } from "./data/organoid-communication";
import { glyphs } from "./data/glyphs";
import sources from "./data/sources.json";
import { citations } from "./Sources";
import { sizeText } from "./common";

// One flat index over everything in the atlas; built once.
function build() {
  const out = [];
  for (const v of vesicles) {
    out.push({ kind: "Vesicle", title: v.name, sub: `${sizeText(v.size)} · ${v.family}`, text: `${v.name} ${v.short} ${v.family} ${v.summary} ${v.origin} ${v.secretedBy.join(" ")} ${(v.aliases || []).join(" ")}`, ev: v.id, w: 3 });
    for (const s of [...v.surface, ...v.lumen]) out.push({ kind: glyphs[s.glyph].place === "surface" ? "Marker" : "Cargo", title: s.label, sub: `${v.short} · ${glyphs[s.glyph].label}`, text: `${s.label} ${glyphs[s.glyph].label}`, ev: v.id, w: 2 });
    for (const m of v.machinery) out.push({ kind: "Machinery", title: m, sub: v.short, text: m, ev: v.id, w: 1 });
    for (const c of v.claims) out.push({ kind: "Claim", title: c.text, sub: `${v.short} · ${c.status}`, text: c.text, ev: v.id, w: 1 });
  }
  for (const u of uptake) out.push({ kind: "Uptake route", title: `${u.ligand} → ${u.receptor}`, sub: `${u.cell} · ${u.route}`, text: `${u.ligand} ${u.receptor} ${u.cell} ${u.route} ${u.outcome}`, uptake: u.id, w: 2 });
  for (const e of organoidEdges) out.push({kind:"Organoid communication", title:e.title, sub:scopes[e.scope], text:Object.values(e).flat().join(" "), tab:"organoids", study:e.id, w:3});
  for (const c of channelTypes) out.push({kind:"Secretome", title:c.label, sub:"Organoid secretome & signaling", text:`organoid secretome ${c.label} ${c.explanation}`, tab:"secretome", w:3});
  out.push({kind:"Evidence workbench", title:"Aging-related disease EV evidence", sub:"Yang et al. 2026 review & primary studies", text:"aging senescence Yang EV disease SASP biomarkers review", tab:"quality", w:4});
  out.push({kind:"Quality audit", title:"EV quality and reproducibility audit", sub:"ISEV, EV-TRACK, calibration, contamination", text:"ISEV MISEV reproducibility quality audit EV-TRACK calibration l1cam dye artifacts wallis replication", tab:"quality", w:4});
  const cited = citations();
  for (const s of Object.values(sources)) if (cited[s.id]) out.push({ kind: "Source", title: `${s.first} ${s.year}. ${s.title}`, sub: s.journal || "", text: `${s.first} ${s.year} ${s.title} ${s.journal || ""}`, href: s.doi ? `https://doi.org/${s.doi}` : s.url, w: 0 });
  for (const e of out) e.low = e.text.toLowerCase();
  return out;
}

export function searchAll(index, q, limit = 40) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits = [];
  for (const e of index) {
    if (!words.every((w) => e.low.includes(w))) continue;
    const t = e.title.toLowerCase();
    hits.push([e.w + (t.startsWith(words[0]) ? 3 : t.includes(words[0]) ? 1.5 : 0), e]);
  }
  const seen = new Set();
  return hits.sort((a, b) => b[0] - a[0]).map((h) => h[1]).filter((e) => {
    const k = `${e.kind}|${e.title}|${e.ev || ""}`;
    return !seen.has(k) && seen.add(k);
  }).slice(0, limit);
}

export default function GlobalSearch({ onSelect, onUptake, onTab }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const input = useRef(null);
  const box = useRef(null);
  const index = useMemo(build, []);
  const hits = useMemo(() => searchAll(index, q), [index, q]);
  useEffect(() => {
    const key = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
      if ((e.key === "/" && !typing) || (e.key === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    const away = (e) => !box.current?.contains(e.target) && setOpen(false);
    window.addEventListener("keydown", key);
    window.addEventListener("mousedown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("mousedown", away);
    };
  }, []);
  const pick = (e) => {
    if (!e) return;
    if (e.ev) onSelect(e.ev);
    else if (e.uptake) onUptake(e.uptake);
    else if(e.study) window.location.assign("?tab=organoids&study="+encodeURIComponent(e.study));
    else if (e.tab) onTab?.(e.tab);
    else if (e.href) window.open(e.href, "_blank", "noopener");
    setOpen(false);
    setQ("");
    input.current?.blur();
  };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAt((i) => Math.min(hits.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter") pick(hits[at]);
    else if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
  };
  return (
    <div className="gsearch" ref={box}>
      <label>
        <Icon size={15} />
        <input ref={input} value={q} placeholder="Search everything" aria-label="Search the whole atlas" role="combobox" aria-expanded={open && !!q} aria-controls="gsearch-list"
          onChange={(e) => { setQ(e.target.value); setAt(0); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey} />
        <kbd>/</kbd>
      </label>
      {open && q.trim() && (
        <ul id="gsearch-list" role="listbox">
          {hits.map((e, i) => (
            <li key={i} role="option" aria-selected={i === at} className={i === at ? "on" : ""} onMouseEnter={() => setAt(i)} onMouseDown={(ev) => { ev.preventDefault(); pick(e); }}>
              <em>{e.kind}</em>
              <span><b>{e.title}</b><small>{e.sub}</small></span>
            </li>
          ))}
          {!hits.length && <li className="none">Nothing matches "{q}".</li>}
        </ul>
      )}
    </div>
  );
}
