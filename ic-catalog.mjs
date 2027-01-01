// Only public source trees. Used by both the Pages build and the local operator.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, appendFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

export const levels = [
  ['Common','GRAY','Commons'],
  ['Normal','GREEN','Normal','Normal+'],
  ['Rare/Abolition','BLUE','Rare','Abolition(R+)'],
  ['SuperRare/Maniac','YELLOW','SuperRare','Maniac(SR+)'],
  ['UltraRare/VeryNerd','ORANGE','ManiacRare(SSR)','VeryNerd(UR)'],
  ['LegendaryUltimate/LegendaryNerd','PINK','LegendaryNerd(LU)'],
  ['Archived','RED','Archived(XU)']
];
export function levelOf(raw) {
  if (raw == null || raw === '') return null;
  const i = levels.findIndex(([, , ...names]) => names.includes(raw));
  assert(i >= 0, 'Unknown rarity. Review the master.');
  return i;
}
export const base = 'https://github.com/radiann-kswg/';
const api = 'https://api.github.com/repos/radiann-kswg/';
async function get(url, text=false) {
  const response = await fetch(url,{signal:AbortSignal.timeout(45000)});
  if (!response.ok) throw Error('HTTP '+response.status+' '+url);
  return text ? response.text() : response.json();
}
// Never forward the build token to raw files, the published site or redirects.
// A redirect means a renamed repository: stop and report where it points.
async function apiGet(url) {
  assert(url.startsWith(api));
  const token = process.env.IC_CATALOG_TOKEN;
  if (process.env.GITHUB_ACTIONS==='true') assert(token,'Missing IC catalog token');
  const headers = token ? {authorization:'Bearer '+token} : {};
  for (let attempt=0; ; attempt++) {
    const response = await fetch(url,{headers,redirect:'manual',signal:AbortSignal.timeout(45000)});
    if (response.ok) return response.json();
    const {status,headers:h} = response;
    const remaining = h.get('x-ratelimit-remaining'), reset = h.get('x-ratelimit-reset');
    const retry = h.get('retry-after'), id = h.get('x-github-request-id');
    const detail = 'HTTP '+status+' '+url+' remaining='+remaining+' reset='+reset+' retry-after='+retry+' request-id='+id+' location='+h.get('location');
    if (attempt>0 || (status!==403 && status!==429)) throw Error(detail);
    if (status===403 && !retry && remaining!=='0') {
      const body = await response.json().catch(()=>null);
      if (!/secondary rate limit/i.test(body?.message)) throw Error(detail);
    }
    // Retry once, respecting both the primary reset and any secondary delay.
    const untilReset = remaining==='0' && reset ? Number(reset)-Math.floor(Date.now()/1000)+1 : 0;
    const seconds = Math.max(1, untilReset, Number(retry ?? (untilReset ? 0 : 60)));
    if (!Number.isFinite(seconds) || seconds>120) throw Error(detail);
    console.warn(detail+' retrying in '+seconds+'s');
    await wait(seconds*1000);
  }
}
// Pages only. Keep store names, checks and prices out of the catalog and Project.
// Keys are "series:part". The link target is the part number alone, so it stays unique across series.
// K155SeriesCollection/scripts/check_overview.py (PART_RE). Capture the function
// letters between the series and the part index, excluding any trailing grade.
const cyrillic = /^(?:К[А-ЯЁ]*(?:1\d*|531|533|555|561|580|589)|И?(?:130|133|530|533|564|589|1526|153[013]|1554|1564|1594)|[НМ](?:133|530|533)|Р531)([А-ЯЁ]+)\d+[А-ЯЁ0-9]*$/;
const variousDIP = /^(?=.*\d)[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const sourcingPart = {'7400':/^74x\d+$/,'4000':/^4\d{3,4}$/,'K1':cyrillic,'VariousDIP':variousDIP};
export const sourcingKey = (series,part)=>series+':'+part;

// Pages only. The public sourcing list authorizes a combination, never its grade.
export function publicVariants(parts, assessments) {
  const allowed=new Set(), seen=new Set(), index=new Map();
  const key=(s,p,n,m)=>JSON.stringify([s,p,n,m]);
  for(const {Series,PartNumber,Owned} of parts) {
    for(const {MPN,Makers} of Owned) {
      assert(Array.isArray(Makers));
      for(const maker of Makers) allowed.add(key(Series,PartNumber,MPN,maker));
    }
  }
  for(const entry of assessments) {
    assert.deepEqual(Object.keys(entry).sort(),['grade','maker','mpn','part','series','source']);
    const {series,part,mpn,maker,grade,source}=entry;
    const id=key(series,part,mpn,maker);
    assert(allowed.has(id) && !seen.has(id),'Unpublished or duplicate part and manufacturer');
    assert(typeof mpn==='string' && /^[A-Z0-9-]+$/.test(mpn));
    assert(typeof maker==='string' && /^[A-Z0-9]+$/.test(maker) && maker!=='UNKNOWN');
    assert(levelOf(grade)!==null);
    assert.equal(typeof source,'string');
    const url=new URL(source);
    assert(url.protocol==='https:' && !url.username && !url.password);
    seen.add(id);
    const parent=sourcingKey(series,part);
    if(!index.has(parent)) index.set(parent,[]);
    index.get(parent).push({mpn,maker,grade,source});
  }
  return index;
}
export function sourcingIndex(doc, markdown) {
  assert.equal(doc.Schema,1,'Unknown sourcing schema');
  assert(Array.isArray(doc.Parts) && doc.Parts.length>0,'Missing sourcing parts');
  assert(markdown.includes('<a name="ccp8"></a>'),'Missing BOM link target');
  const index=new Map(), seen=new Set();
  const anchors=new Set([...markdown.matchAll(/<a name="part-([A-Za-zА-ЯЁ0-9_-]+)"><\/a>/g)].map(m=>m[1]));
  for(const {Series,PartNumber:p,Routes} of doc.Parts) {
    assert(Object.hasOwn(sourcingPart,Series),'Unknown sourcing series');
    assert(typeof p==='string' && sourcingPart[Series].test(p));
    assert(!seen.has(p),'Duplicate sourcing part');
    seen.add(p);
    assert(Array.isArray(Routes) && Routes.every(r=>['single','kit','grabbag','unknown'].includes(r.Kind)));
    const single=Routes.some(r=>r.Kind==='single' && r.Basis==='order' && Array.isArray(r.Items) &&
      r.Items.some(i=>['exact','notation','family','received'].includes(i.Match)));
    const pack=Routes.some(r=>r.Kind==='kit'||r.Kind==='grabbag');
    if(!single && !pack) continue;
    assert(anchors.has(p),'Missing sourcing link target '+p);
    index.set(sourcingKey(Series,p),single?'single':'other');
  }
  return index;
}

// Public source collections. Only the first two feed the Project cards; the rest are Pages only.
const specs = [
  {n:7400,label:'7400 系',collection:'7400SeriesCollection',structures:'7400SeriesStructure',
    master:'overview/7400_series_ic_overview.json',min:743,part:/^74x\d+$/},
  {n:4000,label:'4000 系',collection:'4000SeriesCollection',structures:'4000SeriesStructure',
    master:'overview/4000_series_ic_overview.json',min:140,part:/^4\d{3,4}$/},
  // K1 is the ledger name of the Cyrillic series. Its rows are listed unverified and marked as such.
  {n:'K1',label:'К155 系',collection:'K155SeriesCollection',structures:'K155SeriesStructure',
    master:'overview/K1_series_ic_overview.json',min:1591,part:cyrillic,reference:true},
  // Rows without a verified function, category and rarity stay off the site.
  {n:'VariousDIP',label:'VariousDIP',collection:'VariousDIPSeriesCollection',structures:'VariousDIPSeriesStructure',
    master:'overview/various_dip_series_ic_overview.json',min:50,part:variousDIP,verifiedOnly:true},
  // Split off from VariousDIP. Their own category codes map onto the shared ones.
  {n:'Memory',label:'記憶器',collection:'MemoryDIPSeriesCollection',structures:'MemoryDIPSeriesStructure',
    master:'overview/memory_dip_series_ic_overview.json',min:10,part:variousDIP,verifiedOnly:true,category:'12_memory_storage'},
  {n:'Analog',label:'アナログ',collection:'MCPAndAnalogDIPSeriesCollection',structures:'MCPAndAnalogDIPSeriesStructure',
    master:'overview/mcp_and_analog_dip_series_ic_overview.json',min:16,part:variousDIP,verifiedOnly:true,category:'16_analog_mixed_signal'}
];
// Pages order: function category, description, then series and part number.
const collator = new Intl.Collator('ja',{numeric:true});
export const byFunction = (a,b)=>collator.compare(a.c,b.c)||collator.compare(a.d,b.d)||
  specs.findIndex(x=>x.n===a.n)-specs.findIndex(x=>x.n===b.n)||collator.compare(a.p,b.p);

// K1 rows carry a reference function only. The category comes from the 74 series counterpart,
// or from another row with the same function letters when there is none.
export function referenceRows(records, category) {
  const byLetters=new Map();
  const indexed=records.map(r=>{
    const letters=cyrillic.exec(r.PartNumber)?.[1];
    assert(letters,'Invalid K1 part number: '+r.PartNumber);
    const own=r.Category || category.get(r.CompatiblePartNumbers[0]);
    if(own && !byLetters.has(letters)) byLetters.set(letters,own);
    return {r,letters,own};
  });
  return indexed.map(({r,letters,own})=>({...r,Description_JP:r.Description_JP||r.ReferenceFunction,
    Category:own || byLetters.get(letters) || '99_other'}));
}
// Pages only. VariousDIPSeriesCollection at a2f8595370, usage/parts/<part>/<part>.md.
const wemaNote='WEMA の対照表による機能上の対応です。端子・定格の一致は未確認です。';
const usageNotes = [
  ['8205','74x405',wemaNote],
  ['8212','74x412',wemaNote],
  ['8228','74x428',wemaNote],
  ['8238','74x438',wemaNote],
  ['8214','74x414','Intel 8214 と UCY74S414N は資料上で 24 端子の配置と反転表記、オープンコレクタ出力が一致します。電気特性全般や外形、実機での置き換えは未確認です。'],
  ['8216','74x416','Intel 8216 と UCY74S416N は 16 端子の配置と転送方向が一致しますが、Low 入力の上限とバス出力の負荷条件が異なります。実機での置き換えは未確認です。']
];
// Keep a link only when both masters list each other. One side alone is not evidence.
export function linkRows(rows) {
  const at=new Map(rows.map(x=>[x.p,x]));
  const linked=new Map(rows.map(x=>[x.p,(x.x||[]).filter(p=>at.get(p)?.x?.includes(x.p))]));
  for(const row of rows) {
    const both=linked.get(row.p);
    for(const p of row.x||[]) if(!both.includes(p)) console.warn('One-sided counterpart',row.p,p);
    if(both.length) row.x=both; else {delete row.x;delete row.note}
  }
  for(const [part,other,note] of usageNotes) {
    const row=at.get(part), mate=at.get(other);
    if(row?.n==='VariousDIP' && mate?.n===7400 && row.x?.length===1 &&
       row.x[0]===other && !row.note && !mate.note) row.note=note;
  }
}
async function series({n,label,collection,structures,master,min,part,verifiedOnly,reference,category:fixed}, apiRead, read, pages, category) {
  const source = api+collection;
  const commit = await apiRead(source+'/commits/main');
  const rev = commit.sha;
  async function tree(repo,sha,recursive=false) {
    assert(/^[a-f0-9]{40}$/.test(sha));
    const result = await apiRead(api+repo+'/git/trees/'+sha+(recursive?'?recursive=1':''));
    assert(result.truncated===false && result.tree.length>0,'Incomplete public tree');
    return new Map(result.tree.map(x=>[x.path,x]));
  }
  const root = await tree(collection,rev);
  const sub = structures && root.get('structures');
  assert(!structures || sub?.type==='commit');
  const raw = 'https://raw.githubusercontent.com/radiann-kswg/'+collection+'/'+rev+'/';
  const usage = await tree(collection,root.get('usage').sha,true);
  const parts = structures ? await tree(structures,sub.sha,true) : new Map();
  const [records, license] = await Promise.all([read(raw+master), read(raw+'LICENSE',true)]);
  assert(license.startsWith('MIT License') && /radiann[-_]kswg/.test(license));
  const info = {n,label,collection,structures,rev,sub:sub?.sha,master,date:commit.commit.committer.date.slice(0,10)};
  const listed = reference ? referenceRows(records,category) : verifiedOnly ? records.filter(x=>x.Verified===true && x.Category && x.Description_JP && x.Rarity) : records;
  assert(listed.length >= min,'Review missing or removed part numbers');
  const rows = listed.map(({PartNumber:p,Description_JP:d,Category:c,Rarity:r,CompatiblePartNumbers:x,CompatibilityNotes:note,
    LatinPartNumber:latin,Aliases:alias,Verified:verified})=>{
    assert(typeof p==='string' && part.test(p),'Invalid '+n+' part number: '+p);
    assert(/^\d\d_[a-z_]+$/.test(c),'Unknown category '+p);
    assert(typeof d==='string' && d.trim() && d.length<150 && !/[\r\n]/.test(d));
    const dir = n===7400?c:'parts';
    assert(/^[\w.-]+$/.test(dir) && usage.get(dir+'/'+p+'/'+p+'.md')?.type==='blob','Missing usage '+p);
    const row={p,d,r:r||'',level:levelOf(r),dir,c:fixed||c,n,structure:parts.get('parts/'+p+'.md')?.type==='blob'};
    if(pages && x?.length) {row.x=x;if(note) row.note=note}
    if(reference) {
      assert(typeof latin==='string' && /^[A-Z0-9]+$/.test(latin),'Invalid Latin spelling for '+p);
      row.latin=latin;
      if(alias.length) row.alias=alias;
      if(!verified) row.unverified=true;
    }
    return row;
  });
  assert(!structures || rows.some(x=>x.structure),'Check structure paths');
  let sourcing,variants;
  if(pages && n===7400 && root.has('sourcing')) {
    assert.equal(root.get('sourcing').type,'tree');
    const prefix=raw+'sourcing/dip_ic_sourcing.';
    const doc=await read(prefix+'json');
    sourcing=sourcingIndex(doc,await read(prefix+'md',true));
    const assessments=JSON.parse(readFileSync(new URL('./ic-subrarity.json',import.meta.url),'utf8'));
    variants=publicVariants(doc.Parts,assessments);
  }
  return {info,rows,license,sourcing,variants};
}
export async function catalog(apiRead=apiGet,{pages=false,read=get}={}) {
  const sets = [];
  for(const spec of specs.slice(0,pages?specs.length:2))
    sets.push(await series(spec,apiRead,read,pages,new Map(sets.flatMap(s=>s.rows).map(x=>[x.p,x.c]))));
  const rows = sets.flatMap(x=>x.rows);
  assert.equal(new Set(rows.map(x=>x.p)).size,rows.length,'Duplicate part number');
  // Same MIT text; some ledgers spell the holder radiann_kswg.
  const terms=text=>text.trim().replace('radiann_kswg','radiann-kswg');
  for(const x of sets) assert.equal(terms(x.license),terms(sets[0].license),'Review licenses');
  if(pages) {rows.sort(byFunction);linkRows(rows)}
  const routes=sets[0].sourcing;
  if(routes) {
    for(const row of rows) {
      const key=sourcingKey(row.n,row.p);
      // The sourcing list still files the moved memory parts under VariousDIP.
      const kind=routes.get(key) || (row.n==='Memory' ? routes.get(sourcingKey('VariousDIP',row.p)) : undefined);
      if(kind) row.s=kind;
      const variants=sets[0].variants.get(key);
      if(variants) row.variants=variants;
    }
    assert(rows.some(row=>row.s),'No matching sourcing records');
    assert.equal(rows.filter(row=>row.variants).length,sets[0].variants.size,'Missing public master entry');
  }
  const data={sources:sets.map(x=>x.info),levels:levels.map(x=>x[0]),rows,license:sets[0].license};
  if(pages) {
    data.grades=levels.flatMap(level=>level.slice(2));
    // A grade may occur only on a manufacturer variant.
    data.gradeLevels=Object.fromEntries(data.grades.map(g=>[g,levelOf(g)]));
  }
  return data;
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const data=await catalog(apiGet,{pages:true});
  const json=JSON.stringify(data);
  console.log({parts:data.rows.length,structures:data.rows.filter(x=>x.structure).length,
    linked:data.rows.filter(x=>x.x).length,
    levels:levels.map((_,i)=>data.rows.filter(x=>x.level===i).length)});
  writeFileSync(new URL('./docs/ic/catalog.json',import.meta.url),json);
  if(process.env.GITHUB_EVENT_NAME==='schedule'){
    const previous=await get('https://lustrous-tech.radiann6631.net/ic/catalog.json',true);
    appendFileSync(process.env.GITHUB_OUTPUT,'changed='+(previous!==json)+'\n');
  }
}
