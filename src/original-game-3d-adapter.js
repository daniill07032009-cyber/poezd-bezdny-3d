// Three.js visual adapter for the original game's state.
// It is intentionally read-only: it never mutates G, entities, inventory, timers or network state.
// Call adapter.sync(G, {playerId, remotePlayers}) after the original upd(dt).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createCharacter, animateCharacter} from './characters3d.js';

const COLORS={tree:0x397b45,cactus:0x4c9a58,rock:0x777985,ore:0x61b8c7,tilti:0x9a70dc,pk:0xffd36a,bench:0x98633b,furn:0x606775,chest:0x9a713a,wall:0x817d91,door:0x8c6748,mech:0x8994a8,moto:0xb84b43,turret:0x697d91,mon:0x803b69,chick:0xe6b84e,kiwi:0x55c9a0};
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.72});
function block(parent,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function monsterModel(kind){
 const g=new THREE.Group(),base=mat(({ptero:0x71899f,circus:0xb52e43,slimus:0x48c86a,svarka:0x657687,sandman:0xc9a45c,fatpoop:0x76502d,pirate:0x8e3945,cannon:0x545c6d,snow:0xe8f2ff,wolf:0x858c98,golem:0x6ba5c8,drone:0x9aa6b7,walker:0x667184,gummy:0xe8a34c,donut:0xd98a56,miner:0x9c825b,mole:0x76583d,bat:0x49355e,skel:0xded9c7,poop:0x79502e,blob:0x7b56bd,ungo:0xdedeee}[kind]||COLORS[kind]||0x8b456d));
 const dark=mat(0x211725),eye=new THREE.MeshStandardMaterial({color:0xff536d,emissive:0x8b102d,emissiveIntensity:1.5}),white=mat(0xf3eee3),gold=mat(0xffc34e);
 const sphere=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o};
 const box=(w,h,d,m,x,y,z)=>block(g,w,h,d,m,x,y,z);
 const limb=(x,y,z,w,h,d,m)=>box(w,h,d,m,x,y,z);
 // Shared body proportions, with boss-specific silhouettes and signature details.
 if(kind==="ptero"){
  sphere(.48,base,0,1.05,0,1.2,.65,.8);sphere(.22,base,.38,1.45,.08,1.2,1,.9);
  const beak=box(.42,.12,.18,gold,.68,1.42,.18);beak.rotation.z=-.12;
  for(const side of [-1,1]){const wing=box(1.25,.09,.48,base,side*.83,1.18,-.05);wing.rotation.z=side*.24;limb(side*.18,.48,-.08,.12,.85,.14,dark);sphere(.055,eye,side*.49,1.5,.25)}
 }else if(kind==="circus"){
  limb(0,.9,0,.48,1.35,.36,base);sphere(.28,mat(0xf0c8a8),0,1.78,.03);sphere(.34,dark,0,2.04,0,1,.22,1);
  box(.62,.12,.62,mat(0xd83d4d),0,2.2,0);for(let i=0;i<3;i++)box(.08,.22,.08,gold,-.2+i*.2,2.36,0);
  for(const x of [-.34,.34]){limb(x,1.05,0,.14,.8,.15,base);limb(x*.65,.22,0,.17,.42,.2,dark)}
 }else if(kind==="slimus"){
  sphere(.62,base,0,.63,0,1.35,.85,1);sphere(.1,white,-.2,.83,.49,1,1,.3);sphere(.1,white,.2,.83,.49,1,1,.3);sphere(.05,dark,-.18,.82,.57);sphere(.05,dark,.22,.82,.57);
  box(.32,.04,.035,dark,0,.45,.58);for(let x of [-.35,0,.35]){const spike=new THREE.Mesh(new THREE.ConeGeometry(.13,.3,7),base);spike.position.set(x,1.25,0);g.add(spike)}
 }else if(kind==="svarka"){
  box(.8,1,.58,base,0,.85,0);box(.62,.58,.58,dark,0,1.65,0);box(.45,.18,.08,mat(0x73d8ff),0,1.68,.31);
  for(const x of [-.55,.55]){limb(x,1.05,0,.2,.78,.2,base);limb(x*.55,.28,0,.22,.5,.24,dark)}
  const torch=box(.7,.12,.13,base,.65,1.05,.05);torch.rotation.z=-.2;sphere(.16,eye,1.05,1.05,.05);
 }else if(kind==="sandman"){
  const body=new THREE.Mesh(new THREE.ConeGeometry(.62,1.55,9),base);body.position.y=.85;body.castShadow=true;g.add(body);sphere(.28,base,0,1.75,0);
  box(.75,.09,.12,dark,0,1.82,.23);sphere(.05,eye,-.1,1.78,.3);sphere(.05,eye,.1,1.78,.3);
  const hat=new THREE.Mesh(new THREE.CylinderGeometry(.08,.35,.5,8),dark);hat.position.y=2.2;g.add(hat);box(.72,.08,.45,dark,0,1.98,0);
 }else if(kind==="fatpoop"){
  for(let i=0;i<3;i++)sphere(.42-i*.07,base,0,.35+i*.38,0,1.35-i*.15,.8,1.1);sphere(.07,white,-.17,1.38,.35);sphere(.07,white,.17,1.38,.35);sphere(.035,dark,-.16,1.38,.42);sphere(.035,dark,.18,1.38,.42);box(.38,.1,.12,gold,0,1.78,.02);
 }else{
  const tall=["golem","walker","miner","pirate","skel","ungo"].includes(kind);
  if(["wolf","mole","bat"].includes(kind)){sphere(.42,base,0,.55,0,1.25,.55,.7);sphere(.25,base,.43,.83,.08,1,.8,.8)}
  else if(kind==="donut"){sphere(.55,base,0,.55,0,1.25,.7,.5);sphere(.25,dark,0,.62,.42,1,1,.35)}
  else if(kind==="drone"){sphere(.4,base,0,1.05,0,1.3,.45,1);for(const x of [-.7,.7]){box(.55,.07,.08,dark,x,1.12,0);sphere(.12,eye,x,1.12,.08)}}
  else if(kind==="cannon"){box(.95,.65,.7,base,0,.65,0);const barrel=box(.75,.22,.22,dark,.55,.85,.05);barrel.rotation.z=-.15;for(const x of [-.35,.35]){const w=new THREE.Mesh(new THREE.TorusGeometry(.17,.06,8,14),dark);w.position.set(x,.2,0);g.add(w)}}
  else if(kind==="golem"||kind==="walker"||kind==="miner"||kind==="pirate"||kind==="skel"||kind==="ungo"){
   box(.58,.78,.38,base,0,1.05,0);sphere(.28,base,0,1.72,.02);
   for(const x of [-.2,.2]){limb(x,.42,0,.19,.72,.2,dark);limb(x*.0+ x*.0,.1,0,.1,.2,.1,dark);limb(x*.0+ x*.0,.1,0,.1,.2,.1,dark);limb(x*1.9,1.05,0,.16,.72,.16,base)}
   sphere(.05,eye,-.1,1.75,.25);sphere(.05,eye,.1,1.75,.25);
   if(kind==="pirate"){box(.72,.12,.4,dark,0,2.02,0);box(.2,.08,.08,gold,.12,1.03,.23)}
   if(kind==="miner")box(.55,.12,.4,gold,0,1.97,0);
  }else{
   sphere(kind==="blob"?.5:.38,base,0,.65,0,1,.9,.8);sphere(.07,eye,-.14,.8,.31);sphere(.07,eye,.14,.8,.31);
   if(kind==="snow"){sphere(.24,white,0,1.2,0);box(.48,.09,.42,dark,0,1.43,0)}
   if(kind==="gummy"){for(const x of [-.28,.28])sphere(.13,base,x,1.1,0,.6,1.6,.6)}
  }
 }
 g.userData.kind=kind;return g;
}
function propModel(kind){
 const g=new THREE.Group(),wood=mat(0x805638),metal=mat(0x656b79),trim=mat(0xb87943);
 if(kind==='bench'){block(g,1.1,.18,.75,wood,0,.78,0);for(const x of [-.42,.42])block(g,.14,.75,.14,wood,x,.36,0);block(g,.3,.12,.2,metal,.15,.94,.04)}
 else if(kind==='furn'){block(g,.85,1,.8,metal,0,.5,0);block(g,.52,.42,.08,mat(0xff8138),0,.36,.42)}
 else if(kind==='chest'){block(g,.9,.55,.7,wood,0,.3,0);block(g,.95,.14,.75,trim,0,.63,0)}\n else if(kind==='couch'){block(g,1.35,.38,.65,wood,0,.35,0);block(g,1.35,.65,.18,wood,0,.72,-.24);for(const x of [-.52,.52])block(g,.16,.3,.65,trim,x,.55,0)}\n else if(kind==='toilet'){block(g,.52,.48,.62,mat(0xe6e9ef),0,.28,0);block(g,.5,.58,.22,mat(0xf3f4f7),0,.78,-.2);const seat=new THREE.Mesh(new THREE.TorusGeometry(.2,.055,8,18),mat(0xb9c1cc));seat.rotation.x=Math.PI/2;seat.position.set(0,.55,.12);g.add(seat)}\n else if(kind==='door'){block(g,.12,2.5,1.1,wood,0,1.25,0);block(g,.08,.1,.1,trim,.08,1.2,.3)}
 else if(kind==='mech'){block(g,1.25,1.55,.8,metal,0,.85,0);block(g,.85,.5,.65,trim,0,1.9,0)}
 else if(kind==='moto'){block(g,1.25,.35,.45,mat(0xb83e3e),0,.55,0);for(const x of [-.48,.48]){const w=new THREE.Mesh(new THREE.TorusGeometry(.25,.07,8,16),mat(0x24242b));w.rotation.y=Math.PI/2;w.position.set(x,.25,0);g.add(w)}}
 else if(kind==='wall'){block(g,2.8,2.5,.18,metal,0,1.25,0);for(const x of [-1.25,1.25])block(g,.12,2.6,.24,trim,x,1.3,0)}\n else {block(g,.8,.8,.8,wood,0,.4,0)}
 return g;
}
export class OriginalGame3DView{
 constructor(container,{width=960,height=540}={}){
  this.container=container;this.width=width;this.height=height;this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x11101b);this.scene.fog=new THREE.Fog(0x11101b,25,90);
  this.camera=new THREE.PerspectiveCamera(65,width/height,.1,250);this.camera.position.set(0,2,10);
  this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.setSize(width,height);this.renderer.shadowMap.enabled=true;container.appendChild(this.renderer.domElement);
  this.scene.add(new THREE.HemisphereLight(0xc9d7ff,0x34263d,1.8));const sun=new THREE.DirectionalLight(0xffdfbd,2.2);sun.position.set(-15,24,16);sun.castShadow=true;this.scene.add(sun);
  this.world=new THREE.Group();this.scene.add(this.world);this.floor=mat(0x3d5943);this.entityMeshes=new Map();this.remoteMeshes=new Map();this.playerModel=null;this.clock=new THREE.Clock();
  block(this.world,90,.35,28,this.floor,0,-.2,0);for(let i=-8;i<=8;i++)block(this.world,.08,.12,28,mat(0x8b7859),i*2.5,0,0);
  this.train=this.makeTrain();this.scene.add(this.train);
  this.buildPieces=new Map();this.buildMode=false;this.buildMaterial='block';this.buildRaycaster=new THREE.Raycaster();this.buildPointer=new THREE.Vector2(0,0);
  this.buildFloor=new THREE.Mesh(new THREE.PlaneGeometry(6,10),new THREE.MeshBasicMaterial({visible:false}));this.buildFloor.rotation.x=-Math.PI/2;this.buildFloor.position.set(0,.19,-9);this.scene.add(this.buildFloor);
  this.buildPreview=this.makeBuildPiece('block');this.buildPreview.visible=false;this.scene.add(this.buildPreview);

 }
 makeTrain(){
  const g=new THREE.Group(),steel=mat(0x343443,.55,.45),body=mat(0x4a365f,.58,.25),trim=mat(0xb58a50,.38,.45),glass=new THREE.MeshStandardMaterial({color:0x8ac6e8,metalness:.25,roughness:.16,emissive:0x18334b,emissiveIntensity:.4}),wood=mat(0x594638);
  // Wagon sits behind the player, matching the original side-view train's location relative to the starting point.
  block(g,6,.22,10,steel,0,.02,-9);
  block(g,6,.18,10,wood,0,.16,-9);
  block(g,.22,3.1,10,body,-3,1.7,-9);block(g,.22,3.1,10,body,3,1.7,-9);
  block(g,6,.22,10,body,0,3.18,-9);
  for(const z of [-12.7,-9.8,-6.1])for(const x of [-3.13,3.13]){
   const pane=block(g,.045,1.05,1.45,glass,x,2.15,z);pane.castShadow=false;
   block(g,.07,.09,1.55,trim,x,2.72,z);block(g,.07,.09,1.55,trim,x,1.58,z);
  }
  block(g,.18,2.25,.95,trim,0,1.25,-4.02);
  block(g,.1,1.8,.72,body,0,1.15,-3.92);
  for(const x of [-2.65,2.65]){block(g,.18,.2,.35,trim,x,3.28,-9);block(g,.18,.2,.35,trim,x,-.12,-9)}
  // Interior ribs and warm ceiling lamps make the carriage read as a usable base.
  for(const z of [-13.6,-11.4,-9.2,-7,-4.8]){block(g,.1,3.05,.12,trim,-2.86,1.72,z);block(g,.1,3.05,.12,trim,2.86,1.72,z)}
  const lamp=new THREE.PointLight(0xffc77b,2.2,9);lamp.position.set(0,2.8,-9);g.add(lamp);
  const glow=mat(0xffd18a,.3,.1);block(g,.55,.06,.22,glow,0,3.02,-9);
  return g;
 }
 makeBuildPiece(kind){
  const g=new THREE.Group();
  if(['bench','furn','chest','mech','moto','turret','wall','door','couch','toilet'].includes(kind))g.add(propModel(kind));
  else if(kind==='block'){block(g,1,1,1,mat(0x788394),0,.5,0);const edge=new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1));g.add(new THREE.LineSegments(edge,new THREE.LineBasicMaterial({color:0xc9d5e6})))}
  else if(kind==='lamp'){block(g,.18,1.8, .18,mat(0x4c5261),0,.9,0);const light=new THREE.PointLight(0xffc77b,1.8,7);light.position.y=1.9;g.add(light);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.18,12,10),mat(0xffd18a));bulb.position.y=1.9;g.add(bulb)}
  return g;
 }
 setBuildPointer(x,y){this.buildPointer.set(x,y)}
 setBuildMode(enabled,kind=this.buildMaterial){
  this.buildMode=!!enabled;this.buildMaterial=kind;
  this.buildPreview.visible=this.buildMode;
  if(this.buildPreview.parent)this.scene.remove(this.buildPreview);
  this.buildPreview=this.makeBuildPiece(kind);this.buildPreview.visible=this.buildMode;this.scene.add(this.buildPreview);
 }
 updateBuildPreview(){
  if(!this.buildMode)return;
  this.buildRaycaster.setFromCamera(this.buildPointer,this.camera);
  const hits=this.buildRaycaster.intersectObject(this.buildFloor,false);
  if(!hits.length){this.buildPreview.visible=false;return}
  const p=hits[0].point,x=Math.max(-2.5,Math.min(2.5,Math.round(p.x*2)/2)),z=Math.max(-13.5,Math.min(-4.5,Math.round(p.z*2)/2));
  this.buildPreview.position.set(x,.2,z);this.buildPreview.visible=true;
 }
 getOriginalBuildTarget(){
  if(!this.buildMode||!this.buildPreview.visible)return null;
  // Translate the voxel preview back into the original side-view coordinate system.
  return {x:Math.round(this.originX+this.buildPreview.position.x/.045),y:Math.round(this.originY+this.buildPreview.position.z/.045)};
 }
 syncOriginalProps(G){
  if(!G||!Array.isArray(G.props))return;
  const live=new Set();
  G.props.forEach((p,index)=>{
   const key='original-prop-'+(p.id??(p.t+'-'+index));live.add(key);
   let obj=this.entityMeshes.get(key);
   if(!obj){obj=this.makeEntity(p);obj.userData.sourceType=p.t;this.world.add(obj);this.entityMeshes.set(key,obj)}
   obj.position.set((p.x-this.originX)*.045,0,(p.y-this.originY)*.045);
   obj.rotation.y=p.f===-1?Math.PI:0;
   obj.scale.setScalar(p.sz||1);
  });
  for(const [key,obj] of this.entityMeshes){if(key.startsWith('original-prop-')&&!live.has(key)){this.world.remove(obj);this.entityMeshes.delete(key)}}
 }
 requestOriginalPlacement(kind,placeCallback){
  if(typeof placeCallback!=='function')throw new TypeError('Original placement callback is required');
  if(!this.buildMode||!this.buildPreview.visible)return false;
  const target=this.getOriginalBuildTarget();
  // The original callback owns inventory checks, material costs, multiplayer events and persistence.
  placeCallback(kind,target);
  return target;
 }
 placeBuildPiece(kind=this.buildMaterial){
  if(!this.buildMode||!this.buildPreview.visible)return null;
  const x=this.buildPreview.position.x,z=this.buildPreview.position.z,key=x+','+z;
  if(this.buildPieces.has(key))return null;
  const obj=this.makeBuildPiece(kind);obj.position.set(x,.2,z);this.scene.add(obj);this.buildPieces.set(key,obj);return {x,z,kind};
 }
 removeBuildPiece(x,z){
  const key=Math.round(x)+','+Math.round(z),obj=this.buildPieces.get(key);
  if(!obj)return false;this.scene.remove(obj);this.buildPieces.delete(key);return true;
 }
 makeEntity(e){
  if(e.t==='mon'||e.t==='chick'||['blob','pirate','cannon','snow','wolf','golem','drone','walker','gummy','donut','miner','mole','sandman','fatpoop','bat','skel','sand','poop','ptero','circus','slimus','svarka','ungo'].includes(e.t))return monsterModel(e.t==='mon'?(e.k||'blob'):e.t);
  if(e.t==='pk'){const g=new THREE.Group(),m=mat(COLORS.pk);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.24),m);gem.position.y=.28;g.add(gem);return g}
  if(e.t==='kiwi'){const g=new THREE.Group();block(g,.5,.65,.4,mat(COLORS.kiwi),0,.4,0);return g}
  if(['bench','furn','chest','wall','door','mech','moto','turret','couch','toilet'].includes(e.t))return propModel(e.t);
  if(e.t==='tree'){const g=new THREE.Group();block(g,.28,1.5,.28,mat(0x795235),0,.75,0);const crown=new THREE.Mesh(new THREE.ConeGeometry(.8,1.8,7),mat(0x347b48));crown.position.y=2;g.add(crown);return g}
  if(e.t==='cactus'){const g=new THREE.Group();block(g,.28,1.5,.28,mat(0x438c51),0,.75,0);return g}
  const g=new THREE.Group();block(g,.65,.55,.65,mat(COLORS[e.t]||0x777985),0,.27,0);return g;
 }
 syncEntity(e,key=e.id){
  let o=this.entityMeshes.get(key);if(!o){o=this.makeEntity(e);o.userData.sourceType=e.t;this.world.add(o);this.entityMeshes.set(key,o)}
  o.position.set((e.x-this.originX)*.045,0,(e.y-this.originY)*.045);o.rotation.y=e.f===-1?Math.PI:0;
  const ratio=e.mh?Math.max(.25,Math.min(1,e.hp/e.mh)):1;o.scale.setScalar(e.sz||1);o.userData.healthScale=ratio;
 }
 sync(G,{playerId=G?.ci||0,remotePlayers=[]}={}){
  if(!G)return;this.originX=G.x;this.originY=G.y;
  // Render the current original entities as 3D meshes without changing their gameplay data.
  const live=new Set();
  const objects=[...(G.ents||[]),...Object.values(G.rm||{})];
  objects.forEach((e,index)=>{const key=e.id??('fallback-'+e.t+'-'+index);live.add(key);this.syncEntity(e,key)});
  for(const [id,obj] of this.entityMeshes){if(!id.startsWith('original-prop-')&&!live.has(id)){this.world.remove(obj);this.entityMeshes.delete(id)}}
  this.syncOriginalProps(G);
  // Remote players are visual-only replicas; authoritative positions remain in PeerJS state.
  const peers=Array.isArray(remotePlayers)?remotePlayers:Object.entries(remotePlayers||{}).map(([id,p])=>({...p,peerId:id}));
  const peerLive=new Set();
  for(const p of peers){const id=p.peerId??p.id;if(id==null)continue;peerLive.add(id);let model=this.remoteMeshes.get(id);if(!model){model=createCharacter(p.ci||0);this.remoteMeshes.set(id,model);this.scene.add(model)}model.position.set(((p.x??G.x)-this.originX)*.045,0,((p.y??G.y)-this.originY)*.045);model.rotation.y=p.f===-1?Math.PI:0;animateCharacter(model,this.clock.elapsedTime,p.mv?1:0)}
  for(const [id,model] of this.remoteMeshes){if(!peerLive.has(id)){this.scene.remove(model);this.remoteMeshes.delete(id)}}
  // First-person view: the original player sprite is represented by the camera.
  this.camera.position.set(0,1.65,0);this.camera.lookAt(0,0,12);
  this.updateBuildPreview();
  this.renderer.render(this.scene,this.camera);
 }
 resize(w,h){this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h)}
 dispose(){this.renderer.dispose();this.container.removeChild(this.renderer.domElement);this.scene.remove(this.buildFloor,this.buildPreview);for(const o of this.buildPieces.values())this.scene.remove(o);this.buildPieces.clear()}
}
