import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {levels, levelOf, sourcingIndex, byFunction} from './ic-catalog.mjs';

const data=JSON.parse(readFileSync(new URL('docs/ic/catalog.json',import.meta.url),'utf8'));
assert.deepEqual(data.levels,levels.map(level=>level[0]));
assert.equal(levelOf('ManiacRare(SSR)'),4);
assert.equal(levelOf('Normal+'),1);
assert.equal(levelOf(''),null);
assert.throws(()=>levelOf('unknown'));
assert.equal(data.rows.length,new Set(data.rows.map(x=>x.p)).size);
assert(data.rows.every(x=>levelOf(x.r)===x.level));
assert.deepEqual(data.sources.map(src=>src.n),[7400,4000,'VariousDIP']);
assert(data.rows.every(x=>data.sources.some(src=>src.n===x.n) && /^\d\d_[a-z_]+$/.test(x.c)));
// The site lists the series mixed in function order.
assert.deepEqual(data.rows,[...data.rows].sort(byFunction));
const mixed=[{c:'02_a',d:'NAND',n:4000,p:'4011'},{c:'02_a',d:'NAND',n:7400,p:'74x00'},{c:'01_a',d:'ZZ',n:'VariousDIP',p:'LM1'}];
assert.deepEqual(mixed.sort(byFunction).map(x=>x.p),['LM1','74x00','4011']);
const matrix=[[31,119,211,217,149,16],[21,94,21,0,4,0]];
for(const [i,src] of data.sources.entries()){
  const subset=data.rows.filter(x=>x.n===src.n);
  const counts=levels.map((_,i)=>subset.filter(x=>x.level===i).length);
  const missing=src.structures?subset.filter(x=>x.structure!==true):[];
  console.log(src.n,src.rev.slice(0,10),counts,'structures',subset.filter(x=>x.structure).length,'/',subset.length);
  assert(subset.length>=[743,140,50][i]);
  if(i<2 && process.argv.includes('--baseline')){
    assert.deepEqual(counts,matrix[i]);
    assert.equal(subset.length,[743,140][i]);
    assert.equal(subset.filter(x=>x.structure).length,[177,55][i]);
  } else {
    assert.equal(missing.length,0,'Missing structures: '+missing.map(x=>x.p).join(', '));
  }
}
assert(data.rows.every(x=>x.s===undefined||x.s==='single'||x.s==='other'));
// Sourcing marks reach every series the sourcing list covers, VariousDIP included.
for(const src of data.sources) console.log(src.n,'sourcing',data.rows.filter(x=>x.n===src.n && x.s).length);
const available={Kind:'single',Basis:'order',Items:[{Match:'exact'}]};
const kit={Kind:'kit'}, bag={Kind:'grabbag'}, unknown={Kind:'unknown'};
const record=(Series,PartNumber,...Routes)=>({Series,PartNumber,Routes});
const test={Schema:1,Parts:[
  record('7400','74x4051',kit,available),record('4000','4051',bag),
  record('7400','74x31',unknown),record('7400','74x32',{...available,Items:[{Match:'differs'}]}),
  record('VariousDIP','LM358',kit)
]};
const markdown='<a name="ccp8"></a> <a name="part-74x4051"></a> <a name="part-4051"></a> <a name="part-LM358"></a>';
assert.deepEqual([...sourcingIndex(test,markdown)],[['7400:74x4051','single'],['4000:4051','other'],['VariousDIP:LM358','other']]);
assert.throws(()=>sourcingIndex({...test,Schema:2},markdown));
assert.throws(()=>sourcingIndex({...test,Parts:[...test.Parts,test.Parts[0]]},markdown));
assert.throws(()=>sourcingIndex(test,''));
assert.throws(()=>sourcingIndex(test,markdown.replace('part-4051','part-4052')));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('4000','74x4051',kit)]},markdown));
assert.throws(()=>sourcingIndex(test,markdown.replace('part-LM358','part-LM359')));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('VariousDIP','lm358',kit)]},markdown));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('Other','4051',kit)]},markdown));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('4000','4051',{Kind:'new'})]},markdown));
console.log('IC catalog OK');
