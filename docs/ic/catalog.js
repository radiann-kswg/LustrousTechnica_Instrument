'use strict';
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
const normalize=s=>s.normalize('NFKC').toLowerCase().trim();
function matches(x,term){
  // A family prefix is only a search hint. Keep 74x4051 and 4051 distinct.
  const ttl=term.match(/^(?:sn|hd|tc|mc|dm)?74(?:hc|hct|ls|als|s|f|ac|act|ahc|ahct|lv|lvc|v|c|as)?(\d{2,5})[a-z]*$/);
  if(ttl) return x.p==='74x'+ttl[1];
  const cmos=term.match(/^(?:cd|mc1?|hef|tc)(4\d{3,4})[a-z]*$/);
  return cmos?x.p===cmos[1]:x.search.includes(term);
}
function start({rows,sources,levels,license}) {
  const query=byId('q'), results=byId('results'), size=30;
  const params=new URLSearchParams(location.search);
  let family=['7400','4000'].includes(params.get('series'))?params.get('series'):'';
  let selected=levels.indexOf(params.get('rarity')), page=0;
  query.value=params.get('q')||'';
  byId('license').textContent=license;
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
  const families=['','7400','4000'];
  const buttons=families.map(f=>makeButton('series',f?f+' 系':'すべて',()=>{family=f;refresh()}));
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
  const data=rows.map(x=>{
    const src=sources[x.p.startsWith('74x')?0:1];
    return {...x,src,search:normalize(x.p+' '+x.d+' '+x.r)};
  });
  function render(){
    const terms=normalize(query.value).split(/\s+/);
    const found=data.filter(x=>(!family||x.src.n===Number(family)) && terms.every(t=>matches(x,t)));
    const list=found.filter(x=>selected<0||x.level===selected);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',family===families[i]));
    options.forEach((b,i)=>{
      b.setAttribute('aria-pressed',selected===i);
      const count=found.filter(x=>x.level===i).length;
      b.firstChild.textContent=count;
      b.classList.toggle('empty',count===0);
    });
    byId('count').replaceChildren(el('span',list.length,'num'),' 件 / 全 '+rows.length+' 型番');
    byId('reset').hidden=!(family||query.value||selected>=0);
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
    for(const {p,d,r,level,dir,structure,src} of list.slice(page*size,(page+1)*size)) {
      const row=tbody.insertRow(), th=el('th');
      const usage=base+src.collection+'/blob/'+src.rev+'/usage/'+dir+'/'+p+'/'+p+'.md';
      th.scope='row';
      th.append(link(p,usage,'part'),el('div',src.n+' 系','sub'));
      row.append(th);
      row.insertCell().textContent=d;
      const rank=el('span',levels[level]||'未判定','rank');
      rank.style.setProperty('--tone',tones[level]||tones[0]);
      row.insertCell().append(rank,el('span',r,'sub'));
      const refs=row.insertCell();
      refs.append(link('使用例',usage));
      if(structure) refs.append(link('構造',base+src.structures+'/blob/'+src.sub+'/parts/'+p+'.md'));
      for(const a of refs.children) a.setAttribute('aria-label',p+' の'+a.textContent);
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
    if (url.href!==location.href) history.replaceState(null,'',url);
    render();
  }
  query.oninput=refresh;
  byId('reset').onclick=()=>{query.value='';family='';selected=-1;refresh();query.focus()};
  byId('controls').hidden=false;
  render();
}
fetch('catalog.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(start).catch(()=>{
  byId('count').textContent='図鑑を読み込めませんでした。ページを再読み込みしてください。';
});
