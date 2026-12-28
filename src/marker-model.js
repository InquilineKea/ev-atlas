export const finiteValues=xs=>xs.filter(x=>x!==null&&x!==undefined&&Number.isFinite(x));
export function summarize(values){const xs=finiteValues(values),n=xs.length;if(!n)return {n,mean:null,sd:null,median:null,min:null,max:null};const mean=xs.reduce((s,x)=>s+x,0)/n,sorted=xs.slice().sort((a,b)=>a-b);return {n,mean,sd:n>1?Math.sqrt(xs.reduce((s,x)=>s+(x-mean)**2,0)/(n-1)):null,median:n%2?sorted[Math.floor(n/2)]:(sorted[n/2-1]+sorted[n/2])/2,min:sorted[0],max:sorted[n-1]}}
export const positiveLog2=x=>typeof x==='number'&&Number.isFinite(x)&&x>0?Math.log2(x):null;
export function markerPerturbation(r,drug,fraction,normalize=true,log=true){
 const a=r[drug+fraction],b=r[drug+'CL'];
 if(!a||!b)throw Error('Invalid perturbation');
 return a.map((x,i)=>{if(x==null||x<=0)return null;let v=x;if(normalize){if(b[i]==null||b[i]<=0)return null;v/=b[i]}return log?positiveLog2(v):v});
}
export const categories=['CD63-only','CD63-enriched','within-2fold','other-quantified','CD9-enriched','CD9-only'];
export const catColors={'CD63-only':'#6cace9','CD63-enriched':'#89c9f6','within-2fold':'#b4a9d7','other-quantified':'#8293a9','CD9-enriched':'#ffab86','CD9-only':'#ee927d'};
export function markerFilter(records,{time=3,query='',category='all',minPeptides=2,finiteOnly=false,maxP=1}={}){let q=query.toLowerCase().trim();return records.filter(r=>r.time===time&&(category==='all'||r.category===category)&&r.peptides>=minPeptides&&(!finiteOnly||r.log2!==null)&&(maxP===1||r.p!==null&&r.p<=maxP)&&(!q||[r.accession,r.symbols,r.description,r.annotation,r.manual].filter(Boolean).join(' ').toLowerCase().includes(q)))}
export function crossTime(records){const times=[3,24].map(t=>new Map(records.filter(r=>r.time===t).map(r=>[r.accession,r])));const ids=new Set([...times[0].keys(),...times[1].keys()]),pairs=[...ids].map(accession=>({accession,a:times[0].get(accession)||null,b:times[1].get(accession)||null}));return {pairs,both:pairs.filter(x=>x.a&&x.b),finite:pairs.filter(x=>x.a?.log2!=null&&x.b?.log2!=null),only3:pairs.filter(x=>x.a&&!x.b),only24:pairs.filter(x=>x.b&&!x.a)}}
export function pearsonPairs(pairs){const xs=pairs.map(x=>x.a.log2),ys=pairs.map(x=>x.b.log2),x=summarize(xs),y=summarize(ys);if(xs.length<2||x.sd===0||y.sd===0)return null;return xs.reduce((s,v,i)=>s+(v-x.mean)*(ys[i]-y.mean),0)/((xs.length-1)*x.sd*y.sd)}
export const markerLabel=r=>r.symbols.split(',')[0];
