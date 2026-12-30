import React, { useEffect, useState, lazy, Suspense } from "react";
import { CircleDot, Ruler, Waypoints, Baby, Skull, BookOpen, Download, Grid3x3, Workflow } from "lucide-react";
import { vesicles, byId } from "./data/vesicles";
import { uptake } from "./data/uptake";
import { secretomes } from "./data/secretomes";
import { organoidEdges, channelTypes, routeStages, causalChecks } from "./data/organoid-communication";
import OrganoidCommunication from "./OrganoidCommunication";
import {evidenceGates,gates,gateStates,numericPanels,gliomaConditions} from "./data/organoid-evidence";
import sources from "./data/sources.json";
import Atlas from "./Atlas";
import Sizes from "./Sizes";
import Uptake from "./Uptake";
import Ages from "./Ages";
import Toxic from "./Toxic";
import Sources, { citations } from "./Sources";
import Matrix from "./Matrix";
import GlobalSearch from "./Search";
import Lifecycle from "./Lifecycle";
import Endosome from "./Endosome";
import Relationships from "./Relationships";
import Pathway from "./Pathway";
import Machinery from "./Machinery";
import EvidenceStudio from "./EvidenceStudio";
import Classification from "./Classification";
import { classificationFor } from "./data/classification";
const Proteome = lazy(() => import("./Proteome"));
const MarkerEvidence=lazy(()=>import("./MarkerEvidence"));

export const tabs = [
  ["atlas", "Vesicle atlas", CircleDot],
  ["classification", "Biogenesis & taxonomy lab", Ruler],
  ["pathway", "Specific EV pathway", Workflow],
  ["machinery", "Molecular traffic control", Waypoints],
  ["experiments", "Primary experimental data", BookOpen],
  ["proteome", "Quantitative EV proteome", Grid3x3],
  ["markers", "Origin-marker experiments", BookOpen],
  ["lifecycle", "Life cycle lab", Workflow],
  ["endosome", "Endosome & ESCRT", Waypoints],
  ["relationships", "EV comparisons & evolution", Waypoints],
  ["matrix", "Compare cargo & markers", Grid3x3],
  ["sizes", "Size & biogenesis", Ruler],
  ["uptake", "Uptake & fusion", Waypoints],
  ["organoids", "Inter-organoid EV communication", Waypoints],
  ["secretome", "Organoid secretome & signaling", Grid3x3],
  ["ages", "Young, aged & milk", Baby],
  ["toxic", "Toxic cargo & immune uptake", Skull],
  ["quality", "Aging & replication audit", BookOpen],
  ["sources", "Evidence & sources", BookOpen],
];

function FollowEvidence({ev,tab}) {
  const items=[
    ['01','Origin','What membrane did it leave?', '?tab=classification&ev='+ev+'#origin-audit','classification'],
    ['02','Isolation / identity','Is it really an EV?', './library/quality-audit.html','quality'],
    ['03','Cargo','Enclosure vs association', '?tab=atlas&ev='+ev,'atlas'],
    ['04','Recipient','Contact, uptake, delivery', '?tab=uptake&ev='+ev,'uptake'],
    ['05','Phenotype','Association vs mechanism', './library/aging-ev-evidence.html','ages'],
  ];
  return <section className="ev-evidence-route" aria-label="Follow the evidence"><header><b>Follow the evidence</b><span>Five independent questions · a gap at any stage is not a pass.</span></header><div>{items.map(([n,title,desc,url,route])=><a key={n} className={tab===route?'current':''} href={url}><small>{n}</small><strong>{title}</strong><span>{desc}</span></a>)}</div><p>Check origin and identity separately; cargo presence is not delivery, and delivery is not proof of phenotype. <a href="./library/quality-audit.html">Read the quality gates →</a> · <a href="./library/mechanism-lab.html">Design a mechanistic experiment →</a></p></section>;
}
function initial() {
  const p = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const tab = tabs.some(([id]) => id === p.get("tab")) ? p.get("tab") : "atlas";
  const rawEv = p.get("ev");
  const aliases = {"plant-ev":"plant-apoplast", "plant-evs":"plant-apoplast", "plant":"plant-apoplast", "pdev":"plant-apoplast", "pdevs":"plant-apoplast", "pdnv":"plant-eln", "eln":"plant-eln"};
  const resolved = aliases[rawEv?.toLowerCase()] || rawEv;
  const ev = byId[resolved] ? resolved : "exosome";
  const cmp = (p.get("cmp") || "exosome,microvesicle,apoptotic").split(",").filter((id) => byId[id]).slice(0, 4);
  return { tab, ev, uptake: p.get("uptake") || null, cmp };
}

function download() {
  const blob = new Blob([JSON.stringify({ version: 3, organoidCommunication: { edges: organoidEdges, channels: channelTypes, stages: routeStages, causalChecks, evidenceGates, gates, gateStates, numericPanels, gliomaConditions }, vesicles, classification: Object.fromEntries(vesicles.map(v=>[v.id,classificationFor(v)])), uptake, secretomes, sources: Object.fromEntries(Object.keys(citations()).map((id) => [id, sources[id]])) }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ev-atlas-data.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function App() {
  const [{ tab, ev, uptake: focus, cmp }, set] = useState(initial);
  const [allSections,setAllSections]=useState(false);
  const go = (patch) => {
    set((s) => ({ ...s, ...patch }));
    if (typeof window !== "undefined") { const url=new URL(window.location.href); if(url.hash){url.hash="";window.history.replaceState({},"",url)} window.scrollTo?.(0, 0); }
  };
  const onSelect = (id) => go({ tab: "atlas", ev: id });
  const onUptake = (id) => set((s) => ({ ...s, tab: "uptake", uptake: id }));
  useEffect(() => {
    const back = () => set(initial());
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    url.searchParams.set("ev", ev);
    if (tab === "uptake" && focus) url.searchParams.set("uptake", focus);
    else url.searchParams.delete("uptake");
    if(tab !== "organoids" && tab !== "secretome") url.searchParams.delete("study");
    if (tab !== "endosome") url.searchParams.delete("stage");
    if(tab!=="classification") for(const k of [...url.searchParams.keys()]) if(k.startsWith("cl-")) url.searchParams.delete(k);
    if (tab !== "machinery") { url.searchParams.delete("module"); url.searchParams.delete("path"); }
    if (tab !== "experiments") url.searchParams.delete("panel");
    if (tab !== "markers") url.searchParams.delete("marker");
    if (tab !== "proteome") { url.searchParams.delete("protein"); url.searchParams.delete("gene"); }
    if (tab !== "endosome" && tab !== "lifecycle") url.searchParams.delete("route");
    if (tab !== "pathway" && tab !== "lifecycle") url.searchParams.delete("step");
    if (tab !== "relationships") { url.searchParams.delete("a"); url.searchParams.delete("b"); }
    if (tab === "matrix") url.searchParams.set("cmp", cmp.join(","));
    else url.searchParams.delete("cmp");
    if (url.search !== window.location.search) window.history.pushState({}, "", url);
    document.title = `${tab === "atlas" ? byId[ev].short : tabs.find(([id]) => id === tab)[1]} · EV atlas`;
  }, [tab, ev, focus, cmp]);
  return (
    <>
      <header className="app-header">
        <a href="?tab=atlas&ev=exosome" className="brand">
          <span className="brand-icon"><CircleDot size={25} /></span>
          <div>
            <strong>Extracellular vesicle atlas</strong>
            <span>Biogenesis · size · cargo · uptake · evidence</span>
          </div>
        </a>
        <GlobalSearch onSelect={onSelect} onUptake={onUptake} onTab={(id)=>go({tab:id})} />
        <div className="header-meta">
          <span>{vesicles.length} atlas records</span>
          <span>{uptake.length} uptake routes</span>
          <span>{Object.keys(citations()).length} sources</span>
        </div>
        <button className="button-link" onClick={download}>
          <Download size={15} />
          <span>Export data</span>
        </button>
      </header>
      <FollowEvidence ev={ev} tab={tab}/>
      <div className="ev-nav-select"><label>All atlas sections <select aria-label="Explore atlas section" value={tab} onChange={e=>go({tab:e.target.value})}>{tabs.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><button type="button" aria-expanded={allSections} onClick={()=>setAllSections(v=>!v)}>{allSections?'Hide':'Show'} section buttons</button></div>
      <nav className={'main-nav'+(allSections?' nav-expanded':'')} aria-label="Explorer sections">
        {tabs.map(([id, label, Icon]) => (
          <button key={id} className={tab === id ? "active" : ""} onClick={() => go({ tab: id })} aria-current={tab === id ? "page" : undefined}>
            <Icon size={15} />
            {label}
          </button>
        ))}
      </nav>
      <div className="content">
        {tab === "classification" && <Classification selected={ev} onSelect={onSelect}/>}
        {tab === "atlas" && <Atlas selected={ev} onSelect={(id) => set((s) => ({ ...s, ev: id }))} onUptake={onUptake} onCompare={(c) => go({ tab: "matrix", cmp: c })} onLifecycle={(id)=>go({tab:"lifecycle",ev:id})} />}
        {tab === "pathway" && <Pathway key={ev} selected={ev} onPick={(id)=>{const u=new URL(window.location.href);u.searchParams.delete("step");window.history.replaceState({}, "", u);go({tab:"pathway",ev:id})}}/> }
        {tab === "machinery" && <Machinery selected={ev}/> }
        {tab === "experiments" && <EvidenceStudio selected={ev}/> }
        {tab === "quality" && <div className="page"><header className="page-head"><h1>Aging evidence & replication audit</h1><p>Two linked workbenches: primary mechanisms in aging-related disease, and the methodological caveats that determine what each EV experiment can establish.</p></header><section className="card"><h2>New: aging evidence & reproducibility</h2><p>Read the November 2026 Yang et al. review alongside primary evidence and an independent, claim-specific methodology audit.</p><p><a href="./library/aging-ev-evidence.html">Aging &amp; disease evidence explorer →</a> · <a href="./library/quality-audit.html">ISEV quality and replication audit →</a></p></section><section className="card"><h2>Flagship methodological evidence</h2><p>ISEV MISEV2023 guidance, EV-TRACK reporting, Wallis senescent-secretome separation, L1CAM marker controversy, and 25-instrument flow cytometry calibration. The audit is claim-specific and not a universal quality score.</p><a href="./library/quality-audit.html">Explore 19 source-linked methodological papers and interactive audit →</a></section><section className="card"><h2>Mechanism and causal experiment lab</h2><p>Compare 12 source-qualified primary experiments of endosomal versus plasma-membrane release, cargo topology, recipient access and specificity controls. Explore the non-identifiability of bulk particle loss under explicit assumptions.</p><a href="./library/mechanism-lab.html">Open mechanistic experiment workbench →</a></section></div> }
        {tab === "markers" && <Suspense fallback={<div className="page">Loading original marker data…</div>}><MarkerEvidence/></Suspense>}
        {tab === "proteome" && <Suspense fallback={<div className="page">Loading the measured proteomic matrix…</div>}><Proteome selected={ev}/></Suspense> }
        {tab === "lifecycle" && <Lifecycle selected={ev} onPick={(id)=>set(s=>({...s,ev:id}))} onSelect={onSelect} onUptake={onUptake}/> }
        {tab === "endosome" && <Endosome selected={ev} onLifecycle={(id)=>go({tab:"lifecycle",ev:id})}/> }
        {tab === "relationships" && <Relationships selected={ev} onSelect={onSelect} onEndosome={()=>go({tab:"endosome"})}/> }
        {tab === "matrix" && <Matrix picked={cmp} setPicked={(c) => set((s) => ({ ...s, cmp: c }))} onSelect={onSelect} onUptake={onUptake} />}
        {tab === "sizes" && <Sizes onSelect={onSelect} />}
        {tab === "uptake" && <Uptake focus={focus} onSelect={onSelect} selected={ev} />}
        {tab === "organoids" && <OrganoidCommunication key="organoids" onSelect={onSelect} onMode={(id)=>go({tab:id})}/>}
        {tab === "secretome" && <OrganoidCommunication key="secretome" mode="secretome" onSelect={onSelect} onMode={(id)=>go({tab:id})}/>}
        {tab === "ages" && <Ages onSelect={onSelect} onSecretome={()=>go({tab:"secretome"})} />}
        {tab === "toxic" && <Toxic onSelect={onSelect} onUptake={onUptake} />}
        {tab === "sources" && <Sources onSelect={onSelect} onUptake={onUptake} />}
      </div>
      <footer className="app-footer"><a href="library/">Vesicle catalog &amp; pathway guide (text)</a> · Educational schematic built from published literature. Not medical advice; no EV product is FDA-approved for anti-ageing use.</footer>
    </>
  );
}
