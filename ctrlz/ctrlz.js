import * as THREE from 'three';

/* ctrlz / eigenständige Welt. Kein Eingriff in die bestehende camOu-Szene. */
const stage = document.getElementById('scene');
const phase = document.getElementById('phase');
const hint = document.getElementById('hint');
const release = document.getElementById('release');
const moonAction = document.getElementById('moon-action');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f5f3ef');
const camera = new THREE.PerspectiveCamera(38, 1, .1, 150);
const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
stage.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight('#ffffff','#7e8b90',2.2));
const key = new THREE.DirectionalLight('#ffffff',2.7);key.position.set(-5,7,8);scene.add(key);
const fill = new THREE.PointLight('#88c8c8',35,35);fill.position.set(5,-3,4);scene.add(fill);

function mineralTexture(base, seed=1){
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const x=c.getContext('2d');const data=x.createImageData(c.width,c.height);
 const rgb=new THREE.Color(base);
 for(let y=0;y<c.height;y++)for(let i=0;i<c.width;i++){
   const u=i/c.width,v=y/c.height;
   const wave=Math.sin(u*49+Math.cos(v*18+seed)*5)*.16+Math.cos(v*51+Math.sin(u*25)*3)*.13;
   const strata=Math.sin(u*17+v*37+seed)*.12;
   const grain=(Math.sin(i*12.9898+y*78.233+seed)*43758.5453)%1;
   const n=Math.max(.48,Math.min(1.32,.92+wave+strata+grain*.065));
   const p=(y*c.width+i)*4;
   data.data[p]=Math.min(255,rgb.r*255*n);
   data.data[p+1]=Math.min(255,rgb.g*255*n);
   data.data[p+2]=Math.min(255,rgb.b*255*n);
   data.data[p+3]=255;
 }
 x.putImageData(data,0,0);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t;
}
const planet=new THREE.Mesh(new THREE.SphereGeometry(3.2,96,64),new THREE.MeshStandardMaterial({map:mineralTexture('#a1768b',11),roughness:.94}));
scene.add(planet);
const moonPivot=new THREE.Group();scene.add(moonPivot);
const moon=new THREE.Mesh(new THREE.SphereGeometry(.94,80,56),new THREE.MeshStandardMaterial({map:mineralTexture('#8da9a9',29),roughness:.88,metalness:.04}));
moonPivot.add(moon);
const orbitRadius=6.15;
moon.position.set(0,0,-orbitRadius); // Zu Beginn vom Planeten verdeckt.
const orbitLinePts=[];for(let i=0;i<=180;i++){const a=i/180*Math.PI*2;orbitLinePts.push(new THREE.Vector3(Math.sin(a)*orbitRadius,0,Math.cos(a)*orbitRadius));}
const orbitLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(orbitLinePts),new THREE.LineBasicMaterial({color:'#96aeb0',transparent:true,opacity:.26}));
scene.add(orbitLine);
// Anfangs frontal auf den Planeten. Der Mond liegt exakt dahinter.
camera.position.set(0,1.05,15.7);camera.lookAt(0,0,0);
const startCam=camera.position.clone();
const orbitCam=new THREE.Vector3(10.4,4.1,13.5);
const moonCamOffset=new THREE.Vector3(2.8,1.15,4.4);
const clock=new THREE.Clock();
let phaseMode='reveal', started=performance.now(), frozenOrbit=0;
let dragging=false,dragX=0,dragY=0,manualYaw=0,manualPitch=0;
const ease=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t)};
const blend=(a,b,t)=>a.clone().lerp(b,ease(t));
function begin(){
 phaseMode='reveal';started=performance.now();frozenOrbit=0;manualYaw=0;manualPitch=0;
 release.hidden=true;moonAction.hidden=true;
 phase.textContent='01 / PERSPEKTIVENWECHSEL';hint.textContent='Ein Mond wartet hinter dem Planeten.';
}
function skip(){phaseMode='arrive';started=performance.now();frozenOrbit=.9;release.hidden=true;moonAction.hidden=true;}
function showRelease(){release.hidden=false;moonAction.hidden=true;phase.textContent='03 / CTRLZ';hint.textContent='Die Single auf dem Mond.';}
document.getElementById('replay').addEventListener('click',begin);
document.getElementById('skip').addEventListener('click',skip);
moonAction.addEventListener('click',showRelease);
document.getElementById('close-release').addEventListener('click',()=>{release.hidden=true;moonAction.hidden=false});
renderer.domElement.addEventListener('pointerdown',e=>{if(phaseMode!=='explore')return;dragging=true;dragX=e.clientX;dragY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;manualYaw+=(e.clientX-dragX)*.004;manualPitch=THREE.MathUtils.clamp(manualPitch+(e.clientY-dragY)*.003,-.55,.55);dragX=e.clientX;dragY=e.clientY});
for(const type of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(type,()=>dragging=false);
function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false)}
window.addEventListener('resize',resize);resize();
if(reduceMotion){phaseMode='explore';frozenOrbit=.9;moonAction.hidden=false;phase.textContent='03 / CTRLZ';hint.textContent='Mond entdeckt. Single ansehen.'}
function animate(){
 requestAnimationFrame(animate);
 const now=performance.now(),elapsed=(now-started)/1000;
 planet.rotation.y+=.00055;
 let angle=0;
 if(phaseMode==='reveal'){
   const u=ease(elapsed/3.2);
   angle=.9*u;
   camera.position.copy(blend(startCam,orbitCam,u));
   camera.lookAt(0,0,0);
   if(elapsed>=3.2){phaseMode='approach';started=now;frozenOrbit=angle;phase.textContent='02 / DER MOND';hint.textContent='Die Kamera folgt dem neu entdeckten Himmelskörper.'}
 }else if(phaseMode==='approach'){
   const u=ease(elapsed/3.1);angle=frozenOrbit+elapsed*.075;
   moonPivot.rotation.y=angle;
   const target=moon.getWorldPosition(new THREE.Vector3());
   const destination=target.clone().add(moonCamOffset);
   camera.position.copy(blend(orbitCam,destination,u));
   camera.lookAt(new THREE.Vector3().lerp(target,u));
   if(elapsed>=3.1){phaseMode='explore';started=now;frozenOrbit=angle;moonAction.hidden=false;phase.textContent='03 / CTRLZ';hint.textContent='Der Mond ist angekommen. Single ansehen.'}
 }else if(phaseMode==='arrive'){
   const u=ease(elapsed/1.6);angle=frozenOrbit;
   moonPivot.rotation.y=angle;
   const target=moon.getWorldPosition(new THREE.Vector3());
   camera.position.copy(blend(startCam,target.clone().add(moonCamOffset),u));
   camera.lookAt(target.clone().multiplyScalar(u));
   if(elapsed>=1.6){phaseMode='explore';started=now;moonAction.hidden=false;phase.textContent='03 / CTRLZ';hint.textContent='Der Mond ist angekommen. Single ansehen.'}
 }else{
   angle=frozenOrbit;
   const target=moon.getWorldPosition(new THREE.Vector3());
   const yaw=manualYaw;
   const offset=new THREE.Vector3(Math.sin(yaw)*4.7,1.15+manualPitch*3,Math.cos(yaw)*4.7);
   // Erkundung ohne Veränderung der Umlaufbahn.
   camera.position.lerp(target.clone().add(offset),.07);
   camera.lookAt(target);
 }
 moonPivot.rotation.y=angle;
 orbitLine.rotation.y=0;
 renderer.render(scene,camera);
}
animate();
