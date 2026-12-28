import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
const Docking = lazy(() => import("./Docking"));
import { uptake, uptakeGroups, journey } from "./data/uptake";
import { vesicles, byId } from "./data/vesicles";
import {PathwayContext} from "./Pathway";
import {href} from "./data/pathways";
import { Sources, Status, Thumb } from "./common";

const usedBy = Object.fromEntries(uptake.map((u) => [u.id, vesicles.filter((v) => v.uptake.includes(u.id))]));

function Journey() {
  return (
    <ol className="journey">
      {journey.map((j, i) => (
        <li key={j.id}>
          <svg viewBox="0 0 60 44" aria-hidden="true" className={`step step-${j.id}`}>
            <path d="M0 40 Q30 34 60 40" className="pm" />
            {j.id === "corona" && <><circle cx="30" cy="16" r="9" className="ev" />{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={30 + Math.cos(k) * 12} cy={16 + Math.sin(k) * 12} r="2.2" className="cor" />)}</>}
            {j.id === "dock" && <><circle cx="30" cy="25" r="9" className="ev" /><line x1="30" y1="34" x2="30" y2="38" className="rec" /></>}
            {j.id === "enter" && <><path d="M14 40 Q30 18 46 40" className="pm" /><circle cx="30" cy="31" r="7" className="ev" /></>}
            {j.id === "endosome" && <><circle cx="30" cy="20" r="15" className="endo" /><circle cx="26" cy="18" r="5" className="ev" /><circle cx="35" cy="24" r="4" className="ev" /></>}
            {j.id === "release" && <><path d="M15 20 A15 15 0 1 1 30 35" className="endo" /><circle cx="22" cy="30" r="2" className="cargo" /><circle cx="14" cy="34" r="2" className="cargo" /></>}
            {j.id === "lysosome" && <><circle cx="30" cy="20" r="15" className="lyso" /><circle cx="30" cy="20" r="4" className="ev faint" /></>}
            {j.id === "effect" && <><path d="M10 20 q5 -6 10 0 t10 0 t10 0 t10 0" className="rna" /><circle cx="30" cy="30" r="4" className="cargo" /></>}
          </svg>
          <strong>{i + 1}. {j.title}</strong>
          <p>{j.text}</p>
          <Sources ids={j.src} />
        </li>
      ))}
    </ol>
  );
}

export default function Uptake({ focus, onSelect, selected }) {
  const ref = useRef(null), dock = useRef(null);
  const [routeId, setRouteId] = useState(focus || "ps-tim4");
  useEffect(() => { if (focus) setRouteId(focus); }, [focus]);
  const watch = (id) => { setRouteId(id); dock.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }); };
  useEffect(() => { if (focus) ref.current?.scrollIntoView?.({ block: "center" }); }, [focus]);
  return (
    <div className="page">
      <header className="page-head">
        <h1>Uptake & fusion</h1>
        <p>How EV surface proteins meet recipient-cell proteins. Endocytosis, lysosomal trafficking, direct fusion and cargo exposure are distinct outcomes. Their relative frequencies vary by preparation, recipient cell and assay; uptake is not evidence of functional cytosolic delivery.</p>
      </header>
      <PathwayContext v={byId[selected]} kind="uptake" extra="Recipient-side mechanisms are distinct from donor biogenesis. The linked record lists the reported routes; generic docking visualizations do not prove uptake."/>
      <section className="card" ref={dock}><h2>Watch a vesicle meet a cell</h2><Suspense fallback={<p className="muted">Loading 3-D view…</p>}><Docking routeId={routeId} setRouteId={setRouteId} /></Suspense></section>
      <section className="card"><h2>What happens after an EV meets a cell</h2><Journey /></section>
      {uptakeGroups.map((g) => (
        <section key={g} className="card">
          <h2>{g}</h2>
          <div className="pair-table">
            <div className="pt-head"><span>EV surface</span><span /><span>Recipient protein</span><span>Cell · route</span><span>Outcome</span><span>Vesicles</span></div>
            {uptake.filter((u) => u.group === g).map((u) => (
              <div key={u.id} id={`uptake-${u.id}`} ref={u.id === focus ? ref : null} className={`pt-row ${u.id === focus ? "focus" : ""}`}>
                <span className="lig"><button className="watch" onClick={() => watch(u.id)} title="Watch this route in 3-D" aria-label={`Watch ${u.ligand} route in 3-D`}><Play size={11} /></button>{u.ligand}</span>
                <span className="arrow" aria-hidden="true">→</span>
                <span className="rec">{u.receptor}</span>
                <span>{u.cell}<small>{u.route}</small></span>
                <span>{u.outcome} <Status s={u.status} /> <Sources ids={u.src} /></span>
                <span className="mini-evs">{usedBy[u.id].map((v) => <button key={v.id} onClick={() => onSelect(v.id)} title={v.name}><Thumb v={v} size={22} /><small>{v.short}</small></button>)}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
