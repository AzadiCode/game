// PANEL: FLOW (R28) — visual behaviour editor on a canvas: node library (searchable), drag nodes, pan/zoom (wheel + pinch), port-drag connections with type checking, property editor, validation, assign to selection, live exec feedback while playing.
// Graphs live in FLOWS (engine-flow.js) and run in Play + the exported game. | needs: EDSH, FLOWS, FLOW_NODES, flowNew/flowValidate, FLOWLOG, sel, hist
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.fp{display:flex;flex-direction:column;height:100%;margin:-10px -12px -14px}
.fp .tb{display:flex;gap:5px;align-items:center;padding:0 0 7px;flex:none;flex-wrap:wrap}
.fp .tb select{max-width:150px;height:28px;padding:0 22px 0 8px;font-size:11.5px;flex:1;min-width:96px}
.fp .tb button{height:28px;padding:0 9px;border-radius:7px;background:var(--pn2);font-size:11px;font-weight:750;color:var(--fg);flex:none}
.fp .tb button:active{background:var(--trk)}
.fp .tb .as{background:var(--ac);color:var(--acf)}
.fp .tb .ok{color:var(--ok);font-size:11px;font-weight:750;padding:0 4px}
.fp .tb .bd{color:var(--dng);font-size:11px;font-weight:750}
.fp .mid{flex:1;min-height:0;display:flex}
.fp .lib{width:158px;flex:none;display:flex;flex-direction:column;border-right:1px solid var(--ln);padding-right:4px}
.fp .lib input{height:28px;margin:0 0 4px;border-radius:7px;border:1px solid var(--ln);background:var(--pn2);color:var(--fg);padding:0 8px;font:550 11.5px system-ui;outline:0;-webkit-user-select:text;user-select:text}
.fp .lb{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
.fp .lg{font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);font-weight:750;margin:6px 2px 3px}
.fp .nb{display:flex;align-items:center;gap:6px;width:100%;margin:0 0 2px;padding:5px 7px;border-radius:7px;background:var(--pn2);font-size:11px;font-weight:650;color:var(--fg);text-align:left}
.fp .nb:active{background:var(--trk)}.fp .nb i{font-style:normal;width:16px;text-align:center;flex:none}
.fp .cv{flex:1;min-width:0;position:relative;background:rgba(0,0,0,.22);overflow:hidden;border-radius:0 0 0 10px}
.fp canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
.fp .pe{flex:none;max-height:176px;overflow-y:auto;border-top:1px solid var(--ln);padding:7px 2px 4px}
.fp .pe .hd{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:750}
.fp .pe .hd .ds{font-weight:500;color:var(--mut);font-size:11px;flex:1}
.fp .pe .fr{display:flex;align-items:center;gap:8px;margin:5px 0;font-size:11.5px}
.fp .pe .fr label{flex:1;color:var(--mut);font-weight:650}
.fp .pe .fr input[type=number],.fp .pe .fr input[type=text],.fp .pe .fr select{width:130px;height:26px;border-radius:7px;border:1px solid var(--ln);background:var(--pn);color:var(--fg);padding:0 7px;font:600 11.5px system-ui;outline:0;-webkit-user-select:text;user-select:text}
.fp .pe .fr .tg{width:40px;height:22px;border-radius:11px;background:var(--trk);position:relative;flex:none}
.fp .pe .fr .tg i{position:absolute;left:2px;top:2px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .12s}
.fp .pe .fr .tg.on{background:var(--ac)}.fp .pe .fr .tg.on i{left:20px}
.fp .pe .vlist{font-size:11px;color:var(--dng);line-height:1.5}
.fp .pe .mut{font-size:11px;color:var(--mut);line-height:1.45}`);
const TC={x:'#c9ced6',n:'#d8a657',b:'#db7093',o:'#7caea2',s:'#a9b665'},CC={ev:'#5b9dff',fl:'#c9a0ff',do:'#69d97c',vl:'#6b7687'};
const NW=152;
let curF=null,libIn,libBox,peBox,tbBox,lbDiv,VW=0,VH=0,DPR=1,view={x:40,y:26,z:1},selN=null,dirty=true,dragN=null,dragP=null,panD=null,pinch=null,libQ='';
const ptrs=new Map();
const g=()=>FLOWS[curF];
const NID=()=>g().nodes.reduce((m,n)=>Math.max(m,n.id),0)+1;
const nodeH=d=>30+Math.max(d.ins.length,d.outs.length)*17+6;
const portPos=(n,side,i)=>({x:n.x+(side==='in'?0:NW),y:n.y+24+i*17});
const w2g=(x,y)=>({x:(x-view.x)/view.z,y:(y-view.y)/view.z});
const cpos=e=>{const r=cv2.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
const P2=(o,i)=>o[i];   // tiny helper kept for clarity
function flowTypes(){return['zombie','worker','tree','rock','crate','fire','lamp',...Object.keys(DEFS),...Object.keys(assets).map(n=>'a:'+n)].map(x=>[x,x])}
function setFlow(name){curF=name;selN=null;view={x:40,y:26,z:1};dirty=true;drawTB();drawLib();drawPE()}
function newFlow(){const name=(prompt('New behaviour name','behaviour '+(Object.keys(FLOWS).length+1))||'').trim();if(!name)return null;
 if(FLOWS[name])return msg('Name already exists');flowNew(name,{name,nodes:[],links:[]});setFlow(name);return name}
function delFlow(){if(!curF)return;if(!confirm('Delete behaviour "'+curF+'"? Objects using it lose the behaviour.'))return;
 objs.forEach(o=>{if(o.comps.flow&&o.comps.flow.id===curF)delete o.comps.flow});delete FLOWS[curF];
 setFlow(Object.keys(FLOWS)[0]||null)}
function assign(){if(!sel)return msg('Select an object first, then Assign');
 if(sel.comps.flow&&sel.comps.flow.id===curF){hist&&hist.begin([sel]);delete sel.comps.flow;hist&&hist.done('Unassign flow')}
 else if(curF){hist&&hist.begin([sel]);sel.comps.flow={id:curF};hist&&hist.done('Assign flow');msg('Assigned "'+curF+'" — press Play')}
 drawTB()}
// ---------- hit testing ----------
function hitPort(px,py){const G=g();if(!G)return null;
 for(const n of G.nodes.slice().reverse()){const d=FLOW_NODES[n.ty];if(!d)continue;
  if(px<n.x-6||px>n.x+NW+6||py<n.y||py>n.y+nodeH(d))continue;
  for(let i=0;i<d.ins.length;i++){const p=portPos(n,'in',i);if(Math.hypot(px-p.x,py-p.y)<10)return{n,side:'in',i,d}}
  for(let i=0;i<d.outs.length;i++){const p=portPos(n,'out',i);if(Math.hypot(px-p.x,py-p.y)<10)return{n,side:'out',i,d}}}
 return null}
function hitNode(px,py){const G=g();if(!G)return null;
 for(const n of G.nodes.slice().reverse()){const d=FLOW_NODES[n.ty];if(d&&px>=n.x&&px<=n.x+NW&&py>=n.y&&py<=n.y+nodeH(d))return n}return null}
function addLink(a,b){if(!a||!b||a.n===b.n)return;if(a.d.outs[a.i]!==b.d.ins[b.i])return msg('Ports do not match ('+a.d.outs[a.i]+' → '+b.d.ins[b.i]+')');
 const L=g().links;for(let i=L.length-1;i>=0;i--)if(L[i].b[0]===b.n.id&&L[i].b[1]===b.i)L.splice(i,1);   // one link per input
 L.push({a:[a.n.id,a.i],b:[b.n.id,b.i]});dirty=true}
// ---------- render ----------
function fit(){const r=cv2.parentElement.getBoundingClientRect();DPR=Math.min(2,devicePixelRatio||1);
 if(Math.abs(r.width-VW)>1||Math.abs(r.height-VH)>1){VW=r.width;VH=r.height;cv2.width=VW*DPR;cv2.height=VH*DPR;dirty=true}}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r);c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r);c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r);c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);c.closePath()}
const tri=(c,x,y)=>{c.beginPath();c.moveTo(x-3,y);c.lineTo(x+4,y-4.5);c.lineTo(x+4,y+4.5);c.closePath();c.fill()};
const triR=(c,x,y)=>{c.beginPath();c.moveTo(x+3,y);c.lineTo(x-4,y-4.5);c.lineTo(x-4,y+4.5);c.closePath();c.fill()};
function drawCanvas(){if(!cv2||!EDSH.isOpen('flow'))return;fit();if(!dirty&&!playing)return;dirty=false;
 const c=ctx2;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);
 c.save();c.translate(view.x,view.y);c.scale(view.z,view.z);
 c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1/view.z;const gs=24;
 c.beginPath();for(let x=Math.floor((0-view.x)/view.z/gs)*gs;x<(VW-view.x)/view.z;x+=gs){c.moveTo(x,(0-view.y)/view.z);c.lineTo(x,(VH-view.y)/view.z)}
 for(let y=Math.floor((0-view.y)/view.z/gs)*gs;y<(VH-view.y)/view.z;y+=gs){c.moveTo((0-view.x)/view.z,y);c.lineTo((VW-view.x)/view.z,y)}c.stroke();
 const G=g();if(!G){c.fillStyle='#8b93a2';c.font='600 13px system-ui';c.fillText('No behaviour — press “+ New”',30,40);c.restore();return}
 const now=performance.now(),hot=id=>window.FLOWDBG&&FLOWLOG[curF+'|'+id]&&now-FLOWLOG[curF+'|'+id]<600;
 for(const l of G.links){const A=G.nodes.find(n=>n.id===l.a[0]),B=G.nodes.find(n=>n.id===l.b[0]);if(!A||!B)continue;
  const p1=portPos(A,'out',l.a[1]),p2=portPos(B,'in',l.b[1]),t=TC[(FLOW_NODES[A.ty]||{outs:[]}).outs[l.a[1]]]||'#888';
  c.strokeStyle=hot(A.id)?'#ffe14d':t;c.lineWidth=(hot(A.id)?3:1.6)/view.z;c.globalAlpha=.92;
  c.beginPath();c.moveTo(p1.x,p1.y);c.bezierCurveTo(p1.x+40,p1.y,p2.x-40,p2.y,p2.x,p2.y);c.stroke();c.globalAlpha=1}
 const bad=new Set(flowValidate(curF).map(v=>v.id));
 for(const n of G.nodes){const d=FLOW_NODES[n.ty];if(!d)continue;const H=nodeH(d),sel=n===selN,hd=hot(n.id);
  c.fillStyle=sel?'#232b3a':'#1b1f28';rr(c,n.x,n.y,NW,H,7);c.fill();
  if(sel||hd||bad.has(n.id)){c.strokeStyle=hd?'#ffe14d':sel?'#5b9dff':bad.has(n.id)?'#ff5f5f':'rgba(255,255,255,.13)';c.lineWidth=2/view.z;c.stroke()}
  c.fillStyle=CC[d.cat];c.beginPath();c.moveTo(n.x+7,n.y);c.lineTo(n.x+NW-7,n.y);c.lineTo(n.x+NW,n.y+10);c.lineTo(n.x+NW,n.y+20);c.lineTo(n.x,n.y+20);c.lineTo(n.x,n.y+10);c.closePath();c.fill();
  c.fillStyle='#0d1017';c.font='700 10.5px system-ui';c.textAlign='left';c.fillText(d.ic+' '+d.label,n.x+8,n.y+14);
  c.font='500 9.5px system-ui';
  d.ins.forEach((t,i)=>{const p=portPos(n,'in',i);c.fillStyle=TC[t];tri(c,p.x-2,p.y);c.fillStyle='rgba(220,226,235,.75)';c.fillText(t==='x'?'':t,p.x+9,p.y+3)});
  d.outs.forEach((t,i)=>{const p=portPos(n,'out',i);c.fillStyle=TC[t];t==='x'?triR(c,p.x+2,p.y):(c.beginPath(),c.arc(p.x,p.y,3.5,0,7),c.fill());
   c.fillStyle='rgba(220,226,235,.75)';c.textAlign='right';c.fillText(t==='x'?'':t,p.x-8,p.y+3);c.textAlign='left'})}
 c.restore()}
// ---------- pointer ----------
function pd(e){cv2.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,cpos(e));
 if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:view.z,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};dragN=dragP=panD=null;return}
 const p=w2g(cpos(e).x,cpos(e).y),port=hitPort(p.x,p.y);
 if(port){if(port.side==='out'){dragP={a:port};return}
  const ex=g().links.findIndex(l=>l.b[0]===port.n.id&&l.b[1]===port.i);
  if(ex>=0){const l=g().links[ex],nA=g().nodes.find(n=>n.id===l.a[0]);dragP={a:{n:nA,d:FLOW_NODES[nA.ty],side:'out',i:l.a[1]}};g().links.splice(ex,1);dirty=true}return}
 const n=hitNode(p.x,p.y);
 if(n){selN=n;dragN={n,dx:p.x-n.x,dy:p.y-n.y};dirty=true;drawPE()}
 else{selN=null;dirty=true;drawPE();panD={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y}}}
function pm(e){if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,cpos(e));
 if(pinch&&ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y)||1;
  const nz=Math.max(.35,Math.min(2.2,pinch.z*d/pinch.d)),wx=(pinch.cx-view.x)/pinch.z,wy=(pinch.cy-view.y)/pinch.z;
  view.z=nz;view.x=pinch.cx-wx*nz;view.y=pinch.cy-wy*nz;dirty=true;return}
 const p=w2g(cpos(e).x,cpos(e).y);
 if(dragP){const over=hitPort(p.x,p.y);if(over&&over.side==='in'&&over.n!==dragP.a.n){addLink(dragP.a,over);dragP=null}dirty=true;return}
 if(dragN){dragN.n.x=Math.round(p.x-dragN.dx);dragN.n.y=Math.round(p.y-dragN.dy);dirty=true;return}
 if(panD){view.x=panD.vx+(e.clientX-panD.x);view.y=panD.vy+(e.clientY-panD.y);dirty=true}}
function pu(e){ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;dragN=panD=null;dragP=null;dirty=true}
function wh(e){e.preventDefault();const p=cpos(e),oz=view.z;view.z=Math.max(.35,Math.min(2.2,view.z*Math.exp(-e.deltaY*.0012)));view.x=p.x-(p.x-view.x)*view.z/oz;view.y=p.y-(p.y-view.y)*view.z/oz;dirty=true}
// ---------- UI pieces ----------
function drawTB(){if(!tbBox)return;const ks=Object.keys(FLOWS),errs=curF?flowValidate(curF):[],owners=curF?objs.filter(o=>o.comps.flow&&o.comps.flow.id===curF).length:0;
 tbBox.replaceChildren(...[
  h('select',{onchange:e=>setFlow(e.target.value)},...ks.map(k=>h('option',{value:k,selected:k===curF},k))),
  h('button',{onclick:newFlow},'+ New'),
  curF?h('button',{title:'Duplicate',onclick:()=>{const n=(prompt('Duplicate "'+curF+'" as…','copy of '+curF)||'').trim();if(!n||FLOWS[n])return n?msg('Name exists'):0;flowNew(n,{name:n,nodes:JSON.parse(JSON.stringify(g().nodes)),links:JSON.parse(JSON.stringify(g().links))});setFlow(n)}},'⧉'):null,
  curF?h('button',{title:'Delete behaviour',onclick:delFlow},'✕'):null,
  curF?h('button',{class:'as',onclick:assign},sel&&sel.comps.flow&&sel.comps.flow.id===curF?'Unassign from sel':'Assign ▸ sel'):null,
  h('span',{class:errs.length?'bd':'ok'},errs.length?errs.length+' issue'+(errs.length>1?'s':''):(owners?owners+' assigned · valid':'valid'))].filter(Boolean))}
function drawLib(){if(!lbDiv)return;const cats={ev:'Events',fl:'Flow',do:'Actions',vl:'Values'};lbDiv.replaceChildren();
 for(const c in cats){const list=Object.values(FLOW_NODES).filter(d=>d.cat===c&&(!libQ||d.label.toLowerCase().includes(libQ)));
  if(!list.length)continue;
  lbDiv.append(h('div',{class:'lg'},cats[c]),
   ...list.map(d=>h('button',{class:'nb',title:d.desc,onclick:()=>{if(!curF&&!newFlow())return;
    const id=NID();g().nodes.push({id,ty:d.ty,x:Math.round((VW*.45-view.x)/view.z),y:Math.round((VH*.35-view.y)/view.z),p:{}});selN=g().nodes.find(n=>n.id===id);dirty=true;drawPE();drawTB()}},h('i',{},d.ic),d.label)))}
 if(curF==='auto_gather')lbDiv.append(h('div',{class:'lg'},'Tip'),h('div',{style:'font-size:10.5px;color:var(--mut);padding:0 4px;line-height:1.5'},'auto_gather is a shipped example: assign it to any object and it seeks tagged Resources in Play.'))}
function drawPE(){if(!peBox)return;peBox.replaceChildren();
 if(!curF||!selN||!g().nodes.includes(selN)){peBox.append(h('div',{class:'mut'},curF?'Tap a node to edit it · drag from a port to connect (exec ▸ left→right, value ○ plugs into matching sockets).':'No behaviour yet — press “+ New”, add nodes from the library, connect them, then Assign ▸ to an object and Play.'));return}
 const d=FLOW_NODES[selN.ty];if(!d)return;selN.p=selN.p||{};
 peBox.append(h('div',{class:'hd'},h('span',{},d.ic+' '+d.label),h('span',{class:'ds'},d.desc||''),
  h('button',{style:'color:var(--dng);font-weight:800',onclick:()=>{const G=g();G.links=G.links.filter(l=>l.a[0]!==selN.id&&l.b[0]!==selN.id);G.nodes.splice(G.nodes.indexOf(selN),1);selN=null;dirty=true;drawTB();drawPE()}},'✕ node')));
 d.prm.forEach(p=>{let f;
  if(p.t==='b'){const on=!!selN.p[p.k];f=h('div',{class:'tg'+(on?' on':''),onclick:e=>{selN.p[p.k]=selN.p[p.k]?0:1;e.currentTarget.classList.toggle('on',!!selN.p[p.k]);dirty=true;drawTB();drawCanvas()}},h('i'))}
  else if(p.t==='sel'){const opts=p.opts==='types'?flowTypes():p.opts,cur=selN.p[p.k]!==undefined?String(selN.p[p.k]):String(p.d);
   f=h('select',{onchange:e=>{selN.p[p.k]=e.target.value;dirty=true;drawTB()}},...opts.map(o=>h('option',{value:o[0],selected:String(o[0])===cur},o[1])))}
  else{f=h('input',{type:p.t==='n'?'number':'text',value:selN.p[p.k]!==undefined?selN.p[p.k]:(p.d!==undefined?p.d:''),
   onchange:e=>{selN.p[p.k]=p.t==='n'?(parseFloat(e.target.value)||0):e.target.value;dirty=true;drawTB()}})}
  peBox.append(h('div',{class:'fr'},h('label',{},p.l),f))});
 const errs=flowValidate(curF).filter(v=>v.id===selN.id);
 if(errs.length)peBox.append(h('div',{class:'vlist'},...errs.map(v=>'⚠ '+v.msg)))}
EDSH.register({id:'flow',title:'Flow',dock:'bottom',order:10,icon:'ws-flow',
 build(el){const wrap=h('div',{class:'fp'});el.append(wrap);
  tbBox=h('div',{class:'tb'});wrap.append(tbBox);
  const mid=h('div',{class:'mid'});wrap.append(mid);
  libBox=h('div',{class:'lib'});mid.append(libBox);
  libIn=h('input',{placeholder:'Search nodes…',oninput:e=>{libQ=e.target.value.toLowerCase();drawLib()}});
  lbDiv=h('div',{class:'lb'});
  libBox.append(libIn,lbDiv);
  cv2=h('canvas');ctx2=cv2.getContext('2d');mid.append(h('div',{class:'cv'},cv2));
  peBox=h('div',{class:'pe'});wrap.append(peBox);
  cv2.addEventListener('pointerdown',pd);cv2.addEventListener('pointermove',pm);cv2.addEventListener('pointerup',pu);cv2.addEventListener('pointercancel',pu);
  cv2.addEventListener('wheel',wh,{passive:false});
  setFlow(Object.keys(FLOWS)[0]||null)},
 show(){window.FLOWDBG=true;dirty=true;if(EDSH.dockSize('bottom')<380)EDSH.dockSize('bottom',Math.min(440,Math.round(innerHeight*.48)));fit();drawTB();drawLib();drawPE();setTimeout(()=>{dirty=true;drawCanvas()},60)},
 hide(){window.FLOWDBG=false},
 select(){drawTB();dirty=true},
 tick(){drawCanvas()}});
})();
