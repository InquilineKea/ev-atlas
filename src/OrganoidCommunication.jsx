import React, { useState, useEffect } from "react";
import { organoidEdges, scopes, channelTypes, routeStages, causalChecks } from "./data/organoid-communication";
import { secretomes } from "./data/secretomes";
import { Status, Sources } from "./common";
import { byId } from "./data/vesicles";
import "./organoid-communication.css";
import { evidenceGates, gates, gateStates, numericPanels, gliomaConditions } from "./data/organoid-evidence";

function Schematic({ edge, channel }) {
  const external = edge.scope === "external";
  const profile = edge.scope === "profiling";
  const developmental = edge.scope === "developmental";
  const endLabel = profile ? "Medium / ECM" : developmental ? "Recipient cell population" : "Recipient model";
  return <div className="oc-map">
    <svg viewBox="0 0 700 215" role="img" aria-label={edge.donor+" to "+edge.receiver+"; conceptual "+channel.label+" route"}>
      <rect x="8" y="8" width="684" height="199" rx="16" fill="#172a3d"/>
      <rect x="170" y="82" width="360" height="59" rx="30" fill="#24445b" stroke="#59758b" strokeWidth="1.5"/>
      <path d="M198 111 H502" stroke={channel.color} strokeWidth="2" strokeDasharray="6 8" opacity=".9"/>
      <path d="M490 104 L505 111 L490 118" stroke={channel.color} strokeWidth="2" fill="none"/>
      {[0,1,2,3,4].map(i => <g key={i} transform={`translate(${228+i*57},${98+(i%2)*26})`}>
        {channel.id === "ev" ? <><circle r="9" stroke={channel.color} strokeWidth="2" fill="#16334b"/><circle r="2.4" fill={channel.color}/></> :
          channel.id === "matrix" ? <><path d="M-10 -7 L10 7 M-10 7 L10 -7 M0 -11 V11" stroke={channel.color} strokeWidth="1.7"/><circle r="5" fill={channel.color}/></> :
          channel.id === "nonvesicular" ? <path d="M0 -7 L7 0 L0 7 L-7 0 Z" fill={channel.color}/> :
          <circle r="4" fill={channel.color}/>}
      </g>)}
      {[{x:104, c:"#32b6ac", name:external?"External donor":"Donor model"},{x:596,c:"#77a9dc",name:endLabel}].map((o,i)=><g key={o.x}>
        <circle cx={o.x} cy="105" r="62" fill={o.c} fillOpacity=".15" stroke={o.c} strokeWidth="1.8"/>
        {Array.from({length:12},(_,j)=>{const a=j*Math.PI/6; return <circle key={j} cx={o.x+35*Math.cos(a)} cy={105+35*Math.sin(a)} r={9+j%3} fill={o.c} fillOpacity={0.18+(j%3)*.14} stroke={o.c} strokeWidth=".7"/>})}
        <circle cx={o.x} cy="105" r="15" fill={o.c} fillOpacity=".28" stroke={o.c}/>
        <text x={o.x} y="185" fill="#e7f0f8" fontSize="12" textAnchor="middle">{o.name}</text>
      </g>)}
      <text x="350" y="54" fill={channel.color} fontSize="14" fontWeight="600" textAnchor="middle">{channel.label}</text>
      <text x="350" y="165" fill="#a9c0d2" fontSize="11" textAnchor="middle">{channel.id==="matrix"?"Retention limits distant access": "Conceptual transfer pathway"}</text>
    </svg>
    <div className="oc-pair"><div><small>DONOR</small><strong>{edge.donor}</strong></div><div><small>{profile?"COMPARTMENT":"RECIPIENT"}</small><strong>{edge.receiver}</strong></div></div>
    <p className="muted">Schematic only. Particles, distances and flow direction are not quantified; a displayed alternative channel is not evidence that it mediated this result.</p>
  </div>;
}

function Fields({edge}) {
  return <dl className="oc-fields">
    {[
      ["Particle identity",edge.carrier],["Biogenesis confidence",edge.origin],["Cargo or molecular signal",edge.cargo],
      ["Transport model",edge.transport],["Observed response",edge.effect],["Supporting evidence",edge.evidence],
      ["Soluble alternatives / co-signals",edge.soluble],["Limits",edge.boundary]
    ].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}
function EvidenceMatrix({visible,edge,index,setIndex,choose}){
 const chosen=edge&&gates[edge.id]?.[index];
 return <div className="oc-evidence-matrix"><div className="oc-matrix-scroll"><table><thead><tr><th>Study context</th>{evidenceGates.map(([id,title])=><th key={id}>{title}</th>)}</tr></thead><tbody>{visible.map(e=><tr key={e.id}><th scope="row">{e.title}</th>{gates[e.id].map((g,i)=><td key={i}><button className={e.id===edge?.id&&i===index?"oc-gate selected":"oc-gate"} style={{"--gate":gateStates[g.state].color}} aria-label={e.title+": "+evidenceGates[i][1]+": "+gateStates[g.state].name} title={g.detail} onClick={()=>{choose(e.id);setIndex(i)}}>{gateStates[g.state].symbol}</button></td>)}</tr>)}</tbody></table></div>
 <div className="oc-matrix-legend">{Object.entries(gateStates).map(([id,g])=><span key={id} style={{"--gate":g.color}}><b>{g.symbol}</b> {g.name}</span>)}</div>
 {chosen&&<div className="oc-gate-detail"><strong>{edge.title} / {evidenceGates[index][1]}</strong><p>{chosen.detail}</p><small>{evidenceGates[index][2]} · {gateStates[chosen.state].name}</small><Sources ids={edge.src}/></div>}
 </div>
}
function EvidencePassport({edge}){
 return <div className="oc-passport"><h3>Mechanistic inference passport</h3><p>Green indicates direct support for the named claim in its stated context, not proof of all subsequent steps.</p><div>{gates[edge.id].map((g,i)=><article key={i} style={{"--gate":gateStates[g.state].color}}><strong>{gateStates[g.state].symbol} {evidenceGates[i][1]}</strong><small>{gateStates[g.state].name}</small><p>{g.detail}</p></article>)}</div></div>
}
function QuantitativeEvidence({edge}){
 const panels=numericPanels[edge.id];
 if(!panels&&edge.id!=="glioma-cortex")return null;
 return <div className="oc-measured"><h3>Read the actual experimental contrast</h3>
 {panels?.map(panel=>{const max=Math.max(...panel.rows.map(r=>r.mean!=null?r.mean+(r.sem||0):r.upper))*1.07;return <article key={panel.title}><strong>{panel.title}</strong><small>{panel.unit} · {panel.source}</small>
 {panel.rows.map(r=><div key={r.label} className="oc-measure-row"><span>{r.label}</span><div className="oc-bar-track" aria-hidden="true">{r.mean!=null?<><i className="oc-bar" style={{width:(100*r.mean/max)+"%"}}/>{r.sem!=null&&<b className="oc-error" style={{left:100*Math.max(0,r.mean-r.sem)/max+"%",width:100*2*r.sem/max+"%"}}/>}</>:<i className="oc-limit" style={{left:100*r.upper/max+"%"}}/>}</div><strong>{r.upper!=null?"<"+r.upper:r.mean+(r.sem!=null?" ± "+r.sem:"")}</strong></div>)}
 <p>{panel.note}</p></article>})}
 {edge.id==="glioma-cortex"&&<article><strong>One-week GFP transfer experiment</strong><small>Mangena et al. 2025, Supplementary Fig. S5B</small>{gliomaConditions.map(([condition,state,detail])=><div key={condition} className="oc-condition"><b>{condition}</b><span className={state==="detected"?"detected":"not-detected"}>{state==="detected"?"Detected":"Not detected"}</span><small>{detail}</small></div>)}<p>Purified particles added per exposure: 8×10⁹ (concentration × volume), not internalized particle count. No detection of GFP in simplified conditions is a real negative readout, not a missing value.</p></article>}
 <Sources ids={edge.src}/></div>
}
export default function OrganoidCommunication({ mode="ev", onSelect, onMode }) {
  const [scope,setScope] = useState("all");
  const [query,setQuery] = useState("");
  const [chosen,setChosen] = useState(()=>{const id=new URLSearchParams(typeof window==="undefined"?"":window.location.search).get("study");return organoidEdges.some(e=>e.id===id)?id:organoidEdges[0].id;});
  const [gateIndex,setGateIndex]=useState(0);
  useEffect(()=>{if(typeof window==="undefined")return;const u=new URL(window.location.href);u.searchParams.set("study",chosen);window.history.replaceState({},"",u);},[chosen]);
  const [channel,setChannel] = useState("ev");
  const visible = organoidEdges.filter(e=>(scope==="all"||e.scope===scope)&&Object.values(e).flat().join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const edge = visible.find(e=>e.id===chosen)||visible[0];
  const secretomeMode=mode==="secretome";
  const activeChannel=channelTypes.find(c=>c.id===channel);
  return <div className="page oc-page">
    <header className="page-head">
      <h1>{secretomeMode?"Organoid secretome & signaling":"Inter-organoid EV communication"}</h1>
      <p>{secretomeMode?"Distinguish the EV-associated, soluble, matrix-retained and nonvesicular arms of source organoid secretomes.":"Trace EV candidate carriers across organoid models, recipient tissues and developmental constructs, with study-specific evidence and limitations."}</p>
      <a href="library/organoid-communication.html">Read the source-linked experiment guide</a> · <button className="linklike" onClick={()=>onMode(secretomeMode?"organoids":"secretome")}>{secretomeMode?"Open inter-organoid EV explorer":"Open companion secretome explorer"} →</button>
    </header>
    <section className="card oc-overview">
      <div><h2>What the literature actually supports</h2><p>Organoid-derived EVs are defined by producer, not a unique biogenesis class. Distinguish direct paired cultures from adjacent evidence and delivered EV exposure.</p><Sources ids={["misev2023"]}/></div>
      <div className="oc-stats"><div><strong>{organoidEdges.filter(e=>e.scope==="paired").length}</strong><small>Paired organoid studies</small></div><div><strong>{organoidEdges.length}</strong><small>Curated study contexts</small></div><div><strong>{channelTypes.length}</strong><small>Secretome channels</small></div></div>
    </section>
    <section className="card">
      <h2>Study-by-mechanism matrix</h2>
      <p>Click a cell to inspect the underlying result and open its study. These six independent claims are not summed into a confidence score.</p>
      <EvidenceMatrix visible={visible} edge={edge} index={gateIndex} setIndex={setGateIndex} choose={setChosen}/>
      <h2>Signaling study explorer</h2>
      <div className="oc-controls"><label>Study type<select value={scope} onChange={e=>setScope(e.target.value)}><option value="all">All contexts</option>{Object.entries(scopes).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <label>Search evidence<input className="plain-input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cargo, tissue, method…"/></label></div>
      <div className="oc-browser">
        <aside className="oc-edges" aria-label="Study selection">{visible.map(e=><button key={e.id} className={edge?.id===e.id?"chosen":""} aria-pressed={edge?.id===e.id} onClick={()=>setChosen(e.id)}><small>{scopes[e.scope]}</small><strong>{e.title}</strong><span>{e.donor} → {e.receiver}</span></button>)}{!visible.length&&<p>No matching studies.</p>}</aside>
        {edge&&<article className="oc-detail">
          <div className="oc-detail-head"><div><small>{scopes[edge.scope]}</small><h2>{edge.title}</h2><p>{edge.platform}</p></div><Status s={edge.status}/></div>
          <div className="oc-channel-buttons" role="group" aria-label="Conceptual signaling channel">{channelTypes.map(c=><button key={c.id} aria-pressed={channel===c.id} onClick={()=>setChannel(c.id)} style={{borderColor:channel===c.id?c.color:undefined}}><i style={{background:c.color}}/>{c.label}</button>)}</div>
          <Schematic edge={edge} channel={activeChannel}/>
          <p className="oc-note">{activeChannel.explanation}</p>
          <Fields edge={edge}/>
          <EvidencePassport edge={edge}/>
          <QuantitativeEvidence edge={edge}/>
          <div className="oc-references"><Sources ids={edge.src}/>{edge.dataset&&<a href={edge.dataset} target="_blank" rel="noreferrer">Public proteomics dataset (PRIDE)</a>}</div>
          <div className="oc-related"><small>Explore related vesicle families (not subtype assignments)</small>{edge.related.map(id=><div className="oc-path-links" key={id}><button className="linklike" onClick={()=>onSelect(id)}>{byId[id].short}</button><a href={"?tab=pathway&ev="+id}>Route passport →</a><a href={"?tab=machinery&ev="+id}>Machinery →</a><a href={"?tab=lifecycle&ev="+id}>Recipient fate →</a></div>)}</div>
        </article>}
      </div>
    </section>
    {secretomeMode&&<section className="card">
      <h2>Secretome fraction comparison</h2><p>Do not equate the entire conditioned medium with exosomes. The secretory arms overlap in molecular identity but differ in physical packaging and accessibility.</p>
      <div className="oc-fractions">{channelTypes.map(c=><div key={c.id} style={{borderTopColor:c.color}}><h3>{c.label}</h3><p>{c.explanation}</p></div>)}</div>
      <h2>Cell-source secretomes</h2><p>Existing atlas source-cell records for comparison with organoid conditioning data (not organoid-specific measurements).</p>
      <div className="secretomes">{secretomes.map(p=><article className="secretome" key={p.id}><h3>{p.cell}</h3><div className="arms"><div><small>Soluble signals</small><ul>{p.soluble.map(s=><li key={s}>{s}</li>)}</ul></div><div><small>EV-associated</small><ul>{p.evCargo.map(s=><li key={s}>{s}</li>)}</ul></div></div><p>{p.note} <Status s={p.status}/> <Sources ids={p.src}/></p></article>)}</div>
    </section>}
    {!secretomeMode&&<section className="card"><h2>Donor-to-recipient pathway</h2><div className="oc-stages">{routeStages.map(([title,detail])=><article key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div><p><a href="?tab=classification">MISEV classification</a> · <a href="?tab=endosome">Endosome & ESCRT</a> · <a href="?tab=uptake">Recipient uptake & fusion</a></p></section>}
    <section className="card"><h2>Evaluate EV-specific mediation</h2><p>A claim about inter-organoid secretion should distinguish transfer, attribution and functional consequence.</p><div className="oc-fractions">{causalChecks.map(([label,description])=><article key={label}><h3>{label}</h3><p>{description}</p></article>)}</div><Sources ids={["misev2023"]}/></section>
  </div>;
}
