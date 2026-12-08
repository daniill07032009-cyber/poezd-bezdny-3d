// Procedural character library for the 3D migration.
// The original game's character IDs, names and gameplay abilities remain owned by the original game logic.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export const CHARACTER_LOOKS = [
  ["Тимоха",0xf2f2f2,0x3a2a1a,0xe8b48c,"patch"],
  ["Генри Чаркин",0x4a4f6a,0x2a2a2a,0xe8b48c,"hat"],
  ["Чёрный Вася",0x2c3e50,0x1a1a1a,0xe0a67a,"big"],
  ["Зэйл Зигмунд",0x5b7db1,0xf4f4f4,0xf0c8a8,""],
  ["Пауль Брехт",0x6b4f3a,0x6b5a4a,0xe8b48c,"bottle"],
  ["Лейла Джонс",0xb03a5b,0x3a2216,0xf0c8a8,"long"],
  ["Нурикс Книжнев",0x3a3a4a,0x1c1c1c,0xe8b48c,""],
  ["Нора Робертс",0xe8e8f0,0xf4f4f4,0xf0c8a8,"long"],
  ["Элизабет Норфест",0x2a1a33,0x0d0d0d,0xf0d8d0,"rabbit"],
  ["МофуМофу Старфулл",0xff9ac4,0x1a1a2a,0xf2d2b8,"long"],
  ["Санж Тастунеро",0x4a6a4a,0x111111,0xe6c28a,""],
  ["Рэй Синсерус",0x3a3a3a,0x2a1a10,0xe8b48c,"patch"],
  ["Чарли Кэмо",0xd4a017,0x3a2a1a,0xe8b48c,"shades"],
  ["Куплинов",0x7a3b3b,0x5a4020,0xf0c8a8,"big"],
  ["Серафим",0xe8e0ff,0xfafaff,0xf0d8c8,"halo"]
];

const mat = (color, roughness=.72, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
function mesh(geo, material, parent, position, scale) {
  const o = new THREE.Mesh(geo,material);
  o.position.set(...position);
  if(scale)o.scale.set(...scale);
  o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function limb(parent, material, a, b, radius=.105) {
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);
  const o=mesh(new THREE.CapsuleGeometry(radius,Math.max(.02,d.length()-radius*2),4,8),material,parent,A.clone().add(B).multiplyScalar(.5).toArray());
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;
}
export function createCharacter(id) {
  const spec=CHARACTER_LOOKS[id]||CHARACTER_LOOKS[0];
  const [name,coatColor,hairColor,skinColor,trait]=spec;
  const root=new THREE.Group();root.name=name;
  const coat=mat(coatColor),hair=mat(hairColor),skin=mat(skinColor),dark=mat(0x25212a),shoe=mat(0x171820),eye=mat(0x17131a),white=mat(0xffffff),gold=mat(0xd6a64e,.35,.55);
  const body=new THREE.Group();root.add(body);
  mesh(new THREE.CapsuleGeometry(trait==="big"?.34:.27,.55,6,12),coat,body,[0,1.02,0],[1,1,0.72]);
  mesh(new THREE.SphereGeometry(.245,24,18),skin,body,[0,1.67,0]);
  mesh(new THREE.SphereGeometry(.255,24,12,0,Math.PI*2,0,Math.PI*.55),hair,body,[0,1.76,-.015]);
  // Face, eyes and nose face toward local +Z.
  for(const x of [-.085,.085])mesh(new THREE.SphereGeometry(.025,10,8),eye,body,[x,1.69,.218],[1,1,.45]);
  mesh(new THREE.SphereGeometry(.022,8,8),skin,body,[0,1.625,.24],[.8,.8,.7]);
  mesh(new THREE.BoxGeometry(.13,.018,.012),dark,body,[0,1.575,.228]);
  // Hair silhouette, ears and side locks.
  for(const x of [-1,1]){
    mesh(new THREE.SphereGeometry(.055,10,8),skin,body,[x*.245,1.66,0]);
    if(trait==="long")mesh(new THREE.CapsuleGeometry(.045,.42,4,8),hair,body,[x*.205,1.43,-.015],[1,1,.8]);
  }
  const legs=[];
  for(const x of [-.13,.13]){
    const leg=new THREE.Group();leg.position.set(x,.73,0);body.add(leg);
    mesh(new THREE.CapsuleGeometry(.085,.38,4,8),dark,leg,[0,-.19,0]);
    mesh(new THREE.BoxGeometry(.17,.11,.29),shoe,leg,[0,-.43,.055]);
    legs.push(leg);
  }
  const arms=[];
  for(const x of [-1,1]){
    const arm=new THREE.Group();arm.position.set(x*.29,1.27,0);body.add(arm);
    limb(arm,coat,[0,0,0],[x*.045,-.34,.015],.085);
    mesh(new THREE.SphereGeometry(.075,12,10),skin,arm,[x*.045,-.39,.025]);
    arms.push(arm);
  }
  if(trait==="hat"){
    mesh(new THREE.CylinderGeometry(.2,.2,.045,20),dark,body,[0,1.91,0]);
    mesh(new THREE.CylinderGeometry(.13,.15,.17,20),dark,body,[0,2.015,0]);
  }
  if(trait==="patch"){
    mesh(new THREE.BoxGeometry(.1,.07,.025),dark,body,[.12,1.72,.22]);
    mesh(new THREE.BoxGeometry(.13,.025,.03),gold,body,[.12,1.77,.22]);
  }
  if(trait==="shades"){
    for(const x of [-.085,.085])mesh(new THREE.BoxGeometry(.09,.055,.035),dark,body,[x,1.69,.235]);
    mesh(new THREE.BoxGeometry(.08,.018,.025),dark,body,[0,1.7,.235]);
  }
  if(trait==="halo"){
    const halo=mesh(new THREE.TorusGeometry(.22,.018,8,32),gold,body,[0,2.02,0]);
    halo.rotation.x=Math.PI/2;
  }
  if(trait==="bottle"){
    const bottle=mat(0x328451,.25,.15);
    mesh(new THREE.CylinderGeometry(.035,.045,.2,10),bottle,arms[1],[.08,-.3,.04]);
    mesh(new THREE.CylinderGeometry(.018,.018,.045,8),gold,arms[1],[.08,-.18,.04]);
  }
  if(trait==="rabbit"){
    const pink=mat(0xff9bc9),rabbit= new THREE.Group();body.add(rabbit);rabbit.position.set(.31,1.12,-.02);
    mesh(new THREE.SphereGeometry(.09,12,10),pink,rabbit,[0,0,0]);
    for(const x of [-.045,.045])mesh(new THREE.CapsuleGeometry(.025,.16,4,8),pink,rabbit,[x,.14,0],[1,1,.7]);
  }
  root.userData={characterId:id,characterName:name,body,legs,arms,trait};
  return root;
}
export function animateCharacter(model,time,speed=1) {
  const {legs=[],arms=[],body}=model.userData;
  const moving=Math.min(1,Math.abs(speed));
  legs.forEach((leg,i)=>leg.rotation.x=Math.sin(time*9+i*Math.PI)*.55*moving);
  arms.forEach((arm,i)=>arm.rotation.x=Math.sin(time*9+i*Math.PI+Math.PI)*.35*moving);
  if(body)body.position.y=Math.abs(Math.sin(time*9))*.035*moving;
}
