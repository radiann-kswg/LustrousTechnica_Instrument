// Only explicit write modes can mutate Project #1. Never run in public CI.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {appendFileSync,readFileSync,existsSync,openSync,closeSync,unlinkSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
import {catalog,levels,base} from './ic-catalog.mjs';
import {projectId,project,query,items,isModel,catalog as products} from './sync-project.mjs';

const mode=process.argv[2];
assert(process.argv.length<=3 && [undefined,'--pilot','--apply','--test','--initial'].includes(mode));
const write=mode==='--pilot'||mode==='--apply'||mode==='--initial';
const quote=JSON.stringify;
function checkOptions(options,rows){
  const expected=levels.map(x=>x.slice(0,2));
  if(options.length===levels.length){
    assert(!rows.some(x=>x.r==='Archived(XU)'),'Add Archived to Project before syncing XU');
    expected.pop();
  }
  assert.deepEqual(options.map(o=>[o.name,o.color]),[...expected,['Original','PURPLE']]);
}
function fields(){
  const p=project('fields(first:60){nodes{...on ProjectV2FieldCommon{id name dataType} ...on ProjectV2SingleSelectField{options{id name color}}}} views(first:50){nodes{number filter}}');
  const f=Object.fromEntries(p.fields.nodes.map(x=>[x.name,x]));
  assert(f.PartNumber.dataType==='TEXT' && f.Rarity.dataType==='SINGLE_SELECT');
  const views=new Map(p.views.nodes.map(v=>[v.number,v.filter]));
  // View numbers can have gaps after deletions; check every existing issue view.
  assert(views.has(7) && views.has(8),'Check issue views');
  // #9 lists our own DIP ICs, now only 7Vn4 (owner decision 2026-12-23). #11 lists the same model cards. #10 is the IC catalog.
  const models='系列:7Vn4 has:PartNumber';
  assert(views.get(9)===models && views.get(11)===models && views.get(10)==='has:PartNumber','Check catalog views');
  for(const [number,filter] of views) if(![9,10,11].includes(number))
    assert(filter?.split(' ').includes('no:PartNumber'),`Check issue views: #${number}`);
  return f;
}

const hash=(title,body)=>createHash('sha256').update(title+'\n'+body).digest('hex').slice(0,20);
function card(x,s){
  const title=x.p+'　'+x.d;
  const root=base+s.collection+'/blob/main/';
  const links=['[使用例]('+root+'usage/'+x.dir+'/'+x.p+'/'+x.p+'.md)'];
  // Link main like the usage page; pinning the submodule SHA would mark every card for repair on each structures bump.
  if(x.structure) links.push('[内部構造]('+base+s.structures+'/blob/main/parts/'+x.p+'.md)');
  links.push('[IC図鑑](https://lustrous-tech.radiann6631.net/ic/?q='+x.p+')');
  const text=x.d+'\n\n'+s.n+' 系 · '+(x.r||'未判定')+'\n\n'+links.join(' · ')+'\n\n[出典・MIT License]('+root+'LICENSE)';
  const body=text+'\n\n<!-- lti-ic:'+s.n+':'+x.p+':'+hash(title,text)+' -->';
  return {title,body,p:x.p,n:s.n,rank:levels[x.level]?.[0]??null};
}
function plan(expected,rows){
  const seen=new Set(),changes=[],other=[];
  for(const item of rows){
    if(item.type!=='DRAFT_ISSUE'){
      assert(['ISSUE','PULL_REQUEST'].includes(item.type)&&item.content?.id&&!item.part,'Unexpected source'); // A series on an issue or PR is allowed.
      continue;
    }
    const {body,title}=item.content;
    const tag=body.match(/\n\n<!-- lti-ic:(7400|4000):([0-9x]+):([0-9a-f]{20}) -->$/);
    if(!tag){
      // 7Vn4 model cards have both fields. They are never written here; products() checks them.
      assert(isModel(item) || (item.series&&!item.part&&!item.rarity&&!body.includes('lti-ic:')),'Unclassified draft');
      other.push(item);
      continue;
    }
    const [,n,p,digest]=tag, want=expected.get(p);
    assert(want && String(want.n)===n && !seen.has(p) && !item.isArchived,'Unknown, archived or duplicate part');
    seen.add(p);
    assert(hash(title,body.slice(0,tag.index))===digest,'Manual draft edit');
    assert(!item.series&&!item.focus&&!item.priority&&!item.iteration&&
      (!item.part||item.part.text===p)&&(!item.status||item.status.name==='Backlog'),'Manual field conflict');
    const value=item.rarity?.name??null;
    assert(value!=='Original','Original is reserved for 7Vn4 models');
    if(body===want.body && value && value!==want.rank)throw Error('Manual rarity edit');
    if(!item.part || value!==want.rank || item.status || body!==want.body)changes.push({want,item});
  }
  for(const want of expected.values())if(!seen.has(want.p))changes.push({want});
  return {changes,other};
}
function inspect(expected){
  const {changes,other}=plan(expected,items());
  assert(products(other),'Check product drafts');
  console.log('IC: %d/%d valid, %d missing, %d to repair',expected.size-changes.length,expected.size,
    changes.filter(x=>!x.item).length,changes.filter(x=>x.item).length);
  return changes;
}

function test(){
  const options=[...levels,['Original','PURPLE']].map(([name,color])=>({name,color}));
  const legacy=options.filter(x=>x.name!=='Archived');
  const archived={p:'74x00',d:'test',level:6,r:'Archived(XU)',dir:'test'};
  checkOptions(legacy,[]);
  assert.throws(()=>checkOptions(legacy,[archived]));
  checkOptions(options,[archived]);
  assert.throws(()=>checkOptions(options.slice(0,-1),[]));
  assert.throws(()=>checkOptions([...options,options[6]],[]));
  assert.equal(card(archived,{n:7400,collection:'7400SeriesCollection'}).rank,'Archived');
  const target=card({p:'74x00',d:'ゲート',level:0,r:'Commons',dir:'gates'},{n:7400,collection:'7400SeriesCollection'});
  const structured=card({p:'74x00',d:'ゲート',level:0,r:'Commons',dir:'gates',structure:true},
    {n:7400,collection:'7400SeriesCollection',structures:'7400SeriesStructure',sub:'pinned'});
  assert(structured.body.includes('7400SeriesStructure/blob/main/parts/74x00.md'));
  const expected=new Map([[target.p,target]]);
  const draft={type:'DRAFT_ISSUE',content:target,part:{text:target.p},rarity:{name:target.rank}};
  const diff=(...rows)=>plan(expected,rows).changes;
  assert.equal(diff().length,1);
  assert.equal(diff(draft).length,0);
  assert.equal(diff({...draft,part:null,status:{name:'Backlog'}})[0].item.content,target);
  assert.throws(()=>diff(draft,draft));
  assert.throws(()=>diff({...draft,content:{...target,title:'changed'}}));
  assert.throws(()=>diff({...draft,series:{name:'product'}}));
  assert.throws(()=>diff({...draft,part:{text:'4000'}}));
  assert.throws(()=>diff({...draft,rarity:{name:'Normal'}}));
  assert.throws(()=>plan(new Map([[target.p,structured]]),[{...draft,rarity:{name:'Original'}}]));
  assert.throws(()=>plan(new Map(),[draft]));
  assert.throws(()=>diff({type:'REDACTED'}));
  assert.equal(diff({type:'PULL_REQUEST',content:{id:'pr'}},draft).length,0);
  assert.equal(diff({type:'ISSUE',content:{id:'is'},series:{name:'自作CPU'}},draft).length,0);
  assert.throws(()=>diff({type:'ISSUE',content:{id:'is'},part:{text:'74x00'}},draft));
  const model={type:'DRAFT_ISSUE',series:{name:'7Vn4'},part:{text:'7V34AL04P'},status:{name:'Backlog'},
    rarity:{name:'Original'},content:{title:'7V34AL04P',body:'Rev.0'}};
  assert.deepEqual(plan(expected,[model,draft]),{changes:[],other:[model]});
  const reserved={...model,part:{text:'7V54IS8945P'},content:{title:'7V54IS8945P',body:'仮予約'}};
  assert.deepEqual(plan(expected,[reserved,draft]),{changes:[],other:[reserved]});
  const controller={...model,part:{text:'7V34IS4500P'},content:{title:'7V34IS4500P',body:'予約'}};
  assert.deepEqual(plan(expected,[controller,draft]),{changes:[],other:[controller]});
  assert.throws(()=>diff({...model,rarity:null},draft));
  assert.throws(()=>diff({...model,series:{name:'自作CPU'}},draft));
  assert.throws(()=>diff({...model,part:{text:'74x00'}},draft));
  console.log('PASS: new, unchanged, interrupted, duplicate, manual, type, number, rank, removed, redacted, PR, issue series, 7Vn4 model');
}
const gitFile=name=>execFileSync('git',['rev-parse','--git-path',name],{encoding:'utf8'}).trim();
function mutate(change,f,log){
  const {want,item}=change;
  const project='projectId:'+quote(projectId);
  let id=item?.id;
  if(!item){
    const result=query('mutation{addProjectV2DraftIssue(input:{'+project+',title:'+quote(want.title)+',body:'+quote(want.body)+'}){projectItem{id}}}');
    id=result.addProjectV2DraftIssue.projectItem.id;
    log('created',want.p,id);
  }
  const updates=[];
  const field=(name,value)=>{
    const input=project+',itemId:'+quote(id)+',fieldId:'+quote(f[name].id);
    const op=value?'updateProjectV2ItemFieldValue':'clearProjectV2ItemFieldValue';
    updates.push(name+':'+op+'(input:{'+input+(value?',value:{'+value+'}':'')+'}){projectV2Item{id}}');
  };
  if(!item?.part)field('PartNumber','text:'+quote(want.p));
  if(want.rank!==(item?.rarity?.name??null)){
    const option=f.Rarity.options.find(o=>o.name===want.rank);
    field('Rarity',want.rank?'singleSelectOptionId:'+quote(option.id):null);
  }
  if(item?.status)field('Status',null);
  // Save the new hash last, so an interrupted field update can be resumed.
  if(item && item.content.body!==want.body){
    updates.push('description:updateProjectV2DraftIssue(input:{draftIssueId:'+quote(item.content.id)+',title:'+quote(want.title)+',body:'+quote(want.body)+'}){draftIssue{id}}');
  }
  const result=query('mutation{'+updates.join(' ')+'}');
  assert(Object.values(result).every(x=>x?.projectV2Item?.id===id || (item && x?.draftIssue?.id===item.content.id)));
  log('updated',want.p,id);
}

async function run(){
  if(write){
    assert(!process.env.CI,'Use a local operator session');
    if(process.env.IC_USE_KEYRING==='1'){
      delete process.env.GH_TOKEN;
      delete process.env.GITHUB_TOKEN;
    }
    assert(query('query{viewer{login}}').viewer.login==='radiann-kswg');
  }
  const f=fields();
  const {rows,sources}=await catalog(url=>{
    const u=new URL(url);
    assert(u.origin==='https://api.github.com' && u.pathname.startsWith('/repos/radiann-kswg/'));
    return JSON.parse(execFileSync('gh',['api','--hostname','github.com',u.pathname+u.search],
      {encoding:'utf8',stdio:'pipe',maxBuffer:16777216}));
  });
  checkOptions(f.Rarity.options,rows);
  const expected=new Map(rows.map(x=>[x.p,card(x,sources[x.p.startsWith('74x')?0:1])]));
  const pending=inspect(expected);
  if(!pending.length)return;
  if(!write){process.exitCode=2;return}
  const pilot=['74x00','4000'];
  const isPilot=x=>pilot.includes(x.want.p);
  if(mode!=='--pilot')assert(!pending.some(x=>isPilot(x) && !x.item),'Run --pilot first');
  const path=gitFile('ic-catalog.jsonl');
  const history=existsSync(path)?readFileSync(path,'utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x)):[];
  const log=(event,p,id)=>appendFileSync(path,JSON.stringify({time:Date.now(),event,p,id})+'\n');
  for(const change of pending){
    if(!change.item)assert(!history.some(x=>x.p===change.want.p && x.event==='created'),'Previously registered draft missing');
  }
  const recent=history.filter(x=>x.event==='start' && x.time>Date.now()-3600000).length;
  const capacity=Math.max(0,90-recent);
  const jobs=(mode==='--pilot'?pending.filter(isPilot):pending).slice(0,capacity);
  for(let offset=0;offset<jobs.length;offset+=10){
    const batch=jobs.slice(offset,offset+10);
    for(const job of batch){
      log('start',job.want.p);
      mutate(job,f,log);
      await pause(5000);
    }
    // GitHub can apply Backlog several seconds after creating a draft.
    await pause(5000);
    const repairs=plan(expected,items()).changes.filter(x=>x.item && x.item.status &&
      batch.some(j=>j.want.p===x.want.p));
    for(let i=0;i<repairs.length;i+=10){
      const chunk=repairs.slice(i,i+10);
      const clear=chunk.map(({item},k)=>'k'+k+':clearProjectV2ItemFieldValue(input:{projectId:'+quote(projectId)+
        ',itemId:'+quote(item.id)+',fieldId:'+quote(f.Status.id)+'}){projectV2Item{id}}');
      const result=query('mutation{'+clear.join(' ')+'}');
      for(const [k,{item,want}] of chunk.entries()){
        assert(result['k'+k]?.projectV2Item?.id===item.id);
        log('cleared',want.p,item.id);
      }
      await pause(3000);
    }
  }
  const left=inspect(expected);
  assert(!left.some(x=>jobs.some(j=>j.want.p===x.want.p)),'Recheck incomplete batch');
  if(mode==='--apply' && left.length)process.exitCode=2;
  if(mode==='--pilot')assert(!left.some(isPilot),'Pilot not ready');
  if(mode==='--initial' && left.length){
    // Wait until this batch is outside the rolling one-hour window.
    console.log(new Date().toISOString(), 'Waiting for next hourly window');
    return true;
  }
}

if(mode==='--test')test();
else {
  let fd,lock;
  try{
    if(write){
      lock=gitFile('ic-catalog.lock');
      fd=openSync(lock,'wx');
      appendFileSync(fd,String(process.pid));
    }
    while(await run()) await pause(3605000);
  }catch(e){
    console.error(e.code==='EEXIST'?'Check local sync lock':e.code==='ERR_ASSERTION'?e.message.split('\n')[0]:
      'IC sync stopped. Recheck permissions, rate limit and manual changes locally.');
    process.exitCode=1;
  }finally{
    if(fd!==undefined){closeSync(fd);unlinkSync(lock)}
  }
}
