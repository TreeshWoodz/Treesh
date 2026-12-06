/* ---------- P9zzzm: profile tabs stick right under the close row, on a frosted strip ---------- */
function pfScroller(el){ for(let p=el.parentElement;p;p=p.parentElement){ const o=getComputedStyle(p).overflowY; if(o==='auto'||o==='scroll') return p; } return null; }
function pfStick(){ const p=document.getElementById('profile-panel'); if(!p) return; const t1=p.querySelector('.pfp-tabs'), t2=p.querySelector('.pf-tabs-sticky'), x=p.querySelector('.pf-close'); if(!t1||!x||!t1.getClientRects().length) return;
  const sc=pfScroller(t1); if(!sc) return; const cs=getComputedStyle(sc), base=sc.getBoundingClientRect().top+(parseFloat(cs.borderTopWidth)||0)+(parseFloat(cs.paddingTop)||0), c1=getComputedStyle(t1);
  const pb=document.getElementById('pfb'), refB=Math.max(x.getClientRects().length?x.getBoundingClientRect().bottom:0, pb&&pb.offsetHeight?pb.getBoundingClientRect().bottom+2:0); const top1=Math.max(0,Math.round(refB+4-base-(parseFloat(c1.paddingTop)||0)));
  t1.style.setProperty('top',top1+'px','important'); let end=top1+t1.offsetHeight;
  if(t2&&t2.getClientRects().length){ const c2=getComputedStyle(t2), top2=Math.round(end-(parseFloat(c1.paddingBottom)||0)-(parseFloat(c2.paddingTop)||0)+2); t2.style.setProperty('top',top2+'px','important'); end=top2+t2.offsetHeight; }
  const stuck=t1.getBoundingClientRect().top<=base+top1+1&&sc.scrollTop>0; p.classList.toggle('pf-stuck',stuck); t1.style.setProperty('--pf-up',Math.round(top1+(parseFloat(cs.paddingTop)||0))+'px'); t1.style.setProperty('--pf-down',Math.round(end-top1-t1.offsetHeight+10)+'px'); }
let _pfStickRaf=0; const pfStickSoon=()=>{ if(_pfStickRaf) return; _pfStickRaf=requestAnimationFrame(()=>{ _pfStickRaf=0; try{ pfStick(); }catch(e){} }); };
document.addEventListener('scroll',e=>{ if(e.target&&e.target.closest&&e.target.closest('#profile-panel')) pfStickSoon(); },true);
window.addEventListener('resize',pfStickSoon,{passive:true});
const _opf9zzzm=openProfile; openProfile=function(){ const r=_opf9zzzm.apply(this,arguments); pfStickSoon(); setTimeout(pfStickSoon,420); return r; };
document.addEventListener('click',e=>{ if(e.target&&e.target.closest&&e.target.closest('#profile-panel')) setTimeout(pfStickSoon,60); },true);
