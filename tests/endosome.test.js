import test from 'node:test';import assert from 'node:assert/strict';import {simulate,baseline,presets,pools} from '../src/endosome-model.js';
test('all presets conserve cargo with finite nonnegative pools',()=>{for(const p of Object.values(presets)){for(const r of simulate(p)){assert.ok(Math.abs(pools.reduce((s,k)=>s+r[k],0)-100)<1e-9);for(const k of pools)assert.ok(r[k]>=0&&Number.isFinite(r[k]))}}});
test('zero uptake leaves cargo surface; zero fusion cannot release',()=>{assert.equal(simulate({...baseline,uptake:0}).at(-1).surface,100);assert.equal(simulate({...baseline,fusion:0}).at(-1).released,0)});
test('lower VPS4 increases bud retention, reduced Rab27 decreases release',()=>{const normal=simulate().at(-1);assert.ok(simulate(presets.vps4Low).at(-1).bud>normal.bud);assert.ok(simulate(presets.rab27Low).at(-1).released<normal.released)});
test('rejects invalid rates and time',()=>{assert.throws(()=>simulate({...baseline,dock:-1}));assert.throws(()=>simulate(baseline,5,-.1))});
