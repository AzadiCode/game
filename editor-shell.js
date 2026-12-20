// EDITOR SHELL v2 (R28): professional workspace — top bar (brand · workspace tabs · status · undo/redo · project · panels · play), left/right/bottom docks, one bottom sheet on mobile.
// A panel is ONE file calling EDSH.register({id,title,icon,dock,order,open,build,show,hide,select,tick}) — same API as R25. Workspaces = panel presets (Scene/Assets/Object/Materials/Compose/Flow/Environment/Console).
// provides: EDSH.register/open/close/toggle/isOpen/css/h/adopt/cleanHTML/ws()/wsId | needs: $, sel, playing, PLAY_ONLY, select (wrapped here to notify panels), hist (optional, polled)
(function(){
if(PLAY_ONLY){window.EDSH={register(){},open(){},close(){},toggle(){},isOpen(){return false},ws(){},css(){},h(){},adopt(){},cleanHTML(){return'<!doctype html>\n'+document.documentElement.outerHTML}};return}
const root=$('edsh'),B=document.body,mq=matchMedia('(min-width:820px)'),LS='edsh.v2',P=[],open=new Set(),adopted=[];
let st={saved:false,ws:'scene',act:{},w:{left:272,right:344,bottom:262,sheet:0},min:false};
try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j){st.saved=true;st.ws=j.ws||'scene';st.act=j.act||{};st.w=Object.assign(st.w,j.w);(j.open||[]).forEach(x=>open.add(x))}}catch(e){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify({ws:st.ws,open:[...open],act:st.act,w:st.w}))}catch(e){}};
const h=(t,a,...k)=>{const e=document.createElement(t);for(const n in a||{}){const v=a[n];if(n==='class')e.className=v;else if(n==='html')e.innerHTML=v;else if(n.slice(0,2)==='on')e[n]=v;else if(v!==false&&v!=null)e.setAttribute(n,v===true?'':v)}k.flat(9).forEach(c=>c!=null&&e.append(c.nodeType?c:document.createTextNode(c)));return e};
const ico=p=>h('span',{class:'ei',html:'<svg class="ic" viewBox="0 0 24 24">'+p+'</svg>'});
const use=id=>h('span',{class:'ei',html:'<svg class="ic"><use href="#i-'+id+'"/></svg>'});
const css=t=>document.head.appendChild(h('style',{'data-edsh':1,html:t}));
// ---------- WORKSPACES: presets of open panels + active tab per dock. Switching never loses the scene or selection. ----------
const WS=[
 {id:'scene',t:'Scene',ic:'ws-scene',l:['hier'],r:['inspector'],b:[]},
 {id:'assets',t:'Assets',ic:'ws-assets',l:['assets'],r:['inspector'],b:[]},
 {id:'object',t:'Object',ic:'ws-object',l:['hier'],r:['inspector','traits'],b:[]},
 {id:'material',t:'Materials',ic:'ws-mat',l:['hier'],r:['material'],b:[]},
 {id:'compose',t:'Compose',ic:'ws-comp',l:['hier'],r:['compose','inspector'],b:[]},
 {id:'flow',t:'Flow',ic:'ws-flow',l:[],r:['inspector'],b:['flow']},
 {id:'env',t:'Environment',ic:'ws-env',l:['hier'],r:['env'],b:[]},
 {id:'con',t:'Console',ic:'ws-con',l:[],r:[],b:['console']}];
const byId=id=>P.find(p=>p.id===id),isReg=id=>!!byId(id);
let wsId=WS.some(w=>w.id===st.ws)?st.ws:'scene';
function ws(id){const W=WS.find(w=>w.id===id)||WS[0];wsId=W.id;open.clear();
 for(const k of['l','r','b'])for(const p of W[k])if(isReg(p))open.add(p);
 st.act={};   // activate the FIRST panel of the workspace in each dock
 for(const [d,k] of[['left','l'],['right','r'],['bottom','b']]){const first=W[k].map(byId).filter(Boolean).find(p=>p.dock===d);if(first)st.act[d]=first.id}
 render();save()}
function markCustom(){if(!WS.find(w=>w.id===wsId).open) ;else{const W=WS.find(w=>w.id===wsId);const want=[...W.l,...W.r,...W.b].filter(isReg).sort().join(',');const cur=[...open].sort().join(',');if(want!==cur)wsId='custom'}}
css(`#edsh{position:fixed;inset:0;z-index:16;pointer-events:none}#edsh *{pointer-events:auto}
#edsh .park{display:none}#edsh .dock{position:fixed;display:none;flex-direction:column;border-radius:12px;overflow:hidden;animation:rise .16s ease-out;min-width:0;background:var(--pn);border:1px solid var(--ln);box-shadow:var(--sh);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3)}
#edsh .dock.on{display:flex}
#edsh .dock-l{left:8px;top:calc(var(--sat) + 52px);bottom:calc(var(--sab) + 10px + var(--bh,0px));width:var(--wl,272px)}
#edsh .dock-r{right:50px;top:calc(var(--sat) + 52px);bottom:calc(var(--sab) + 10px + var(--bh,0px));width:var(--wr,344px)}
#edsh .dock-b{left:8px;right:50px;bottom:calc(var(--sab) + 10px);height:var(--hb,262px)}
#edsh .dock-s{left:6px;right:6px;bottom:calc(var(--sab) + 6px);height:var(--hs,46vh);max-height:calc(100vh - var(--sat) - var(--sab) - 96px)}
#edsh .dock-s.min{height:auto}#edsh .dock-s.min .bd{display:none}
@media (min-width:820px){#edsh .dock-s{display:none!important}}
@media (max-width:819px){#edsh .dock-l,#edsh .dock-r,#edsh .dock-b{display:none!important}}
body.playing #edsh,body.play-only #edsh{display:none}
#edsh .tabs{display:flex;align-items:stretch;gap:1px;padding:5px 5px 0;flex:none;overflow-x:auto;scrollbar-width:none;background:rgba(255,255,255,.02);border-bottom:1px solid var(--ln)}
#edsh .tabs::-webkit-scrollbar{display:none}
#edsh .tb{display:flex;align-items:center;gap:6px;padding:0 11px;height:30px;border-radius:8px 8px 0 0;font-size:11.5px;font-weight:700;color:var(--mut);white-space:nowrap;flex:none}
#edsh .tb .ic{width:14px;height:14px}
#edsh .tb.on{color:var(--fg);background:var(--pn);box-shadow:inset 0 -2px 0 var(--ac)}
#edsh .tabs .sp{flex:1}#edsh .tx{width:28px;height:28px;margin:1px 0;border-radius:8px;display:grid;place-items:center;color:var(--mut);flex:none}#edsh .tx .ic{width:14px;height:14px}#edsh .tx:active{background:var(--trk)}
#edsh .bd{flex:1;min-height:0;position:relative;border-top:0}
#edsh .pbody{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:10px 12px 14px}#edsh .pbody[hidden]{display:none}
#edsh .rz{position:absolute;z-index:3;touch-action:none}
#edsh .dock-l .rz{right:0;top:0;bottom:0;width:7px;cursor:ew-resize}#edsh .dock-r .rz{left:0;top:0;bottom:0;width:7px;cursor:ew-resize}
#edsh .dock-b .rz{left:0;right:0;top:0;height:7px;cursor:ns-resize}
#edsh .dock-s .rz{left:0;right:0;top:0;height:24px}#edsh .dock-s .rz::after{content:"";position:absolute;left:50%;top:8px;width:36px;height:3px;margin-left:-18px;border-radius:2px;background:var(--trk)}
#edsh .dock-s .tabs{padding-top:14px}
.edmenu{position:fixed;z-index:32;display:none;min-width:198px;padding:5px;border-radius:11px}
.edmenu.on{display:block;animation:rise .13s ease-out}
.edmenu button{display:flex;align-items:center;gap:10px;width:100%;padding:8px 11px;border-radius:8px;font-size:12px;font-weight:650;text-align:left;color:var(--fg)}
.edmenu button:active{background:var(--trk)}
.edmenu button .ic{width:15px;height:15px;color:var(--mut)}.edmenu button b{margin-left:auto;color:var(--ac);font-weight:800}
.edmenu hr{border:0;border-top:1px solid var(--ln);margin:4px 3px}
body.ed-l #hint{left:calc(var(--wl,272px) + 16px)}
.edempty{display:grid;place-items:center;text-align:center;min-height:110px;color:var(--mut);font-size:12px;line-height:1.5;padding:18px}`);
const mk=c=>{const el=h('div',{class:'dock '+c.cls}),tabs=h('div',{class:'tabs'}),bd=h('div',{class:'bd'}),rz=h('div',{class:'rz'});el.append(tabs,bd,rz);root.append(el);return{el,tabs,bd,rz,id:c.id}};
const park=h('div',{class:'park'});root.append(park);
const DK={left:mk({cls:'dock-l',id:'left'}),right:mk({cls:'dock-r',id:'right'}),bottom:mk({cls:'dock-b',id:'bottom'}),sheet:mk({cls:'dock-s',id:'sheet'})};
const vars=()=>{const s=root.style;s.setProperty('--wl',st.w.left+'px');s.setProperty('--wr',st.w.right+'px');s.setProperty('--hb',st.w.bottom+'px');if(st.w.sheet)s.setProperty('--hs',st.w.sheet+'px');
 document.documentElement.style.setProperty('--wl',st.w.left+'px');const bo=DK.bottom.el.classList.contains('on')&&mq.matches;s.setProperty('--bh',bo?(st.w.bottom+8)+'px':'0px');B.classList.toggle('ed-l',DK.left.el.classList.contains('on')&&mq.matches)};
const dockOf=p=>mq.matches?(p.dock||'right'):'sheet';
function fire(p,on){if(!!p.vis===on)return;p.vis=on;try{if(on){p.show&&p.show();p.select&&p.select(sel)}else p.hide&&p.hide()}catch(e){console.error(p.id,e)}}
let qd=0;const queue=()=>{if(!qd){qd=1;queueMicrotask(()=>{qd=0;render()})}};
function render(){
 const placed=new Set();
 for(const d in DK){const D=DK[d],ps=P.filter(p=>open.has(p.id)&&dockOf(p)===d).sort((a,b)=>(a.order||50)-(b.order||50));let a=st.act[d];if(!ps.some(p=>p.id===a)){a=ps.length?ps[0].id:null;st.act[d]=a}
  D.el.classList.toggle('on',!!ps.length);D.el.classList.toggle('min',d==='sheet'&&st.min);
  D.tabs.replaceChildren(...ps.map(p=>h('button',{class:'tb'+(p.id===a?' on':''),'data-p':p.id},use(p.icon||'box'),h('span',{},p.title))),h('i',{class:'sp'}),h('button',{class:'tx','data-x':1,title:'Close'},ico('<path d="M6 6l12 12M18 6L6 18"/>')));
  for(const p of ps){if(!p.el){p.el=h('div',{class:'pbody','data-p':p.id});try{p.build&&p.build(p.el)}catch(e){console.error(p.id,e)}}D.bd.append(p.el);p.el.hidden=p.id!==a;placed.add(p.id)}
  for(const p of ps)fire(p,p.id===a&&!(d==='sheet'&&st.min))}
 for(const p of P)if(!placed.has(p.id)){if(p.el)park.append(p.el);fire(p,false)}
 vars();wsTabs();syncBtns()}
function syncBtns(){const on=id=>open.has(id)&&byId(id)&&st.act[dockOf(byId(id))]===id;const a=$('idrw'),b=$('imat');if(a)a.classList.toggle('on',on('inspector'));if(b)b.classList.toggle('on',on('material'))}
// ---------- workspace strip in the top bar ----------
let wsBar=null;
function wsTabs(){if(!wsBar){wsBar=$('wsh');wsBar.addEventListener('click',e=>{const b=e.target.closest('.ws');if(b)ws(b.dataset.w)})}
 wsBar.replaceChildren(...WS.map(w=>h('button',{class:'ws'+(w.id===wsId?' on':''),'data-w':w.id},use(w.ic),w.t)))}
// ---------- tabs / close / resize ----------
for(const d in DK){const D=DK[d];
 D.tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x){const a=st.act[d];if(a)api.close(a);return}const id=b.dataset.p;
  if(d==='sheet'&&st.act[d]===id)st.min=!st.min;else{st.act[d]=id;st.min=false}render();save();markCustom()});
 let g=null;D.rz.addEventListener('pointerdown',e=>{g={x:e.clientX,y:e.clientY,w:st.w[d]||D.el.getBoundingClientRect().height};D.rz.setPointerCapture(e.pointerId);e.preventDefault()});
 D.rz.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(d==='left')st.w.left=Math.max(200,Math.min(innerWidth*.5,g.w+dx));else if(d==='right')st.w.right=Math.max(240,Math.min(innerWidth*.6,g.w-dx));else if(d==='bottom')st.w.bottom=Math.max(120,Math.min(innerHeight*.6,g.w-dy));else{st.w.sheet=Math.max(150,Math.min(innerHeight*.85,g.w-dy));st.min=false;D.el.classList.remove('min')}vars()});
 const end=()=>{if(g){g=null;save()}};D.rz.addEventListener('pointerup',end);D.rz.addEventListener('pointercancel',end)}
mq.addEventListener?mq.addEventListener('change',render):mq.addListener(render);
// ---------- Panels menu (#edbtn) + Project popover (#pjbtn) ----------
const menu=h('div',{class:'edmenu gl'});
const pop=h('div',{class:'gl'});
{const n=document.querySelector('#projmenu');if(n){n.parentNode.insertBefore(document.createComment('adopt:'+n.id),n);adopted.push(n.id);
 pop.append(h('div',{class:'edmenu',style:'display:block;position:static;background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none'},n))}}
root.append(menu,pop);
function menuTo(m,btn){const r=btn.getBoundingClientRect();m.style.top=(r.bottom+6)+'px';m.style.left=Math.max(8,Math.min(innerWidth-220,r.right-210))+'px';m.classList.add('on')}
function openMenu(){menu.replaceChildren(...P.slice().sort((a,b)=>(a.order||50)-(b.order||50)).map(p=>h('button',{'data-p':p.id},use(p.icon||'box'),p.title,open.has(p.id)?h('b',{},'✓'):null)),h('hr'),h('button',{'data-reset':1},use('undo'),'Reset layout'));menuTo(menu,$('edbtn'))}
$('edbtn').addEventListener('click',e=>{e.stopPropagation();menu.classList.contains('on')?menu.classList.remove('on'):openMenu()});
menu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.reset){open.clear();st.act={};st.min=false;wsId='scene';P.forEach(p=>{if(p.open&&mq.matches)open.add(p.id)});render();save()}else api.toggle(b.dataset.p);menu.classList.remove('on');markCustom()});
$('pjbtn').addEventListener('click',e=>{e.stopPropagation();const on=pop.classList.contains('on');menu.classList.remove('on');pop.classList.toggle('on',!on);if(!on)menuTo(pop,$('pjbtn'))});
addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&e.target.closest('#edbtn')!==$('edbtn')&&!$('edbtn').contains(e.target))menu.classList.remove('on');
 if(!pop.contains(e.target)&&!$('pjbtn').contains(e.target))pop.classList.remove('on')},true);
// ---------- public API ----------
const api=window.EDSH={h,css,use,ico,ws:()=>{},adopt(s){const n=document.querySelector(s);if(!n)return null;n.parentNode.insertBefore(document.createComment('adopt:'+n.id),n);adopted.push(n.id);return n},
 register(p){const i=P.findIndex(x=>x.id===p.id);if(i>=0)P.splice(i,1);P.push(p);if(!st.saved&&p.open&&mq.matches)open.add(p.id);queue();return p},
 open(id){const p=byId(id);if(!p)return;open.add(id);st.act[dockOf(p)]=id;st.min=false;render();save();markCustom()},
 close(id){const p=byId(id);open.delete(id);if(p&&st.act[dockOf(p)]===id)st.act[dockOf(p)]=null;render();save();markCustom()},
 toggle(id){const p=byId(id);if(p&&open.has(id)&&st.act[dockOf(p)]===id&&!(dockOf(p)==='sheet'&&st.min))api.close(id);else api.open(id)},
 isOpen(id){const p=byId(id);return!!p&&open.has(id)&&st.act[dockOf(p)]===id&&!(dockOf(p)==='sheet'&&st.min)},
 dockSize(d,v){if(v!==undefined){st.w[d]=Math.max(120,Math.min(d==='bottom'?innerHeight*.65:innerWidth*.6,v));vars();save()}return st.w[d]},
 // Export: live DOM minus everything the shell generated; adopted static nodes go back to their original place
 cleanHTML(){const c=document.documentElement.cloneNode(true),ed=c.querySelector('#edsh');
  for(const id of adopted){const n=ed.querySelector('#'+id),w=document.createTreeWalker(c,NodeFilter.SHOW_COMMENT);let k;while((k=w.nextNode())){if(k.data==='adopt:'+id){if(n)k.replaceWith(n);break}}}
  ed.replaceChildren();c.querySelectorAll('[data-edsh-host]').forEach(n=>n.replaceChildren());c.querySelectorAll('style[data-edsh]').forEach(s=>s.remove());c.querySelector('body').classList.remove('ed-l');
  c.querySelectorAll('.edmenu.on').forEach(n=>n.classList.remove('on'));return'<!doctype html>\n'+c.outerHTML}};
api.ws=ws;api.getWs=()=>wsId;api.panels=()=>P;api.dockOpen=id=>open.has(id);
// ---------- selection → panels ----------
const _sel=window.select;window.select=function(o){const r=_sel.apply(this,arguments);for(const p of P)if(p.vis&&p.select){try{p.select(sel)}catch(e){console.error(p.id,e)}}return r};
$('idrw').addEventListener('click',()=>{api.toggle('inspector')});
const mb=$('imat');if(mb)mb.addEventListener('click',()=>{api.toggle('material')});
// ---------- 6 Hz panel ticks + undo/redo button state + workspace sync after playing ----------
let lp=false;const hz=()=>{const u=$('hz1'),r=$('hz2'),H=window.hist;if(!u||!r)return;const c=H?H.can():{u:0,r:0};u.classList.toggle('off',!c.u);r.classList.toggle('off',!c.r)};
setInterval(()=>{if(playing){lp=true;return}if(lp){lp=false;render()}hz();for(const p of P)if(p.vis&&p.tick){try{p.tick(sel)}catch(e){console.error(p.id,e)}}},160);
// first paint: apply remembered workspace (or the Scene default)
if(!st.saved){const W=WS[0];for(const k of['l','r','b'])for(const p of W[k])open.add(p)}
render();
})();
