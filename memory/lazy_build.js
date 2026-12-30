// node lazy_build.js : cuts the PhotoCap + Instrum code out of /app/single_html/index.html into chunks/*.js (loaded on first use)
const acorn=require('/app/frontend/node_modules/acorn'); const fs=require('fs');
const HTML=process.env.LZ_HTML||'/app/single_html/index.html', OUTD=process.env.LZ_OUT||'/app/single_html/chunks/', CFG=JSON.parse(fs.readFileSync('/app/memory/lazy_chunks.json','utf8'));
const REPORT='--report' in Object.fromEntries(process.argv.map(a=>[a,1]));
let html=fs.readFileSync(HTML,'utf8');
const hook='/* ---------- boot hook (called from init) ---------- */', hi=html.indexOf(hook);
const bOpen=html.lastIndexOf('\n<script>\n',hi)+10, bClose=html.indexOf('\n</script>',hi);
const aOpen=html.lastIndexOf('\n<script>\n',bOpen-20)+10, aClose=html.indexOf('\n</script>',aOpen);
const A=html.slice(aOpen,aClose), B=html.slice(bOpen,bClose), SEP='\n;\n', src=A+SEP+B, OFF=A.length+SEP.length;
const ranges={}, excl=[]; for(const [n,spec] of Object.entries(CFG)){ if(n[0]==='_') continue; ranges[n]=[];
  for(const f of spec.files){ const t=fs.readFileSync('/app/memory/'+f,'utf8'), i=src.indexOf(t); if(i<0||src.indexOf(t,i+1)>=0) throw new Error('file '+f); ranges[n].push([i,i+t.length]); }
  for(const [st,en] of spec.core){ const i=src.indexOf(st), j=src.indexOf(en,i); if(i<0||j<0||src.indexOf(st,i+1)>=0) throw new Error('core '+st.slice(0,50)); ranges[n].push([i,j]); }
  for(const [st,en] of spec.exclude||[]){ const i=src.indexOf(st); if(i<0||src.indexOf(st,i+1)>=0) throw new Error('excl '+st.slice(0,50)); const R=ranges[n].find(([a,b])=>i>=a&&i<b); if(!R) throw new Error('excl outside '+st.slice(0,40)); const j=en==null?R[1]:src.indexOf(en,i); if(j<0||j>R[1]) throw new Error('excl end '+st.slice(0,40)); excl.push([i,j]); } }
const inChunk=(s,e)=>{ if(excl.some(([a,b])=>s<b&&e>a)) return null; for(const [n,rs] of Object.entries(ranges)) for(const [a,b] of rs) if(s>=a&&e<=b) return n; return null; };
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script'});
const isFn=n=>n&&/Function/.test(n.type);
const declNames=st=>{ const o=[]; if(st.type==='FunctionDeclaration'||st.type==='ClassDeclaration') o.push([st.id.name,st.type==='FunctionDeclaration'?'fn':'class']);
  else if(st.type==='VariableDeclaration') st.declarations.forEach(d=>{ const add=p=>{ if(!p) return; if(p.type==='Identifier') o.push([p.name,st.kind]); else if(p.type==='ObjectPattern') p.properties.forEach(q=>add(q.value||q.argument)); else if(p.type==='ArrayPattern') p.elements.forEach(add); else if(p.type==='AssignmentPattern') add(p.left); }; add(d.id); });
  return o; };
// walk with function stack; cb(identNode, fnStack, parent)
function walkIds(node,cb,stack=[],parent=null){ if(!node||typeof node.type!=='string') return;
  if(node.type==='Identifier'){ cb(node,stack,parent); return; }
  if(isFn(node)){ const st=stack.concat([{fn:node,parent}]); node.params.forEach(p=>walkIds(p,cb,st,node)); walkIds(node.body,cb,st,node); return; }
  if(node.type==='MemberExpression'){ walkIds(node.object,cb,stack,node); if(node.computed) walkIds(node.property,cb,stack,node); return; }
  if(node.type==='Property'||node.type==='PropertyDefinition'||node.type==='MethodDefinition'){ if(node.computed) walkIds(node.key,cb,stack,node); walkIds(node.value,cb,stack,node); return; }
  if(node.type==='LabeledStatement'){ walkIds(node.body,cb,stack,node); return; } if(node.type==='BreakStatement'||node.type==='ContinueStatement') return;
  for(const k in node){ if(k==='type'||k==='start'||k==='end') continue; const v=node[k]; if(Array.isArray(v)) v.forEach(x=>walkIds(x,cb,stack,node)); else if(v&&typeof v.type==='string') walkIds(v,cb,stack,node); } }
// top-level-evaluated refs: no function on the stack, or only IIFEs
const isIIFE=f=>f.parent&&f.parent.type==='CallExpression'&&f.parent.callee===f.fn;
const S=ast.body.map(st=>{ const x={st,s:st.start,e:st.end,ch:inChunk(st.start,st.end),decl:declNames(st),top:new Set(),def:new Set()};
  walkIds(st,(id,stack)=>{ const deferred=st.type==='FunctionDeclaration'||stack.some(f=>!isIIFE(f)); (deferred?x.def:x.top).add(id.name); }); return x; });
const D={}; const addD=x=>x.decl.forEach(([n,k])=>{ D[n]={chunk:x.ch,kind:k}; }); S.filter(x=>x.ch).forEach(addD);
const mainDecl=()=>{ const m={}; S.filter(x=>!x.ch).forEach(x=>x.decl.forEach(([n,k])=>m[n]=k)); return m; };
let MD=mainDecl();
const isChunkName=n=>D[n]&&D[n].chunk&&!MD[n];
const pulled=[]; let ch=true;
while(ch){ ch=false; for(const x of S){ if(x.ch) continue; let hit=null;
  for(const n of x.top) if(isChunkName(n)){ hit=D[n].chunk; break; }
  // listener-style statements that touch chunk variables move with the chunk
  if(hit){ x.ch=hit; pulled.push(x); addD(x); MD=mainDecl(); ch=true; } } }
// main functions that read chunk variables: load first (or bail out when they are event callbacks)
const CB=/^(addEventListener|setTimeout|setInterval|requestAnimationFrame|requestIdleCallback|then|forEach)$/;
const edits=[]; const seen=new Set(); const guardN=new Set(CFG._guard||[]);
for(const x of S){ if(x.ch) continue; walkIds(x.st,(id,stack,parent)=>{ const n=id.name; if(!isChunkName(n)||D[n].kind==='fn') return; if(parent&&parent.type==='UnaryExpression'&&parent.operator==='typeof') return;
  const f=stack[stack.length-1]; if(!f){ console.log('TOP REF',n); return; }
  const inCb=stack.some(g=>{ const p=g.parent; return p&&p.type==='CallExpression'&&p.callee!==g.fn&&((p.callee.type==='Identifier'&&CB.test(p.callee.name))||(p.callee.type==='MemberExpression'&&!p.callee.computed&&CB.test(p.callee.property.name))); });
  const write=parent&&((parent.type==='AssignmentExpression'&&parent.left===id)||parent.type==='UpdateExpression');
  if(inCb&&!write&&!(parent&&parent.type==='Property'&&parent.shorthand)){ const c=JSON.stringify(D[n].chunk); edits.push([id.start,id.end,`(__LZ.done[${c}]?${n}:void 0)`]); if(REPORT) console.log('READ  '+n+' :: '+src.slice(Math.max(0,id.start-70),id.end+40).replace(/\s+/g,' ')); return; }
  if(seen.has(f.fn)) return; seen.add(f.fn);
  const p=f.parent, cb=p&&p.type==='CallExpression'&&p.callee!==f.fn&&((p.callee.type==='Identifier'&&CB.test(p.callee.name))||(p.callee.type==='MemberExpression'&&!p.callee.computed&&CB.test(p.callee.property.name)));
  const c=JSON.stringify(D[n].chunk), code=cb?`if(!__lzHas(${c})) return;`:`__lzNeed(${c});`;
  if(f.fn.body.type==='BlockStatement') edits.push([f.fn.body.start+1,f.fn.body.start+1,code]);
  else if(cb){ edits.push([f.fn.body.start,f.fn.body.start,`(!__lzHas(${c})?undefined:(`]); edits.push([f.fn.body.end,f.fn.body.end,'))']); }
  else { edits.push([f.fn.body.start,f.fn.body.start,`(__lzNeed(${c}),(`]); edits.push([f.fn.body.end,f.fn.body.end,'))']); }
  if(REPORT) console.log((cb?'GUARD ':'NEED  ')+n+' :: '+src.slice(f.fn.start,f.fn.start+110).replace(/\s+/g,' ')); }); }
// main duplicates of chunk functions: hand over to the chunk version
const fnNeed={}; for(const x of S){ if(x.ch) continue; for(const n of x.def) if(isChunkName(n)&&D[n].kind==='fn') fnNeed[n]=D[n].chunk; }
// chunk functions named anywhere in the main text (inline handlers, templates) get stubs too
{ const mainTxt=S.filter(x=>!x.ch).map(x=>src.slice(x.s,x.e)).join('\n'); const words=new Set(mainTxt.match(/[A-Za-z_$][\w$]*/g)); for(const [n,d] of Object.entries(D)) if(d.chunk&&d.kind==='fn'&&!MD[n]&&words.has(n)) fnNeed[n]=d.chunk; }
for(const x of S){ if(x.ch||x.st.type!=='FunctionDeclaration') continue; const n=x.st.id.name; const cd=S.find(y=>y.ch&&y.st.type==='FunctionDeclaration'&&y.st.id.name===n);
  if(cd&&cd.s>x.s){ const c=JSON.stringify(cd.ch); edits.push([x.st.body.start+1,x.st.body.start+1,`if(__lzNeed(${c})) return window[${JSON.stringify(n)}].apply(this,arguments);`]); if(REPORT) console.log('DUP->chunk',n); } }
// build chunk texts and cut them from main
const cut=S.filter(x=>x.ch).map(x=>[x.s,x.e,x.ch]);
const chunkTxt={}; for(const n in ranges) chunkTxt[n]=[];
for(const [s,e,c] of cut) chunkTxt[c].push(src.slice(s,e));
for(const [s,e] of cut) edits.push([s,e,'']);
edits.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
let out=src; for(const [s,e,t] of edits) out=out.slice(0,s)+t+out.slice(e);
// loader + stubs go first in script A
const ver=(html.match(/const TREESH_VER='([^']+)'/)||[])[1]||String(Date.now());
const stubs=Object.entries(fnNeed).map(([n,c])=>guardN.has(n)?`function ${n}(){ if(!__LZ.done[${JSON.stringify(c)}]) return; return __lzCall(${JSON.stringify(c)},${JSON.stringify(n)},this,arguments); } ${n}.__lzStub=1;`:`function ${n}(){ return __lzCall(${JSON.stringify(c)},${JSON.stringify(n)},this,arguments); } ${n}.__lzStub=1;`).join('\n');
const loader=`var __LZ={src:{${Object.keys(ranges).map(n=>`${n}:'chunks/${n}.js?v=${ver}'`).join(',')}},txt:{},done:{},busy:{}};
function __lzHas(c){ return !!__LZ.done[c]; }
function __lzFetch(c){ if(__LZ.done[c]||__LZ.txt[c]!=null||document.getElementById('lz-'+c)) return Promise.resolve(); if(__LZ.busy[c]) return __LZ.busy[c]; return __LZ.busy[c]=fetch(__LZ.src[c]).then(r=>r.ok?r.text():Promise.reject(new Error('chunk '+r.status))).then(t=>{ if(!__LZ.done[c]) __LZ.txt[c]=t; }).catch(e=>{ __LZ.busy[c]=null; console.warn('chunk',c,e); }); }
function __lzNeed(c){ if(__LZ.done[c]) return false; let t=__LZ.txt[c]; if(t==null){ const el=document.getElementById('lz-'+c); if(el) t=el.textContent; } if(t==null){ const x=new XMLHttpRequest(); x.open('GET',__LZ.src[c],false); x.send(); if(x.status&&x.status!==200) throw new Error('Could not load '+c); t=x.responseText; }
  __LZ.done[c]=1; __LZ.txt[c]=null; try{ __LZ.why=__LZ.why||{}; __LZ.why[c]=String(new Error().stack||'').split('\\n').slice(2,6).join(' | '); }catch(e){} const s=document.createElement('script'); s.text=t+'\\n//# sourceURL=treesh-'+c+'.js'; document.head.appendChild(s); try{ window.dispatchEvent(new CustomEvent('treesh-chunk',{detail:c})); }catch(e){} return true; }
function __lzLoad(c){ return __lzFetch(c).then(()=>{ __lzNeed(c); }); }
function __lzCall(c,n,th,a){ __lzNeed(c); const f=window[n]; if(!f||f.__lzStub) throw new Error(n+' missing from '+c); return f.apply(th,a); }
(function(){ const go=()=>setTimeout(()=>{ const r=window.requestIdleCallback||(f=>setTimeout(f,1)); r(()=>{ ${JSON.stringify(Object.keys(ranges).filter(n=>!(CFG._ext||[]).includes(n)))}.forEach(__lzFetch); },{timeout:8000}); },2500); if(document.readyState==='complete') go(); else window.addEventListener('load',go,{once:true}); })();
${stubs}
`;
// split back into the two scripts at the separator we inserted (first occurrence after A's edited end)
const sepAt=(()=>{ let delta=0; for(const [s,e,t] of edits) if(s<A.length) delta+=t.length-(e-s); return A.length+delta; })();
if(out.slice(sepAt,sepAt+SEP.length)!==SEP) throw new Error('separator moved');
const newA=loader+out.slice(0,sepAt), newB=out.slice(sepAt+SEP.length);
html=html.slice(0,aOpen)+newA+html.slice(aClose,bOpen)+newB+html.slice(bClose);
// ship the chunks inside the page as inert text too, so the app works even if chunks/ isn't uploaded
{ const inert=Object.keys(chunkTxt).filter(n=>!(CFG._ext||[]).includes(n)).map(n=>{ const t=`/* Treesh ${n} (loaded on first use) */\n`+chunkTxt[n].join('\n'); if(/<\/script/i.test(t)) throw new Error('chunk has </script'); return `<script type="text/plain" id="lz-${n}">${t}</script>`; }).join('\n');
  const at=html.lastIndexOf('</body>'); html=html.slice(0,at)+inert+'\n'+html.slice(at); }
fs.mkdirSync(OUTD,{recursive:true});
for(const n in chunkTxt){ const t=`/* Treesh ${n} (loaded on first use) */\n`+chunkTxt[n].join('\n'); fs.writeFileSync(OUTD+n+'.js',t); acorn.parse(t,{ecmaVersion:'latest'}); console.log('chunk',n,t.length); }
acorn.parse(newA,{ecmaVersion:'latest'}); acorn.parse(newB,{ecmaVersion:'latest'});
fs.writeFileSync(HTML,html); console.log('lazy ok main',html.length,'stubs',Object.keys(fnNeed).length,'pulled',pulled.length,'edits',edits.length-cut.length);
if(REPORT){ pulled.forEach(x=>console.log('PULL '+x.ch+' :: '+src.slice(x.s,x.s+120).replace(/\s+/g,' ')));
  S.filter(x=>x.ch&&x.st.type==='ExpressionStatement'&&!pulled.includes(x)).forEach(x=>console.log('SIDE '+x.ch+' :: '+src.slice(x.s,x.s+130).replace(/\s+/g,' '))); }
