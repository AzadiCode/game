// PANEL: COMPOSE (R28) — the composition workspace for the selected object: attach/detach parts, add parts from assets, create/position sockets, attach objects to sockets, edit local part transforms, save the whole composition as a reusable prefab.
// The gizmo edits whatever is focused here (part or socket) — see world-compose.js (csel) + editor-gizmo.js. | needs: EDSH, sel, composeAttach/Detach, composeAddSocket/DelSocket, cselSet/clear, hist
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.cp{display:flex;flex-direction:column;gap:4px}
.cp .st{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);font-weight:750;margin:10px 0 5px;border-top:1px solid var(--ln);padding-top:9px}
.cp .st:first-child{margin-top:0;border-top:0;padding-top:0}
.cp .hint{font-size:11px;color:var(--mut);line-height:1.5;margin:3px 0}
.cp .ro{display:flex;align-items:center;gap:6px;padding:6px 7px;border-radius:9px;background:var(--pn2);font-size:12px;font-weight:600}
.cp .ro.on{box-shadow:inset 0 0 0 1.5px var(--ac)}
.cp .ro .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cp .ro small{color:var(--mut);font-weight:500;font-size:10.5px}
.cp .ro button{height:26px;min-width:26px;padding:0 6px;border-radius:7px;background:var(--pn3);color:var(--mut);font-size:11px;font-weight:700;flex:none}
.cp .ro button:active{background:var(--trk)}.cp .ro button.ac{color:var(--fg)}
.cp .ro.sock button.g{color:var(--ok)}
.cp .ro.dz{border:1.5px dashed var(--ac);justify-content:center;color:var(--ac);background:none;font-weight:700}
.cp .ro.dz:active{background:var(--pn2)}
.cp .xr{display:grid;grid-template-columns:14px repeat(3,1fr);gap:4px;align-items:center;margin:4px 0 0 4px}
.cp .xr b{font-size:9px;text-align:center;font-weight:800}.cp .xr .x{color:#f0464a}.cp .xr .y{color:#5ccf54}.cp .xr .z{color:#3d8bff}
.cp .xr input{width:100%;min-width:0;height:26px;padding:0 2px;text-align:center;border-radius:6px;border:1px solid var(--ln);background:var(--pn);color:var(--fg);font:600 11.5px system-ui;-moz-appearance:textfield;outline:0;-webkit-user-select:text;user-select:text}
.cp .xr input::-webkit-outer-spin-button,.cp .xr input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.cp .tx{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:5px;margin-top:2px}
.cp .tx button{height:30px;border-radius:8px;background:var(--pn2);font-size:11px;font-weight:700;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 6px}
.cp .tx button.pf{background:var(--ac);color:var(--acf)}
.cp .pick{margin:0 2px 6px;padding:9px;border:1.5px dashed var(--ac);border-radius:10px;color:var(--ac);font-size:12px;font-weight:700;text-align:center;animation:pulse 1.2s infinite}
@keyframes pulse{50%{opacity:.55}}`);
let R,sig='';
function draw(){if(!R)return;const o=sel;
 if(!o){R.replaceChildren(h('div',{class:'edempty'},'Select an object to compose it.',h('br'),'Import a character and a weapon, attach the weapon to a hand socket, save as prefab — all here.'));sig='';return}
 const s=[o.id,(o.comps.kids||[]).length,Object.keys(o.comps.sock||{}).join(),(o.comps.kids||[]).map(k=>k.n+JSON.stringify(k.p)+JSON.stringify(k.r)+(k.sk?Object.keys(k.sk).join():'')).join('|'),window.csel?window.csel.ki+'/'+(window.csel.sk||''):'-',window.composePick||''].join('¶');
 if(s===sig)return;sig=s;
 R.replaceChildren();
 R.append(h('div',{class:'st'},'Parts — '+(o.comps.kids||[]).length),
  h('div',{class:'hint'},'Parts follow the parent and stay individually editable: select a part and use the gizmo (Move / Rotate).'));
 (o.comps.kids||[]).forEach((k,i)=>{const c=window.csel&&window.csel.ki===i&&!window.csel.sk;
  const ro=h('div',{class:'ro'+(c?' on':'')},
   h('span',{class:'nm',title:k.t},k.n||k.t,h('small',{},' '+k.t.replace('a:',''))),
   h('button',{title:'Focus part with the gizmo',class:c?'ac':'',onclick:()=>{cselSet(i);draw()}},'◎'),
   h('button',{title:'Detach as its own object',onclick:()=>{let n=null;hist.cmd('Detach part',()=>{n=composeDetach(o,i)});cselClear();if(n)select(n);draw()}},'⤴'),
   h('button',{title:'Remove part',style:'color:var(--dng)',onclick:()=>{if(!confirm('Remove part "'+(k.n||k.t)+'"?'))return;hist.begin([o]);o.comps.kids.splice(i,1);composeBuild(o);if(!o.comps.kids.length)delete o.comps.kids;apply(o);cselClear();hist.done('Remove part');draw()}},'✕'));
  R.append(ro);
  if(c){const kp=(i2,v)=>{k.p[i2]=+v.toFixed(3);apply(o)},kr=(i2,v)=>{k.r=(k.r||[0,0,0]);k.r[i2]=+v.toFixed(2);apply(o)},ks=(i2,v)=>{k.s=(k.s||[1,1,1]);k.s[i2]=+v.toFixed(3);apply(o)};
   const P=k.p||[0,0,0],Rt=k.r||[0,0,0],Sc=k.s||[1,1,1];
   R.append(h('div',{class:'xr'},h('b',{class:'x'},'X'),h('b',{class:'y'},'Y'),h('b',{class:'z'},'Z'),
    ...[0,1,2].map(j=>h('input',{type:'number',step:.1,value:+P[j].toFixed(3),onchange:e=>{const v=parseFloat(e.target.value);if(isFinite(v)){hist.begin([o]);kp(j,v);hist.done('Move part');sig='';draw()}}})),
    h('b',{class:'x'},'rX'),h('b',{class:'y'},'rY'),h('b',{class:'z'},'rZ'),
    ...[0,1,2].map(j=>h('input',{type:'number',step:5,value:+Rt[j].toFixed(1),onchange:e=>{const v=parseFloat(e.target.value);if(isFinite(v)){hist.begin([o]);kr(j,v);hist.done('Rotate part');sig='';draw()}}})),
    h('b',{class:'x'},'sX'),h('b',{class:'y'},'sY'),h('b',{class:'z'},'sZ'),
    ...[0,1,2].map(j=>h('input',{type:'number',step:.05,value:+Sc[j].toFixed(3),onchange:e=>{const v=parseFloat(e.target.value);if(isFinite(v)&&v>0){hist.begin([o]);ks(j,v);hist.done('Scale part');sig='';draw()}}}))));
   (Object.keys(k.sk||{})).forEach(nm2=>R.append(sockRow(o,i,nm2)))}});
 R.append(h('div',{class:'ro dz',onclick:()=>{window.composePick='attach';msg('Tap an object in the world to attach it to '+(o.comps.name||o.type));draw()}},'+ Attach an object…'),
  h('div',{class:'ro dz',onclick:()=>{const sel2=h('select',{style:'flex:1;height:28px'},...Object.keys(assets).map(n=>h('option',{value:n},n)),...Object.keys(DEFS).map(n=>h('option',{value:'d:'+n},DEFS[n].name)),h('option',{value:'tree'},'tree'),h('option',{value:'rock'},'rock'),h('option',{value:'crate'},'crate'));
   const pop=h('div',{class:'ro'},sel2,h('button',{onclick:()=>{const v=sel2.value,t=v[0]==='d'?v.slice(2):v;
    hist.begin([o]);const m=make(t,o.x,o.z,0,1);composeAttach(o,m);if(!o.comps.kids)o.comps.kids=[];hist.done('Add part');draw()}},'Add'));
   R.append(pop);pop.scrollIntoView()}},'+ Add part from asset…'));
 R.append(h('div',{class:'st'},'Sockets — attachment points'),
  h('div',{class:'hint'},'A socket is a named point (hand, back, head…) other objects snap to.'));
 const psocks=Object.keys(o.comps.sock||{});
 psocks.forEach(nm2=>R.append(sockRow(o,-1,nm2)));
 R.append(h('div',{class:'ro dz',onclick:()=>{hist.begin([o]);const nm2=composeAddSocket(o,-1,prompt('Socket name (e.g. hand_r)','s'+(psocks.length+1)));hist.done('Add socket');cselSet(-1,nm2);draw()}},'+ Socket on parent'));
 if(window.composePick)R.append(h('div',{class:'pick'},'Pick an object in the world… (tap empty ground to cancel)'));
 R.append(h('div',{class:'st'},'Reuse'),
  h('div',{class:'tx'},
   h('button',{class:'pf',title:'Save the whole composition as a reusable prefab',onclick:()=>{const b=$('ipf');if(b)b.click()}},'★ Prefab'),
   h('button',{title:'Detach every part back into independent objects',onclick:()=>{let n=0;hist.cmd('Ungroup',()=>{n=composeUngroup(o)});if(o.type==='empty'&&!n)cselClear();draw();msg(n+' parts detached')}},'Explode'),
   h('button',{title:'Open Capabilities',onclick:()=>{EDSH.open('traits')}},'Caps')))}
function sockRow(o,ki,nm2){const S0=ki<0?o.comps.sock[nm2]:(o.comps.kids[ki].sk||{})[nm2];const on=window.csel&&window.csel.ki===ki&&window.csel.sk===nm2;
 return h('div',{class:'ro sock'+(on?' on':''),style:'margin-left:'+(ki<0?0:14)+'px'},
  h('span',{class:'nm'},'◆ '+nm2,h('small',{},' @ '+S0.p.map(v=>+v.toFixed(1)).join(','))),
  h('button',{class:on?'ac':'',title:'Focus socket with the gizmo',onclick:()=>{cselSet(ki,nm2);draw()}},'◎'),
  h('button',{class:'g',title:'Attach an object to this socket',onclick:()=>{cselSet(ki,nm2);window.composePick='sock';msg('Tap an object in the world to attach it to '+nm2);draw()}},'+'),
  h('button',{title:'Delete socket',style:'color:var(--dng)',onclick:()=>{hist.begin([o]);composeDelSocket(o,ki,nm2);if(window.csel&&window.csel.sk===nm2)cselClear();hist.done('Delete socket');draw()}},'✕'))}
EDSH.register({id:'compose',title:'Compose',dock:'right',order:25,icon:'ws-comp',
 build(el){R=h('div',{class:'cp'});el.append(R);draw()},
 show(){composeVisSet(sel);sig='';draw()},hide(){composeVisSet(null);cselClear()},
 select(o){if(R){if(window.csel)cselClear();composeVisSet(o);sig='';draw()}},
 tick(){if(EDSH.isOpen('compose')&&sel)composeTick(sel);if(R)draw()}});
})();
