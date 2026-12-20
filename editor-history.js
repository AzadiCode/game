// EDITOR HISTORY (R28): undo/redo for editor operations — create/delete/duplicate, transforms, comps edits (capabilities, tags, light, brain, physics, materials), attach/detach, group/ungroup, kid/socket moves.
// MODEL: everything about an object lives in {id,type,x,z,rot,s,comps} → snapshots are cheap deep copies; a command = before[] vs after[] lists (object present/absent included).
// provides: hist.add/begin/done/made/kill/wrap/suspend, edDelete, edDuplicate, undo/redo buttons #hz1 #hz2 | needs: make, remove, apply, select, objs, composeBuild/matApply (optional), playing
(function(){
if(PLAY_ONLY||typeof window.hist!=='undefined')return;
const MAX=48;const UN=[],RE=[];
const cp=x=>JSON.parse(JSON.stringify(x));
const snap=o=>({ex:1,id:o.id,type:o.type,x:+o.x.toFixed(3),z:+o.z.toFixed(3),rot:+o.rot.toFixed(3),s:+o.s.toFixed(4),comps:cp(o.comps)});
const snapOrNull=o=>o&&objs.includes(o)?snap(o):{ex:0,id:o?o.id:-1};
let pend=null,sup=0;
function restore(list){const byId=new Map(objs.map(o=>[o.id,o]));
 for(const sn of list){
  let o=byId.get(sn.id);
  if(!sn.ex){if(o)remove(o);continue}
  if(!o){const so=sn;o=make(so.type,so.x,so.z,so.rot,so.s,cp(so.comps));o.id=so.id;o.mesh.userData.o=o;
   if(o.comps.kids)composeBuild(o);if(o.comps.mats)matApply(o);apply(o)}
  else{o.x=sn.x;o.z=sn.z;o.rot=sn.rot;o.s=sn.s;const kidsBefore=!!(o.comps.kids&&o.comps.kids.length);
   o.comps=cp(sn.comps);const kidsAfter=!!(o.comps.kids&&o.comps.kids.length);
   if(kidsBefore!==kidsAfter)composeBuild(o);if(o.comps.mats)matApply(o);apply(o)}}}
const H=window.hist={
 add(name,undo,redo){UN.push({name,undo,redo});if(UN.length>MAX)UN.shift();RE.length=0;return true},
 begin(list){if(playing||sup)return;pend=(list?[...list]:[sel]).filter(o=>o&&objs.includes(o)).map(snap)},
 done(name){if(playing||sup||!pend)return false;const list=pend;pend=null;
  const after=list.map(sn=>{const o=objs.find(x=>x.id===sn.id);return snapOrNull(o)});
  if(after.every((a,i)=>same(a,list[i])))return false;
  H.add(name,()=>restore(list.map(x=>x)),()=>restore(after));
  return true;
  function same(a,b){if(a.ex!==b.ex)return false;if(!a.ex)return true;return a.x===b.x&&a.z===b.z&&a.rot===b.rot&&a.s===b.s&&JSON.stringify(a.comps)===JSON.stringify(b.comps)}},
 made(o,name){if(playing||sup)return;const so=snap(o);
  H.add(name||'Create',()=>{const x=objs.find(x=>x.id===so.id);if(x)remove(x)},()=>restore([so]))},
 // atomic command around fn: captures objects consumed AND created during fn (group/attach/detach)
 cmd(name,fn){if(playing||sup){fn&&fn();return}const preIds=new Set(objs.map(o=>o.id)),pre=objs.map(snap);
  fn&&fn();
  const created=objs.filter(o=>!preIds.has(o.id)).map(snap);   // by id: splice()s shift indices
  const before=pre.concat(created.map(s=>Object.assign({},s,{ex:0})));
  const ids=new Set(before.map(s=>s.id));
  const after=[...ids].map(id=>{const o=objs.find(x=>x.id===id);return o?snap(o):{ex:0,id}});
  if(JSON.stringify(before)===JSON.stringify(after))return;
  H.add(name,()=>restore(before),()=>restore(after))},
 kill(o,name){if(playing||sup||!o)return;const so=snap(o);remove(o);
  H.add(name||'Delete',()=>restore([so]),()=>{const x=objs.find(x=>x.id===so.id);if(x)remove(x)})},
 undo(){const c=UN.pop();if(!c)return msg('Nothing to undo');try{c.undo()}catch(e){console.error('undo',e)}RE.push(c);msg('Undo · '+(c.name||'edit'))},
 redo(){const c=RE.pop();if(!c)return msg('Nothing to redo');try{c.redo()}catch(e){console.error('redo',e)}UN.push(c);msg('Redo · '+(c.name||'edit'))},
 can:()=>({u:UN.length,r:RE.length}),
 suspend(f){sup++;try{return f()}finally{sup--}}};
// ---------- user-action wrappers used by input/panels ----------
window.edDelete=function(o){const list=o?[o]:(mSel.size?[...mSel]:(sel?[sel]:[])).filter(Boolean);if(!list.length||playing)return;
 const snaps=list.map(snap);list.forEach(x=>remove(x));
 H.add(list.length>1?'Delete '+list.length:'Delete',()=>restore(snaps),()=>{snaps.forEach(sn=>{const x=objs.find(q=>q.id===sn.id);if(x)remove(x)})})};
window.edDuplicate=function(o){o=o||sel;if(!o||playing)return;
 const n=make(o.type,o.x+1,o.z+1,o.rot,o.s,cp(o.comps));H.made(n,'Duplicate');select(n);return n};
addEventListener('keydown',e=>{if(playing||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();H.undo()}
 else if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))){e.preventDefault();H.redo()}});
const b1=$('hz1'),b2=$('hz2');if(b1)b1.onclick=()=>H.undo();if(b2)b2.onclick=()=>H.redo();
})();
