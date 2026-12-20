// Editor input v2 (R28): touch/mouse/keys, tools (delegated — works for tiles generated in any panel), shift/ctrl multi-select, compose pick modes, GLB import + drag-drop.
// ---------- Editor input: 1 pointer = tool, 2 pointers = camera ----------
const cv=$('c'),ptr=new Map(),ray=new THREE.Raycaster(),gp=new THREE.Plane(new THREE.Vector3(0,1,0),0);let dragging=false,g2=null,camDrag=null,camMode='pan',tap=false,mv=0,tapE=null;
function ndc(e){return new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1)}
function groundAt(e){ray.setFromCamera(ndc(e),AC);const v=new THREE.Vector3();return ray.ray.intersectPlane(gp,v)}
const snap=v=>Math.round(v*2)/2;
function pick(e){ray.setFromCamera(ndc(e),AC);const h=ray.intersectObjects(objs.filter(o=>!o.comps.lock&&!o.comps.hide).map(o=>o.mesh),true)[0];if(!h)return null;let n=h.object;while(n&&!n.userData.o)n=n.parent;return n?n.userData.o:null}
function pan(dx,dy){lastPan=performance.now();const k=cam.d*.0016,rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw),fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw);cam.t.x+=-rx*dx*k+fx*dy*k;cam.t.z+=-rz*dx*k+fz*dy*k;clampCam()}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptr.size===2){dragging=false;const [a,b]=[...ptr.values()];const an0=Math.atan2(b.y-a.y,b.x-a.x);tap=false;g2={tilt:Math.abs(Math.sin(an0))<.7,d:Math.hypot(a.x-b.x,a.y-b.y),a:an0,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};return}
 if(e.pointerType==='mouse'&&e.button!==0){camDrag=e.button===1||e.shiftKey?'rot':'pan';return}
 if(tool==='cam'){camDrag=camMode==='pan'?'pan':'rot';return}
 if(playing){if(bmode==='wall'&&beginStructDraw(e)){camDrag='build';tap=false;mv=0;return}camDrag='pan';tap=true;mv=0;tapE={clientX:e.clientX,clientY:e.clientY};return}
 const o=pick(e);
 if(tool==='select'){
  if(window.composePick&&sel&&!playing){const r=composePickAct(o);if(r){tap=false;dragging=false;return}}
  if(o){
   if((e.shiftKey||e.ctrlKey||e.metaKey)&&!playing){if(mSel.has(o))mSel.delete(o);else mSel.add(o);select(o)}
   else{mSel.clear();mSel.add(o);select(o);dragging=true}}
  else{camDrag='pan';tap=true;mv=0}}
 else if(tool==='del'){if(o)edDelete(o)}
 else if(connPaintStart(e)){camDrag='paint';tap=false;mv=0}
 else{const p=groundAt(e);if(p)place(snap(p.x),snap(p.z))}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(ptr.size===2&&g2){const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;
  cam.d*=g2.d/d;let da=an-g2.a;da=Math.atan2(Math.sin(da),Math.cos(da));cam.yaw+=da;const my=cy-g2.cy;pan(cx-g2.cx,g2.tilt?0:my);if(g2.tilt)cam.pitch+=my*.006;clampCam();Object.assign(g2,{d,a:an,cx,cy});return}
 if(camDrag)mv+=Math.abs(dx)+Math.abs(dy);if(camDrag==='pan')pan(dx,dy);else if(camDrag==='rot'){cam.yaw-=dx*.005;cam.pitch+=dy*.005;clampCam()}else if(camDrag==='build')updateStructDraw(e);else if(camDrag==='paint')connPaintMove(e);
 else if(dragging&&sel){const g=groundAt(e);if(g){sel.x=snap(g.x);sel.z=snap(g.z);apply(sel)}}});
const up=e=>{ptr.delete(e.pointerId);if(ptr.size<2)g2=null;if(!ptr.size){if(camDrag==='build')endStructDraw();else if(camDrag==='paint')connPaintEnd();else if(tap&&mv<8){if(playing)command(tapE);else select(null)}tap=false;dragging=false;camDrag=null}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();cam.d*=Math.exp(e.deltaY*.001);clampCam()},{passive:false});
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key==='f'&&!playing)focus();if((e.key==='Delete'||e.key==='Backspace')&&!playing&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))edDelete()});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
// ---------- Tools (delegated: any [data-t] button anywhere, now and in panels created later) ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;tool=b.dataset.t;document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b))});
// ---------- compose pick modes (set by panel-compose): attach a scene object to the selected parent / to the selected socket ----------
window.composePick=null;
function composePickAct(o){const mode=window.composePick;window.composePick=null;if(document.querySelector('.cpick'))document.querySelectorAll('.cpick').forEach(x=>x.classList.remove('cpick'));
 if(!o||o===sel){msg('Pick cancelled');return true}
 if(mode==='attach'){if(window.hist)hist.begin([o,sel]);composeAttach(sel,o);if(window.hist)hist.done('Attach part');msg('Attached '+nameOf2(o)+' — see Compose panel');EDSH.open('compose');return true}
 if(mode==='sock'){const c=window.csel;if(!c){msg('Select a socket first');return true}
  if(window.hist)hist.begin([o,sel]);composeAttach(sel,o,{ki:c.ki,sk:c.sk});if(window.hist)hist.done('Attach to socket');msg('Attached '+nameOf2(o)+' to socket '+c.sk);EDSH.open('compose');return true}
 return false}
function nameOf2(o){return(o.comps.name||o.type.replace('a:',''))+' #'+o.id}
// ---------- GLB import: button + drag-drop onto the viewport / Assets panel ----------
$('imp')&&($('imp').onclick=()=>$('file').click());
async function importGLB(file,at){try{const n=file.name.replace(/\.(glb|gltf)$/i,'');await register(n,await file.arrayBuffer());$('asel').value=n;tool='asset';
 msg('Imported '+n+' — tap the world to place it'+(at?'':''));if(at){const o=make('a:'+n,at.x,at.z,0,1);if(window.hist&&!playing)hist.made(o,'Import');select(o)}return o}catch(err){msg('Import failed: '+err.message)}}
$('file').onchange=async e=>{const f=e.target.files[0];if(f)await importGLB(f,null);e.target.value=''};
addEventListener('dragover',e=>{if(playing)return;e.preventDefault()});
addEventListener('drop',e=>{if(playing)return;const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(!f||!/\.glb|\.gltf$/i.test(f.name))return;e.preventDefault();
 const g=groundAt(e);importGLB(f,{x:g?snap(g.x):cam.t.x,z:g?snap(g.z):cam.t.z})});
