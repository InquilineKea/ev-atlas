import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const aging=read('public/library/aging-ev-evidence.html'),quality=read('public/library/quality-audit.html');
test('aging page includes review, source-specific evidence records and audit',()=>{assert.match(aging,/evcna\.2026\.164/);assert.equal((aging.match(/class="card filtered"/g)||[]).length,10);assert.match(aging,/quality-audit\.html/);assert.match(aging,/No locked external/);});
test('quality audit includes explicit separate claim gates and 19 source links',()=>{assert.equal((quality.match(/data-gate="\d+"/g)||[]).length,8);assert.equal((quality.match(/class="method-row"/g)||[]).length,19);assert.match(quality,/not a numerical quality score/);assert.match(quality,/67% to 25–31%/);assert.match(quality,/aging-ev-evidence\.html/);});
test('pages are linked from searchable app and sitemap',()=>{for(const path of ['src/Ages.jsx','src/App.jsx','public/library/index.html','public/sitemap.xml','index.html'])for(const slug of ['aging-ev-evidence.html','quality-audit.html'])assert.ok(read(path).includes(slug),path+' '+slug);});
test('static interactive scripts compile',()=>{for(const html of [aging,quality])for(const match of html.matchAll(/<script>([\s\S]+?)<\/script>/g))assert.doesNotThrow(()=>new Function(match[1]));});
