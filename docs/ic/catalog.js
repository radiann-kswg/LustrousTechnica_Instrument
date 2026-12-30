import {searchRows, sortRows} from './results.mjs?v=4';
const byId = id => document.getElementById(id);
function el(tag,text,cls) {
  const node = document.createElement(tag);
  if(text!=null) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function link(text,href,cls) {
  const a=el('a',text,cls);
  a.href=href;
  return a;
}
const tones=['#d2ccc5','#80db95','#83c1ff','#fadb69','#ff9959','#ff9ac4'];
const base='https://github.com/radiann-kswg/';
// Function categories of the masters (shared by all series); unknown codes fall back to the code itself.
const categories={'01_buffers_inverters':'バッファ・インバータ','02_nand_and_gates':'NAND・AND ゲート','03_nor_or_gates':'NOR・OR ゲート',
  '04_xor_xnor_gates':'XOR・XNOR ゲート','05_flipflops_latches':'フリップフロップ・ラッチ','06_encoders_decoders':'エンコーダ・デコーダ',
  '07_data_selectors_mux_demux':'データセレクタ・マルチプレクサ','08_counters':'カウンタ','09_registers':'レジスタ','10_arithmetic':'演算',
  '11_error_detection_correction':'誤り検出・訂正','12_memory_storage':'メモリ・記憶','13_programmable_logic':'プログラマブルロジック',
  '14_system_controllers_timing':'システム制御・タイミング','15_interfaces_links':'インターフェース・通信','16_analog_mixed_signal':'アナログ・混在信号',
  '17_expanders':'エキスパンダ','18_carry_generators':'キャリージェネレータ','99_other':'その他'};
const categoryName=c=>categories[c]||c;
function variantList(variants,open,gradeLevels){
  const details=el('details',null,'variants');
  details.open=open;
  details.append(el('summary','実型番別のサブレアリティ（'+variants.length+'件）'));
  for(const {mpn,maker,grade,source} of variants) {
    const item=el('div'), name=el('strong',mpn);
    name.append(el('span',maker,'sub'));
    const rating=el('span',grade,'rank');
    rating.style.setProperty('--tone',tones[gradeLevels.get(grade)]||tones[0]);
    const ref=link('根拠',source);
    ref.rel='noreferrer';
    ref.setAttribute('aria-label',mpn+'（'+maker+'）の査定根拠');
    item.append(name,rating,ref);
    details.append(item);
  }
  return details;
}
// The note sits on the non-7400 row. K1 pairs are matched by function only, so their note stays visible.
function counterparts(row,at){
  const box=el('div',null,'mates');
  box.append(el('span','ロジック互換','sub'));
  for(const p of row.x) {
    const mate=at.get(p), item=el('div'), note=row.note||mate.note;
    const a=link(p,'?q='+encodeURIComponent('"'+p+'"')+'#results','mate');
    a.setAttribute('aria-label',row.p+' とロジック互換の '+p+' を図鑑で見る');
    item.append(a);
    if(row.unverified||mate.unverified) item.append(el('span','機能のみ・端子と定格は未照合','caution'),el('p',note));
    else if(note) {
      const details=el('details');
      details.append(el('summary','端子・電源の違い'),el('p',note));
      item.append(details);
    }
    box.append(item);
  }
  return box;
}
function start({rows,sources,levels,grades,license}) {
  const query=byId('q'), results=byId('results'), size=30;
  const sort=byId('sort'), direction=byId('direction');
  const params=new URLSearchParams(location.search);
  if(['number','rarity'].includes(params.get('sort'))) sort.value=params.get('sort');
  let descending=params.get('dir')==='desc';
  const gradeLevels=new Map(rows.map(x=>[x.r,x.level]));
  const families=['',...sources.map(x=>String(x.n))];
  let family=families.includes(params.get('series'))?params.get('series'):'';
  let selected=levels.indexOf(params.get('rarity')), page=0;
  query.value=params.get('q')||'';
  byId('license').textContent=license;
  const sourcing=base+sources[0].collection+'/blob/'+sources[0].rev+'/sourcing/dip_ic_sourcing.md';
  if(rows.some(x=>x.s)){
    const note=byId('sourcing');
    note.append(link('DIP IC 入手先一覧',sourcing),' ・ ',link('7400sCCP8 部品表',sourcing+'#ccp8'),el('br'),
      el('small','汎用型番ごとの過去の記録です。現在の在庫・価格・真贋や互換性は保証しません。'));
    note.hidden=false;
  }
  for(const info of sources) {
    const s=el('p');
    s.append(link(info.collection, base+info.collection+'/blob/'+info.rev+'/'+info.master),
      ' ・ '+info.rev.slice(0,8)+' ・ 更新 '+info.date);
    byId('sources').append(s);
  }
  function makeButton(parent,name,action){
    const b=el('button',name);
    b.onclick=action;
    byId(parent).append(b);
    return b;
  }
  const buttons=families.map((f,i)=>makeButton('series',i?sources[i-1].label:'すべて',()=>{family=f;refresh()}));
  const options=levels.map((label,i)=>{
    const b=makeButton('levels',null,()=>{selected=selected===i?-1:i;refresh()});
    b.className='choice';
    b.style.setProperty('--tone',tones[i]);
    b.append(el('strong'),el('span',label.replace('/','/\u200b')));
    return b;
  });
  function move(step) {
    page+=step;
    render();
    results.focus({preventScroll:true});
    results.scrollIntoView({block:'start'});
  }
  const prev=makeButton('pages','← 前へ',()=>move(-1));
  const position=el('span');
  byId('pages').append(position);
  const next=makeButton('pages','次へ →',()=>move(1));
  const at=new Map(rows.map(x=>[x.p,x]));
  const data=rows.map(x=>({...x,src:sources.find(s=>s.n===x.n)}));
  function render(){
    const found=searchRows(data,query.value).filter(x=>!family||String(x.n)===family);
    const list=sortRows(found.filter(x=>selected<0||x.level===selected),sort.value,descending,grades);
    direction.textContent=descending?'↓ 降順':'↑ 昇順';
    direction.setAttribute('aria-label',descending?'降順、昇順に切り替え':'昇順、降順に切り替え');
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',family===families[i]));
    options.forEach((b,i)=>{
      b.setAttribute('aria-pressed',selected===i);
      const count=found.filter(x=>x.level===i).length;
      b.firstChild.textContent=count;
      b.classList.toggle('empty',count===0);
    });
    byId('count').replaceChildren(el('span',list.length,'num'),' 件 / 全 '+rows.length+' 型番');
    byId('reset').hidden=!(family||query.value||selected>=0||sort.value!=='category'||descending);
    const pages=Math.ceil(list.length/size);
    byId('pages').hidden=pages<=1;
    position.textContent=(page+1)+' / '+pages;
    prev.disabled=page===0;
    next.disabled=page>=pages-1;
    if(!list.length) {
      results.replaceChildren(el('p','一致する型番はありません。条件を減らすか、汎用型番で検索してください。'));
      return;
    }
    const table=el('table');
    table.setAttribute('aria-label','IC 検索結果');
    const header=table.createTHead().insertRow();
    for(const title of ['型番','機能','レアリティ / 元の区分','資料']) header.append(el('th',title));
    const tbody=table.createTBody();
    let group;
    for(const item of list.slice(page*size,(page+1)*size)) {
      const {p,d,r,level,dir,c,structure,src,s,variants,open,x,latin,unverified}=item;
      if(sort.value==='category' && c!==group) {
        group=c;
        const heading=el('th',categoryName(c));
        heading.colSpan=4;
        const divider=tbody.insertRow();
        divider.className='group';
        divider.append(heading);
      }
      const row=tbody.insertRow(), th=el('th');
      const usage=base+src.collection+'/blob/'+src.rev+'/usage/'+dir+'/'+p+'/'+p+'.md';
      th.scope='row';
      th.append(link(p,usage,'part'),el('div',latin?latin+' ・ '+src.label:src.label,'sub'));
      row.append(th);
      const description=row.insertCell();
      if(sort.value!=='category') description.append(el('div',categoryName(c),'sub'));
      description.append(d);
      if(unverified) description.append(el('span','資料照合未完','caution'));
      if(x) description.append(counterparts(item,at));
      if(variants) description.append(variantList(variants,open,gradeLevels));
      const rank=el('span',levels[level]||'未判定','rank');
      rank.style.setProperty('--tone',tones[level]||tones[0]);
      row.insertCell().append(rank,el('span',r,'sub'));
      const refs=row.insertCell();
      refs.append(link(unverified?'型番ページ':'使用例',usage));
      if(structure) refs.append(link('構造',base+src.structures+'/blob/'+src.sub+'/parts/'+p+'.md'));
      if(s==='single'||s==='other') {
        const text=s==='single'?'単品の入手実績':'型番指定不可';
        refs.append(el('br'),link(text,sourcing+'#part-'+p,'sourcing '+s));
      }
      for(const a of refs.querySelectorAll('a')) a.setAttribute('aria-label',p+' の'+a.textContent);
    }
    results.replaceChildren(table);
  }
  function refresh(){
    page=0;
    const url=new URL(location.href);
    url.search='';
    if(family)url.searchParams.set('series',family);
    if(selected>=0)url.searchParams.set('rarity',levels[selected]);
    if(query.value)url.searchParams.set('q',query.value);
    if(sort.value!=='category')url.searchParams.set('sort',sort.value);
    if(descending)url.searchParams.set('dir','desc');
    if (url.href!==location.href) history.replaceState(null,'',url);
    render();
  }
  query.oninput=refresh;
  sort.onchange=refresh;
  direction.onclick=()=>{descending=!descending;refresh()};
  byId('reset').onclick=()=>{
    query.value='';family='';selected=-1;sort.value='category';descending=false;
    refresh();query.focus();
  };
  byId('controls').hidden=false;
  byId('sorting').hidden=false;
  render();
  if(location.hash==='#results') results.scrollIntoView({block:'start'});
}
fetch('catalog.json?v=4').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(start).catch(()=>{
  byId('count').textContent='図鑑を読み込めませんでした。ページを再読み込みしてください。';
});
