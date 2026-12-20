// ENGINE FLOW (R28): visual behaviour graphs — data (FLOWS) + runtime interpreter. A graph = nodes {id,ty,x,y,p} + links {a:[node,port], b:[node,port]}.
// Events fire exec chains; value nodes evaluate on demand. Graphs are saved with the project and exported with the game. Editor UI: panel-flow.js.
// provides: FLOWS, FLOW_NODES, flowDef, flowNew, flowFire, flowSignal, flowTick, flowStart, flowReset, flowSave, flowLoad, flowValidate, FLOWDBG/FLOWLOG | needs: THREE, objs, playing, hasTag, teamOf, isUnit, apply, make, addBody, destroy, kill, hurt, flash, msg, wood, spawned
(function(){
const FLOWS={};window.FLOWS=FLOWS;   // name → graph (plain data; saved/exported) — exposed for panel-flow / save-export
window.FLOW_NODES={};const FN=window.FLOW_NODES;
window.FLOWDBG=false;window.FLOWLOG={};
const evLog=(fl,id)=>{if(window.FLOWDBG)window.FLOWLOG[fl+'|'+id]=performance.now()};
// ---------- node registry ----------
// cat: 'ev' event · 'fl' flow control · 'do' action · 'vl' value.  port types: 'x' exec · 'n' number · 'b' bool · 'o' object · 's' text
function flowDef(ty,d){d.ty=ty;FN[ty]=d}
const P=(nd,k,dv)=>{const v=nd.p&&nd.p[k];return v===undefined||v===''?dv:v},N=(nd,k,dv)=>{const v=P(nd,k,dv);const f=+v;return isFinite(f)?f:dv};
flowDef('ev_play',{label:'On Play',ic:'▶',cat:'ev',ins:[],outs:['x'],prm:[],desc:'Runs once when Play starts.'});
flowDef('ev_tap',{label:'On Tap',ic:'👆',cat:'ev',ins:[],outs:['x'],prm:[],desc:'Runs when this object is tapped during Play.'});
flowDef('ev_timer',{label:'On Timer',ic:'⏱',cat:'ev',ins:[],outs:['x'],prm:[{k:'sec',l:'Seconds',t:'n',d:5},{k:'rep',l:'Repeat',t:'b',d:1}],desc:'Runs after N seconds, then optionally every N seconds.'});
flowDef('ev_detect',{label:'On Detect',ic:'👁',cat:'ev',ins:[],outs:['x'],prm:[{k:'tag',l:'Tag',t:'s',d:'Enemy'},{k:'range',l:'Range',t:'n',d:10},{k:'every',l:'Scan (s)',t:'n',d:.5}],desc:'Runs when an object with the tag comes in range. Target = the detected object.'});
flowDef('ev_damage',{label:'On Damaged',ic:'💥',cat:'ev',ins:[],outs:['x'],prm:[],desc:'Runs when this object takes damage.'});
flowDef('ev_signal',{label:'On Signal',ic:'📡',cat:'ev',ins:[],outs:['x'],prm:[{k:'name',l:'Signal',t:'s',d:'ping'}],desc:'Runs when another flow sends this signal.'});
const ctxT=c=>c.t&&objs.includes(c.t)&&!c.t.dead?c.t:null;
flowDef('fl_wait',{label:'Wait',ic:'⏳',cat:'fl',ins:['x'],outs:['x'],prm:[{k:'sec',l:'Seconds',t:'n',d:1}],desc:'Pauses the chain, then continues.',run(api){api.wait(N(api.nd,'sec',1))}});
flowDef('fl_branch',{label:'Branch',ic:'⑃',cat:'fl',ins:['x','b'],outs:['x','x'],prm:[{k:'if',l:'If (no link)',t:'b',d:0}],desc:'True → out 1, False → out 2.',
 run(api){const v=api.inB(1,P(api.nd,'if',0)?1:0);api.next(v?0:1)}});
flowDef('fl_repeat',{label:'Repeat',ic:'🔁',cat:'fl',ins:['x'],outs:['x','x'],prm:[{k:'n',l:'Times',t:'n',d:3}],prmNote:'Body (out 1) runs N times synchronously — put no Wait inside it.',desc:'Repeats its body N times, then continues.',
 run(api){const n=Math.max(0,Math.min(32,Math.round(N(api.nd,'n',3))));for(let i=0;i<n;i++)api.chain(1);api.next(2)}});
// ---- actions ----
flowDef('do_move',{label:'Move To',ic:'➡',cat:'do',ins:['x'],outs:['x'],prm:[{k:'mode',l:'To',t:'sel',opts:[['point','Point'],['target','Target']],d:'point'},{k:'x',l:'X',t:'n',d:0},{k:'z',l:'Z',t:'n',d:0},{k:'stop',l:'Stop dist',t:'n',d:.6},{k:'sp',l:'Speed',t:'n',d:2}],
 desc:'Walks the object to a point or to the target (units use their real movement, anything else glides).',
 run(api){const c=api.ctx,o=c.o,t=ctxT(c);let x=N(api.nd,'x',0),z=N(api.nd,'z',0);if(P(api.nd,'mode','point')==='target'){if(!t)return;x=t.x;z=t.z}
  if(isUnit(o)){if(teamOf(o)==='survivor')o.cmd={x,z}}else MV.push({o,x,z,s:Math.max(.2,N(api.nd,'sp',2)),d:Math.max(.3,N(api.nd,'stop',.6))})}});
flowDef('do_damage',{label:'Damage',ic:'⚔',cat:'do',ins:['x'],outs:['x'],prm:[{k:'who',l:'Target',t:'sel',opts:[['target','Detected target'],['self','Self']],d:'target'},{k:'amt',l:'Amount',t:'n',d:1}],
 desc:'Applies damage to the target (or self). Destructible at 0 HP.',
 run(api){const c=api.ctx,t=P(api.nd,'who','target')==='self'?c.o:ctxT(c);if(!t)return;const d=N(api.nd,'amt',1);
  if(t.rb&&isUnit(t))hurt(t,d,t.x,t.z);else{t.hp=(t.hp===undefined?10:t.hp)-d;t.shk=.25;t.hitT=.2;if(t.hp<=0){t.hp=0;destroy(t)}}}});
flowDef('do_destroy',{label:'Destroy',ic:'✖',cat:'do',ins:['x'],outs:['x'],prm:[{k:'who',l:'Target',t:'sel',opts:[['target','Detected target'],['self','Self']],d:'target'}],desc:'Removes the target (or self) from play.',
 run(api){const c=api.ctx,t=P(api.nd,'who','target')==='self'?c.o:ctxT(c);if(t&&!t.dead)destroy(t)}});
flowDef('do_collect',{label:'Collect',ic:'🪵',cat:'do',ins:['x'],outs:['x'],prm:[{k:'amt',l:'Amount',t:'n',d:0}],
 desc:'Harvests the target resource (adds to the wood economy, or the object Storage if it has one).',
 run(api){const c=api.ctx,t=ctxT(c);if(!t)return;const y=Math.max(1,giveYield(t))+(N(api.nd,'amt',0)|0);destroy(t);
  const st=c.o.comps.storage;if(st){const k=(t.comps.resource&&t.comps.resource.kind)||'wood';st.items[k]=(st.items[k]||0)+y}else wood+=y}});
flowDef('do_spawn',{label:'Spawn',ic:'✚',cat:'do',ins:['x'],outs:['x'],prm:[{k:'type',l:'Type',t:'sel',opts:'types',d:'zombie'},{k:'at',l:'At',t:'sel',opts:[['self','Self'],['target','Target']],d:'self'},{k:'n',l:'Count',t:'n',d:1}],
 desc:'Spawns objects of a type here (or at the target). Removed again on Stop.',
 run(api){const c=api.ctx,t=ctxT(c),at=P(api.nd,'at','self')==='self'?c.o:t;if(!at)return;const ty=P(api.nd,'type','zombie');
  for(let i=Math.max(1,Math.min(8,Math.round(N(api.nd,'n',1))));i>0;i--){const s=make(ty,at.x+(Math.random()-.5),at.z+(Math.random()-.5),0,1);spawned.push(s);if(s.comps.body!=='none')addBody(s)}}});
flowDef('do_light',{label:'Set Light',ic:'💡',cat:'do',ins:['x'],outs:['x'],prm:[{k:'mode',l:'Mode',t:'sel',opts:[['on','On'],['off','Off'],['toggle','Toggle']],d:'toggle'}],desc:'Turns the object light on/off (works with the Light capability).',
 run(api){const o=api.ctx.o;if(!o.comps.light)return;const m=P(api.nd,'mode','toggle');
  if(m==='on')o._loff=false;else if(m==='off')o._loff=true;else o._loff=!o._loff}});
flowDef('do_say',{label:'Say',ic:'💬',cat:'do',ins:['x'],outs:['x'],prm:[{k:'txt',l:'Text',t:'s',d:'hello'}],desc:'Shows a HUD message.',run(api){msg(String(P(api.nd,'txt','')))}});
flowDef('do_signal',{label:'Send Signal',ic:'📡',cat:'do',ins:['x'],outs:['x'],prm:[{k:'name',l:'Signal',t:'s',d:'ping'}],desc:'Fires On Signal on every flow listening for this name.',run(api){flowSignal(String(P(api.nd,'name','ping')),api.ctx.o)}});
flowDef('do_store',{label:'Store Item',ic:'🎒',cat:'do',ins:['x'],outs:['x'],prm:[{k:'item',l:'Item',t:'s',d:'wood'},{k:'amt',l:'Amount',t:'n',d:1},{k:'mode',l:'Mode',t:'sel',opts:[['add','Add'],['take','Take']],d:'add'}],desc:'Adds or removes items from this object Storage.',
 run(api){const c=api.ctx,st=c.o.comps.storage;if(!st)return;const k=String(P(api.nd,'item','wood')),a=Math.round(N(api.nd,'amt',1));
  if(P(api.nd,'mode','add')==='add')st.items[k]=Math.min(st.capacity||99,(st.items[k]||0)+a);else st.items[k]=Math.max(0,(st.items[k]||0)-a)}});
flowDef('do_tag',{label:'Set Tag',ic:'🏷',cat:'do',ins:['x'],outs:['x'],prm:[{k:'tag',l:'Tag',t:'s',d:'Enemy'},{k:'mode',l:'Mode',t:'sel',opts:[['add','Add'],['remove','Remove']],d:'add'},{k:'who',l:'On',t:'sel',opts:[['target','Detected target'],['self','Self']],d:'target'}],
 desc:'Adds or removes a tag at runtime — AI and other flows react immediately.',
 run(api){const c=api.ctx,t=P(api.nd,'who','target')==='self'?c.o:ctxT(c);if(!t)return;const tg=String(P(api.nd,'tag',''));const cur=tagsOf(t).slice();
  if(P(api.nd,'mode','add')==='add'){if(cur.indexOf(tg)<0)cur.push(tg)}else{const i=cur.indexOf(tg);if(i>=0)cur.splice(i,1)}setTags(t,cur)}});
flowDef('do_pulse',{label:'Flash',ic:'✨',cat:'do',ins:['x'],outs:['x'],prm:[],desc:'Brief red flash — visible feedback that the graph ran.',run(api){const o=api.ctx.o;flash(o,.9);o._flT=.2}});
flowDef('do_rotate',{label:'Rotate By',ic:'↻',cat:'do',ins:['x'],outs:['x'],prm:[{k:'deg',l:'Degrees',t:'n',d:45}],run(api){const o=api.ctx.o;o.rot=(o.rot+N(api.nd,'deg',45))%360;apply(o)}});
// ---- values ----
flowDef('vl_num',{label:'Number',ic:'#',cat:'vl',ins:[],outs:['n'],prm:[{k:'v',l:'Value',t:'n',d:1}],run:api=>N(api.nd,'v',1)});
flowDef('vl_bool',{label:'Boolean',ic:'T',cat:'vl',ins:[],outs:['b'],prm:[{k:'v',l:'Value',t:'b',d:0}],run:api=>P(api.nd,'v',0)?1:0});
flowDef('vl_text',{label:'Text',ic:'s',cat:'vl',ins:[],outs:['s'],prm:[{k:'v',l:'Value',t:'s',d:'Resource'}],run:api=>String(P(api.nd,'v',''))});
flowDef('vl_rand',{label:'Random',ic:'🎲',cat:'vl',ins:[],outs:['n'],prm:[{k:'a',l:'Min',t:'n',d:0},{k:'b',l:'Max',t:'n',d:1}],run:api=>{const a=N(api.nd,'a',0),b=N(api.nd,'b',1);return a+Math.random()*(b-a)}});
flowDef('vl_dist',{label:'Distance',ic:'📏',cat:'vl',ins:[],outs:['n'],prm:[{k:'a',l:'From',t:'sel',opts:[['self','Self'],['target','Target']],d:'self'},{k:'b',l:'To',t:'sel',opts:[['target','Target'],['self','Self']],d:'target'}],
 run:api=>{const c=api.ctx,a=P(api.nd,'a','self')==='target'?ctxT(c):c.o,b=P(api.nd,'b','target')==='target'?ctxT(c):c.o;return(a&&b)?Math.hypot(a.x-b.x,a.z-b.z):9999}});
flowDef('vl_cmp',{label:'Compare',ic:'⩵',cat:'vl',ins:['n','n'],outs:['b'],prm:[{k:'op',l:'Op',t:'sel',opts:[['<','<'],['>','>'],['<=','≤'],['>=','≥'],['=','='],['≠','≠']],d:'<'}],
 run:api=>{const a=api.inN(0,0),b=api.inN(1,0);switch(P(api.nd,'op','<')){case'>':return a>b;case'<=':return a<=b;case'>=':return a>=b;case'=':return Math.abs(a-b)<1e-6;case'≠':return Math.abs(a-b)>=1e-6;default:return a<b}}});
flowDef('vl_hastag',{label:'Has Tag',ic:'🏷',cat:'vl',ins:[],outs:['b'],prm:[{k:'who',l:'On',t:'sel',opts:[['target','Target'],['self','Self']],d:'target'},{k:'tag',l:'Tag',t:'s',d:'Enemy'}],
 run:api=>{const c=api.ctx,t=P(api.nd,'who','target')==='self'?c.o:ctxT(c);return t?hasTag(t,String(P(api.nd,'tag',''))):false}});
flowDef('vl_near',{label:'Nearest Tagged',ic:'🎯',cat:'vl',ins:[],outs:['o'],prm:[{k:'tag',l:'Tag',t:'s',d:'Enemy'},{k:'range',l:'Range',t:'n',d:15}],
 run:api=>{const c=api.ctx;let best=null,bd=N(api.nd,'range',15);for(const q of objs){if(q===c.o||q.dead||!hasTag(q,String(P(api.nd,'tag',''))))continue;const d=Math.hypot(q.x-c.o.x,q.z-c.o.z);if(d<bd){bd=d;best=q}}return best}});
flowDef('vl_count',{label:'Storage Count',ic:'🎒',cat:'vl',ins:[],outs:['n'],prm:[{k:'item',l:'Item',t:'s',d:'wood'},{k:'who',l:'Whose',t:'sel',opts:[['self','Self'],['target','Target']],d:'self'}],
 run:api=>{const c=api.ctx,t=P(api.nd,'who','self')==='target'?ctxT(c):c.o;return(t&&t.comps.storage)?(t.comps.storage.items[P(api.nd,'item','wood')]|0):0}});
// ---------- graph helpers ----------
window.flowNew=(name,g)=>{FLOWS[name]=g||{name,nodes:[],links:[]};return FLOWS[name]};
const nodeOf=(g,id)=>g&&g.nodes.find(n=>n.id===id);
const linksIn=(g,id,port)=>g.links.filter(l=>l.b[0]===id&&l.b[1]===port);
const linksOut=(g,id,port)=>g.links.filter(l=>l.a[0]===id&&l.a[1]===port);
// ---------- per-object runtime state ----------
const OFLOW=new Map();let MV=[];
window.flowReset=function(){OFLOW.clear();MV=[]};
const stOf=o=>{let s=OFLOW.get(o);if(!s){s={q:[],wait:[],timers:[],cache:{},ev:{}};OFLOW.set(o,s)}return s};
// ---------- value + exec api passed to node.run ----------
function mkapi(g,fl,ctx,nd,st,sync){
 const api={nd,ctx,sync:()=>sync,wait(sec){st.wait.push({left:Math.max(0,sec),fl,g,resume:{nid:nextOf(g,nd,0),ctx}});evLog(fl,nd.id)},
  next(i){const nid=nextOf(g,nd,i);if(nid!=null)st.q.push({nid,ctx})},
  chain(i){const nid=nextOf(g,nd,i);if(nid!=null)runNode(g,fl,ctx,nid,st,32)},
  inN(port,dv){const ls=linksIn(g,nd.id,port);if(ls.length){const src=nodeOf(g,ls[0].a[0]);if(src&&FN[src.ty]&&FN[src.ty].cat==='vl')return+valOf(g,fl,ctx,src,st)||0}return dv},
  inB(port,dv){const ls=linksIn(g,nd.id,port);if(ls.length){const src=nodeOf(g,ls[0].a[0]);if(src&&FN[src.ty]&&FN[src.ty].cat==='vl')return!!valOf(g,fl,ctx,src,st)}return dv}};
 return api}
function valOf(g,fl,ctx,src,st){const k=src.id;if(st.cache[k]!==undefined)return st.cache[k];const d=FN[src.ty];let v=dv(0);
 try{v=d.run(mkapi(g,fl,ctx,src,st,true))}catch(e){console.error('flow',fl,src.ty,e)}
 st.cache[k]=v;return v}
function dv(v){return v}
const nextOf=(g,nd,i)=>{const l=g.links.find(x=>x.a[0]===nd.id&&x.a[1]===i);return l?l.b[0]:null};
function runNode(g,fl,ctx,nid,st,guard){const nd=nodeOf(g,nid);if(!nd)return;const d=FN[nd.ty];if(!d)return;evLog(fl,nid);
 const api=mkapi(g,fl,ctx,nd,st,guard>0);
 try{d.run&&d.run(api)}catch(e){console.error('flow',fl,nd.ty,e)}}
// ---------- events ----------
window.flowFire=function(o,ev,data){if(!playing||!o||o.dead)return;const cf=o.comps.flow;const g=cf&&FLOWS[cf.id];if(!g)return;
 const st=stOf(o);for(const nd of g.nodes){if(nd.ty!=='ev_'+ev)continue;
  st.q.push({nid:nd.id,ctx:{o,t:data&&data.t||null}});evLog(cf.id,nd.id)}};
window.flowSignal=function(name,from){if(!playing)return;for(const o of objs){if(o.dead||!o.comps.flow)continue;const g=FLOWS[o.comps.flow.id];if(!g)continue;
 for(const nd of g.nodes){if(nd.ty!=='ev_signal')continue;if(String(nd.p&&nd.p.name||'')!==String(name))continue;
  stOf(o).q.push({nid:nd.id,ctx:{o,t:from||null}});evLog(o.comps.flow.id,nd.id)}}};
// ---------- per-frame ----------
window.flowTick=function(dt){if(!playing)return;
 for(const o of objs){const cf=o.comps.flow;if(!cf)continue;const g=FLOWS[cf.id];if(!g)continue;const st=stOf(o);
  for(const nd of g.nodes){
   if(nd.ty==='ev_timer'&&!st.timers.find(t=>t.nid===nd.id))st.timers.push({nid:nd.id,left:N(nd,'sec',5),rep:P(nd,'rep',0)?N(nd,'sec',5):0});
   if(nd.ty==='ev_detect'){st.det=(st.det||0)-dt;if(st.det<=0){st.det=Math.max(.15,N(nd,'every',.5));let best=null,bd=N(nd,'range',10);
    for(const q of objs){if(q===o||q.dead||!hasTag(q,String(P(nd,'tag',''))))continue;const d=Math.hypot(q.x-o.x,q.z-o.z);if(d<bd){bd=d;best=q}}
    if(best)st.q.push({nid:nd.id,ctx:{o,t:best}})}}}
  for(let i=st.timers.length-1;i>=0;i--){const t=st.timers[i];t.left-=dt;if(t.left<=0){st.q.push({nid:t.nid,ctx:{o,t:null}});if(t.rep)t.left=t.rep;else st.timers.splice(i,1)}}
  for(let i=st.wait.length-1;i>=0;i--){const w=st.wait[i];w.left-=dt;if(w.left<=0){st.q.push({nid:w.resume.nid,ctx:w.resume.ctx});st.wait.splice(i,1)}}
  st.cache={};let steps=0;
  while(st.q.length&&steps++<80){const tk=st.q.shift();runNode(g,cf.id,tk.ctx,tk.nid,st,steps)}
  if(o._flT>0){o._flT-=dt;if(o._flT<=0)flash(o,0)}}
 for(let i=MV.length-1;i>=0;i--){const m=MV[i],o=m.o;if(o.dead){MV.splice(i,1);continue}
  const dx=m.x-o.x,dz=m.z-o.z,d=Math.hypot(dx,dz);if(d<=m.d){MV.splice(i,1);continue}
  const k=Math.min(d,m.s*dt);o.x+=dx/d*k;o.z+=dz/d*k;o.rot=Math.atan2(dx,dz)*180/Math.PI;apply(o)}};
window.flowStart=function(){for(const o of objs){if(o.comps.flow&&FLOWS[o.comps.flow.id])flowFire(o,'play')}};
// ---------- save / load / validate ----------
window.flowSave=()=>JSON.parse(JSON.stringify(FLOWS));
window.flowLoad=a=>{for(const k in FLOWS)delete FLOWS[k];for(const k in(a||{}))FLOWS[k]=a[k]};
window.flowValidate=function(name){const g=FLOWS[name];const out=[];if(!g)return out;
 const ids=new Set(g.nodes.map(n=>n.id));
 for(const nd of g.nodes){const d=FN[nd.ty];if(!d){out.push({id:nd.id,msg:'Unknown node type '+nd.ty});continue}
  if(d.cat!=='ev'&&d.ins[0]==='x'&&linksIn(g,nd.id,0).length===0)out.push({id:nd.id,msg:d.label+' has no exec input'})}
 for(const l of g.links){if(!ids.has(l.a[0])||!ids.has(l.b[0]))out.push({id:l.a[0],msg:'Broken link'})}
 // Wait inside a Repeat body
 const repBodies=[];g.nodes.forEach(nd=>{if(nd.ty==='fl_repeat'){g.links.filter(x=>x.a[0]===nd.id&&x.a[1]===1).forEach(x=>repBodies.push(x.b[0]))}});
 const seen=new Set();while(repBodies.length){const id=repBodies.pop();if(seen.has(id))continue;seen.add(id);const nd=nodeOf(g,id);if(!nd)continue;
  if(nd.ty==='fl_wait')out.push({id:nd.id,msg:'Wait inside a Repeat body runs without waiting'});
  g.links.filter(x=>x.a[0]===id&&FN[nodeOf(g,id).ty]&&FN[nodeOf(g,id).ty].outs[x.a[1]]==='x').forEach(x=>repBodies.push(x.b[0]))}
 return out};
// ---------- shipped example (real behaviour: find resources, walk over, harvest) ----------
if(!FLOWS.auto_gather)FLOWS.auto_gather={name:'auto_gather',nodes:[
 {id:1,ty:'ev_detect',x:40,y:70,p:{tag:'Resource',range:14,every:.4}},
 {id:2,ty:'do_move',x:250,y:70,p:{mode:'target',stop:1.4,sp:2.2,x:0,z:0}},
 {id:3,ty:'fl_wait',x:460,y:70,p:{sec:1.6}},
 {id:4,ty:'do_collect',x:670,y:70,p:{amt:0}},
 {id:5,ty:'do_pulse',x:850,y:70,p:{}}],
 links:[{a:[1,0],b:[2,0]},{a:[2,0],b:[3,0]},{a:[3,0],b:[4,0]},{a:[4,0],b:[5,0]}]};
})();
