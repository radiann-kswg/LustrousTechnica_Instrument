// Local operator tool. No arguments = read only. Never run in public CI.
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const projectId = 'PVT_kwHOBDTrAc4BvwSI';
const start = Date.parse('2026-12-14T06:20:00Z');
const priorityStart = Date.parse('2026-12-24T23:20:00Z'); // 2026-12-25 08:20 JST
const owner = 'radiann-kswg';
const hub = 'radiann-kswg/LustrousTechnica_Instrument';
const main = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const flags = new Set(main ? process.argv.slice(2) : []);
for (const f of flags) assert(['--apply', '--daily', '--test', '--priority'].includes(f), 'Unknown option');
const apply = flags.has('--apply');
const daily = flags.has('--daily');

function query(source) {
  const result = JSON.parse(execFileSync('gh', ['api', 'graphql', '--input', '-'], {
    input: JSON.stringify({query: source}), encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 16 * 1024 * 1024
  }));
  assert(!result.errors && result.data, 'Incomplete GitHub response');
  return result.data;
}

const quote = JSON.stringify;
const page = 'pageInfo { hasNextPage endCursor } totalCount';
function collect(fetch) {
  const rows = [];
  let cursor = null, total;
  do {
    const batch = fetch(cursor);
    total ??= batch.totalCount;
    assert(batch.totalCount === total && batch.nodes.every(Boolean), 'Partial listing');
    rows.push(...batch.nodes);
    cursor = batch.pageInfo.hasNextPage ? batch.pageInfo.endCursor : null;
    assert(!batch.pageInfo.hasNextPage || cursor, 'Missing cursor');
  } while (cursor);
  assert.equal(rows.length, total, 'Incomplete listing');
  return rows;
}

function project(fields) {
  const p = query(`query{user(login:"${owner}"){projectV2(number:1){id public closed ${fields}}}}`).user.projectV2;
  assert(p.id === projectId && p.public && !p.closed, 'Project changed');
  return p;
}

function targets() {
  const repos = collect(c => project(`repositories(first:100,after:${quote(c)}){
    ${page} nodes{id nameWithOwner visibility isArchived}
  }`).repositories);
  const readme = readFileSync(new URL('README.md', import.meta.url), 'utf8');
  const allowed = new Set([hub,
    ...Array.from(readme.matchAll(/\]\(https:\/\/github\.com\/(radiann-kswg\/[\w.-]+)\)/g), m => m[1])]);
  // Fail closed if permissions hide a linked repository or the inventory changes.
  assert(repos.filter(r => r.visibility === 'PRIVATE').length === 3, 'Check private coverage');
  assert(repos.filter(r => r.visibility === 'PUBLIC').length === allowed.size, 'Check public coverage');
  for (const r of repos) {
    assert(!r.isArchived && r.nameWithOwner.startsWith(owner + '/') &&
      (r.visibility === 'PUBLIC' ? allowed.has(r.nameWithOwner) :
        r.visibility === 'PRIVATE' && !allowed.has(r.nameWithOwner)), 'Check linked repositories');
  }
  return repos;
}

function items() {
  return collect(c => project(`items(first:100,after:${quote(c)}){
    ${page} nodes{id type isArchived
      part:fieldValueByName(name:"PartNumber"){...on ProjectV2ItemFieldTextValue{text}}
      rarity:fieldValueByName(name:"Rarity"){...on ProjectV2ItemFieldSingleSelectValue{name}}
      status:fieldValueByName(name:"Status"){...on ProjectV2ItemFieldSingleSelectValue{name}}
      series:fieldValueByName(name:"系列"){...on ProjectV2ItemFieldSingleSelectValue{name}}
      priority:fieldValueByName(name:"Priority"){...on ProjectV2ItemFieldSingleSelectValue{name}}
      iteration:fieldValueByName(name:"Iteration"){...on ProjectV2ItemFieldIterationValue{title}}
      focus:fieldValueByName(name:"Focus"){...on ProjectV2ItemFieldSingleSelectValue{name}}
      content{...on Issue{id} ...on PullRequest{id} ...on DraftIssue{id title body}}
    }
  }`).items);
}

const sourceFields = `id number createdAt closedAt closed
  timelineItems(itemTypes:[REOPENED_EVENT],last:1){nodes{...on ReopenedEvent{createdAt}}}`;
const feedbackFields = 'title body labels(first:100){nodes{name}}';
function sources(repos) {
  const rows = [];
  const connection = (repo,kind,c) => `${kind}(first:100,after:${quote(c)}){${page} nodes{${sourceFields}
    ${repo.nameWithOwner === hub && kind === 'issues' ? feedbackFields : ''}}}`;
  const first = query('query{' + repos.map((repo,i) =>
    `r${i}:node(id:${quote(repo.id)}){...on Repository{visibility ${connection(repo,'issues',null)} ${connection(repo,'pullRequests',null)}}}`).join('\n') + '}');
  for (const [i,repo] of repos.entries()) {
    assert(first['r'+i].visibility === repo.visibility, 'Visibility changed');
    for (const kind of ['issues','pullRequests']) {
      const nodes = collect(c => !c ? first['r'+i][kind] :
        query(`query{node(id:${quote(repo.id)}){...on Repository{${connection(repo,kind,c)}}}}`).node[kind]);
      for (const entry of nodes) rows.push({...entry, repo, kind});
    }
  }
  assert.equal(new Set(rows.map(x=>x.id)).size, rows.length, 'Duplicate source ID');
  return rows;
}

function pausedIssue(source) {
  return source.kind === 'issues' && /Structure$/i.test(source.repo.nameWithOwner);
}

function eligible(x) {
  if (pausedIssue(x)) return false;
  return !x.closed || Date.parse(x.createdAt) >= start || Date.parse(x.closedAt) >= start ||
    x.timelineItems.nodes.some(event => Date.parse(event.createdAt) >= start);
}

function isFeedback(source) {
  return source.kind === 'issues' && source.repo.nameWithOwner === hub && source.repo.visibility === 'PUBLIC' &&
    (/(?:\bVRChat\b|7400\s*(?:館|シリーズ\s*IC\s*ショールーム)|多値論理科学館|8点のひみつ)/i.test(source.title?.normalize('NFKC')) ||
     source.labels?.nodes.some(label => /^VRChat$/i.test(label.name)) ||
     (/^### どの展示館ですか？$/m.test(source.body) && /^### 気づいたこと$/m.test(source.body)));
}

function newFeedback(source) {
  return isFeedback(source) && !source.closed && Date.parse(source.createdAt) >= priorityStart &&
    source.timelineItems?.nodes.length === 0;
}

function compare(entries, board) {
  const index = new Map(), pending = [], conflicts = [], seriesPending = [], priorityPending = [];
  const active = [];
  const drafts = board.filter(item => item.type === 'DRAFT_ISSUE');
  for (const item of board) {
    if (item.type === 'DRAFT_ISSUE') continue;
    assert(item.content?.id && !index.has(item.content.id), 'Unreadable or duplicate project item');
    index.set(item.content.id, item);
  }
  for (const source of entries) {
    const item = index.get(source.id);
    index.delete(source.id);
    if (!item && eligible(source)) pending.push({source});
    else if (item?.isArchived && !source.closed && !pausedIssue(source)) pending.push({source, restore:item.id});
    // A series on an issue or PR is allowed (owner decision 2026-12-20). A PartNumber is only for catalog cards.
    else if (item && (item.part || (!item.isArchived &&
      (!item.status || source.closed !== (item.status.name === 'Done'))))) conflicts.push(source);
    else if (item && !item.isArchived) {
      const feedback = item.type === 'ISSUE' && isFeedback(source);
      if (!source.closed) active.push({priority:item.priority?.name ?? null,
        feedback:feedback ? source.number : undefined});
      if (feedback && !item.series) seriesPending.push({source, itemId:item.id});
      if (feedback && !item.priority && newFeedback(source)) priorityPending.push({source, itemId:item.id});
    }
  }
  assert(!index.size, 'Items from unexpected repositories');
  return {pending, conflicts, drafts, seriesPending, priorityPending, active};
}

function prioritySummary(active,order) {
  assert(order?.includes('P3') && new Set(order).size === order.length, 'Check Priority options');
  const groups = new Map([...order,null].map(name=>[name,{name:name ?? '未評価',count:0,issues:[]}]));
  for (const {priority,feedback} of active) {
    const group = groups.get(priority);
    assert(group,'Unknown Priority');
    group.count++;
    if (feedback) group.issues.push(feedback);
  }
  for (const group of groups.values()) group.issues.sort((a,b)=>a-b);
  return [...groups.values()];
}

// Read the card again before each field write, including when both defaults are missing.
function setFeedbackSeries(change,api=query) {
  fillFeedbackField(change,'系列','VRChat',api);
}
function setFeedbackPriority(change,api=query) {
  fillFeedbackField(change,'Priority','P3',api);
}
function fillFeedbackField({source,itemId},field,value,api) {
  const item = api(`query{node(id:${quote(itemId)}){...on ProjectV2Item{
    id type isArchived project{id public closed field(name:${quote(field)}){...on ProjectV2SingleSelectField{id options{id name}}}}
    series:fieldValueByName(name:"系列"){...on ProjectV2ItemFieldSingleSelectValue{name}}
    priority:fieldValueByName(name:"Priority"){...on ProjectV2ItemFieldSingleSelectValue{name}}
    part:fieldValueByName(name:"PartNumber"){...on ProjectV2ItemFieldTextValue{text}}
    content{...on Issue{${sourceFields} repository{id nameWithOwner visibility} ${feedbackFields}}}
  }}}`).node;
  const p = item?.project, current = item?.content;
  const live = {...current,kind:'issues',repo:current?.repository};
  assert(p?.id === projectId && p.public && !p.closed && item.id === itemId && item.type === 'ISSUE' &&
    current?.id === source.id && current.repository.id === source.repo.id && current.closed === source.closed &&
    isFeedback(live), 'VRChat issue or project changed');
  if (item.isArchived || item.part) return;
  const existing = field === 'Priority' ? item.priority : item.series;
  if (existing !== null || (field === 'Priority' && !newFeedback(live))) return;
  const option = p.field?.options?.filter(o=>o.name === value);
  assert(p.field?.id && option?.length === 1 && option[0].id, 'Check VRChat field option');
  const result = api(`mutation{updateProjectV2ItemFieldValue(input:{
    projectId:${quote(projectId)},itemId:${quote(itemId)},fieldId:${quote(p.field.id)},
    value:{singleSelectOptionId:${quote(option[0].id)}}}){projectV2Item{id}}}`);
  assert(result.updateProjectV2ItemFieldValue?.projectV2Item?.id === itemId, 'Field update not confirmed');
}

// Only attach the original issue/PR or restore its project item. Never set Done.
function attach({source,restore}) {
  assert(!pausedIssue(source), 'Structure issue sync is paused');
  const repo = source.repo;
  const current = query(`query{node(id:${quote(source.id)}){
    ...on Issue{closed repository{id nameWithOwner visibility}} ...on PullRequest{closed repository{id nameWithOwner visibility}}
  }}`).node;
  assert(current.repository.id === repo.id && current.repository.nameWithOwner === repo.nameWithOwner &&
    current.repository.visibility === repo.visibility &&
    current.closed === source.closed, 'Source changed during reconciliation');
  const existing = items().find(x=>x.content?.id === source.id);
  if (existing && !existing.isArchived) return existing.id;
  assert((existing?.id || undefined) === restore, 'Archive state changed');
  const action = restore ? 'unarchiveProjectV2Item' : 'addProjectV2ItemById';
  const key = restore ? 'itemId' : 'contentId';
  const result = query(`mutation{${action}(input:{projectId:${quote(projectId)},${key}:${quote(restore || source.id)}}){item{id}}}`);
  assert(result[action]?.item?.id, 'Mutation not confirmed');
  return result[action].item.id;
}

// 7Vn4 model cards track the design of each part. Unlike catalog cards they carry a series, and may carry a status.
function isModel(d) {
  const part = d.part?.text;
  const match = /^(7V[345]4)(?:AL|IS)(\d{2,3}|405[1236]|4066|4093|4500|4511|893[1-9]|894[1-5])P$/.exec(part);
  // The 7V44 ledger holds these functions because four levels have no single middle value.
  if (!match || (match[1] === '7V44' && ['8933','8937','8945'].includes(match[2]))) return false;
  return d.type === 'DRAFT_ISSUE' && d.series?.name === '7Vn4' &&
    d.content?.title === part && !d.content.body?.includes('lti-ic:') && d.rarity?.name === 'Original' && !d.isArchived;
}

export { projectId, project, query, items, catalog, isModel };
function catalog(drafts) {
  const text = readFileSync(new URL('README.md', import.meta.url), 'utf8');
  const groups = text.split(/^## 製品一覧\r?$/m)[1].split(/^## /m)[0].split(/^### /m).slice(1);
  const expected = new Map();
  for (const group of groups) {
    const series = group.split(' — ')[0];
    for (const m of group.matchAll(/^\| \[([\w.-]+)\]\((https:\/\/github.com\/radiann-kswg\/[\w.-]+)\)/gm))
      expected.set(m[1], {series, url:m[2]});
  }
  assert.equal(expected.size, 21, 'Review product baseline');
  const seen = new Set(), models = new Set();
  let invalid = 0;
  for (const d of drafts) {
    if(d.part && !d.series && d.rarity?.name !== 'Original' &&
        d.content?.body?.includes('<!-- lti-ic:'+(d.part.text.startsWith('74x')?'7400':'4000')+':'+d.part.text+':')) continue;
    if (isModel(d) && !models.has(d.part.text)) { models.add(d.part.text); continue; }
    if(d.part || d.rarity){ invalid++; continue; }
    const name = d.content?.title, product = expected.get(name);
    if (!product || seen.has(name) || d.series?.name !== product.series ||
        !d.content.body?.includes(product.url) || d.isArchived || d.focus || d.status || d.priority || d.iteration) invalid++;
    else seen.add(name);
  }
  console.log('Catalog: %d/%d valid, %d 7Vn4 models, %d to review',seen.size,expected.size,models.size,invalid);
  return !invalid && seen.size === expected.size;
}

function test() {
  const past = '2026-12-01T00:00:00Z', now = new Date(start).toISOString();
  const old = {id:'old',closed:true,createdAt:past,closedAt:past,timelineItems:{nodes:[]}};
  const open = {...old,id:'open',closed:false,closedAt:null};
  const short = {...old,id:'short',createdAt:now,closedAt:now};
  const reopened = {...old,id:'again',timelineItems:{nodes:[{createdAt:now}]}};
  const card = {id:'card',type:'PULL_REQUEST',content:{id:'open'},status:{name:'Ready'}};
  const draft = {type:'DRAFT_ISSUE',content:{title:'product'}};
  const feedback = {...open,kind:'issues',title:'[VRChat] 案内板',repo:{
    nameWithOwner:'radiann-kswg/LustrousTechnica_Instrument',visibility:'PUBLIC'}};
  const issue = {...card,type:'ISSUE',series:null};
  const closed = {...feedback,closed:true,closedAt:now};
  const done = {...issue,status:{name:'Done'}};
  assert.equal(compare([closed],[done]).seriesPending.length,1);
  const fresh = {...feedback,number:31,createdAt:'2026-12-24T23:20:00Z'};
  const classified = {...issue,series:{name:'VRChat'},priority:null};
  const bothMissing = compare([fresh],[issue]);
  assert.equal(bothMissing.seriesPending.length,1);
  assert.equal(bothMissing.priorityPending.length,1);
  for (const change of [{kind:'pullRequests'},{repo:{...fresh.repo,nameWithOwner:'other/repo'}},
    {repo:{...fresh.repo,visibility:'PRIVATE'}},{title:'カタログ'}]) {
    const other = compare([{...fresh,...change}],[issue]);
    assert.equal(other.priorityPending.length,0);
    assert.equal(other.active[0].feedback,undefined);
  }
  const order = ['緊急','早期対応','P0','P1','P2','P3'];
  const ranked = [{priority:'P1',feedback:23},{priority:'緊急',feedback:25},
    {priority:'早期対応'},{priority:null,feedback:31},{priority:'緊急',feedback:19}];
  assert.deepEqual(prioritySummary(ranked,order),[
    {name:'緊急',count:2,issues:[19,25]},{name:'早期対応',count:1,issues:[]},
    {name:'P0',count:0,issues:[]},{name:'P1',count:1,issues:[23]},
    {name:'P2',count:0,issues:[]},{name:'P3',count:0,issues:[]},{name:'未評価',count:1,issues:[31]}]);
  assert.equal(prioritySummary(ranked,order.toReversed())[0].name,'P3');
  assert.throws(()=>prioritySummary(ranked,['P0','P1']));
  assert.deepEqual(compare([closed],[done]).active,[]);
  assert.deepEqual(compare([fresh],[classified]).active,[{priority:null,feedback:31}]);
  assert.equal(compare([fresh],[classified]).priorityPending.length,1);
  assert.equal(compare([feedback],[classified]).priorityPending.length,0);
  assert.equal(compare([{...fresh,timelineItems:reopened.timelineItems}],[classified]).priorityPending.length,0);
  assert.equal(compare([{...fresh,closed:true}],[done]).priorityPending.length,0);
  for (const name of ['緊急','早期対応','P0','P1','P2','P3'])
    assert.equal(compare([fresh],[{...classified,priority:{name}}]).priorityPending.length,0);
  // Simulate a manual edit between the scan and the write.
  const live = {...done,project:{id:projectId,public:true,closed:false},content:{
    ...closed,repository:{...feedback.repo,id:'hub'}}};
  const change = {source:{...closed,repo:live.content.repository},itemId:'card'};
  let writes = 0;
  const api = q => {
    if (q.startsWith('query')) return {node:live};
    assert.match(q,/updateProjectV2ItemFieldValue/);
    assert.match(q,/fieldId:"series".*singleSelectOptionId:"vr"/s);
    writes++;
    return {updateProjectV2ItemFieldValue:{projectV2Item:{id:'card'}}};
  };
  live.series = {name:'自作CPU'};
  setFeedbackSeries(change,api);
  assert.equal(writes,0);
  live.series = null;
  live.project.field = {id:'series',options:[{name:'VRChat',id:'vr'}]};
  setFeedbackSeries(change,api);
  assert.equal(writes,1);
  const freshChange = {source:{...fresh,repo:live.content.repository},itemId:issue.id};
  const current = {...classified,project:{...live.project,field:{id:'priority',options:[
    {name:'P0',id:'high'},{name:'P3',id:'low'}]}},content:{...fresh,repository:live.content.repository}};
  const priorityApi = q => {
    if (q.startsWith('query')) {
      assert.match(q,/field\(name:"Priority"\)/);
      return {node:current};
    }
    assert.match(q,/fieldId:"priority".*singleSelectOptionId:"low"/s);
    writes++;
    return {updateProjectV2ItemFieldValue:{projectV2Item:{id:issue.id}}};
  };
  current.priority = {name:'緊急'};
  setFeedbackPriority(freshChange,priorityApi);
  assert.equal(writes,1);
  current.priority = null;
  setFeedbackPriority(freshChange,priorityApi);
  assert.equal(writes,2);
  current.content.timelineItems = reopened.timelineItems;
  setFeedbackPriority(freshChange,priorityApi);
  assert.equal(writes,2);
  const form = {...feedback,title:'階段',body:'### どの展示館ですか？\r\n\r\n館名が分からない\r\n\r\n### 気づいたこと\r\n\r\n文字が小さい'};
  assert.equal(compare([form],[issue]).seriesPending.length,1);
  for (const title of ['VRChatの表示','【vrchat】入口','多値論理科学館での表示','7400館の入口','7400 シリーズ IC ショールーム','8点のひみつの展示'])
    assert.equal(compare([{...feedback,title}],[issue]).seriesPending.length,1);
  assert.equal(compare([{...feedback,title:'展示',labels:{nodes:[{name:'VRChat'}]}}],[issue]).seriesPending.length,1);
  for (const change of [{kind:'pullRequests'},{repo:{...feedback.repo,nameWithOwner:'other/repo'}},
    {repo:{...feedback.repo,visibility:'PRIVATE'}},{title:'資料',body:'参考リンク VRChat'}])
    assert.equal(compare([{...feedback,...change}],[issue]).seriesPending.length,0);
  for (const change of [{series:{name:'VRChat'}},{series:{name:'自作CPU'}},{part:{text:'74x00'}},{isArchived:true}])
    assert.equal(compare([closed],[{...done,...change}]).seriesPending.length,0);
  assert.deepEqual(compare([old,open,short,reopened],[card,draft]).pending.map(p=>p.source.id),['short','again']);
  assert.equal(compare([open],[{...card,isArchived:true}]).pending[0].restore,'card');
  const structure = {...open,kind:'issues',repo:{nameWithOwner:owner+'/TeslaMHSeriesStructure'}};
  const archived = {...issue,isArchived:true};
  for (const board of [[],[archived]]) {
    assert.equal(compare([structure],board).pending.length,0);
    assert.equal(compare([{...structure,kind:'pullRequests'}],board).pending.length,1);
    assert.equal(compare([{...structure,repo:{nameWithOwner:owner+'/TeslaMHSeriesCollection'}}],board).pending.length,1);
  }
  assert.equal(compare([{...structure,closed:true,closedAt:now}],[]).pending.length,0);
  assert.equal(compare([structure],[issue]).active.length,1);
  assert.throws(()=>attach({source:structure}),/Structure/);
  assert.equal(compare([open],[{...card,status:{name:'Done'}}]).conflicts.length,1);
  assert.equal(compare([open],[{...card,series:{name:'自作CPU'}}]).conflicts.length,0);
  assert.equal(compare([open],[{...card,part:{text:'74x00'}}]).conflicts.length,1);
  assert.equal(compare([old],[{...card,content:{id:'old'},series:{name:'自作CPU'},status:{name:'Ready'}}]).conflicts.length,1);
  assert.throws(()=>compare([open],[card,card]));
  assert.throws(()=>compare([],[{type:'REDACTED'}]));
  assert.equal(collect(c=>({nodes:[c?'b':'a'],totalCount:2,pageInfo:{hasNextPage:!c,endCursor:'next'}})).length,2);
  const model = {type:'DRAFT_ISSUE',series:{name:'7Vn4'},part:{text:'7V34AL04P'},status:{name:'In progress'},
    rarity:{name:'Original'},content:{title:'7V34AL04P',body:'Rev.0'}};
  assert(isModel(model) && isModel({...model,status:null}));
  const reserved = part=>({...model,part:{text:part},content:{title:part,body:'予約・仮予約'},status:{name:'Backlog'}});
  for (const series of ['7V34','7V44','7V54']) for (const method of ['AL','IS'])
    for (const code of ['4056','4500','4511']) assert(isModel(reserved(series+method+code+'P')));
  for (const part of ['7V34AL08P','7V44IS4051P','7V34AL8933P','7V54IS8945P'])
    assert(isModel(reserved(part)),part);
  for (const part of ['7V44AL8933P','7V44IS8937P','7V44AL8945P','7V34IS4501P','7V54AL9000P'])
    assert(!isModel(reserved(part)),part);
  for (const change of [{series:null},{series:{name:'自作CPU'}},{part:null},{part:{text:'74x00'}},{part:{text:'7V34AL00P'}},
    {rarity:null},{rarity:{name:'Common'}},{isArchived:true},{type:'ISSUE'},{content:{title:'7V34AL04P',body:'<!-- lti-ic:7400:74x00: -->'}}])
    assert(!isModel({...model,...change}));
  console.log('PASS: cutover, reopen, short-lived, draft exclusion, archive, Structure issue pause, conflict, issue series, VRChat, Priority order and P3, duplicate, redaction, pagination, 7Vn4 model');
}

function run() {
  const repos = targets(), entries = sources(repos);
  let result = compare(entries,items());
  const order = project('field(name:"Priority"){...on ProjectV2SingleSelectField{options{name}}}')
    .field?.options?.map(o=>o.name);
  let groups = prioritySummary(result.active,order);
  const count = result.pending.length;
  console.log('%d repositories, %d eligible, %d missing/restorable, %d conflicts, %d drafts',
    repos.length,entries.filter(eligible).length,count,result.conflicts.length,result.drafts.length);
  console.log('Structure issues (auto-add and restore paused): %d', entries.filter(pausedIssue).length);
  for (const {source:s} of result.pending) {
    if (s.repo.visibility === 'PUBLIC') console.log('Missing: %s#%d',s.repo.nameWithOwner,s.number);
    else console.log('Private item pending: inspect locally with authorized access');
  }
  for (const {source} of result.seriesPending) console.log('Missing VRChat series: #%d',source.number);
  for (const {source} of result.priorityPending) console.log('Missing VRChat Priority: #%d',source.number);
  if (apply && (count || result.seriesPending.length || result.priorityPending.length)) {
    for (const change of result.seriesPending) setFeedbackSeries(change);
    for (const change of result.priorityPending) setFeedbackPriority(change);
    for (const change of result.pending) {
      const itemId = attach(change);
      if (isFeedback(change.source)) setFeedbackSeries({source:change.source,itemId});
      if (newFeedback(change.source)) setFeedbackPriority({source:change.source,itemId});
    }
    result = compare(entries,items());
    groups = prioritySummary(result.active,order);
    console.log('After write: %d pending, %d conflicts, %d VRChat series missing, %d Priority missing',
      result.pending.length,result.conflicts.length,result.seriesPending.length,result.priorityPending.length);
  }
  console.log('Priority (open): %s',groups.map(g=>g.name+'='+g.count).join(', '));
  if (flags.has('--priority')) for (const {name,issues} of groups)
    if (issues.length) console.log('VRChat %s: %s',name,issues.map(n=>'#'+n).join(' '));
  if (daily && !catalog(result.drafts)) process.exitCode = 3;
  if (result.pending.length || result.seriesPending.length || result.priorityPending.length || result.conflicts.length) process.exitCode = 2;
}

if (main && flags.has('--test')) test();
else if (main) try { run(); } catch (e) {
  // gh errors can include private URLs and request details.
  console.error(e.code === 'ERR_ASSERTION' ? e.message.split('\n')[0] : 'GitHub access or operation failed. Recheck locally.');
  process.exitCode = 1;
}
