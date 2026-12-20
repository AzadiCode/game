// PANEL: ASSETS (R28) — asset browser: imported GLB models (with live 3D thumbnails), built-in characters, buildable objects (DEFS + legacy types) and saved prefabs.
// Click a card = arm its placement tool · double-click = place one at the camera focus · Import button / drag-drop a .glb anywhere | needs: EDSH, assets, DEFS, prefabs, register, make, hist
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.ap{display:flex;flex-direction:column;height:100%;margin:-10px -12px -14px}
.ap .hs{display:flex;gap:6px;padding:8px 10px 6px;flex:none}.ap .hs input{flex:1;min-width:0;height:32px;border-radius:8px;border:1px solid var(--ln);background:var(--pn2);color:var(--fg);padding:0 10px;font:550 12.5px system-ui;outline:0;-webkit-user-select:text;user-select:text}
.ap .imp{flex:none;height:32px;padding:0 12px;border-radius:8px;background:var(--ac);color:var(--acf);font-weight:750;font-size:12px}
.ap .bd{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 10px 10px}
.ap h6{margin:12px 2px 7px;font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);font-weight:750;display:flex;align-items:center;gap:6px}
.ap h6 small{font-weight:500;text-transform:none;letter-spacing:0;flex:1}
.ap .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:7px}
.ap .cd{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px 4px 8px;border-radius:11px;background:var(--pn2);border:1px solid transparent;font-size:10.5px;font-weight:650;color:var(--mut);text-align:center}
.ap .cd canvas{width:100%;aspect-ratio:1;border-radius:8px;background:rgba(0,0,0,.25)}
.ap .cd span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 3px}
.ap .cd.on{border-color:var(--ac);color:var(--fg)}
.ap .cd:active{transform:scale(.94)}
.ap .cd .x{position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:6px;background:var(--pn3);color:var(--mut);font-size:11px;display:grid;place-items:center}
.ap .cd .ct{position:absolute;bottom:24px;left:6px;font-size:9px;padding:1px 5px;border-radius:5px;background:rgba(0,0,0,.55);color:#cfd6e2}
.ap .pf{display:flex;flex-direction:column;gap:3px}
.ap .pf button{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;background:var(--pn2);font-size:12px;font-weight:650;color:var(--fg);text-align:left}
.ap .pf button small{margin-left:auto;color:var(--mut);font-weight:500}
.ap .pf button:active{background:var(--trk)}
.ap .drop{margin:0 2px;padding:14px;border:1.5px dashed var(--ln);border-radius:11px;color:var(--mut);font-size:11.5px;text-align:center;line-height:1.5}`);
const THUMBS=new Map();let TR=null,TS=null,TC=null;
function thumbR(){if(TR)return{TR,TS,TC};
 TR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.setSize(120,120);TR.setPixelRatio(1);TR.outputEncoding=THREE.sRGBEncoding;TR.toneMapping=THREE.ACESFilmicToneMapping;TR.toneMappingExposure=1.05;
 TS=new THREE.Scene();TC=new THREE.PerspectiveCamera(35,1,.01,60);
 const d=new THREE.DirectionalLight(0xffffff,1.15);d.position.set(1.4,2.2,1.6);TS.add(d);TS.add(new THREE.HemisphereLight(0xbfd4ff,0x3a352c,.85));
 return{TR,TS,TC}}
function thumb(key,mesh){if(THUMBS.has(key))return THUMBS.get(key);
 const{TR:R,TS:S,TC:C}=thumbR();
 mesh.rotation.set(0,.65,0);S.add(mesh);
 const b=new THREE.Box3().setFromObject(mesh),c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3()),r=Math.max(sz.x,sz.y,sz.z)*.5||1;
 C.position.set(c.x+r*1.9,c.y+r*1.35,c.z+r*2.1);C.lookAt(c);
 R.render(S,C);const url=R.domElement.toDataURL();S.remove(mesh);
 mesh.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material.dispose)m.material.dispose()}});
 THUMBS.set(key,url);return url}
function partCount(o){let n=0;o.mesh.traverse(m=>{if(m.isMesh)n++});return n}
EDSH.register({id:'assets',title:'Assets',dock:'left',order:20,icon:'ws-assets',
 build(el){const wrap=h('div',{class:'ap'});el.append(wrap);
  const inp=h('input',{placeholder:'Search assets…',type:'search'});
  let q='';
  inp.oninput=()=>{q=inp.value.toLowerCase();draw()};
  const imp=h('button',{class:'imp',onclick:()=>$('file').click()},'Import GLB');
  wrap.append(h('div',{class:'hs'},inp,imp),h('div',{class:'bd'},h('div',{class:'drop'},'Drop a .glb / .gltf anywhere on the page — or use Import.',h('br'),'The model stays one shared asset; every placed copy is an instance.')));
  const list=wrap.querySelector('.bd');
  const arm=(kind,id,label)=>{$('asel').value=id;if(kind==='asset'){tool='asset';$('asel').value=id}else if(kind==='prefab'){tool='prefab';$('psel').value=id}else tool=id;
   document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t===tool));msg('Placing '+label+' — tap the world');draw()};
  const place1=(kind,id,label)=>{if(kind==='asset')select(make('a:'+id,cam.t.x,cam.t.z,0,1));
   else if(kind==='prefab'){const p=prefabs[id];if(p)select(make(p.type,cam.t.x,cam.t.z,Math.random()*360|0,p.s,JSON.parse(JSON.stringify(p.comps))))}
   else select(make(id,cam.t.x,cam.t.z,0,1));if(window.hist&&!playing)hist.made(sel,'Place');msg('Placed '+label)};
  function card(kind,id,label,sub,count,del){const c=h('div',{class:'cd'+((kind==='asset'&&tool==='asset'&&$('asel').value===id)||(kind==='prefab'&&tool==='prefab'&&$('psel').value===id)||(kind==='def'&&tool===id)?' on':''),
    onclick:()=>arm(kind,id,label),ondblclick:()=>place1(kind,id,label)});
   let url=null;
   if(kind==='asset'){const a=assets[id];if(a){const m=a.proto.clone(true);m.rotation.order='YXZ';try{url=thumb('a:'+id,m)}catch(e){}}}
   else if(kind==='def'){try{url=thumb('d:'+id,build(id))}catch(e){}}
   if(url){const im=new Image();im.src=url;im.draggable=false;c.append(im)}
   c.append(h('span',{},label));
   if(sub)c.append(h('i',{class:'ct'},sub));
   if(count!=null)c.append(h('i',{class:'ct',style:'right:6px;left:auto'},count+'×'));
   if(del)c.append(h('button',{class:'x',title:'Remove asset',onclick:e=>{e.stopPropagation();if(!confirm('Remove asset "'+id+'" from the project? Placed instances stay.'))return;
    delete assets[id];const o=[...$('asel').options].find(x=>x.value===id);if(o)o.remove();if(tool==='asset'&&$('asel').value===id)tool='select';draw()}},'✕'));
   return c}
  function draw(){const k=q;let models=Object.keys(assets).filter(n=>!k||n.toLowerCase().includes(k));
   const defs=Object.keys(DEFS).filter(n=>!k||DEFS[n].name.toLowerCase().includes(k));
   const leg=[['tree','Tree','🌲'],['rock','Rock','🪨'],['crate','Crate','📦'],['fire','Campfire','🔥'],['lamp','Lamp post','💡'],['zombie','Zombie','🧟'],['worker','Worker','👷'],['empty','Empty group','📁']].filter(x=>!k||x[1].toLowerCase().includes(k));
   const pfs=Object.keys(prefabs).filter(n=>!k||n.toLowerCase().includes(k));
   list.replaceChildren();
   if(models.length){list.append(h('h6',{},'Models',h('small',{},models.length+' · shared instances')));
    list.append(h('div',{class:'gr'},...models.map(n=>{const a=assets[n];const cnt=objs.filter(o=>o.type==='a:'+n).length;
     return card('asset',n,n+(a.clips?' · '+a.clips+' clips':''),a.builtin?'built-in':'imported',cnt,!a.builtin)})))}
   if(defs.length||leg.length){list.append(h('h6',{},'Objects',h('small',{},'click = place tool')));
    if(defs.length)list.append(h('div',{class:'gr'},...defs.map(t=>card('def',t,DEFS[t].name,DEFS[t].icon,null))));
    if(leg.length)list.append(h('div',{class:'gr'},...leg.map(x=>card('def',x[0],x[1]+' '+x[2],null,objs.filter(o=>o.type===x[0]).length))))}
   if(pfs.length){list.append(h('h6',{},'Prefabs',h('small',{},'saved compositions')));
    list.append(h('div',{class:'pf'},...pfs.map(n=>{const p=prefabs[n];const cnt=objs.filter(o=>o.comps.name===n||((o.comps.kids||[]).length&&(o.type===p.type))).length;
     return h('button',{onclick:()=>arm('prefab',n,n),ondblclick:()=>place1('prefab',n,n)},'⭐ '+n,h('small',{},p.type.replace('a:','')+' · '+(JSON.stringify(p.comps).length/1024).toFixed(1)+'KB'))})))}
   if(!list.children.length)list.append(h('div',{class:'edempty'},'No match. Import a GLB to add models.'))}
  draw();
  // refresh when the asset registry or prefabs change (signature tick)
  let sig='';this._tick=()=>{const s=Object.keys(assets).join()+Object.keys(prefabs).join()+tool+$('asel').value;if(s!==sig){sig=s;draw()}}},
 tick(){this._tick&&this._tick()},show(){this._tick&&this._tick()}});
})();
