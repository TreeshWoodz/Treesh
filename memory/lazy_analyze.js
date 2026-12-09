// node lazy_analyze.js in.json out.json : finds what a lazy chunk needs (pulled statements, stubs, problems)
const acorn=require('/app/frontend/node_modules/acorn'), walk=require('/app/frontend/node_modules/acorn-walk');
const fs=require('fs'); const [,,inp,outp]=process.argv; const J=JSON.parse(fs.readFileSync(inp,'utf8'));
const src=J.main; for(const n in J.chunks) J.chunks[n]=J.chunks[n].map(r=>{ if(r.text!=null){ const i=src.indexOf(r.text); return [i,i+r.text.length]; } const i=src.indexOf(r.st), j=src.indexOf(r.en,i); return [i,j]; }); const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});
const inChunk=(s,e)=>{ for(const [n,rs] of Object.entries(J.chunks)) for(const [a,b] of rs) if(s>=a&&e<=b) return n; return null; };
const declNames=st=>{ const o=[]; if(st.type==='FunctionDeclaration'||st.type==='ClassDeclaration') o.push([st.id.name,st.type==='FunctionDeclaration'?'fn':'class']);
  else if(st.type==='VariableDeclaration') st.declarations.forEach(d=>{ const add=p=>{ if(!p) return; if(p.type==='Identifier') o.push([p.name,st.kind]); else if(p.type==='ObjectPattern') p.properties.forEach(q=>add(q.value||q.argument)); else if(p.type==='ArrayPattern') p.elements.forEach(add); }; add(d.id); });
  return o; };
const isFn=n=>n&&/Function/.test(n.type);
// identifiers evaluated at top level (not inside deferred function bodies, IIFEs count)
function topRefs(st){ const out=new Set(), all=new Set();
  const visit=(node,deferred)=>{ if(!node||typeof node.type!=='string') return;
    if(node.type==='Identifier'){ (deferred?all:out).add(node.name); return; }
    if(node.type==='CallExpression'&&isFn(node.callee)){ visit(node.callee.body,deferred); node.arguments.forEach(a=>visit(a,deferred)); return; }
    if(isFn(node)){ visit(node.body,true); node.params.forEach(p=>visit(p,true)); return; }
    if(node.type==='MemberExpression'){ visit(node.object,deferred); if(node.computed) visit(node.property,deferred); return; }
    if(node.type==='Property'||node.type==='PropertyDefinition'||node.type==='MethodDefinition'){ if(node.computed) visit(node.key,deferred); visit(node.value,deferred); return; }
    if(node.type==='LabeledStatement'){ visit(node.body,deferred); return; }
    if(node.type==='BreakStatement'||node.type==='ContinueStatement') return;
    for(const k in node){ if(k==='type'||k==='start'||k==='end'||k==='loc') continue; const v=node[k]; if(Array.isArray(v)) v.forEach(x=>visit(x,deferred)); else if(v&&typeof v.type==='string') visit(v,deferred); } };
  if(st.type==='FunctionDeclaration'){ visit(st.body,true); } else visit(st,false);
  return {top:out,deferred:all}; }
const S=ast.body.map((st,i)=>({i,st,s:st.start,e:st.end,ch:inChunk(st.start,st.end),decl:declNames(st),r:topRefs(st)}));
const D={}; // name -> {chunk,kind}
const addD=x=>x.decl.forEach(([n,k])=>{ D[n]={chunk:x.ch,kind:k}; });
S.filter(x=>x.ch).forEach(addD);
const pulled=[]; let changed=true;
// top-level assignments in chunk to names declared in main (wrappers) are fine. Pull main statements whose top-level eval uses chunk names.
const mainDecl={}; S.filter(x=>!x.ch).forEach(x=>x.decl.forEach(([n,k])=>mainDecl[n]=k));
while(changed){ changed=false; for(const x of S){ if(x.ch) continue; let hit=null; for(const n of x.r.top){ if(D[n]&&!(mainDecl[n]&&!D[n].chunk)){ hit=D[n].chunk; break; } } if(hit){ x.ch=hit; x.pulled=1; pulled.push(x); addD(x); x.decl.forEach(([n])=>delete mainDecl[n]); changed=true; } } }
// names declared in chunk referenced from main (deferred)
const need={}; for(const x of S){ if(x.ch) continue; for(const n of x.r.deferred){ const d=D[n]; if(d&&d.chunk&&!mainDecl[n]){ (need[n]=need[n]||{chunk:d.chunk,kind:d.kind,count:0}).count++; } } }
// declared twice (chunk and main) - wrappers like `foo=function` are assignments, not decls; real dup decls are problems
const dup=[]; S.filter(x=>x.ch).forEach(x=>x.decl.forEach(([n])=>{ if(mainDecl[n]) dup.push(n); }));
// chunk statements that reassign main names; later main reassignments of the same name would now run before it
const asg=st=>{ const o=[]; if(st.type==='ExpressionStatement'){ let e=st.expression; const f=x=>{ if(x&&x.type==='AssignmentExpression'&&x.left.type==='Identifier'){ o.push(x.left.name); f(x.right); } else if(x&&x.type==='SequenceExpression') x.expressions.forEach(f); }; f(e); } return o; };
const wrapIssues=[]; S.forEach((x,i)=>{ if(!x.ch) return; asg(x.st).forEach(n=>{ if(D[n]&&D[n].chunk) return; const later=S.slice(i+1).filter(y=>!y.ch&&asg(y.st).includes(n)); wrapIssues.push({n,s:x.s,later:later.map(y=>src.slice(y.s,y.s+140).replace(/\s+/g,' '))}); }); });
const varRefs={}; for(const [n,v] of Object.entries(need)){ if(v.kind==='fn') continue; varRefs[n]=[]; for(const x of S){ if(x.ch||!x.r.deferred.has(n)) continue; const t=src.slice(x.s,x.e); let k=-1; const re=new RegExp('(^|[^\\w$.])'+n.replace(/\$/g,'\\$')+'(?![\\w$])','g'); let m; while((m=re.exec(t))&&varRefs[n].length<8) varRefs[n].push(t.slice(Math.max(0,m.index-90),m.index+70).replace(/\s+/g,' ')); } }
const dupInfo=[]; S.forEach(x=>x.decl.forEach(([n,k])=>{ if(dup.includes(n)) dupInfo.push([n,k,x.ch||'main',x.s]); }));
const snip=x=>src.slice(x.s,Math.min(x.e,x.s+160)).replace(/\s+/g,' ');
fs.writeFileSync(outp,JSON.stringify({pulled:pulled.map(x=>({s:x.s,e:x.e,ch:x.ch,decl:x.decl.map(d=>d[0]),snip:snip(x)})),ranges:J.chunks,need,dup,dupInfo,wrapIssues,varRefs,stmts:S.filter(x=>x.ch).map(x=>[x.s,x.e,x.ch])},null,1));
console.log('pulled',pulled.length,'need',Object.keys(need).length,'vars',Object.entries(need).filter(([n,v])=>v.kind!=='fn').map(([n,v])=>n+':'+v.kind+':'+v.count).join(' '),'dup',dup.join(' '));
