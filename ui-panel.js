// UI LAYER v2 (R28): control bindings only — segmented controls, steppers, slider readouts, tool hint chip, status expand, selection refresh.
// The workspace shell (docks, tabs, workspaces) is editor-shell.js. Engine code still reads/writes the same element ids; we wrap select/lightUI/envUI to refresh after they run.
(function(){
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],B=document.body;
if(PLAY_ONLY)B.classList.add('play-only');
// ---------- segmented controls bound to hidden <select>s ----------
const segs=qa('.seg[data-for]');
function syncSeg(g){const v=$(g.dataset.for).value;g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))}
segs.forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=$(g.dataset.for);s.value=b.dataset.v;s.dispatchEvent(new Event('change',{bubbles:true}));sync()}));
// ---------- number steppers ----------
qa('[data-st]').forEach(b=>b.addEventListener('click',()=>{const i=$(b.dataset.for),st=+i.step||1,mn=i.min===''?-Infinity:+i.min;i.value=Math.max(mn,+((+i.value||0)+(+b.dataset.st)*st).toFixed(2));i.dispatchEvent(new Event('input',{bubbles:true}))}));
// ---------- slider fill + value readouts ----------
const FMT={irot:v=>Math.round(v)+'°',isc:v=>'×'+(+v).toFixed(2),lint:v=>(+v).toFixed(2),lrng:v=>(+v).toFixed(1)+' m',lfl:v=>Math.round(v*100)+'%',eexp:v=>(+v).toFixed(2)};
const ranges=qa('input[type=range]');
function fill(r){const mn=+r.min,mx=+r.max;r.style.setProperty('--p',((+r.value-mn)/(mx-mn)*100)+'%');const o=q('[data-v="'+r.id+'"]');if(o&&FMT[r.id])o.textContent=FMT[r.id](r.value)}
ranges.forEach(r=>r.addEventListener('input',()=>fill(r)));
function sync(){segs.forEach(syncSeg);ranges.forEach(fill);$('bx').style.display=$('brole').value==='none'?'none':'block'}
// ---------- wrap engine functions so the UI refreshes after programmatic changes ----------
const _sel=window.select,_lu=window.lightUI,_eu=window.envUI;
window.select=function(o){const r=_sel.apply(this,arguments);sync();return r};
window.lightUI=function(){const r=_lu.apply(this,arguments);sync();return r};
window.envUI=function(){const r=_eu.apply(this,arguments);sync();return r};
// ---------- status pill ----------
$('msg').addEventListener('click',()=>$('msg').classList.toggle('open'));
// ---------- tool hint chip + state classes (cheap poll: tool/playing change from several files) ----------
const NAMES={tree:'Tree',rock:'Rock',crate:'Crate',fire:'Fire',lamp:'Lamp',zombie:'Zombie',worker:'Worker',wall_stone:'Stone wall — drag to draw',wall_wood:'Wood palisade — drag to draw',wall_metal:'Metal barrier — drag to draw',tower_stone:'Stone tower',tower_wood:'Wood tower',empty:'Group (invisible container)'};
let lastTool=null,lastPlay=null;
function hintText(){if(playing||tool==='select'||tool==='cam')return'';if(tool==='del')return'Delete — tap an object';if(tool==='asset'){const o=$('asel').selectedOptions[0];return o?o.text.replace(/ \(\d+ clips\)/,''):'Model'}if(tool==='prefab')return $('psel').value||'Prefab';return NAMES[tool]||tool}
function tick(){
 if(playing!==lastPlay){lastPlay=playing;B.classList.toggle('playing',playing)}
 if(tool!==lastTool||tool==='asset'||tool==='prefab'){lastTool=tool;const t=hintText(),h=$('hint');$('ht').textContent=t;h.classList.toggle('show',!!t);
  qa('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tool))}   // keep every tool button in step even when tool is set from code (GLB import)
}
setInterval(tick,150);tick();sync();
})();
