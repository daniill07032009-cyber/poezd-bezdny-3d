// Three.js visual adapter for the original game's state.
// It is intentionally read-only: it never mutates G, entities, inventory, timers or network state.
// Call adapter.sync(G, {playerId, remotePlayers}) after the original upd(dt).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createCharacter, animateCharacter} from './characters3d.js';

const COLORS={tree:0x397b45,cactus:0x4c9a58,rock:0x777985,ore:0x61b8c7,tilti:0x9a70dc,pk:0xffd36a,bench:0x98633b,furn:0x606775,chest:0x9a713a,wall:0x817d91,door:0x8c6748,mech:0x8994a8,moto:0xb84b43,turret:0x697d91,mon:0x803b69,chick:0xe6b84e,kiwi:0x55c9a0};
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.72});
function block(parent,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function monsterModel(kind){
 const g=new THREE.Group(),c=mat(COLORS[kind]||0x8b456d),dark=mat(0x211725),glow=new THREE.MeshStandardMaterial({color:0xff5577,emissive:0x8b102d,emissiveIntensity:1.6});
 block(g,.8,1.15,.55,c,0,.65,0);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),c);head.position.y=1.45;head.castShadow=true;g.add(head);
 for(const x of [-.13,.13]){const e=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),glow);e.position.set(x,1.5,.29);g.add(e)}
 for(const x of [-.23,.23])block(g,.18,.7,.2,c,x,.35,0);
 return g;
}
function propModel(kind){
 const g=new THREE.Group(),wood=mat(0x805638),metal=mat(0x656b79),trim=mat(0xb87943);
 if(kind==='bench'){block(g,1.1,.18,.75,wood,0,.78,0);for(const x of [-.42,.42])block(g,.14,.75,.14,wood,x,.36,0);block(g,.3,.12,.2,metal,.15,.94,.04)}
 else if(kind==='furn'){block(g,.85,1,.8,metal,0,.5,0);block(g,.52,.42,.08,mat(0xff8138),0,.36,.42)}
 else if(kind==='chest'){block(g,.9,.55,.7,wood,0,.3,0);block(g,.95,.14,.75,trim,0,.63,0)}
 else if(kind==='mech'){block(g,1.25,1.55,.8,metal,0,.85,0);block(g,.85,.5,.65,trim,0,1.9,0)}
 else if(kind==='moto'){block(g,1.25,.35,.45,mat(0xb83e3e),0,.55,0);for(const x of [-.48,.48]){const w=new THREE.Mesh(new THREE.TorusGeometry(.25,.07,8,16),mat(0x24242b));w.rotation.y=Math.PI/2;w.position.set(x,.25,0);g.add(w)}}
 else {block(g,.8,.8,.8,kind==='wall'?metal:wood,0,.4,0)}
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
 }
 makeEntity(e){
  if(e.t==='mon'||e.t==='chick')return monsterModel(e.k||e.t);
  if(e.t==='pk'){const g=new THREE.Group(),m=mat(COLORS.pk);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.24),m);gem.position.y=.28;g.add(gem);return g}
  if(e.t==='kiwi'){const g=new THREE.Group();block(g,.5,.65,.4,mat(COLORS.kiwi),0,.4,0);return g}
  if(['bench','furn','chest','wall','door','mech','moto','turret'].includes(e.t))return propModel(e.t);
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
  const objects=[...(G.ents||[]),...(G.props||[]),...Object.values(G.rm||{})];
  objects.forEach((e,index)=>{const key=e.id??('fallback-'+e.t+'-'+index);live.add(key);this.syncEntity(e,key)});
  for(const [id,obj] of this.entityMeshes){if(!live.has(id)){this.world.remove(obj);this.entityMeshes.delete(id)}}
  // Remote players are visual-only replicas; authoritative positions remain in PeerJS state.
  const peers=Array.isArray(remotePlayers)?remotePlayers:Object.entries(remotePlayers||{}).map(([id,p])=>({...p,peerId:id}));
  const peerLive=new Set();
  for(const p of peers){const id=p.peerId??p.id;if(id==null)continue;peerLive.add(id);let model=this.remoteMeshes.get(id);if(!model){model=createCharacter(p.ci||0);this.remoteMeshes.set(id,model);this.scene.add(model)}model.position.set(((p.x??G.x)-this.originX)*.045,0,((p.y??G.y)-this.originY)*.045);model.rotation.y=p.f===-1?Math.PI:0;animateCharacter(model,this.clock.elapsedTime,p.mv?1:0)}
  for(const [id,model] of this.remoteMeshes){if(!peerLive.has(id)){this.scene.remove(model);this.remoteMeshes.delete(id)}}
  // First-person view: the original player sprite is represented by the camera.
  this.camera.position.set(0,1.65,0);this.camera.lookAt(0,1.65,12);
  this.renderer.render(this.scene,this.camera);
 }
 resize(w,h){this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h)}
 dispose(){this.renderer.dispose();this.container.removeChild(this.renderer.domElement)}
}
