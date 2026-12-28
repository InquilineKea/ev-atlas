import React,{useState,useEffect} from "react";
import { Play, Pause, ArrowRight, Layers, RotateCcw, ExternalLink } from "lucide-react";
import {vesicles,byId,families} from "./data/vesicles";
import {glyphs} from "./data/glyphs";
import {Sources} from "./common";
import {sphericalGeometry,occupancy,concentrationCopies,fate} from "./lifecycle-model";
import "./lifecycle.css";
import {PathwayContext} from "./Pathway";
import {lifecycleFor,routeForRecord,href} from "./data/pathways";

const routes=[
 {id:"mvb",ev:"exosome",name:"Endosomal exosome",label:"Inward budding → MVB fusion",color:"#79d9f3",origin:"Endosomal membrane",mechanism:"Syndecan–syntenin–ALIX can couple cargo sorting to inward budding. ESCRT-dependent and ceramide-dependent mechanisms are not universal or necessarily mutually exclusive.",machinery:[["Cargo capture","SDC · SDCBP · PDCD6IP"],["Neck scission","ESCRT-III · VPS4A/B"],["Alternative lipid route","SMPD3 / ceramide"],["MVB docking","RAB27A · RAB27B"]],refs:["baietti2012","trajkovic2008","ostrowski2010"],source:"https://pubmed.ncbi.nlm.nih.gov/22660413/",limit:"CD63, CD9 and CD81 are useful markers, not definitive proof of an endosomal origin."},
 {id:"ecto",ev:"microvesicle",name:"Plasma-membrane ectosome",label:"Outward bud → abscission",color:"#f6bd76",origin:"Cell surface",mechanism:"The plasma membrane curves outward and pinches off. ARF6-regulated actomyosin abscission was demonstrated in a tumor-cell model; other cells use other machinery.",machinery:[["Membrane remodeling","ARF6 · lipid remodeling"],["Scission","Actomyosin / myosin light chain"],["Recognition","Phosphatidylserine (context dependent)"],["Cargo","Cytosolic and membrane components"]],refs:[],source:"https://pubmed.ncbi.nlm.nih.gov/19896381/",limit:"Size overlaps the endosomal pathway; a 100-nm particle cannot establish its origin."},
 {id:"lc3",ev:"lc3-ev",name:"LC3-associated EV loading",label:"Selective RNA-binding cargo",color:"#a9e0a4",origin:"Endosomal cargo loading",mechanism:"LC3 conjugation can select RNA-binding proteins such as HNRNPK and SAFB; nSMase2 and FAN participate in loading in the studied system. This is distinct from classical autophagosome degradation.",machinery:[["Conjugation","ATG7 · ATG5 · ATG12 · ATG16L1"],["Cargo selection","LC3 · HNRNPK · SAFB"],["Lipid remodeling","NSMAF (FAN) · SMPD3"],["Release","EV secretion (context dependent)"]],refs:["leidal2020"],source:"https://pubmed.ncbi.nlm.nih.gov/31932738/",limit:"LC3-positive cargo is not evidence that every EV came from a classical autophagosome."},
 {id:"rab11",ev:"rab11-exo",name:"Recycling-endosome EV",label:"Rab11a-associated compartments",color:"#c8aaff",origin:"Recycling endosome",mechanism:"Under glutamine depletion or altered mTORC1 signaling in studied cancer cells, Rab11a compartments can become a source of small EVs with altered cargo.",machinery:[["Cell context","Nutrient stress / mTORC1"],["Compartment","RAB11A-positive recycling endosome"],["Sorting","Endosomal machinery"],["Release","Context-dependent EV secretion"]],refs:["fan2020"],source:"https://doi.org/10.15252/embj.2019103009",limit:"This is a reported cell-context-dependent pathway, not a general prediction of an individual's EV output."}
];
const steps=[
 ["Form","Sort cargo and bend a membrane."],
 ["Release","Separate an EV into extracellular space."],
 ["Contact","Ligands, corona and recipient membrane meet."],
 ["Internalize","Entry into a recipient endosomal compartment."],
 ["Fate","Cargo exposure, retention/degradation or recycling."]
];
const num=x=>Number.isFinite(x)?Intl.NumberFormat("en-US",{maximumSignificantDigits:3}).format(x):"—";
const pct=x=>num(100*x)+"%";
const colors={free:"#708397",surface:"#e4b76a",delivery:"#76e0bd",recycle:"#a7a0ee",retained:"#e0808c",internal:"#78c6ef"};
function getRoute(id){return lifecycleFor(id)}

function EV({x,y,r=17,color="#79d9f3",opacity=1,membrane=true,children}){
 return <g transform={`translate(${x} ${y})`} opacity={opacity}>
   <circle r={r+3} fill={color} opacity=".06"/><circle r={r} fill="url(#evLumen)" stroke={color} strokeWidth={membrane?2.1:0}/>
   {membrane&&<circle r={r-4} fill="none" stroke={color} strokeWidth=".95" opacity=".65"/>}
   <path d={`M${-r*.49} ${r*.17} q${r*.25} ${-r*.6} ${r*.42} 0 t${r*.54} 0`} fill="none" stroke="#f5bd75" strokeWidth="1.8" strokeLinecap="round"/>
   {[-.42,.26,.67].map((u,i)=><circle key={i} cx={u*r} cy={Math.sin(i*2.1)*r*.36} r={Math.max(1.4,r*.10)} fill="#a7e4d5"/>)}
   {membrane&&[0,1,2,3,4,5,6].map(k=><path key={k} transform={`rotate(${k*51.4+16})`} d={`M0 ${-r+1} v-6 m-2 -1 h4`} stroke={color} fill="none" strokeWidth="1.5" strokeLinecap="round"/>)}
   {children}
 </g>
}
function BioScene({route,step,playing,setStep}){
 const ecto=route.id==="ecto",lc3=route.id==="lc3",color=route.color;
 const arrow=(d,active)=> <path d={d} fill="none" stroke={active?color:"#4b657a"} strokeWidth={active?2.7:1.2} strokeDasharray="5 6" markerEnd="url(#evArrow)" opacity={active?1:.65}/>;
 const routePath=ecto?"M153 195 C195 194 222 170 285 170":"M119 158 C169 160 191 190 245 195 C258 195 280 190 306 179";
 const transit="M314 179 C391 147 448 207 519 178",entry="M530 178 C578 179 593 200 640 210";
 return <div className="ev-scene" data-stage={step} tabIndex="0" aria-label="Scrollable cell cross-section on small screens">
 <svg viewBox="0 0 920 380" role="img" aria-label={route.name+" illustrative origin, contact, internalization and alternative fates"} className={playing?"ev-motion":""}>
 <defs>
 <radialGradient id="evCell"><stop stopColor="#19445b"/><stop offset="1" stopColor="#0e2438"/></radialGradient>
 <radialGradient id="evLumen"><stop stopColor="#254f61"/><stop offset="1" stopColor="#0e2438"/></radialGradient>
 <radialGradient id="evEndo"><stop stopColor="#2e5b66" stopOpacity=".8"/><stop offset="1" stopColor="#18334d" stopOpacity=".9"/></radialGradient>
 <radialGradient id="evLyso"><stop stopColor="#8c4069" stopOpacity=".9"/><stop offset="1" stopColor="#3f254d"/></radialGradient>
 <pattern id="evGrid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#7fb5c4" opacity=".18"/></pattern>
 <marker id="evArrow" viewBox="0 0 10 10" markerWidth="5" markerHeight="5" refX="8" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#78a7b3"/></marker>
 <filter id="evGlow"><feGaussianBlur stdDeviation="3"/></filter>
 </defs>
 <rect width="920" height="380" rx="15" fill="#081a29"/><rect width="920" height="380" rx="15" fill="url(#evGrid)"/>
 <path d="M0 50 Q195 4 256 106 Q281 180 256 275 Q193 376 0 335Z" fill="url(#evCell)" stroke="#468597" strokeWidth="2"/>
 <path d="M0 58 Q190 13 248 108 Q271 180 248 271 Q190 365 0 327" fill="none" stroke="#83bec5" opacity=".6" strokeWidth="2"/>
 <path d="M920 54 Q732 12 642 98 Q575 155 574 205 Q576 291 670 328 Q780 372 920 327Z" fill="url(#evCell)" stroke="#468597" strokeWidth="2"/>
 <path d="M920 62 Q735 21 650 104 Q584 156 582 205 Q584 284 676 321 Q780 364 920 319" fill="none" stroke="#83bec5" opacity=".6" strokeWidth="2"/>
 <text x="26" y="31" className="ev-svg-label">DONOR CELL</text><text x="355" y="31" className="ev-svg-label">EXTRACELLULAR SPACE</text><text x="724" y="31" className="ev-svg-label">RECIPIENT CELL</text>
 <g opacity=".46"><ellipse cx="40" cy="230" rx="65" ry="85" fill="#14344d" stroke="#557891"/><ellipse cx="42" cy="228" rx="51" ry="70" fill="none" stroke="#557891"/><ellipse cx="909" cy="211" rx="60" ry="82" fill="#14344d" stroke="#557891"/><ellipse cx="912" cy="210" rx="48" ry="68" fill="none" stroke="#557891"/></g>
 {Array.from({length:21},(_,i)=><circle key={i} cx={i<11?52+(i*61)%162:692+(i*67)%169} cy={80+(i*47)%224} r={1.3+i%3*.4} fill="#618ca0" opacity=".35"/>)}
 {ecto?<g><path d="M252 135 C272 136 269 149 284 146 C319 144 318 199 284 202 C270 202 266 221 251 219" fill="url(#evEndo)" stroke={color} strokeWidth="3"/><path d="M256 135 C278 140 268 155 282 153 C310 150 311 193 282 196 C268 196 264 213 255 219" fill="none" stroke={color} opacity=".75"/><path d="M269 155 Q278 174 268 193" stroke="#efae87" strokeWidth="5" opacity=".8" fill="none"/><text x="126" y="119" className="ev-svg-text">ARF6 / actomyosin</text><text x="140" y="242" className="ev-svg-text">Outward bud</text></g>:<g>
 <circle cx="141" cy="162" r="67" fill="url(#evEndo)" stroke={color} strokeWidth={step===0?3:1.8}/><circle cx="141" cy="162" r="61" fill="none" stroke={color} opacity=".48"/>
 <EV x={119} y={132} r={15} color={color}/><EV x={160} y={169} r={17} color={color}/><EV x={117} y={188} r={13} color={color}/>
 <path d="M185 112 Q153 133 173 142 Q192 146 195 124" fill="#0b2337" stroke={color} strokeWidth="2"/>
 <text x="77" y="76" className="ev-svg-text">{lc3?"LC3 cargo sorting":route.id==="rab11"?"RAB11A-positive":"Intraluminal budding"}</text>
 <text x="90" y="248" className="ev-svg-text">{route.id==="rab11"?"Recycling endosome":"Multivesicular endosome"}</text>
 <path d="M220 166 Q257 147 262 179 Q262 210 223 203" fill="none" stroke={color} strokeWidth="3" opacity={step===1?1:.55}/>
 <text x="176" y="281" className="ev-svg-text">RAB docking / fusion</text>
 </g>}
 {arrow(routePath,step<=1)}{arrow(transit,step===2)}{arrow(entry,step===3)}
 <EV x={333} y={180} r={18} color={color} opacity={step===1?1:.55}/><EV x={427} y={166} r={18} color={color} opacity={step===2?1:.45}/>
 <EV x={544} y={179} r={18} color={color}/>
 <path d="M567 174 l10 -4 m-10 5 l10 8 M578 159 l10 -7 M579 187 l10 7" stroke="#f3bd76" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
 <text x="475" y="132" className="ev-svg-text">Ligand / receptor</text>
 <text x="460" y="253" className="ev-svg-text">Surface signaling ≠ entry</text><path d="M545 203 Q552 232 521 242" fill="none" stroke="#e5b96c" strokeDasharray="5 4"/>
 <circle cx="655" cy="209" r="47" fill="url(#evEndo)" stroke="#81c7e5" strokeWidth={step===3?3:1.6}/><circle cx="655" cy="209" r="42" fill="none" stroke="#81c7e5" opacity=".6"/><EV x={641} y={199} r={13} color={color}/><EV x={670} y={225} r={11} color={color}/>
 <text x="605" y="276" className="ev-svg-text">Endosomal lumen</text>
 {arrow("M689 190 Q718 141 765 119",step===4)}{arrow("M695 230 Q729 263 779 280",step===4)}
 <circle cx="802" cy="285" r="31" fill="url(#evLyso)" stroke="#e0808c" strokeWidth="2"/><path d="M783 278 l12 11 m3-12 l9 9 m5-14 l9 12" stroke="#e8a0b0" opacity=".65" strokeWidth="3"/>
 <text x="749" y="334" className="ev-svg-text">Degradation / retention</text>
 <g stroke="#76e0bd" fill="none" strokeWidth="2"><path d="M779 100 q8 -12 18 0 t18 0"/><circle cx="788" cy="115" r="3" fill="#76e0bd"/><circle cx="815" cy="120" r="2.5" fill="#76e0bd"/></g><text x="737" y="82" className="ev-svg-text">Cytosolic exposure</text>
 <path d="M648 164 Q640 118 583 96" fill="none" stroke="#a7a0ee" strokeDasharray="4 6" markerEnd="url(#evArrow)"/><text x="596" y="92" className="ev-svg-text">Recycling / exit</text>
 {playing&&<circle r="4.8" fill={color}><animateMotion key={route.id+step} dur="3s" repeatCount="indefinite" path={[routePath,routePath,transit,entry,"M655 209 Q715 142 791 110"][step]}/></circle>}
 {[[141,162],[297,175],[544,178],[655,209],[802,285]].map(([x,y],i)=><g key={i} onClick={()=>setStep(i)} className="ev-stage-target" role="button" tabIndex="0" aria-label={steps[i][0]} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setStep(i)}}}><circle cx={x} cy={y} r={i===0?73:i===3?51:26} fill="none" stroke={i===step?color:"transparent"} strokeWidth="1.8" strokeDasharray="3 7" opacity=".7"/><circle cx={x} cy={y} r={i===0?67:26} fill="transparent"/></g>)}
 <text x="25" y="358" className="ev-svg-text">SCHEMATIC · compartments and times not to scale</text>
 </svg>
 </div>
}
function Slider({label,value,min,max,step=1,set,display}){return <label className="ev-slider"><span>{label}<b>{display??num(value)}</b></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>set(+e.target.value)} /></label>}
function Geometry({v,pick}){

 const [position,setPosition]=useState(50),[concentration,setConcentration]=useState(5);
 useEffect(()=>setPosition(50),[v.id]);
 const diameter=v.size.lo*(v.size.hi/v.size.lo)**(position/100), kind=v.viz?.membrane||"bilayer";
 const g=kind==="bilayer"?sphericalGeometry(diameter):null;
 const mean=g?concentrationCopies(g,10**concentration/1e5):0, occ=occupancy(mean);
 const shell=g?145*5/(diameter/2):0;
 return <section className="card ev-quant">
 <div className="ev-kicker">01 / physical constraints</div><h2>Geometry & cargo capacity</h2>
 <p>Explore the reported size range, not a fitted vesicle distribution. Model: a spherical single-bilayer vesicle with 5 nm membrane thickness.</p>
 <label className="ev-select">Atlas particle<select aria-label="Geometry particle" value={v.id} onChange={e=>pick(e.target.value)}>{families.map(f=><optgroup key={f} label={f}>{vesicles.filter(x=>x.family===f).map(x=><option key={x.id} value={x.id}>{x.short}</option>)}</optgroup>)}</select></label>
 <Slider label="Diameter (log-spaced within reported range)" min={0} max={100} value={position} set={setPosition} display={num(diameter)+" nm"}/>
 <div className="ev-size-caption">{num(v.size.lo)} nm <span>Source: <Sources ids={v.size.src}/></span> {num(v.size.hi)} nm</div>
 {g?<><div className="ev-geometry-body"><svg viewBox="0 0 350 320" role="img" aria-label="Cross section showing shell thickness relative to diameter"><defs><radialGradient id="geoCore"><stop stopColor="#e3f5f2"/><stop offset="1" stopColor="#92cfc9"/></radialGradient><linearGradient id="geoShell"><stop stopColor="#326f8b"/><stop offset="1" stopColor="#53a6a9"/></linearGradient></defs><circle cx="175" cy="159" r="144" fill="url(#geoShell)" stroke="#20516b" strokeWidth="2"/><circle cx="175" cy="159" r={144-shell} fill="url(#geoCore)" stroke="#d2f1e5" strokeWidth="2"/><path d="M31 159H319" stroke="#0e354b" strokeDasharray="4 5"/><text x="175" y="149" textAnchor="middle" fill="#124258" fontSize="15" fontWeight="bold">{num(diameter)} nm diameter</text><text x="175" y="178" textAnchor="middle" fill="#124258" fontSize="13">aqueous lumen</text><path d={`M${319-shell} 159H319`} stroke="#f6ce7f" strokeWidth="4"/><text x="175" y="308" textAnchor="middle" fill="#386075" fontSize="12">Bilayer fraction shown to geometric scale</text></svg>
 <dl className="ev-metrics"><div><dt>Outer area</dt><dd>{num(g.area)} nm²</dd></div><div><dt>Available lumen</dt><dd>{num(g.lumen)} nm³</dd></div><div><dt>Membrane volume fraction</dt><dd>{pct(g.shellFraction)}</dd></div><div><dt>Surface / volume</dt><dd>{num(g.surfaceVolume)} µm⁻¹</dd></div></dl></div>
 <Slider label="Hypothetical free lumen concentration (log scale)" value={concentration} set={setConcentration} min={0} max={8} step={.05} display={num(10**concentration/1e5)+" µM"}/>
 <div className="ev-occupancy"><div><strong>{num(mean)}</strong><span>mean molecules per vesicle</span></div><div><strong>{pct(occ.some)}</strong><span>at least one molecule</span></div></div>
 <div className="ev-stacked" aria-label="Hypothetical occupancy probabilities"><span style={{width:pct(occ.empty),background:"#b4c7ce"}}/><span style={{width:pct(occ.one),background:"#42a5a5"}}/><span style={{width:pct(Math.max(0,occ.multiple)),background:"#226884"}}/></div><div className="ev-legend"><span>Empty {pct(occ.empty)}</span><span>One {pct(occ.one)}</span><span>2+ {pct(Math.max(0,occ.multiple))}</span></div>
 <p className="ev-note">Poisson loading assumes a uniform independent solute; real EV cargo is actively sorted, heterogeneous and crowded. Not a prediction of any particular RNA or protein's abundance. <a href="https://pubmed.ncbi.nlm.nih.gov/25267620/" target="_blank" rel="noreferrer">Chevillet et al. measured sparse miRNA occupancy in several preparations ↗</a></p></>:<div className="ev-held"><strong>Geometry model withheld</strong><p>{v.short} is listed as {kind}. A single aqueous lumen bounded by one spherical bilayer is not an appropriate model for this architecture.</p></div>}
 </section>
}
const presets={illustration:[60,65,5,20,-1],low:[60,65,1,20,-2],high:[85,80,30,10,0]};
function FateLab(){
 const [p,setP]=useState(presets.illustration),[n,setN]=useState(10000);
 const [b,e,x,r,logMean]=p, mean=10**logMean;
 const f=fate(n,b/100,e/100,x/100,r/100,mean);
 const set=(i,v)=>setP(a=>a.map((x,j)=>j===i?v:x));
 const output=[["Not bound",f.unbound,colors.free],["Bound / no entry",f.surface,colors.surface],["Cytosolic exposure",f.cytosol,colors.delivery],["Recycled / exit",f.recycled,colors.recycle],["Retained or degraded",f.retained,colors.retained]];
 // Layout each column as disjoint, mass-proportional intervals. Each child consumes its
 // parent's interval in the exact order of the next column, so no ribbons cross or overlap.
 const columns=[
  [{id:"total",value:n,color:"#78c6ef"}],
  [{id:"bound",value:f.bound,color:colors.internal,parent:"total"},{id:"unbound",value:f.unbound,color:colors.free,parent:"total"}],
  [{id:"internal",value:f.internal,color:colors.internal,parent:"bound"},{id:"surface",value:f.surface,color:colors.surface,parent:"bound"},{id:"unbound",value:f.unbound,color:colors.free,parent:"unbound"}],
  [{id:"delivery",value:f.cytosol,color:colors.delivery,parent:"internal"},{id:"recycle",value:f.recycled,color:colors.recycle,parent:"internal"},{id:"retained",value:f.retained,color:colors.retained,parent:"internal"},{id:"surface",value:f.surface,color:colors.surface,parent:"surface"},{id:"unbound",value:f.unbound,color:colors.free,parent:"unbound"}]
 ].map((col,k)=>{
   let yy=44;return col.filter(node=>node.value>1e-9).map(node=>{const h=112*node.value/n;const out={...node,x:[18,140,258,421][k],y:yy,h};yy+=h+11;return out});
 });
 const links=columns.slice(1).flatMap((col,k)=>{const offsets={};return col.map(t=>{const a=columns[k].find(p=>p.id===t.parent);if(!a)return null;const top=a.y+(offsets[a.id]||0),h=t.h,l=a.x+6,r=t.x,m=(l+r)/2;offsets[a.id]=(offsets[a.id]||0)+h;return {key:k+t.id,color:t.color,d:`M${l} ${top} C${m} ${top} ${m} ${t.y} ${r} ${t.y} L${r} ${t.y+h} C${m} ${t.y+h} ${m} ${top+h} ${l} ${top+h}Z`}}).filter(Boolean)});
 return <section className="card ev-quant">
 <div className="ev-kicker">02 / conditional fate arithmetic</div><h2>Why entry is not delivery</h2><p>Set hypothetical conditional probabilities. Follow expected counts through the gates; the numbers are not measured EV rates.</p>
 <div className="ev-presets">{Object.entries(presets).map(([k,arr])=><button key={k} onClick={()=>setP([...arr])}>{k==="illustration"?"Illustrative":k==="low"?"Low escape / cargo":"High escape / cargo"}</button>)}</div>
 <Slider label="Particles presented (log scale)" value={Math.log10(n)} min={2} max={6} step={.1} set={v=>setN(Math.round(10**v))} display={num(n)}/>
 <Slider label="Bind / contact (% of presented)" value={b} min={0} max={100} set={v=>set(0,v)} display={b+"%"}/>
 <Slider label="Enter (% of bound)" value={e} min={0} max={100} set={v=>set(1,v)} display={e+"%"}/>
 <Slider label="Expose cargo to cytosol (% of entered)" value={x} min={0} max={100} set={v=>set(2,v)} display={x+"%"}/>
 <Slider label="Recycle (% of entered without exposure)" value={r} min={0} max={100} set={v=>set(3,v)} display={r+"%"}/>
 <Slider label="Mean copies of a target cargo (log scale)" value={logMean} min={-3} max={2} step={.1} set={v=>set(4,v)} display={num(mean)}/>
 <svg viewBox="0 0 440 232" className="ev-flow" role="img" aria-label="Conditional flow from presented particles to recipient fates">
 <rect x="0" y="0" width="440" height="232" rx="10" fill="#112c40"/>
 <text x="15" y="19">Presented</text><text x="119" y="19">Bind</text><text x="221" y="19">Enter</text><text x="360" y="19">Fate</text>
 {links.map(l=><path key={l.key} d={l.d} fill={l.color} opacity=".72"/>)}
 {columns.flat().map((node,i)=><rect key={i} x={node.x} y={node.y} width="6" height={node.h} rx="1.5" fill={node.color}><title>{node.id+": "+num(node.value)}</title></rect>)}
 <text x="15" y="220">{num(n)}</text><text x="119" y="220">{num(f.bound)}</text><text x="221" y="220">{num(f.internal)}</text><text x="310" y="220">expected counts</text></svg>
 <div className="ev-stacked" aria-label="Outcome fractions">{output.map(([l,v,c])=><span key={l} style={{width:Math.max(0,v/n*100)+"%",background:c}} title={l+": "+pct(v/n)}/>)}</div>
 <ul className="ev-fates">{output.map(([l,v,c])=><li key={l}><i style={{background:c}}/>{l}<b>{num(v)} <small>({pct(v/n)})</small></b></li>)}</ul>
 <div className="ev-occupancy"><div><strong>{num(f.positive)}</strong><span>expected cargo-positive particles reaching cytosolic exposure</span></div><div><strong>{num(f.expectedCopies)}</strong><span>expected exposed copies under full cargo release assumption</span></div></div>
 <p className="ev-note">Binding, entry and exposure are sequential in this toy model; direct plasma-membrane fusion and surface signaling are not modeled. Exposure is not functional delivery. Counts conserve the starting cohort; cargo positivity assumes independent Poisson loading. <a href="https://pubmed.ncbi.nlm.nih.gov/32282185/" target="_blank" rel="noreferrer">Endosomal cargo release experiment ↗</a></p>
 </section>
}
export default function Lifecycle({selected,onSelect,onPick,onUptake}){
 const urlParams=new URLSearchParams(typeof window==="undefined"?"":window.location.search);const requested=urlParams.get("route");const initialRoute=routes.some(r=>r.id===requested)?requested:getRoute(selected);const requestedStep=Number(urlParams.get("step"));
 const [routeId,setRoute]=useState(initialRoute),[step,setStep]=useState(Number.isInteger(requestedStep)&&requestedStep>=0&&requestedStep<steps.length?requestedStep:0),[playing,setPlaying]=useState(false);
 const route=routes.find(r=>r.id===routeId)||null,v=byId[selected]||byId.exosome;
 const pickRoute=r=>{setRoute(r.id);setStep(0);setPlaying(false)};
 const pickRecord=id=>{setRoute(getRoute(id));setStep(0);setPlaying(false);onPick(id)};
 useEffect(()=>{if(typeof window==="undefined")return;const u=new URL(window.location.href);if(routeId)u.searchParams.set("route",routeId);else u.searchParams.delete("route");u.searchParams.set("step",String(step));window.history.replaceState({}, "", u)},[routeId,step]);
 useEffect(()=>{if(!playing)return;const id=setInterval(()=>setStep(s=>(s+1)%steps.length),3900);return()=>clearInterval(id)},[playing]);
 return <div className="page ev-lab">
 <header className="ev-lab-title"><div className="ev-kicker">EXTRACELLULAR COMMUNICATION / MECHANISM LAB</div><h1>From membrane to message</h1><p>Follow vesicles across cellular compartments, distinguish sorting from uptake and delivery, then explore the physical and statistical bottlenecks.</p><div className="ev-tagline"><span>4 representative routes</span><span>{vesicles.length} atlas particles</span><span>Evidence-linked mechanisms</span><span>Explicit toy-model assumptions</span></div></header>
 <PathwayContext v={v} kind="lifecycle" extra={routeId?routeId===getRoute(selected)?"Linked representative mechanism. The selected record’s pathway evidence remains separate.":"Manually selected representative route, not an established origin of this record.":"No matching representative route. Open the specific pathway passport or select an example below."}/>
 <section className="card ev-circuit"><div className="ev-kicker">BIOGENESIS → RECIPIENT FATE</div><h2>Where did the vesicle come from?</h2><p>Origin, not diameter, defines an exosome or ectosome. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10850029/" target="_blank" rel="noreferrer">MISEV2023 ↗</a></p>
 <div className="ev-route-picks">{routes.map(r=><button key={r.id} className={r.id===routeId?"active":""} style={{"--route":r.color}} onClick={()=>pickRoute(r)} aria-pressed={r.id===routeId}><i/><strong>{r.name}</strong><small>{r.label}</small></button>)}</div>
 {route?<><p className="ev-mobile-swipe">Swipe the cell diagram sideways to inspect each compartment.</p><BioScene route={route} step={step} playing={playing} setStep={s=>{setStep(s);setPlaying(false)}}/>
 <div className="ev-steps">{steps.map(([title,desc],i)=><button key={title} aria-pressed={i===step} className={i===step?"active":""} onClick={()=>{setStep(i);setPlaying(false)}}><span>{i+1}</span><strong>{title}</strong><small>{desc}</small></button>)}</div>
 <div className="ev-transport"><button className="button-link" onClick={()=>setPlaying(!playing)}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?"Pause sequence":"Play sequence"}</button><button className="button-link" onClick={()=>{setStep(0);setPlaying(false)}}><RotateCcw size={15}/> Reset</button><strong>{steps[step][0]}:</strong><span>{steps[step][1]} {step===4?"The alternatives are not universal probabilities.":""}</span></div>
 <div className="ev-mechanism"><div><h3>{route.name}</h3><p>{route.mechanism}</p><p className="ev-warning">{route.limit}</p><div className="ev-linkline"><button onClick={()=>onSelect(route.ev)} className="button-link"><Layers size={14}/> {byId[route.ev].short} cargo atlas <ArrowRight size={14}/></button><a href={route.source} target="_blank" rel="noreferrer">Primary study <ExternalLink size={12}/></a>{route.refs.length>0&&<Sources ids={route.refs}/>}</div></div><div className="ev-machinery">{route.machinery.map(([name,genes])=><div key={name}><small>{name}</small><strong>{genes}</strong></div>)}</div></div>
 <div className="ev-callouts"><button onClick={()=>onUptake("hspg")}>Attachment: HSPG <ArrowRight size={15}/></button><button onClick={()=>onUptake("clathrin")}>Entry: clathrin-associated <ArrowRight size={15}/></button><button onClick={()=>onUptake("endo-escape")}>Post-entry: endosomal release <ArrowRight size={15}/></button></div></>:<div className="ev-held"><strong>No matching confirmed life-cycle schematic for {v.short}.</strong><p>Choose a representative route above only as an analogy, or use the record-specific pathway including unresolved steps.</p><a href={href(v.id,{tab:"pathway"})}>Open specific pathway →</a></div>}
 </section>
 <div className="ev-quant-grid"><Geometry v={v} pick={pickRecord}/><FateLab/></div>
 <section className="card ev-evidence"><div className="ev-kicker">03 / interpretation</div><h2>What a real experiment must distinguish</h2><div className="ev-evidence-grid">{[
 ["Origin","Live imaging and compartment-specific perturbations","Marker-positive fractions and diameter alone cannot identify biogenesis."],
 ["Cargo","Protection assay ± membrane disruption; single-particle assays","Adsorbed material and co-isolated particles can inflate cargo counts."],
 ["Contact / uptake","Surface binding control; imaging and extracellular quenching","Cell-associated fluorescence may not mean internalization."],
 ["Delivery","Cytosolic reporter or functional substrate with route-specific controls","Endosomal localization is not direct evidence of cytosolic activity."]
 ].map(([a,b,c])=><article key={a}><h3>{a}</h3><strong>{b}</strong><p>{c}</p></article>)}</div><p>Source framework: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10850029/" target="_blank" rel="noreferrer">ISEV MISEV2023</a>. This atlas is an educational schematic; neither these sliders nor the drawings establish efficacy, toxicity or rejuvenation.</p></section>
 </div>
}
