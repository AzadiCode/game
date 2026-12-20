// PANEL: HIERARCHY (R28) — every object as a tree (composed parts nested), search + tag/type filters, multi-select (shift/ctrl), rename, eye/lock, group/ungroup, focus, duplicate, delete.
// state lives in o.comps.name / hide / lock / tags / kids (saved with the object; hide/lock are editor-only, the game shows everything) | needs: EDSH, objs, sel, mSel, select, focus, playing, composeDetach
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.hp{display:flex;flex-direction:column;height:100%;margin:-10px -12px -14px}
.hp .hs{display:flex;gap:6px;padding:8px 10px 6px;flex:none}.hp .hs input{flex:1;min-width:0;height:32px;border-radius:8px;border:1px solid var(--ln);background:var(--pn2);color:var(--fg);padding:0 10px;font:550 12.5px system-ui;outline:0;-webkit-user-select:text;user-select:text}
.hp .hf{display:flex;gap:3px;padding:0 10px 8px;flex:none}.hp .hf button{flex:1;padding:6px 0;border-radius:7px;font-size:11px;font-weight:700;color:var(--mut);background:var(--pn2)}.hp .hf button.on{background:var(--ac);color:var(--acf)}
.hp .hl{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 6px 6px}
.hp .hb{display:flex;gap:3px;padding:6px 10px;flex:none;border-top:1px solid var(--ln)}.hp .hb button{flex:1;height:30px;border-radius:8px;background:var(--pn2);font-size:11px;font-weight:700;color:var(--mut);display:grid;place-items:center}.hp .hb button:active{background:var(--trk)}.hp .hb .d{color:var(--dng)}
.hr{display:flex;align-items:center;gap:7px;padding:5px 5px 5px 7px;border-radius:9px;font-size:12.5px;font-weight:600;cursor:pointer}.hr:active{background:var(--trk)}.hr.on{background:var(--ac);color:var(--acf)}.hr.msel{box-shadow:inset 0 0 0 1.5px var(--ac);color:var(--fg)}
.hr .hi{width:22px;text-align:center;font-size:15px;flex:none}.hr .hn{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hr .hn small{opacity:.5;font-weight:500;margin-left:6px;font-size:10.5px}
.hr .tg{font-size:9px;padding:1px 5px;border-radius:5px;background:var(--pn3);color:var(--mut);flex:none;max-width:44px;overflow:hidden}
.hr .bg{display:flex;gap:3px;flex:none}.hr .bg i{width:6px;height:6px;border-radius:50%;display:block}
.hr button{width:27px;height:27px;border-radius:7px;display:grid;place-items:center;flex:none;opacity:.7}.hr button .ic{width:15px;height:15px}.hr button.off{opacity:.35}.hr button.lk{color:#ffb347;opacity:1}
.hr.hid .hn,.hr.hid .hi{opacity:.4}
.hp .hc{flex:none;padding:6px 14px;font-size:11px;color:var(--mut);border-top:1px solid var(--ln);display:flex;justify-content:space-between}
.hp .re{height:28px;border-radius:7px;border:1px solid var(--ac);background:var(--pn);color:var(--fg);padding:0 8px;font:650 12px system-ui;outline:0;-webkit-user-select:text;user-select:text}`);
const ICON={tree:'🌲',rock:'🪨',crate:'📦',fire:'🔥',lamp:'💡',zombie:'🧟',worker:'👷',wall:'🧱',tower:'🗼',empty:'📁'},
 EYE='<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',EYEX=EYE+'<path d="M4 4l16 16"/>',
 LOCK='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',UNLK='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 017.4-2"/>';
const nameOf=o=>o.comps.name||(o.type.replace('a:','')+' #'+o.id),svg=p=>'<svg class="ic" viewBox="0 0 24 24">'+p+'</svg>';
const FIL={all:()=>true,units:o=>isUnit(o),props:o=>!isUnit(o)&&!o.comps.light,lights:o=>!!o.comps.light,tagged:o=>!!o.comps.tags};
let q='',f='all',sig='',L,C,S1,selN=0;
const sigOf=()=>f+'|'+q+'|'+(sel?sel.id:0)+'|'+mSel.size+'|'+objs.map(o=>o.id+(o.comps.name||'')+(o.comps.hide?'h':'')+(o.comps.lock?'l':'')+(o.comps.tags?o.comps.tags.join(''):'')+(o.comps.kids?o.comps.kids.length:'')).join(',');
function row(o,depth){const t=teamOf(o),dot=t==='enemy'?'#ff5a5a':t==='survivor'?'#5ccf54':null,ms=mSel.size>1&&mSel.has(o);
 return h('div',{class:'hr'+(o===sel?' on':'')+(ms?' msel':'')+(o.comps.hide?' hid':''),'data-id':o.id,style:'padding-left:'+(7+depth*14)+'px'},
  h('span',{class:'hi'},ICON[o.type]||(o.type==='empty'?'📁':o.type[0]==='a'?'🧍':'◻️')),
  h('span',{class:'hn'},nameOf(o),o.comps.name?h('small',{},o.type.replace('a:','')+(o.comps.kids?' ·'+o.comps.kids.length:'')):null),
  o.comps.tags&&o.comps.tags.length?h('span',{class:'tg',title:o.comps.tags.join(', ')},o.comps.tags[0]):null,
  h('span',{class:'bg'},dot?h('i',{style:'background:'+dot,title:t}):null,o.comps.light?h('i',{style:'background:#ffd27a',title:'light'}):null,o.comps.mats?h('i',{style:'background:#b58cff',title:'custom material'}):null,o.comps.flow?h('i',{style:'background:#5b9dff',title:'flow'}):null),
  h('button',{'data-a':'eye',class:o.comps.hide?'off':'',title:'Show / hide',html:svg(o.comps.hide?EYEX:EYE)}),h('button',{'data-a':'lock',class:o.comps.lock?'lk':'off',title:'Lock',html:svg(o.comps.lock?LOCK:UNLK)}))}
function draw(){const s=sigOf();if(s===sig||!L)return;sig=s;const k=q.toLowerCase();
 L.replaceChildren(...objs.filter(o=>FIL[f](o)&&(!k||nameOf(o).toLowerCase().includes(k)||o.type.toLowerCase().includes(k)||(o.comps.tags||[]).join(' ').toLowerCase().includes(k))).map(o=>row(o,0)));
 if(!objs.length||!L.children.length)L.append(h('div',{class:'edempty'},objs.length?'No match':'Scene is empty — open Assets to place something'));
 S1.textContent=objs.length+' objects';
 if(mSel.size>1)S1.textContent=mSel.size+' selected';selN=mSel.size;
 const on=L.querySelector('.on');if(on&&sel)on.scrollIntoView({block:'nearest'})}
function act(a,o){if(a==='eye'){if(o.comps.hide)delete o.comps.hide;else o.comps.hide=1;o.mesh.visible=!o.comps.hide}
 else if(a==='lock'){if(o.comps.lock)delete o.comps.lock;else o.comps.lock=1}
 else if(a==='grp'){const list=mSel.size>1?[...mSel]:[sel].filter(Boolean);if(!list.length||list.length<2)return msg('Select 2+ objects (shift+tap), then Group');
   let p=null;hist&&hist.cmd('Group',()=>{const cx=list.reduce((s,x)=>s+x.x,0)/list.length,cz=list.reduce((s,x)=>s+x.z,0)/list.length;
    p=make('empty',+cx.toFixed(2),+cz.toFixed(2),0,1);list.forEach(o=>composeAttach(p,o))});
   mSel.clear();if(p)select(p);msg('Grouped '+list.length+' — parts stay editable in Compose')}
 else if(a==='ungrp'){if(!sel)return;let n=0;hist&&hist.cmd('Ungroup',()=>{n=composeUngroup(sel)});msg(n+' parts detached')}
 sig='';draw()}
EDSH.register({id:'hier',title:'Hierarchy',dock:'left',order:10,open:true,icon:'ws-scene',
 build(el){const inp=h('input',{placeholder:'Search objects, tags…',type:'search',oninput:e=>{q=e.target.value;draw()}});
  L=h('div',{class:'hl',onclick:e=>{const r=e.target.closest('.hr');if(!r)return;const o=objs.find(x=>x.id==r.dataset.id);if(!o)return;const a=e.target.closest('[data-a]');
   if(a){act(a.dataset.a,o);return}
   if(e.shiftKey||e.ctrlKey||e.metaKey){if(mSel.has(o))mSel.delete(o);else mSel.add(o);select(o)}
   else{mSel.clear();select(o)}
   sig='';draw()},
   ondblclick:e=>{const r=e.target.closest('.hr');if(r&&!e.target.closest('[data-a]')){const o=objs.find(x=>x.id==r.dataset.id);if(o){select(o);focus();rn(o)}}}});
  function rn(o){const rows=L.querySelectorAll('.hr');const r=[...rows].find(x=>+x.dataset.id===o.id);if(!r)return;const n=r.querySelector('.hn');const i=h('input',{class:'re',value:o.comps.name||''});n.replaceWith(i);i.focus();i.select();
   const done=()=>{const v=i.value.trim();i.replaceWith(n);if(v&&v!==(o.comps.name||'')){hist&&hist.begin([o]);if(v)o.comps.name=v;else delete o.comps.name;hist&&hist.done('Rename');sig='';draw()}};
   i.onblur=done;i.onkeydown=e=>{if(e.key==='Enter')done();if(e.key==='Escape'){i.value=o.comps.name||'';done()}};i.addEventListener('pointerdown',e=>e.stopPropagation())}
  S1=h('span',{});C=h('div',{class:'hf'},...['all','units','props','lights','tagged'].map(k=>h('button',{class:k===f?'on':'','data-f':k,onclick:()=>{f=k;[...C.children].forEach(b=>b.classList.toggle('on',b.dataset.f===k));sig='';draw()}},k[0].toUpperCase()+k.slice(1))));
  const bar=h('div',{class:'hb'},
   h('button',{title:'Group selection',onclick:()=>act('grp')},'Group'),
   h('button',{title:'Ungroup selected object',onclick:()=>act('ungrp')},'Ungroup'),
   h('button',{title:'Duplicate selection',onclick:()=>edDuplicate()},'Dup'),
   h('button',{title:'Focus selection',onclick:()=>focus()},'Focus'),
   h('button',{class:'d',title:'Delete selection',onclick:()=>edDelete()},'Del'));
  el.append(h('div',{class:'hp'},h('div',{class:'hs'},inp),C,L,bar,h('div',{class:'hc'},S1,h('span',{},'shift+tap = multi · 2×tap = focus'))))},
 show(){sig='';draw()},select(){draw()},tick(){if(mSel.size!==selN){sig=''}draw()}});
// hide flag is editor-only: enforce it while editing, show everything while playing (works even with the panel closed)
let wp=false;setInterval(()=>{if(playing){if(!wp){wp=true;objs.forEach(o=>{if(!o.dead)o.mesh.visible=true})}return}wp=false;for(const o of objs){const v=!o.comps.hide;if(o.mesh.visible!==v)o.mesh.visible=v}},200);
})();
