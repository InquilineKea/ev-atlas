import React from "react";
import sources from "./data/sources.json";
import { glyphs, statuses, lifeStages } from "./data/glyphs";
import { families } from "./data/vesicles";

export const nm = (n) => (n >= 1000 ? `${+(n / 1000).toFixed(1)} µm` : `${n} nm`);
export const sizeText = (s) => `${nm(s.lo)}–${nm(s.hi)}`;
export const lifeById = Object.fromEntries(lifeStages.map((l) => [l.id, l]));
export const flagLabels = {
  toxic: "Toxic / pathogenic cargo",
  immune: "Immune signalling",
  clearance: "Cleared by phagocytes",
  diet: "Dietary / cross-kingdom",
  product: "Therapeutic or commercial",
};
const palette = ["#2f7fc1", "#6f5bd6", "#1f9a8a", "#c06a2b", "#b5458a", "#4f8a2c", "#22a06b", "#d08a00", "#d0384f", "#7a5af8", "#0e8fb3", "#a0522d", "#6b7a8f"];
export const familyColor = {...Object.fromEntries(families.filter(f => f !== "Plant EVs & plant-derived nanoparticles").map((f, i) => [f, palette[i % palette.length]])), "Plant EVs & plant-derived nanoparticles": "#267461"};

export function SourceLink({ id }) {
  const s = sources[id];
  if (!s) return null;
  const href = s.doi ? `https://doi.org/${s.doi}` : s.url;
  return (
    <a className="src" href={href} target="_blank" rel="noreferrer" title={`${s.title}${s.journal ? ` — ${s.journal}` : ""}`}>
      {s.first.replace(/^U\.S\. /, "")} {s.year}
    </a>
  );
}
export function Sources({ ids }) {
  if (!ids?.length) return null;
  return <span className="srcs">{ids.map((id) => <SourceLink key={id} id={id} />)}</span>;
}
export function Status({ s }) {
  const st = statuses[s];
  return <span className={`status tone-${st?.tone || "blue"}`} title={st?.text}>{s}</span>;
}
export function LifeDots({ life }) {
  return (
    <span className="life-dots">
      {life.map((l) => <i key={l} style={{ background: lifeById[l].color }} title={lifeById[l].label} />)}
    </span>
  );
}

// Small 2-D particle used in lists; mirrors the 3-D packaging viewer.
export function Thumb({ v, size = 44 }) {
  const c = size / 2, R = size * 0.36;
  const surf = v.surface.flatMap((s) => Array(Math.max(1, Math.round(s.n / 2))).fill(glyphs[s.glyph].color));
  const lum = v.lumen.flatMap((s) => Array(Math.max(1, Math.round(s.n / 2))).fill(glyphs[s.glyph].color));
  const kind = v.viz?.membrane || "bilayer";
  let seed = [...v.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 3);
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  return (
    <svg className="thumb" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {kind !== "none" && <circle cx={c} cy={c} r={R} fill="#0f1822" stroke={kind === "bacterial" ? "#c9b458" : kind === "monolayer" ? "#d9c27a" : "#8fa3bd"} strokeWidth={kind === "double" ? 3.4 : 2} />}
      {kind === "double" && <circle cx={c} cy={c} r={R * 0.7} fill="none" stroke="#b8794a" strokeWidth={1.4} />}
      {kind === "none" && <circle cx={c} cy={c} r={R * 0.75} fill="#33414f" />}
      {surf.map((col, i) => {
        const a = (i / surf.length) * Math.PI * 2;
        return <circle key={i} cx={c + Math.cos(a) * (R + 2)} cy={c + Math.sin(a) * (R + 2)} r={1.6} fill={col} />;
      })}
      {lum.map((col, i) => {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * 0.62;
        return <circle key={i} cx={c + Math.cos(a) * d} cy={c + Math.sin(a) * d} r={1.9} fill={col} />;
      })}
    </svg>
  );
}

// Log-scale ruler 5 nm – 20 µm.
export const LOG_MIN = Math.log10(5), LOG_MAX = Math.log10(20000);
export const logPos = (n) => ((Math.log10(n) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
export function SizeBar({ size, color = "var(--accent)" }) {
  return (
    <div className="sizebar" aria-label={`Size ${sizeText(size)}`}>
      {[10, 100, 1000, 10000].map((t) => <span key={t} className="tick" style={{ left: `${logPos(t)}%` }}><em>{nm(t)}</em></span>)}
      <span className="range" style={{ left: `${logPos(size.lo)}%`, width: `${Math.max(logPos(size.hi) - logPos(size.lo), 1)}%`, background: color }} />
    </div>
  );
}
