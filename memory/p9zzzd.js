/* Stars by Treesh: zodiac in the Things tab with an at-a-glance card */
const ZHT_ART={cover:'https://static.prod-images.emergentagent.com/jobs/e94da468-cc7a-46f4-9a20-a6c01d486bda/images/71db644f8c92676b40dacaa5d1813dc133136db92878ff912061d3b68bdca0d4.jpeg',logo:'https://static.prod-images.emergentagent.com/jobs/e94da468-cc7a-46f4-9a20-a6c01d486bda/images/dca615be7ef8e5265cf64fd00df7c66eb35baf968ec95f6c321bf397e2d588e5.jpeg'};
function zhtGlance(){ const i=zhSignIdx(), m=zhMoon(); if(i==null) return `<div class="zht-none"><i data-lucide="cake"></i><span>Add your birthday to see your sign, daily reading and lucky picks.</span></div>`;
  const S=ZH_SIGNS[i], r=zhRng(zhSeed('today')), love=35+Math.floor(r()*65), career=35+Math.floor(r()*65), mood=35+Math.floor(r()*65), num=1+Math.floor(r()*99), col=zhPick(r,ZH_COLORS);
  const bar=(l,ic,v)=>`<div class="zht-m"><span><i data-lucide="${ic}"></i>${l}</span><i class="zht-bar"><em style="--w:${v}%"></em></i><b>${v}</b></div>`;
  return `<div class="zht-g" data-testid="zodiac-glance"><div class="zht-sign">${zhSignOrb(i,'sm')}<span class="min-w-0"><small>Your sign</small><b>${esc(S[1])}</b><em>${esc(S[3])} \u00b7 ${esc(S[5])}</em></span></div>
    <div class="zht-meters">${bar('Love','heart',love)}${bar('Career','briefcase',career)}${bar('Mood','smile',mood)}</div>
    <div class="zht-chips"><span><i data-lucide="moon"></i>${esc(m.name)} \u00b7 ${Math.round(m.illum*100)}%</span><span><i data-lucide="hash"></i>Lucky ${num}</span><span><i class="zht-dot" style="background:${col[1]}"></i>${esc(col[0])}</span></div></div>`; }
function zhtCard(){ return `<div class="zht" data-testid="thing-spotlight-zodiac"><button type="button" data-act="zh-open" data-testid="game-open-zodiac" class="zht-hit press" aria-label="Open Stars by Treesh"></button>
  <div class="zht-cover">${img(ZHT_ART.cover,'h-full w-full object-cover')}</div>
  <div class="zht-body"><div class="zht-top"><span class="zht-logo">${img(ZHT_ART.logo,'h-full w-full object-cover')}</span><span class="min-w-0"><small>Treesh Mystic</small><h3>Stars by Treesh</h3></span></div>
   <p class="zht-d">Daily readings, moon phases, numerology, fortunes and compatibility. Written in the stars, made for you.</p>
   <p class="zht-k">At a glance \u00b7 ${new Date().toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})}</p>${zhtGlance()}
   <span class="zht-cta"><i data-lucide="sparkles"></i>Open your stars</span></div></div>`; }
const _gth9zzzd=gameThingsHtml; gameThingsHtml=function(){ let h=_gth9zzzd.apply(this,arguments); const k=THINGS[0]?`data-testid="thing-spotlight-${THINGS[0].key}"`:''; const i=k?h.indexOf(k):-1;
  if(i>=0){ let j=h.indexOf('<div',i+1), depth=1, p=h.indexOf('>',i)+1; while(depth&&p<h.length){ const o=h.indexOf('<div',p), c=h.indexOf('</div>',p); if(c<0) break; if(o>=0&&o<c){ depth++; p=o+4; } else { depth--; p=c+6; } } h=h.slice(0,p)+zhtCard()+h.slice(p); } else h=h.replace('<div class="th-soon"',zhtCard()+'<div class="th-soon"');
  return h.replace(/(data-testid="things-count"><b>)(\d+)<\/b>[a-z]+/,(m,a,n)=>`${a}${+n+1}</b>things`); };
