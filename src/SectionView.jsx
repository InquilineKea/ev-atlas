import React from "react";
import {glyphs} from "./data/glyphs";
import {scaleOf} from "./vesicle3d";
const golden=2.399963;
export default function SectionView({v,compare,highlight,onHighlight}){
 const models=compare?[v,compare]:[v],largest=Math.max(...models.map(a=>scaleOf(a).typical));
 return <svg className="ev-flat" viewBox="0 0 620 420" role="img" aria-label="Schematic cross section of membrane and recorded cargo classes">
 <defs><radialGradient id="flatLumen"><stop stopColor="#244d60"/><stop offset="1" stopColor="#112636"/></radialGradient><linearGradient id="flatBilayer" x1="0" x2="1"><stop stopColor="#8eced4"/><stop offset=".5" stopColor="#e7cc92"/><stop offset="1" stopColor="#78aebb"/></linearGradient></defs>
 <rect width="620" height="420" fill="#0b1b29"/>
 {models.map((p,j)=>{
 const sc=scaleOf(p), radius=(compare?115:145)*sc.typical/largest, cx=compare?(j?465:155):310,cy=211, inner=Math.max(0,radius*(1-10/sc.typical)),has=sc.kind!=="none",mono=sc.kind==="monolayer",double=sc.kind==="double";
 const all=p.surface.map(x=>({...x,loc:"surface"})).concat(p.lumen.map(x=>({...x,loc:"lumen"})));
 return <g transform={`translate(${cx} ${cy})`} key={p.id}>
 <text x="0" y={-Math.max(radius,12)-35} textAnchor="middle" fill="#e4f3f5" fontSize="15" fontWeight="600">{p.short}</text>
 <circle r={radius} fill={has?"url(#flatBilayer)":"url(#flatLumen)"} stroke={has?"#a7d1d6":"#718da2"} strokeWidth={has?1.2:1} strokeDasharray={has?undefined:"4 5"}/>
 {has&&<circle r={mono?radius*(1-5/sc.typical):inner} fill={mono?"#b9914e":"url(#flatLumen)"} stroke="#79aebb" strokeWidth=".8"/>}
 {double&&<><circle r={radius*.74} fill="url(#flatBilayer)" stroke="#e8c28f" strokeWidth=".9"/><circle r={Math.max(0,radius*.74-radius*10/sc.typical)} fill="url(#flatLumen)"/></>}
 {all.map((s,i)=>{
 const color=glyphs[s.glyph].color, a=i*golden, rad=s.loc==="surface"?radius:Math.max(0,inner*.8)*Math.sqrt((i+.5)/all.length),x=Math.cos(a)*rad,y=Math.sin(a)*rad,dim=highlight&&highlight!==s.label&&j===0;
 return <g key={s.loc+s.label+i} opacity={dim?.18:1} transform={`translate(${x} ${y})`} onClick={()=>j===0&&onHighlight?.(highlight===s.label?null:s.label)} style={{cursor:j===0?"pointer":"default"}}><title>{s.label+" · "+s.loc}</title>{s.loc==="surface"?<g transform={`rotate(${a*180/Math.PI+90})`}><path d="M0 2V-6" stroke={color} strokeWidth="2"/><circle cy="-7" r={Math.min(6,Math.max(1,radius*.07))} fill={color} stroke="#0a2537" strokeWidth=".8"/></g>:<><circle r={Math.min(5,Math.max(1,radius*.05))} fill={color} stroke="#142b3c" strokeWidth=".8"/>{radius>50&&<circle cx="2" cy="-1" r="1.1" fill="#d8f5f5" opacity=".8"/>}</>}</g>
 })}
 <text y={Math.max(radius,15)+22} textAnchor="middle" fill="#adced4" fontSize="12">{Math.round(sc.typical)} nm · {sc.kind}</text>
 </g>})}
 <text x="16" y="397" fill="#9bbbc4" fontSize="11">Representative marker symbols; counts, positions and shapes are illustrative.</text>
 </svg>
}
