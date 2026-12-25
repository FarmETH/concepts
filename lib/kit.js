import * as THREE from './three.module.min.js';
export {THREE};
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const seg=(p,a,b)=>cl((p-a)/(b-a));
export const out=t=>1-Math.pow(1-t,3);
export const back=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
export const mix=(a,b,t)=>a+(b-a)*t;
export function stage(canvas,{fov=32,exposure=1.05}={}){
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,1.75));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=exposure;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(fov,1,.1,400);
  const fit=()=>{const b=canvas.parentElement.getBoundingClientRect();r.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
  return{r,scene,cam,narrow:()=>cam.aspect<.9}}
export function sun(scene,{color=0xffe2bd,int=3,pos=[20,30,16],size=26}={}){const s=new THREE.DirectionalLight(color,int);s.position.set(...pos);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:1,far:140});s.shadow.bias=-.0006;s.shadow.normalBias=.04;scene.add(s);return s}
export const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
export function box(w,h,d,m,x=0,y=0,z=0){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y+h/2,z);b.castShadow=b.receiveShadow=true;return b}
export function tree(h=2,c=0x5d7a4b){const g=new THREE.Group();g.add(box(.09*h,h*.5,.09*h,mat(0x6b5140)));for(const [x,y,z,s] of [[0,.8,0,.38],[.22,.62,.1,.27],[-.2,.66,-.12,.28]]){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(s*h,1),mat(c,{flatShading:true}));m.position.set(x*h,y*h,z*h);m.castShadow=true;g.add(m)}return g}
export function rng(s=7){return()=>(s=(s*16807)%2147483647)/2147483647}
export function scrollP(el){let p=0;const t=()=>{const b=el.getBoundingClientRect();return cl(-b.top/(b.height-innerHeight))};return()=>{const g=t();p=still?g:p+(g-p)*.09;if(Math.abs(g-p)<.0004)p=g;return p}}
export function loop(el,f){let on=true;new IntersectionObserver(e=>on=e[0].isIntersecting).observe(el);const c=new THREE.Clock();const t=()=>{requestAnimationFrame(t);if(on)f(c.getElapsedTime())};t()}
