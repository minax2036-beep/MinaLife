import * as THREE from "three";

const root=document.querySelector("#scene");
const loading=document.querySelector("#loading");
const noticeText=document.querySelector("#notice-text");
const pauseButton=document.querySelector("#pause-button");
const helpPanel=document.querySelector("#help-panel");

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9acbd8);
scene.fog=new THREE.Fog(0x9acbd8,34,90);
const camera=new THREE.PerspectiveCamera(42,1,.1,160);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"low-power"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe5f7ff,0x526b45,2));
const sun=new THREE.DirectionalLight(0xfff0d3,2.1);
sun.position.set(-12,22,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=24;sun.shadow.camera.bottom=-24;
scene.add(sun);

const world=new THREE.Group();scene.add(world);
const water=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({color:0x4cabc0,roughness:.82}));
water.rotation.x=-Math.PI/2;water.position.y=-.45;world.add(water);

function cylinder(radiusTop,radiusBottom,height,color,segments=11,y=0){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,height,segments),new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true}));
 mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;world.add(mesh);return mesh;
}
cylinder(13.8,14.8,1.35,0xd9c18a,11,.05);
cylinder(12.7,13.4,1,0x78a85e,11,.75);
cylinder(7.2,7.5,.12,0x91b96b,9,1.28);

function box(parent,x,y,z,sx,sy,sz,color,rotation=0){
 const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true}));
 m.position.set(x,y,z);m.rotation.y=rotation;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function tree(x,z,scale=1){
 const g=new THREE.Group();g.position.set(x,1.25,z);g.scale.setScalar(scale);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,1.1,5),new THREE.MeshStandardMaterial({color:0x80563a,flatShading:true}));
 trunk.position.y=.5;trunk.castShadow=true;g.add(trunk);
 [0x4d8958,0x629c5d,0x7eaa64].forEach((color,i)=>{
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.72-i*.08,0),new THREE.MeshStandardMaterial({color,flatShading:true,roughness:1}));
  crown.position.set((i-1)*.18,1.12+i*.35,(i%2)*.13);crown.castShadow=true;g.add(crown);
 });
 world.add(g);
}
function rock(x,z,s=1){
 const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.48*s,0),new THREE.MeshStandardMaterial({color:0x8c9690,flatShading:true,roughness:1}));
 m.position.set(x,1.05,z);m.rotation.set(.2,Math.random()*2,.4);m.castShadow=true;world.add(m);
}
[[-8,-5,1.1],[-9,1,.9],[-6,7,1.05],[7,-7,1.1],[9,-1,.95],[7,6,1.15],[1,9,.9],[-2,-9,1.1]].forEach(v=>tree(...v));
[[-10,-3,1],[10,3,.8],[4,9,.7],[-5,8,.8],[8,-5,.7]].forEach(v=>rock(...v));

// Old plaza: worn paving stones and a few missing tiles.
const plaza=new THREE.Group();plaza.position.set(0,1.36,0);world.add(plaza);
const tileColors=[0xaaa99a,0x999b91,0xb7b4a4,0x898f87];
for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
 if((x===-2&&z===1)||(x===2&&z===-2)||(x===1&&z===2))continue;
 box(plaza,x*1.18,-.03+Math.random()*.025,z*1.18,1.08,.12+Math.random()*.035,1.08,tileColors[Math.floor(Math.random()*tileColors.length)],(Math.random()-.5)*.045);
}
// Weathered fountain.
const base=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.18,.34,8),new THREE.MeshStandardMaterial({color:0x777f7b,flatShading:true}));
base.position.y=.22;base.castShadow=true;base.receiveShadow=true;plaza.add(base);
const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.82,.58,.3,8,1,true),new THREE.MeshStandardMaterial({color:0x9ba8a2,side:THREE.DoubleSide,flatShading:true}));
bowl.position.y=.5;bowl.castShadow=true;plaza.add(bowl);
const pool=new THREE.Mesh(new THREE.CircleGeometry(.66,8),new THREE.MeshStandardMaterial({color:0x62b8c4,roughness:.25}));
pool.rotation.x=-Math.PI/2;pool.position.y=.59;plaza.add(pool);
const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,.75,6),new THREE.MeshStandardMaterial({color:0x8a918b,flatShading:true}));
pillar.position.y=.82;pillar.castShadow=true;plaza.add(pillar);

// Wooden sign at the edge of the plaza.
const sign=new THREE.Group();sign.position.set(0,1.3,-5.3);world.add(sign);
box(sign,0,.75,0,1.8,.78,.16,0x8a613e);box(sign,-.55,.05,0,.12,1.35,.12,0x68452f);box(sign,.55,.05,0,.12,1.35,.12,0x68452f);

let target=new THREE.Vector3(0,1.3,0);
let orbit={theta:Math.PI*.25,phi:1.03,radius:25};
const initial={...orbit};
let dragging=false,last={x:0,y:0},paused=false;
function updateCamera(){
 const s=Math.sin(orbit.phi);
 camera.position.set(target.x+orbit.radius*s*Math.sin(orbit.theta),target.y+orbit.radius*Math.cos(orbit.phi),target.z+orbit.radius*s*Math.cos(orbit.theta));
 camera.lookAt(target);
}
updateCamera();
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;last={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointermove",e=>{
 if(!dragging)return;const dx=e.clientX-last.x,dy=e.clientY-last.y;last={x:e.clientX,y:e.clientY};
 orbit.theta-=dx*.006;orbit.phi=THREE.MathUtils.clamp(orbit.phi+dy*.004,.35,1.42);updateCamera();
});
const endDrag=()=>dragging=false;
renderer.domElement.addEventListener("pointerup",endDrag);renderer.domElement.addEventListener("pointercancel",endDrag);
renderer.domElement.addEventListener("wheel",e=>{e.preventDefault();orbit.radius=THREE.MathUtils.clamp(orbit.radius+e.deltaY*.018,13,42);updateCamera();},{passive:false});

document.querySelector("#camera-reset").addEventListener("click",()=>{orbit={...initial};updateCamera();});
pauseButton.addEventListener("click",()=>{
 paused=!paused;pauseButton.innerHTML=paused?"▶<span>再開</span>":"Ⅱ<span>一時停止</span>";
 noticeText.textContent=paused?"時間を一時停止しています。":"古びた広場。ここから島の生活が始まります。";
});
document.querySelector("#help-button").addEventListener("click",()=>{helpPanel.hidden=!helpPanel.hidden;});
document.querySelector("#help-close").addEventListener("click",()=>{helpPanel.hidden=true;});

function resize(){
 const w=root.clientWidth,h=root.clientHeight;
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
}
window.addEventListener("resize",resize);resize();
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 clock.getDelta();
 if(!paused)pool.material.opacity=.92+Math.sin(performance.now()*.0015)*.04;
 renderer.render(scene,camera);
}
animate();
setTimeout(()=>loading.classList.add("done"),450);
setTimeout(()=>loading.remove(),1000);
