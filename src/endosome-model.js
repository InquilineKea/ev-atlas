// Dimensionless teaching model, not tissue-calibrated flux or predicted EV count.
// Each step uses competing hazards; no negative mass or creation of cargo.
export const pools=['surface','early','recycling','late','bud','ilv','docked','recycled','degraded','released'];
export const baseline={uptake:1,recycle:1,mature:1,escrt:1,vps4:1,alternative:.2,dock:1,lysosome:1,fusion:1};
export const presets={baseline,escrtLow:{...baseline,escrt:.15},vps4Low:{...baseline,vps4:.1},rab27Low:{...baseline,dock:.1},lysosomeLow:{...baseline,lysosome:.1},recyclingHigh:{...baseline,recycle:2}};
export const edges=[
 ['surface','early',.75,'uptake'],['early','recycling',.34,'recycle'],['early','late',.45,'mature'],['recycling','recycled',.7,'recycle'],
 ['late','bud',.58,'escrt'],['late','ilv',.23,'alternative'],['late','degraded',.14,'lysosome'],['bud','ilv',.78,'vps4'],
 ['ilv','degraded',.45,'lysosome'],['ilv','docked',.28,'dock'],['docked','released',.65,'fusion'],['docked','degraded',.06,'lysosome']
];
export function simulate(params=baseline,steps=160,dt=.05){
 const rates={...baseline,...params};for(const v of Object.values(rates))if(!Number.isFinite(v)||v<0||v>3)throw Error('Activity must be 0–3');
 if(!Number.isInteger(steps)||steps<0||steps>10000||!Number.isFinite(dt)||dt<=0)throw Error('Invalid integration settings');
 let x=Object.fromEntries(pools.map(k=>[k,k==='surface'?100:0]));const history=[{t:0,...x}];
 for(let i=1;i<=steps;i++){let y={...x};for(const from of pools){const routes=edges.filter(e=>e[0]===from).map(e=>[e[1],e[2]*rates[e[3]]]);const total=routes.reduce((a,r)=>a+r[1],0);if(total<=0)continue;const move=x[from]*-Math.expm1(-total*dt);y[from]-=move;for(const [to,rate] of routes)y[to]+=move*rate/total;}x=y;history.push({t:i*dt,...x});}
 return history;
}
