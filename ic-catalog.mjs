// Only public source trees. Used by both the Pages build and the local operator.
import assert from 'node:assert/strict';
import {writeFileSync, appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export const levels = [
  ['Common','GRAY','Commons'],
  ['Normal','GREEN','Normal','Normal+'],
  ['Rare/Abolition','BLUE','Rare','Abolition(R+)'],
  ['SuperRare/Maniac','YELLOW','SuperRare','Maniac(SR+)'],
  ['UltraRare/VeryNerd','ORANGE','ManiacRare(SSR)','VeryNerd(UR)'],
  ['LegendaryUltimate/LegendaryNerd','PINK','LegendaryNerd(LU)']
];
export function levelOf(raw) {
  if (raw == null || raw === '') return null;
  const i = levels.findIndex(([, , ...names]) => names.includes(raw));
  assert(i >= 0, 'Unknown rarity. Review the master.');
  return i;
}
export const base = 'https://github.com/radiann-kswg/';
async function get(url, text=false) {
  const response = await fetch(url,{signal:AbortSignal.timeout(45000)});
  if (!response.ok) throw Error('HTTP '+response.status+' '+url);
  return text ? response.text() : response.json();
}
async function series(n, apiRead) {
  const collection = n+'SeriesCollection';
  const structures = n===7400?'7400SeriesStructures':'4000SeriesStructure';
  const api = 'https://api.github.com/repos/radiann-kswg/';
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
  const sub = root.get('structures');
  assert(sub?.type==='commit');
  const master = 'overview/'+n+'_series_ic_overview.json';
  const raw = 'https://raw.githubusercontent.com/radiann-kswg/'+collection+'/'+rev+'/';
  const [usage, parts, records, license] = await Promise.all([
    tree(collection,root.get('usage').sha,true), tree(structures,sub.sha,true),
    get(raw+master), get(raw+'LICENSE',true)
  ]);
  assert(license.startsWith('MIT License') && license.includes('radiann-kswg'));
  assert(records.length >= (n===7400?743:140),'Review missing or removed part numbers');
  const info = {n,collection,structures,rev,sub:sub.sha,master,date:commit.commit.committer.date.slice(0,10)};
  const rows = records.map(({PartNumber:p,Description_JP:d,Category:c,Rarity:r})=>{
    assert(typeof p==='string' && (n===7400?/^74x\d+$/:/^4\d{3,4}$/).test(p));
    assert(typeof d==='string' && d.trim() && d.length<150 && !/[\r\n]/.test(d));
    const dir = n===7400?c:'parts';
    assert(/^[\w.-]+$/.test(dir) && usage.get(dir+'/'+p+'/'+p+'.md')?.type==='blob','Missing usage '+p);
    return {p,d,r:r||'',level:levelOf(r),dir,structure:parts.get('parts/'+p+'.md')?.type==='blob'};
  });
  assert(rows.some(x=>x.structure),'Check structure paths');
  return {info,rows,license};
}
export async function catalog(apiRead=get) {
  const sets = await Promise.all([series(7400,apiRead),series(4000,apiRead)]);
  const rows = sets.flatMap(x=>x.rows);
  assert.equal(new Set(rows.map(x=>x.p)).size,rows.length,'Duplicate part number');
  assert.equal(sets[0].license.trim(),sets[1].license.trim(),'Review licenses');
  return {sources:sets.map(x=>x.info),levels:levels.map(x=>x[0]),rows,license:sets[0].license};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const data=await catalog();
  const json=JSON.stringify(data);
  console.log({parts:data.rows.length,structures:data.rows.filter(x=>x.structure).length,
    levels:levels.map((_,i)=>data.rows.filter(x=>x.level===i).length)});
  writeFileSync(new URL('./docs/ic/catalog.json',import.meta.url),json);
  if(process.env.GITHUB_EVENT_NAME==='schedule'){
    const previous=await get('https://lustrous-tech.radiann6631.net/ic/catalog.json',true);
    appendFileSync(process.env.GITHUB_OUTPUT,'changed='+(previous!==json)+'\n');
  }
}
