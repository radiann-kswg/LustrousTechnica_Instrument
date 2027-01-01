import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {levels, levelOf, sourcingIndex, byFunction, publicVariants, referenceRows, linkRows} from './ic-catalog.mjs';
import {searchRows, sortRows, normalize} from './docs/ic/results.mjs';

const data=JSON.parse(readFileSync(new URL('docs/ic/catalog.json',import.meta.url),'utf8'));
assert.deepEqual(data.levels,levels.map(level=>level[0]));
assert.deepEqual(data.grades,levels.flatMap(level=>level.slice(2)));
assert.equal(new Set(data.grades).size,11);
assert.deepEqual(data.gradeLevels,Object.fromEntries(data.grades.map(g=>[g,levelOf(g)])));
assert.equal(levelOf('LegendaryNerd(LU)'),5);
assert.equal(levelOf('Archived(XU)'),6);
assert.throws(()=>levelOf('XU'));
const rare=[{r:''},{r:'Archived(XU)'},{r:'LegendaryNerd(LU)'}];
for(const desc of [false,true]) {
  assert.deepEqual(sortRows([...rare],'rarity',desc,data.grades).map(x=>x.r),
    desc?['Archived(XU)','LegendaryNerd(LU)','']:['LegendaryNerd(LU)','Archived(XU)','']);
}
assert.equal(levelOf('ManiacRare(SSR)'),4);
assert.equal(levelOf('Normal+'),1);
assert.equal(levelOf(''),null);
assert.throws(()=>levelOf('unknown'));
assert.equal(data.rows.length,new Set(data.rows.map(x=>x.p)).size);
assert(data.rows.every(x=>levelOf(x.r)===x.level));
assert.deepEqual(data.sources.map(src=>src.n),[7400,4000,'K1','VariousDIP','Memory','Analog']);
assert(data.rows.every(x=>data.sources.some(src=>src.n===x.n) && /^\d\d_[a-z_]+$/.test(x.c)));
// The site lists the series mixed in function order.
assert.deepEqual(data.rows,[...data.rows].sort(byFunction));
const mixed=[{c:'02_a',d:'NAND',n:4000,p:'4011'},{c:'02_a',d:'NAND',n:7400,p:'74x00'},{c:'01_a',d:'ZZ',n:'VariousDIP',p:'LM1'}];
assert.deepEqual(mixed.sort(byFunction).map(x=>x.p),['LM1','74x00','4011']);
const matrix=[[31,119,211,217,149,16,0],[21,94,21,0,4,0,0]];
for(const [i,src] of data.sources.entries()){
  const subset=data.rows.filter(x=>x.n===src.n);
  const counts=levels.map((_,i)=>subset.filter(x=>x.level===i).length);
  // 7400 and 4000 explain every part; К155 and VariousDIP link only the pages that exist.
  const missing=i<2?subset.filter(x=>x.structure!==true):[];
  console.log(src.n,src.rev.slice(0,10),counts,'structures',subset.filter(x=>x.structure).length,'/',subset.length);
  assert(subset.length>=[743,140,1591,50,10,16][i]);
  if(src.n==='VariousDIP'){
    // 62256 moved to the separate MemoryDIP master. Keep checking each remaining link.
    for(const p of ['NE555','MC1488','MC1489','LM358','LM393','ULN2003A'])
      assert(subset.some(x=>x.p===p && x.structure),'Missing VariousDIP structure: '+p);
    assert(!subset.some(x=>x.p==='62256'));
  } else assert(subset.filter(x=>x.structure).length>=[177,55,5,0,1,1][i],'Check structure paths');
  if(i<2 && process.argv.includes('--baseline')){
    assert.deepEqual(counts,matrix[i]);
    assert.equal(subset.length,[743,140][i]);
    assert.equal(subset.filter(x=>x.structure).length,[177,55][i]);
  } else {
    assert.equal(missing.length,0,'Missing structures: '+missing.map(x=>x.p).join(', '));
  }
}
// Parts moved to the memory ledger stay searchable.
for(const p of ['6264','62256','27C256','27C512'])
  assert(data.rows.some(x=>x.p===p && x.n==='Memory'),'Missing moved part: '+p);
assert(data.rows.every(x=>x.s===undefined||x.s==='single'||x.s==='other'));
// Sourcing marks reach every series the sourcing list covers, VariousDIP included.
for(const src of data.sources) console.log(src.n,'sourcing',data.rows.filter(x=>x.n===src.n && x.s).length);
const available={Kind:'single',Basis:'order',Items:[{Match:'exact'}]};
const kit={Kind:'kit'}, bag={Kind:'grabbag'}, unknown={Kind:'unknown'};
const record=(Series,PartNumber,...Routes)=>({Series,PartNumber,Routes});
const test={Schema:1,Parts:[
  record('7400','74x4051',kit,available),record('4000','4051',bag),
  record('7400','74x31',unknown),record('7400','74x32',{...available,Items:[{Match:'differs'}]}),
  record('VariousDIP','LM358',kit),record('K1','К155ИД1',available)
]};
const markdown='<a name="ccp8"></a> <a name="part-74x4051"></a> <a name="part-4051"></a> <a name="part-LM358"></a> <a name="part-К155ИД1"></a>';
assert.deepEqual([...sourcingIndex(test,markdown)],[['7400:74x4051','single'],['4000:4051','other'],['VariousDIP:LM358','other'],['K1:К155ИД1','single']]);
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('K1','K155ID1',kit)]},markdown));
assert.equal(sourcingIndex({Schema:1,Parts:[record('VariousDIP','LTV-851',available)]},
  markdown+' <a name="part-LTV-851"></a>').get('VariousDIP:LTV-851'),'single');
for(const p of ['LTV--851','LTV-851-','-851','LTV/851'])
  assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('VariousDIP',p,unknown)]},markdown));
for(const p of ['130ЛА1','И133ИМ1','М533ИР11А','Н133ИР13','Р531ИД7','К555КП11Б']) {
  const anchor=markdown+' <a name="part-'+p+'"></a>';
  assert.equal(sourcingIndex({Schema:1,Parts:[record('K1',p,available)]},anchor).get('K1:'+p),'single');
}
for(const p of ['130LA1','130ЛA1','К555КП11B','999ЛА1','130ЛА','130ЛА1/']) {
  assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('K1',p,unknown)]},markdown),p);
}
assert.throws(()=>sourcingIndex({...test,Schema:2},markdown));
assert.throws(()=>sourcingIndex({...test,Parts:[...test.Parts,test.Parts[0]]},markdown));
assert.throws(()=>sourcingIndex(test,''));
assert.throws(()=>sourcingIndex(test,markdown.replace('part-4051','part-4052')));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('4000','74x4051',kit)]},markdown));
assert.throws(()=>sourcingIndex(test,markdown.replace('part-LM358','part-LM359')));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('VariousDIP','lm358',kit)]},markdown));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('Other','4051',kit)]},markdown));
assert.throws(()=>sourcingIndex({Schema:1,Parts:[record('4000','4051',{Kind:'new'})]},markdown));

// A subrating requires the same published series, part, order code and maker.
const sample={series:'7400',part:'74x00',mpn:'DEMO-N',maker:'A',grade:'Normal+',source:'https://example.org/sheet'};
const published=[{Series:'7400',PartNumber:'74x00',Owned:[
  {MPN:'DEMO-N',Makers:['A','B'],ItemState:'private',SingleRoutes:['private']},
  {MPN:'OTHER',Makers:['未特定','UNKNOWN']}
]}];
assert.equal(publicVariants(published,[{...sample,grade:'Archived(XU)'}]).get('7400:74x00')[0].grade,'Archived(XU)');
const pair=[sample,{...sample,maker:'B',grade:'Rare'}];
assert.deepEqual(publicVariants(published,pair).get('7400:74x00'),[
  {mpn:'DEMO-N',maker:'A',grade:'Normal+',source:sample.source},
  {mpn:'DEMO-N',maker:'B',grade:'Rare',source:sample.source}
]);
for(const change of [{series:'4000'},{part:'74x01'},{mpn:'DEMO'},{maker:'C'},
  {mpn:'OTHER',maker:'未特定'},{mpn:'OTHER',maker:'UNKNOWN'},
  {grade:'Rare+'},{grade:''},{source:'javascript:alert(1)'},{source:'https://user@test.invalid/'},{note:'private'}])
  assert.throws(()=>publicVariants(published,[{...sample,...change}]));
assert.throws(()=>publicVariants(published,[sample,sample]));
const variants=data.rows.flatMap(row=>(row.variants||[]).map(v=>({series:String(row.n),part:row.p,...v})));
if(data.rows.some(row=>row.s)){
  const expected=JSON.parse(readFileSync(new URL('ic-subrarity.json',import.meta.url),'utf8'));
  assert(expected.length>0);
  assert.equal(variants.length,expected.length);
  assert.deepEqual(new Set(variants),new Set(expected));
} else assert.equal(variants.length,0);
assert(variants.every(v=>data.grades.includes(v.grade)));
console.log('Public subratings',variants.length,'in',data.rows.filter(x=>x.variants).length,'parts');

const gates=[{p:'74x10',d:'NAND',r:'Normal',variants:[
  {mpn:'SN74F10N',maker:'TI'}, {mpn:'SN74HC10N',maker:'XBLW'}
]}];
assert.deepEqual(searchRows(gates,'SN74LS10N'),gates); // Single code can still hint at the generic number.
assert.deepEqual(searchRows(gates,'SN74LS10N XBLW'),[]);
assert.deepEqual(searchRows(gates,'SN74HC10 TI'),[]);
assert.deepEqual(searchRows(gates,'ＳＮ７４ＨＣ１０Ｎ xblw')[0].variants,[gates[0].variants[1]]);
assert.deepEqual(searchRows(gates,'TI 74x10 NAND')[0].variants,[gates[0].variants[0]]);
const aliases=[{p:'4051',d:'MUX',r:''},{p:'74x4051',d:'MUX',r:''}];
assert.deepEqual(searchRows(aliases,'CD4051BE'),[aliases[0]]);
assert.deepEqual(searchRows(aliases,'74HC4051'),[aliases[1]]);

const sampleRows=[
  {p:'74x100',r:'Rare',c:'01_a'},{p:'74x02',r:'Abolition(R+)',c:'01_a'},
  {p:'4011',r:'',c:'02_b'},{p:'74x10',r:'Normal+',c:'02_b'},{p:'LM9',r:'Normal',c:'03_c'}
];
const order=(sort,desc=false)=>sortRows([...sampleRows],sort,desc,data.grades).map(x=>x.p);
assert.deepEqual(order('number'),['74x02','74x10','74x100','4011','LM9']);
assert.deepEqual(order('number',true),order('number').reverse());
assert.deepEqual(order('category'),sampleRows.map(x=>x.p));
assert.deepEqual(order('category',true),['LM9','4011','74x10','74x100','74x02']);
assert.deepEqual(order('rarity'),['LM9','74x10','74x100','74x02','4011']);
assert.deepEqual(order('rarity',true),['74x02','74x100','74x10','LM9','4011']);

// Counterparts: both masters must agree, and every pair explains itself.
const at=new Map(data.rows.map(x=>[x.p,x]));
const linked=data.rows.filter(x=>x.x);
for(const row of linked) for(const p of row.x) {
  assert(at.get(p).x.includes(row.p),'One-sided link '+row.p);
  assert(row.note||at.get(p).note,'Missing note '+row.p);
}
for(const src of data.sources) console.log(src.n,'linked',linked.filter(x=>x.n===src.n).length);
assert(linked.some(x=>x.n==='K1') && linked.some(x=>x.n===4000));
const pairs=[{p:'74x00',x:['A','B']},{p:'A',x:['74x00'],note:'n'},{p:'B',note:'n'},{p:'C',x:['74x00'],note:'n'},{p:'D'}];
linkRows(pairs);
assert.deepEqual(pairs,[{p:'74x00',x:['A']},{p:'A',x:['74x00'],note:'n'},{p:'B'},{p:'C'},{p:'D'}]);
for(const [part,other] of [['8205','74x405'],['8212','74x412'],['8214','74x414'],
  ['8216','74x416'],['8228','74x428'],['8238','74x438']]) {
  const dip={p:part,n:'VariousDIP',x:[other]}, ttl={p:other,n:7400,x:[part]};
  const rows=[{...dip},{...ttl}];
  linkRows(rows);
  assert(rows[0].note.includes(['8214','8216'].includes(part)?part:'WEMA'));
  assert.match(rows[0].note,/未確認/);
  const master=[{...dip},{...ttl,note:'master'}];
  linkRows(master);
  assert.equal(master[0].note,undefined);
  assert.equal(master[1].note,'master');
  const unlinked=[{...dip,x:[]},{...ttl,x:[]}];
  linkRows(unlinked);
  assert(!unlinked[0].x && !unlinked[0].note);
  const multiple=[{...dip,x:[other,'74x00']},{...ttl},{p:'74x00',n:7400,x:[part]}];
  linkRows(multiple);
  assert.equal(multiple[0].note,undefined);
}
const reference=(PartNumber,...CompatiblePartNumbers)=>({PartNumber,CompatiblePartNumbers,Category:'',Description_JP:'',ReferenceFunction:'f'});
assert.equal(referenceRows([reference('533ИР11А'),reference('М533ИР11А','74x00')],new Map([['74x00','02_a']]))[0].Category,'02_a');
assert.deepEqual(referenceRows([reference('К155ЛА7'),reference('К155ЛА3','74x00'),reference('К155АГ1')],new Map([['74x00','02_a']]))
  .map(x=>[x.Category,x.Description_JP]),[['02_a','f'],['02_a','f'],['99_other','f']]);
const k1=data.rows.filter(x=>x.n==='K1');
for(const row of k1) assert.equal(normalize(row.p),row.latin.toLowerCase(),'Check Latin spelling: '+row.p);
assert.equal(new Set(k1.map(x=>x.latin)).size,k1.length);
const find=q=>searchRows(data.rows,q).map(x=>x.p);
for(const [p,latin] of [['130ЛА1','130LA1'],['533ВЖ1','533VZH1'],['К555ПЦ1','K555PTS1'],
  ['КФ1531ЛА1','KF1531LA1'],['К555КП11Б','K555KP11B'],['К155ЛА10В','K155LA10V']]) {
  assert.equal(at.get(p).latin,latin);
  assert(find(latin).includes(p));
  assert.deepEqual(find('"'+latin+'"').sort(),[p,...at.get(p).x].sort());
}
assert(find('K1x551D1').includes('К155ИД1'));
for(const q of ['К155ЛА3','K155LA3','К155LA3']) assert.deepEqual(find(q),['К155ЛА3']); // Cyrillic, Latin, mixed
assert.deepEqual(find('"74x53"').sort(),['74x53',...at.get('74x53').x].sort());
assert(find('74x53').length>1 && !find('"4051"').includes('40511'));
console.log('IC catalog OK');
