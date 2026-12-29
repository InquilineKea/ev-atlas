import React from "react";
import { vesicles, byId } from "./data/vesicles";
import { secretomes } from "./data/secretomes";
import { lifeStages } from "./data/glyphs";
import { Sources, Status, Thumb, sizeText } from "./common";

const ladder = ["Human trial", "Animal", "Reported", "Contested", "Hypothesis", "Unproven", "Regulatory"];
const ladderNote = {
  "Human trial": "Tested in people (small or early trials)",
  Animal: "Works in mice, rats or worms",
  Reported: "Cell or single-study findings",
  Contested: "Published evidence conflicts",
  Hypothesis: "Proposed, not shown",
  Unproven: "Marketed without controlled evidence",
  Regulatory: "What regulators have said",
};

function Ev({ v, onSelect }) {
  return (
    <button className="ev-card" onClick={() => onSelect(v.id)}>
      <Thumb v={v} size={40} />
      <span><strong>{v.short}</strong><small className="numeric">{sizeText(v.size)}</small></span>
    </button>
  );
}

export default function Ages({ onSelect, onSecretome }) {
  const rejuv = ["young-plasma-ev", "enampt-ev", "nsc-ev", "young-fibro-ev", "young-adsc-ev", "esc-ev", "ipsc-ev", "msc-ev", "cdc-exo", "placental", "afsc-ev", "rejuvenation-product", "cosmetic-exo"].map((id) => byId[id]);
  const milk = ["human-milk-ev", "bovine-milk-ev", "plant-eln"].map((id) => byId[id]);
  const claims = rejuv.flatMap((v) => v.claims.map((c) => ({ ...c, v })));
  return (
    <div className="page">
      <header className="page-head">
        <h1>Young, aged & milk EVs</h1>
        <p>Which vesicles come from embryos and young cells, which accumulate in aged and senescent tissue, what milk delivers, and how far the "rejuvenating exosome" claims actually go.</p>
      </header>
      <section className="card"><h2>New: aging evidence & reproducibility</h2><p>Read the November 2026 Yang et al. review alongside primary evidence and an independent, claim-specific methodology audit.</p><p><a href="./library/aging-ev-evidence.html">Aging &amp; disease evidence explorer →</a> · <a href="./library/quality-audit.html">ISEV quality and replication audit →</a></p></section>
      <section className="card">
        <h2>Life-stage axis</h2>
        <div className="life-axis">
          {lifeStages.map((l) => (
            <div key={l.id} className="life-col">
              <h3><i style={{ background: l.color }} />{l.label}</h3>
              {vesicles.filter((v) => v.life.includes(l.id)).map((v) => <Ev key={v.id} v={v} onSelect={onSelect} />)}
            </div>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>Secretomes: soluble factors vs EV-packaged cargo</h2>
        <p className="muted">A cell's secretome includes free proteins, metabolites, EVs, and other extracellular material. The arms can carry different molecules.</p>
        <button className="linklike" onClick={onSecretome}>Explore organoid-specific secretomes, their compartments and recipient signaling →</button>
        <div className="secretomes">
          {secretomes.map((p) => {
            const l = lifeStages.find((x) => x.id === p.life);
            return (
              <article key={p.id} className="secretome" style={{ borderTopColor: l.color }}>
                <p className="eyebrow" style={{ color: l.color }}>{l.label}</p>
                <h3>{p.cell}</h3>
                <div className="arms">
                  <div><small>Soluble</small><ul>{p.soluble.map((s) => <li key={s}>{s}</li>)}</ul></div>
                  <div><small>In EVs</small><ul>{p.evCargo.map((s) => <li key={s}>{s}</li>)}</ul></div>
                </div>
                <p>{p.note} <Status s={p.status} /> <Sources ids={p.src} /></p>
                <div className="mini-evs">{p.evs.map((id) => <button key={id} onClick={() => onSelect(id)}><Thumb v={byId[id]} size={22} /><small>{byId[id].short}</small></button>)}</div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="card">
        <h2>Milk & dietary vesicles</h2>
        <div className="milk">
          {milk.map((v) => (
            <article key={v.id}>
              <Ev v={v} onSelect={onSelect} />
              <p>{v.summary}</p>
              <ul className="claims">{v.claims.map((c) => <li key={c.text}><Status s={c.status} /> <span>{c.text}</span> <Sources ids={c.src} /></li>)}</ul>
            </article>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>Do "young" EVs rejuvenate? Evidence ladder</h2>
        <p className="muted">Every claim about embryonic, young-source, stem-cell and commercial EVs in this atlas, sorted from strongest human evidence to marketing and regulatory warnings.</p>
        <div className="ladder">
          {ladder.map((s) => {
            const rows = claims.filter((c) => c.status === s);
            return rows.length ? (
              <div key={s} className="rung">
                <div className="rung-head"><Status s={s} /><small>{ladderNote[s]}</small><b>{rows.length}</b></div>
                <ul>
                  {rows.map((c, i) => (
                    <li key={i}>
                      <button className="linklike" onClick={() => onSelect(c.v.id)}>{c.v.short}</button>
                      <span>{c.text}</span> <Sources ids={c.src} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null;
          })}
        </div>
      </section>
    </div>
  );
}
