import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {levels, levelOf} from './ic-catalog.mjs';

const data=JSON.parse(readFileSync(new URL('docs/ic/catalog.json',import.meta.url),'utf8'));
assert.deepEqual(data.levels,levels.map(level=>level[0]));
assert.equal(levelOf('ManiacRare(SSR)'),4);
assert.equal(levelOf('Normal+'),1);
assert.equal(levelOf(''),null);
assert.throws(()=>levelOf('unknown'));
assert.equal(data.rows.length,new Set(data.rows.map(x=>x.p)).size);
assert(data.rows.every(x=>levelOf(x.r)===x.level));
assert.deepEqual(data.sources.map(src=>src.n),[7400,4000]);
const matrix=[[31,119,211,217,149,16],[21,94,21,0,4,0]];
for(const [i,src] of data.sources.entries()){
  const subset=data.rows.filter(x=>x.p.startsWith('74x')===(src.n===7400));
  const counts=levels.map((_,i)=>subset.filter(x=>x.level===i).length);
  const missing=subset.filter(x=>x.structure!==true);
  console.log(src.n,src.rev.slice(0,10),counts,'structures',subset.length-missing.length,'/',subset.length);
  assert(subset.length>=[743,140][i]);
  if(process.argv.includes('--baseline')){
    assert.deepEqual(counts,matrix[i]);
    assert.equal(subset.length,[743,140][i]);
    assert.equal(subset.filter(x=>x.structure).length,[177,55][i]);
  } else {
    assert.equal(missing.length,0,'Missing structures: '+missing.map(x=>x.p).join(', '));
  }
}
console.log('IC catalog OK');
