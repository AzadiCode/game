// WORLD COMPOSE (R28): universal object composition — parts (kids), sockets (named attachment points), attach/detach, grouping. ANY model can receive parts or attach to anything; no hardcoded pairs.
// DATA (all saved/duplicated/prefab/exported via comps):  o.comps.kids = [ {n:name, t:type, p:[x,y,z], r:[deg rx,ry,rz] (YXZ), s:[sx,sy,sz], sk:{sock:{p,r}}, kids:[nested] } ]   ·   o.comps.sock = { name:{p:[x,y,z], r:[deg]} }
// provides: composeBuild, composeApply, composeOnRemove, composeAttach, composeDetach, composeAttachTo, composeGroup, composeUngroup, composeSockets, composeAddSocket, composeDelSocket, composeSockWorld, composeSetKidWorld, composeRotPart, composeSockVis, composeTick, csel helpers | needs: THREE, objs, make, apply, build, dflt, sel, select, S, nid
(function(){
const D=Math.PI/180,R2D=180/Math.PI;
const f4=v=>+v.toFixed(4),f2=v=>+v.toFixed(2),f3=v=>+v.toFixed(3);
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),E=()=>new THREE.Euler();
// ---------- build kid groups (recursive; runtime cache on the groups, never saved) ----------
function kidBuild(k){const g=build(k.t);g.rotation.order='YXZ';
 if(k.kids){g._km=[];k.kids.forEach(kk=>{const gg=kidBuild(kk);g.add(gg);g._km.push(gg)})}
 return g}
function applyKid(g,k){const p=k.p||[0,0,0],r=k.r||[0,0,0],s=k.s||[1,1,1];g.position.set(p[0],p[1],p[2]);g.rotation.set(r[0]*D,r[1]*D,r[2]*D);g.scale.set(s[0],s[1],s[2]);
 if(k.kids&&g._km)k.kids.forEach((kk,i)=>{const gg=g._km[i];if(gg)applyKid(gg,kk)})}
window.composeBuild=function(o){if(o._km)for(const g of o._km)if(g.parent)g.parent.remove(g);o._km=[];
 (o.comps.kids||[]).forEach((k,i)=>{const g=kidBuild(k);o.mesh.add(g);o._km[i]=g})};
window.composeApply=function(o){if(!o._km)composeBuild(o);(o.comps.kids||[]).forEach((k,i)=>{const g=o._km&&o._km[i];if(g)applyKid(g,k)});sockPaint()};
window.composeOnRemove=function(o){if(o._km)o._km=null;if(o===sockOf)sockPaint()};
// ---------- attach / detach ----------
function kidOf(child){const comps=child.comps;return{n:child.comps.name||child.type.replace('a:',''),t:child.type,p:[0,0,0],r:[0,0,0],s:[1,1,1],kids:(comps.kids&&comps.kids.length)?comps.kids:undefined,sk:comps.sock?JSON.parse(JSON.stringify(comps.sock)):undefined}}
window.composeAttach=function(parent,child,at){if(!parent||!child||parent===child)return null;
 parent.mesh.updateMatrixWorld(true);child.mesh.updateMatrixWorld(true);
 const kid=kidOf(child);
 const lm=M4().multiplyMatrices(M4().copy(parent.mesh.matrixWorld).invert(),child.mesh.matrixWorld),p=V(),q=Q(),sc=V();lm.decompose(p,q,sc);
 const e=E().setFromQuaternion(q,'YXZ');
 kid.p=[f4(p.x),f4(p.y),f4(p.z)];kid.r=[f2(e.x*R2D),f2(e.y*R2D),f2(e.z*R2D)];kid.s=[f4(sc.x),f4(sc.y),f4(sc.z)];
 if(at){const S0=sockGet(parent,at.ki,at.sk);if(S0){kid.p=S0.p.slice();kid.r=S0.r.slice()}}
 const m=child.mesh;if(sel===child)select(null);mSel.delete(child);objs.splice(objs.indexOf(child),1);
 (parent.comps.kids||(parent.comps.kids=[])).push(kid);
 composeBuild(parent);if(parent.comps.mats)matApply(parent);apply(parent);
 return kid};
window.composeDetach=function(o,i){const k=(o.comps.kids||[])[i],g=o._km&&o._km[i];if(!k||!g)return null;
 o.mesh.updateMatrixWorld(true);
 const lm=M4().compose(V().fromArray(k.p||[0,0,0]),Q().setFromEuler(E((k.r||[0,0,0])[0]*D,(k.r||[0,0,0])[1]*D,(k.r||[0,0,0])[2]*D,'YXZ')),V().fromArray(k.s||[1,1,1]));
 const wm=M4().multiplyMatrices(o.mesh.matrixWorld,lm),p=V(),q=Q(),sc=V();wm.decompose(p,q,sc);
 const e=E().setFromQuaternion(q,'YXZ');
 const n={id:nid++,type:k.t,x:f3(p.x),z:f3(p.z),rot:f2(e.y*R2D),s:f3(sc.y||1),comps:dflt(k.t),mesh:g};
 n.mesh.userData.o=n;n.mesh.rotation.order='YXZ';
 const xf={};if(p.y)xf.y=f3(p.y);if(e.x)xf.rx=f2(e.x*R2D);if(e.z)xf.rz=f2(e.z*R2D);
 if(Math.abs(sc.x-sc.y)>1e-3||Math.abs(sc.z-sc.y)>1e-3){xf.sx=f4(sc.x/(sc.y||1));xf.sz=f4(sc.z/(sc.y||1))}
 if(Object.keys(xf).length)n.comps.xf=xf;
 if(k.kids&&k.kids.length)n.comps.kids=k.kids;
 if(k.sk)n.comps.sock=k.sk;
 n._km=g._km||null;n.mesh.position.set(0,0,0);n.mesh.rotation.set(0,0,0);n.mesh.scale.set(1,1,1);
 o.mesh.remove(g);S.add(n.mesh);objs.push(n);
 o.comps.kids.splice(i,1);o._km.splice(i,1);if(!o.comps.kids.length){delete o.comps.kids;o._km=[]}
 apply(n);sockPaint();return n};
window.composeGroup=function(list){list=list.filter(o=>o&&objs.includes(o));if(!list.length)return null;
 let cx=0,cz=0;list.forEach(o=>{cx+=o.x;cz+=o.z});const p=make('empty',f2(cx/list.length),f2(cz/list.length),0,1);
 list.slice().forEach(o=>composeAttach(p,o));return p};
window.composeUngroup=function(o){if(!o)return 0;let n=0;(o.comps.kids||[]).slice().forEach(()=>{if(composeDetach(o,(o.comps.kids||[]).length-1))n++});
 if(!o.comps.kids||!o.comps.kids.length)if(o.type==='empty'){remove(o);return n}
 return n};
// ---------- sockets ----------
const sockGet=(o,ki,name)=>ki==null||ki<0?(o.comps.sock||{})[name]:((o.comps.kids||[])[ki]||{}).sk?(o.comps.kids[ki].sk||{})[name]:null;
window.composeSockets=(o,ki)=>ki==null||ki<0?(o.comps.sock||{}):(Object.assign({},((o.comps.kids||[])[ki]||{}).sk));
window.composeAddSocket=(o,ki,name)=>{name=(name||'').trim()||('p'+(((ki==null||ki<0)?Object.keys(o.comps.sock||{}):Object.keys(((o.comps.kids||[])[ki]||{}).sk||{})).length+1));
 if(ki==null||ki<0){(o.comps.sock||(o.comps.sock={}))[name]={p:[0,.5,0],r:[0,0,0]}}
 else{const k=o.comps.kids[ki];(k.sk||(k.sk={}))[name]={p:[0,0,0],r:[0,0,0]}}
 sockPaint();return name};
window.composeDelSocket=(o,ki,name)=>{if(ki==null||ki<0){if(o.comps.sock){delete o.comps.sock[name];if(!Object.keys(o.comps.sock).length)delete o.comps.sock}}
 else{const k=(o.comps.kids||[])[ki];if(k&&k.sk){delete k.sk[name];if(!Object.keys(k.sk).length)delete k.sk}}sockPaint()};
// world transform of a socket (or a part origin): returns {p:Vector3, q:Quaternion, g:group}
window.composeSockWorld=function(o,ki,name){if(!o)return null;let g,sp,sr;
 if(name==null){g=o._km&&o._km[ki];if(!g)return null;sp=[0,0,0];sr=[0,0,0]}
 else{const S0=sockGet(o,ki,name);if(!S0)return null;sp=S0.p||[0,0,0];sr=S0.r||[0,0,0];g=ki==null||ki<0?o.mesh:(o._km&&o._km[ki]);if(!g)return null}
 const q=Q().setFromEuler(E(sr[0]*D,sr[1]*D,sr[2]*D,'YXZ'));
 const wq=Q().multiplyQuaternions(g.getWorldQuaternion(Q()),q);
 const wp=g.localToWorld(V().fromArray(sp));
 return{p:wp,q:wq,g}};
// editor gizmo hooks: move a part/socket to a new WORLD position (gizmo supplies it), rotate a part/socket around a world axis
window.composeSetKidWorld=function(o,ki,name,worldPos){const t=sockGet2(o,ki,name);if(!t)return;
 o.mesh.updateMatrixWorld(true);const g=t.g;
 const inv=M4().copy(g.matrixWorld).invert(),lp=V().copy(worldPos).applyMatrix4(inv);
 const arr=[f4(lp.x),f4(lp.y),f4(lp.z)];
 if(name==null){const k=o.comps.kids[ki];k.p=arr}else{sockGet(o,ki,name).p=arr}
 apply(o);sockPaint()};
window.composeRotPart=function(o,ki,name,axisWorld,dAngle){const t=sockGet2(o,ki,name);if(!t)return;
 const g=t.g;const pq=g.getWorldQuaternion(Q()).invert(),al=V().copy(axisWorld).applyQuaternion(pq).normalize();
 const cur=Q().setFromEuler(E((t.r[0])*D,(t.r[1])*D,(t.r[2])*D,'YXZ'));
 const dq=Q().setFromAxisAngle(al,dAngle*D);cur.premultiply(dq);
 const e=E().setFromQuaternion(cur,'YXZ');
 if(name==null){const k=o.comps.kids[ki];k.r=[f2(e.x*R2D),f2(e.y*R2D),f2(e.z*R2D)]}
 else{sockGet(o,ki,name).r=[f2(e.x*R2D),f2(e.y*R2D),f2(e.z*R2D)]}
 apply(o);sockPaint()};
function sockGet2(o,ki,name){if(!o)return null;let g,r;
 if(name==null){g=o._km&&o._km[ki];if(!g)return null;const k=o.comps.kids[ki];r=k.r||[0,0,0]}
 else{const S0=sockGet(o,ki,name);if(!S0)return null;r=S0.r||[0,0,0];g=ki==null||ki<0?o.mesh:(o._km&&o._km[ki]);if(!g)return null}
 return{g,r}}
// ---------- editor-only socket/part markers (visible while the Compose panel is open) ----------
let sockOf=null,sockV=new THREE.Group();S.add(sockV);sockV.visible=false;
const mkM=new THREE.MeshBasicMaterial({color:0x69d97c,depthTest:false,transparent:true,opacity:.95,toneMapped:false,fog:false}),
      lnM=new THREE.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.9,toneMapped:false,fog:false});
function mkMark(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.OctahedronGeometry(.05,0),mkM);m.renderOrder=1001;g.add(m);
 for(const ax of[[1,0,0],[0,1,0],[0,0,1]]){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(ax[0],ax[1],ax[2]).multiplyScalar(.14)]),lnM);l.renderOrder=1001;g.add(l)}
 return g}
let visDirty=false;
function sockPaint(){visDirty=true}
window.composeVisSet=o=>{sockOf=o||null;sockV.visible=false;visDirty=true};
function sockClear(){sockV.traverse(x=>{if(x!==sockV&&x.geometry)x.geometry.dispose()});sockV.clear()}
window.composeTick=function(o){if(!sockV.parent)return;
 if(sockOf!==o){sockOf=o;sockV.visible=false;sockClear()}
 if(!o||!objs.includes(o)||playing){if(sockV.visible)sockV.visible=false;return}
 if(!visDirty)return;visDirty=false;
 sockClear();
 const put=(ki,name)=>{const w=composeSockWorld(o,ki,name);if(!w)return;const mk=mkMark();mk.position.copy(w.p);mk.quaternion.copy(w.q);const k=Math.max(.7,cam.d*.05);mk.scale.setScalar(k);sockV.add(mk)};
 for(const n in(o.comps.sock||{}))put(-1,n);
 (o.comps.kids||[]).forEach((k,i)=>{for(const n in(k.sk||{}))put(i,n)});
 sockV.visible=true};
// ---------- compose sub-selection (what the gizmo and panel focus on): csel = null | {ki} (part) | {ki,sk} (socket; ki=-1 → parent) ----------
window.csel=null;
window.cselClear=function(){if(window.csel){window.csel=null;sockPaint();if(window.gizmoRefresh)gizmoRefresh()}};
window.cselSet=function(ki,sk){window.csel=(ki==null?null:{ki,sk:sk||null});sockPaint();if(window.gizmoRefresh)gizmoRefresh()};
window.cselTarget=function(){const c=window.csel;if(!c||!sel)return null;const t={o:sel,ki:c.ki,sk:c.sk||null};
 if(c.ki>=0&&!(sel.comps.kids&&sel.comps.kids[c.ki])){window.csel=null;return null}
 if(c.sk!=null&&!sockGet(sel,c.ki,c.sk)){window.csel=null;return null}
 const w=composeSockWorld(sel,c.ki,c.sk);if(!w)return null;
 return Object.assign(t,{w})};
})();
