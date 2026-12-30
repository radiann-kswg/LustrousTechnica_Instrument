const collator = new Intl.Collator('ja', {numeric:true});
const byNumber = (a,b) => collator.compare(a.p,b.p);
// К and K look alike, so fold Cyrillic part numbers to the Latin spelling used by the master.
const latin = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'zh',и:'i',к:'k',л:'l',м:'m',
  н:'n',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',ц:'ts'};
export const normalize = s => s.normalize('NFKC').toLowerCase().trim().replace(/[а-я]/g,c=>latin[c]||c);

// A single order code may hint at a generic number. Keep 74x4051 and 4051 distinct.
function hint(term) {
  const ttl=term.match(/^(?:sn|hd|tc|mc|dm)?74(?:hc|hct|ls|als|s|f|ac|act|ahc|ahct|lv|lvc|v|c|as)?(\d{2,5})[a-z]*$/);
  if(ttl) return '74x'+ttl[1];
  return term.match(/^(?:cd|mc1?|hef|tc)(4\d{3,4})[a-z]*$/)?.[1];
}

export function searchRows(rows,query) {
  // A quoted part number shows that part together with its counterparts.
  const exact=normalize(query).match(/^"([^"]+)"$/)?.[1];
  if(exact) return rows.filter(x=>[x.p,...x.alias||[],...x.x||[]].some(p=>normalize(p)===exact));
  const terms=normalize(query).split(/\s+/).filter(Boolean);
  if(!terms.length) return rows;
  const makers=new Set(rows.flatMap(x=>x.variants?.map(v=>normalize(v.maker))||[]));
  const fallback=terms.length===1 && hint(terms[0]);
  const found=[];
  for(const x of rows) {
    const generic=normalize([x.p,...x.alias||[],x.d,x.r].join(' '));
    const specific=terms.filter(t=>makers.has(t)||!generic.includes(t)||x.variants?.some(v=>normalize(v.mpn)===t));
    if(!specific.length) {found.push(x);continue}
    // All terms specific to a variant must match one order code / maker pair.
    const variants=x.variants?.filter(v=>specific.every(t=>makers.has(t)
      ? normalize(v.maker)===t : normalize(v.mpn+' '+v.maker).includes(t)));
    if(variants?.length) found.push({...x,variants,open:true});
    else if(x.p===fallback) found.push(x);
  }
  return found;
}

// The generator already orders each category by function. Keep that order within groups.
export function sortRows(rows, sort, descending, grades) {
  const sign = descending ? -1 : 1;
  if (sort === 'number') return rows.sort((a,b)=>sign*byNumber(a,b));
  if (sort === 'rarity') {
    const index = new Map(grades.map((grade,i)=>[grade,sign*i]));
    const rank = row => index.get(row.r) ?? Infinity;
    return rows.sort((a,b)=>rank(a)-rank(b)||byNumber(a,b));
  }
  return descending ? rows.sort((a,b)=>collator.compare(b.c,a.c)) : rows;
}
