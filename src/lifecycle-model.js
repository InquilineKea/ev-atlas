// Geometry and conditional-fate arithmetic only. No estimated biological rates.
export const AVOGADRO=6.02214076e23;
export const SHELL_NM=5;
export function sphericalGeometry(d,t=SHELL_NM){
 if(!Number.isFinite(d)||d<=0||!Number.isFinite(t)||t<0||2*t>=d) return null;
 const r=d/2, ri=r-t, area=4*Math.PI*r*r, outer=4*Math.PI*r**3/3, lumen=4*Math.PI*ri**3/3;
 return {diameter:d,area,outer,lumen,shell:outer-lumen,shellFraction:1-lumen/outer,surfaceVolume:area/outer*1000,lumenLitres:lumen*1e-24};
}
export function occupancy(mean){
 if(!Number.isFinite(mean)||mean<0) return null;
 return {empty:Math.exp(-mean),one:mean*Math.exp(-mean),some:-Math.expm1(-mean),multiple:1-(1+mean)*Math.exp(-mean)};
}
export function concentrationCopies(g,micromolar){return g.lumenLitres*micromolar*1e-6*AVOGADRO}
export function fate(n,binding,enter,escape,recycle,mean=1){
 if(![n,binding,enter,escape,recycle,mean].every(Number.isFinite)||n<0||mean<0||[binding,enter,escape,recycle].some(p=>p<0||p>1))return null;
 const bound=n*binding, internal=bound*enter, cytosol=internal*escape, retained=internal-cytosol, recycled=retained*recycle;
 return {n,bound,unbound:n-bound,surface:bound-internal,internal,cytosol,recycled,retained:retained-recycled,positive:cytosol*occupancy(mean).some,expectedCopies:cytosol*mean};
}
