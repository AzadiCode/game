// PANEL: ENVIRONMENT (R28) — the environment workspace panel: adopts the static env fields (#envb in index.html — ids are engine contracts, ui-inspector.js binds them) and adds live readouts.
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.ep .live{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.ep .live span{padding:4px 10px;border-radius:8px;background:var(--pn2);font-size:11px;font-weight:650;color:var(--mut)}
.ep .live b{color:var(--fg);font-variant-numeric:tabular-nums}`);
let live,lt='';
const hh=h=>{const m=Math.round(h*60)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
EDSH.register({id:'env',title:'Environment',dock:'right',order:40,icon:'ws-env',
 build(el){const b=EDSH.adopt('#envb');live=h('div',{class:'live'});
  el.append(h('div',{class:'ep'},live,b||h('div',{class:'edempty'},'Env fields missing')));update()},
 show(){update()},
 tick(){update()}});
function update(){const t=hh(ENV.clock||ENV.hour)+' · '+(ENV.dark?'night':'day')+' · dayF '+(ENV.dayF||0).toFixed(2);
 if(t!==lt&&live){lt=t;live.replaceChildren(
  h('span',{},'live ',h('b',{},hh(ENV.clock||ENV.hour))),
  h('span',{},h('b',{},ENV.dark?'🌙 night':'☀ day')),
  h('span',{},'exposure ',h('b',{},ENV.exposure.toFixed(2))))}}
})();
