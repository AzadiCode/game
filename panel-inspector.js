// PANEL: INSPECTOR (R28) — context-aware: nothing selected → scene summary + quick actions; object selected → identity (name, tags), structure (parts/sockets), capabilities, materials, actions, and the details drawer (Transform/Physics/Brain/Light — adopted from index.html, ids are engine contracts).
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`#edsh #drawer{display:block;position:static;width:auto;animation:none;border:0;box-shadow:none;background:none;border-radius:0;-webkit-backdrop-filter:none;backdrop-filter:none;overflow:visible}
#edsh #drawer #ih{display:none}#edsh #drawer .sh-b{max-height:none;overflow:visible;padding:0}
#edsh #drawer .xr input{height:30px;font-size:12.5px}#edsh #drawer .xr>button{height:30px}
#edsh #drawer .acc>summary{font-size:10.5px;padding:11px 1px}
#edsh #drawer .f{margin:0 0 10px}#edsh #drawer .l{font-size:11px}
#edsh #drawer .seg button{padding:7px 2px;font-size:11px}#edsh #drawer select{font-size:12px}
.ip{margin:-2px 0 10px}.ip .nm{width:100%;height:36px;border-radius:9px;border:1px solid var(--ln);background:var(--pn2);color:var(--fg);padding:0 11px;font:700 14px system-ui;outline:0;-webkit-user-select:text;user-select:text}
.ip .nm:focus{border-color:var(--ac)}
.ip .mt{display:flex;align-items:center;gap:5px;margin:7px 0;font-size:10.5px;color:var(--mut);font-weight:650;flex-wrap:wrap}.ip .mt span{padding:2px 8px;border-radius:6px;background:var(--pn2)}
.ip .st{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);font-weight:750;margin:12px 0 5px;border-top:1px solid var(--ln);padding-top:10px}
.ip .tags{display:flex;flex-wrap:wrap;gap:5px}
.ip .tags .tg{display:flex;align-items:center;gap:4px;padding:3px 5px 3px 9px;border-radius:7px;background:var(--pn3);font-size:11px;font-weight:700}
.ip .tags .tg button{width:16px;height:16px;border-radius:5px;color:var(--mut);display:grid;place-items:center;font-size:11px}.ip .tags .tg button:active{background:var(--trk)}
.ip .tags .add{padding:3px 9px;border-radius:7px;border:1px dashed var(--ln);color:var(--mut);font-size:11px;font-weight:700}
.ip .kv{display:flex;align-items:center;gap:8px;padding:5px 0;font-size:12px}
.ip .kv b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:650}
.ip .kv small{color:var(--mut);font-size:11px}
.ip .go{padding:5px 11px;border-radius:8px;background:var(--pn2);font-size:11.5px;font-weight:700;color:var(--fg)}.ip .go:active{background:var(--trk)}
.ip .ac{display:flex;gap:4px;margin-top:8px}.ip .ac button{flex:1;height:34px;border-radius:9px;background:var(--pn2);display:grid;place-items:center;color:var(--fg)}.ip .ac button .ic{width:16px;height:16px}.ip .ac button:active{transform:scale(.93)}
.ip .ac button.on{background:var(--ac);color:var(--acf)}.ip .ac button.dng{color:var(--dng)}
.ip .sw2{display:flex;gap:5px;flex-wrap:wrap;margin:4px 0}.ip .sw2 button{width:28px;height:28px;border-radius:50%;border:1.5px solid var(--ln);box-shadow:inset 0 0 0 2px rgba(0,0,0,.25)}
.ip .ms{padding:8px 10px;border-radius:10px;background:var(--pn2);font-size:12px;font-weight:650;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ip .ms button{padding:4px 9px;border-radius:7px;background:var(--pn3);font-size:11px;font-weight:700;color:var(--fg)}
.ip .qk{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;justify-content:center}.ip .qk button{padding:7px 11px;border-radius:9px;background:var(--pn2);font-size:12px;font-weight:700;color:var(--fg)}.ip .qk button:active{background:var(--trk)}
.ip .cap{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
.ip .cap b{display:flex;align-items:center;gap:5px;padding:4px 10px;border-radius:8px;background:var(--pn2);font-size:11.5px;font-weight:700;cursor:pointer}`);
const svg=p=>'<svg class="ic" viewBox="0 0 24 24">'+p+'</svg>',EYE='<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',LOCK='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>';
let nm,mt,tagBox,strB,capB,sw,empty,wrap,msB,msig='',tsig='',cs='';
const click=id=>()=>{const b=$(id);if(b)b.click()};
function tags(o){tsig=tagsOf(o).join(',');tagBox.replaceChildren(...tagsOf(o).map(t=>h('span',{class:'tg'},t,h('button',{title:'Remove tag',onclick:()=>{if(!sel)return;hist&&hist.begin([sel]);setTags(sel,tagsOf(sel).filter(x=>x!==t));hist&&hist.done('Untag');tags(sel)}},'✕'))),
 h('button',{class:'add',onclick:()=>{if(!sel)return;const t=(prompt('New tag (e.g. Resource, Enemy, Weapon)')||'').trim();if(!t)return;hist&&hist.begin([sel]);setTags(sel,[...tagsOf(sel),t]);hist&&hist.done('Tag');tags(sel)}},'+ tag'))}
function caps(o){cs=TRAIT_ORDER.filter(id=>traitHas(o,id)).join();
 capB.replaceChildren(...(cs?cs.split(',').map(id=>h('b',{title:TRAITS[id].desc,onclick:()=>EDSH.open('traits')},TRAITS[id].icon+' '+TRAITS[id].label)):[h('small',{style:'color:var(--mut);font-size:11.5px'},'none')]),
 h('button',{class:'go',onclick:()=>EDSH.open('traits')},'Edit'))}
function fill(o){wrap.style.display=o?'block':'none';empty.style.display=o?'none':'grid';if(msB)msB.style.display=(!o&&mSel.size>1)?'flex':'none';if(!o)return;
 if(document.activeElement!==nm)nm.value=o.comps.name||'';nm.placeholder=o.type.replace('a:','')+' #'+o.id;
 mt.replaceChildren(...[h('span',{},o.type.replace('a:','')),h('span',{},'id '+o.id),teamOf(o)!=='none'?h('span',{},teamOf(o)):null,o.comps.flow?h('span',{title:'behaviour graph',style:'color:var(--ac)'},'⎔ '+o.comps.flow.id):null].filter(Boolean));
 tags(o);caps(o);mats(o,true);
 const nk=(o.comps.kids||[]).length,ns=Object.keys(o.comps.sock||{}).length+((o.comps.kids||[]).reduce((s,k)=>s+Object.keys(k.sk||{}).length,0));
 strB.replaceChildren(h('div',{class:'kv'},h('b',{},nk+' part'+(nk===1?'':'s')+(o.type==='empty'?' (group)':'')),h('small',{},ns+' socket'+(ns===1?'':'s')),nk||ns?h('button',{class:'go',onclick:()=>EDSH.open('compose')},'Compose'):null),
 h('div',{class:'kv'},h('small',{style:'flex:1'},nk?'parts stay individually editable · detach anytime':'attach parts and sockets in the Compose workspace')))}
function mats(o,force){if(!o)return;const ss=typeof matSlots==='function'?matSlots(o):[];const s=ss.map((x,i)=>i+x.name+matGet(o,i).c).join('|')+(o.comps.mats?JSON.stringify(Object.keys(o.comps.mats)):'');if(!force&&s===msig)return;msig=s;
 sw.replaceChildren(...ss.slice(0,14).map((x,i)=>h('button',{title:x.name,style:'background:'+matGet(o,i).c,onclick:()=>{EDSH.open('material');if(window.matPanelSlot)matPanelSlot(i)}})));if(!ss.length)sw.append(h('small',{style:'color:var(--mut)'},'No editable material'))}
const act=(t,p,id,c)=>h('button',{title:t,class:c||'',html:svg(p),onclick:click(id)});
EDSH.register({id:'inspector',title:'Inspector',dock:'right',order:10,open:true,icon:'ws-object',
 build(el){const dr=EDSH.adopt('#drawer');
  nm=h('input',{class:'nm',placeholder:'Name',oninput:e=>{if(!sel)return;const v=e.target.value.trim();if(v)sel.comps.name=v;else delete sel.comps.name;const t=$('iname');if(t)t.textContent=v||sel.type.replace('a:','')+' #'+sel.id}});
  mt=h('div',{class:'mt'});tagBox=h('div',{class:'tags'});capB=h('div',{class:'cap'});strB=h('div',{});sw=h('div',{class:'sw2'});
  const ev=act('Show / hide',EYE),lk=act('Lock (cannot be picked)',LOCK);
  ev.onclick=()=>{if(!sel)return;if(sel.comps.hide)delete sel.comps.hide;else sel.comps.hide=1;sel.mesh.visible=!sel.comps.hide;ev.classList.toggle('on',!sel.comps.hide)};
  lk.onclick=()=>{if(!sel)return;if(sel.comps.lock)delete sel.comps.lock;else sel.comps.lock=1;lk.classList.toggle('on',!!sel.comps.lock)};
  const del=h('button',{class:'dng',title:'Delete',html:svg('<path d="M4 7h16M9.5 11v6M14.5 11v6M6 7l.8 12.2a1 1 0 001 .8h8.4a1 1 0 001-.8L18 7M9 7V4.5h6V7"/>'),onclick:()=>edDelete()});
  wrap=h('div',{class:'ip'},nm,mt,
   h('div',{class:'st'},'Identity · Tags'),tagBox,
   h('div',{class:'st'},'Structure'),strB,
   h('div',{class:'st'},'Capabilities'),capB,
   h('div',{class:'st'},'Appearance'),h('div',{class:'kv'},h('b',{},'Materials'),h('button',{class:'go',onclick:()=>EDSH.open('material')},'Material')),sw,
   h('div',{class:'ac'},ev,lk,act('Duplicate','<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6A1.5 1.5 0 0014 4.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5"/>','idup'),act('Focus','<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>','ifoc'),act('Save as prefab','<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>','ipf'),del));
  msB=h('div',{class:'ms',style:'display:none'},h('b',{},''),h('button',{title:'Attach every selected object to the current selection',onclick:()=>{const list=[...mSel].filter(x=>x!==sel);if(!sel||!list.length)return;hist.begin([...list,sel]);list.forEach(o=>composeAttach(sel,o));hist.done('Attach parts');mSel.clear();msg(list.length+' attached')}},'Attach all→sel'),h('button',{onclick:()=>edDelete()},'Delete all'),h('button',{onclick:()=>{mSel.clear();msg('Multi-selection cleared')}},'Clear'));
  empty=h('div',{class:'edempty'},'Nothing selected.',h('br'),'Tap an object in the world or in Hierarchy.',h('br'),h('br'),'Quick place:',h('div',{class:'qk'},
   ...['tree','rock','fire','zombie','worker'].map(t=>h('button',{'data-t':t},'+'+(t[0].toUpperCase()+t.slice(1)))),
   h('button',{onclick:()=>EDSH.open('assets')},'Assets…')));
  el.append(empty,msB,wrap);if(dr){dr.style.display='';el.append(dr)}fill(sel)},
 select(o){if(!wrap)return;fill(o);const d=$('drawer');if(d)d.style.display=o?'block':'none'},
 show(){if(wrap){fill(sel);if(sel){const ev=wrap.querySelector('.ac button[title="Show / hide"]'),lk=wrap.querySelector('.ac button[title^="Lock"]');ev.classList.toggle('on',!sel.comps.hide);lk.classList.toggle('on',!!sel.comps.lock)}}},
 tick(o){if(!wrap)return;if(!o&&mSel.size>1&&msB.style.display==='none'){msB.style.display='flex';msB.firstChild.textContent=mSel.size+' selected'}
  if(o){if(msB.style.display==='flex'&&mSel.size<2)msB.style.display='none';
   if(tagsOf(o).join(',')!==tsig)tags(o);const c=TRAIT_ORDER.filter(id=>traitHas(o,id)).join();if(c!==cs)caps(o);mats(o)}}});
})();
