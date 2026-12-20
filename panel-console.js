// PANEL: CONSOLE (R28) — diagnostics: message/error log (msg, window.onerror, console.error), scene stats (objects, draw calls, tris, FPS), physics status, flow validation of all graphs. One place to see why something does not work.
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.kp{display:flex;flex-direction:column;height:100%;margin:-10px -12px -14px}
.kp .ts{display:flex;gap:6px;flex-wrap:wrap;padding:0 0 8px}
.kp .ts span{padding:4px 10px;border-radius:8px;background:var(--pn2);font-size:11px;font-weight:650;color:var(--mut)}
.kp .ts b{color:var(--fg);font-variant-numeric:tabular-nums}
.kp .bar{display:flex;gap:3px;padding:0 0 6px;flex:none}
.kp .bar button{height:26px;padding:0 9px;border-radius:7px;background:var(--pn2);font-size:11px;font-weight:700;color:var(--mut)}
.kp .bar button.on{background:var(--ac);color:var(--acf)}
.kp .lg{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;font:550 11.5px ui-monospace,Menlo,Consolas,monospace;border-top:1px solid var(--ln);padding-top:4px}
.kp .li{display:flex;gap:7px;padding:2px 4px;color:var(--mut);line-height:1.45;word-break:break-word}
.kp .li i{font-style:normal;flex:none;opacity:.7}
.kp .li.err{color:var(--dng)}.kp .li.warn{color:var(--wrn)}.kp .li.in{color:var(--fg)}
.kp .li .m{flex:1;min-width:0;white-space:pre-wrap}`);
const LOG=[];let L,fil='all',fps=0,frames=0,ft=performance.now(),lastT=0;
window.conLog=function(lv,txt){LOG.push({t:performance.now(),lv,txt:String(txt).slice(0,300)});if(LOG.length>250)LOG.shift();paint()};   // engine-core msg() + window.onerror feed this
const _err=console.error.bind(console);console.error=function(...a){conLog('err',a.join(' '));_err(...a)};
const _wrn=console.warn.bind(console);console.warn=function(...a){conLog('warn',a.join(' '));_wrn(...a)};
const tm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0')};
function paint(){if(!L)return;const k=fil==='all'?null:fil;
 L.replaceChildren(...LOG.slice(-120).filter(x=>!k||x.lv===k).reverse().map(x=>h('div',{class:'li '+x.lv},h('i',{},tm(x.t)),h('span',{class:'m'},x.txt))))}
function stats(){frames++;const n=performance.now();if(n-ft>1000){fps=Math.round(frames*1000/(n-ft));frames=0;ft=n;return true}return false}
EDSH.register({id:'console',title:'Console',dock:'bottom',order:20,icon:'ws-con',
 build(el){const lg=h('div',{class:'lg'});L=lg;
  const st=h('div',{class:'ts'});const bar=h('div',{class:'bar'},...[['all','All'],['err','Errors'],['warn','Warnings'],['in','Messages']].map(([k,t2])=>h('button',{class:k===fil?'on':'',onclick:e=>{fil=k;[...bar.children].forEach(b=>b.classList.toggle('on',b===e.currentTarget));paint()}},t2)),h('button',{style:'margin-left:auto',onclick:()=>{LOG.length=0;paint()}},'Clear'));
  el.append(h('div',{class:'kp'},st,bar,lg));
  st._up=()=>{let flows=0,issues=0;for(const k in FLOWS){flows++;issues+=flowValidate(k).length}
   const parts=0;let pk=0;objs.forEach(o=>{if(o.comps.kids)pk+=o.comps.kids.length});
   st.replaceChildren(
   h('span',{},'fps ',h('b',{},fps)),
   h('span',{},'objects ',h('b',{},objs.length+' ('+pk+' parts)')),
   h('span',{},'draw ',h('b',{},(R.info.render?R.info.render.calls:0)+' calls')),
   h('span',{},'tris ',h('b',{},(R.info.render?Math.round(R.info.render.triangles/100)/10:0)+'k')),
   h('span',{},'physics ',h('b',{},RAPIER?(playing?'on':'ready'):'—')),
   h('span',{},'flows ',h('b',{},flows+(issues?' ('+issues+' issues)':''))))};
  st._up();
  setInterval(()=>{if(stats())st._up()},1000);
  conLog('in','Console ready — errors, warnings and HUD messages land here.')},
 show(){paint()},tick(){paint()}});
})();
