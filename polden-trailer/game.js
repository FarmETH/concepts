import * as T from '../lib/three.module.min.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export {clamp,mix,ss};
const LOW=-.55;
export const th=(x,z)=>.55*Math.sin(.11*x+.6)*Math.sin(.13*z+.4)+.28*Math.sin(.27*x-.21*z)-5*ss(30,62,Math.abs(z))-3*ss(14,50,-x)+.25;
const SITES=[{x:34,z:5,h:2.9},{x:76,z:-8,h:3.9},{x:118,z:7,h:4.9},{x:160,z:-6,h:5.9},{x:207,z:2,h:7.6}];
const HIGH=[1.7,2.5,3.3,4.2,5.2],DRY=[8,7.5,7,6.5,6];
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---------- level ----------
export function makeLevel(){
  const R=rng(11),rocks=[{x:0,z:0,r:4.2,h:2.3}],shells=[],crabs=[],legs=[];let prev={x:0,z:0,r:4.2};
  SITES.forEach((s,k)=>{s.r=k==4?6:4.6;const n=Math.ceil(s.h/1.25)-1,steps=[];
    const sx=s.x-s.r-1.1-n*3.5,side=k%2?1:-1;
    for(let i=0;i<n;i++)steps.push({x:sx+i*3.5,z:s.z+side*(n-1-i)*1.25,r:1.75+.25*((i*7+k)%3)/2,h:s.h*(i+1)/(n+1)});
    const a={x:prev.x+prev.r+3,z:prev.z},b={x:steps[0].x-4,z:steps[0].z},m=8,way=[];
    for(let i=0;i<=m;i++){const t=i/m,x=mix(a.x,b.x,t),z=mix(a.z,b.z,ss(0,1,t))+Math.sin(t*Math.PI)*(k%2?-4:4);way.push({x,z});if(i>0&&i<m)shells.push({x,z,on:true})}
    const c=way[k%2?5:4],c2=way[7];crabs.push({x:c.x+1.5,z0:c.z,a:3.2,ph:k*1.3,sp:1.3+k*.12});if(k>1)crabs.push({x:way[2].x+2,z0:way[2].z,a:4,ph:k,sp:1.5});
    rocks.push(...steps,{x:s.x,z:s.z,r:s.r,h:s.h,main:k});legs.push({way,steps,s});prev=s});
  for(let i=0;i<46;i++){const x=-20+R()*250,z=(R()<.5?-1:1)*(15+R()*22);if(rocks.every(q=>Math.hypot(q.x-x,q.z-z)>q.r+5))rocks.push({x,z,r:1.2+R()*2.6,h:.6+R()*3.4,deco:1})}
  return{rocks,shells,crabs,legs}}
// ---------- simulation: no drawing here ----------
export class Sim{
  constructor(){this.L=makeLevel();this.ev=[];this.reset()}
  reset(){const L=this.L;L.shells.forEach(s=>s.on=true);L.crabs.forEach(c=>{c.flip=0});this.ev.length=0;
    this.t=0;this.p={x:0,y:2.3,z:0,vx:0,vy:0,vz:0,g:true,face:0,coy:0,stun:0,run:0,land:0,hit:0};this.rung=0;this.ringT=[];this.score=0;
    this.phase='ebb';this.pt=0;this.ebbFrom=HIGH[0];this.left=9;this.B=HIGH[0];this.F=null;this.sw=0;this.won=0;this.falls=0;this.home={x:0,y:2.3,z:0}}
  get H(){return HIGH[Math.min(this.rung,4)]}
  level(x,z){if(this.F==null)return this.B;const d=this.F+2.5*Math.sin(.13*z+.9*this.t)-x;return this.B+(this.Hs-this.B)*ss(-.5,3.5,d)+2*Math.exp(-(((d-3)/2.4)**2))}
  ground(x,z,y){let g=th(x,z);for(const r of this.L.rocks)if(r.h>g&&y>=r.h-.45&&Math.hypot(x-r.x,z-r.z)<r.r)g=r.h;return g}
  log(k,d={}){this.ev.push({k,t:this.t,...d})}
  tide(dt){this.pt+=dt;const T=this.pt;
    if(this.phase=='ebb'){const h=this.ebbFrom??HIGH[0];this.B=mix(h,LOW,ss(0,3,T));if(T>3){this.phase='dry';this.pt=0;this.B=LOW}}
    else if(this.phase=='dry'){this.left=DRY[Math.min(this.rung,4)]-T;if(this.left<=0&&!this.won){this.phase='surge';this.pt=0;this.F=this.p.x-78;this.Hs=this.H;this.log('surge')}}
    else if(this.phase=='surge'){this.F+=15.5*dt;if(this.F>Math.max(this.p.x+95,130+this.p.x)){this.phase='high';this.pt=0;this.B=this.Hs;this.F=null}}
    else if(this.phase=='high'&&T>.8){this.phase='ebb';this.pt=0;this.ebbFrom=this.B}}
  step(dt,inp){this.t+=dt;const p=this.p,L=this.L;this.tide(dt);
    for(const c of L.crabs){c.z=c.z0+Math.sin(this.t*c.sp+c.ph)*c.a;c.dir=Math.cos(this.t*c.sp+c.ph);if(c.flip>0)c.flip-=dt}
    if(this.sw>0){this.sw+=dt;const l=this.level(p.x,p.z);p.x+=(this.F!=null?13:3)*dt*Math.max(0,1-this.sw/3);p.y=mix(p.y,l+.75,1-Math.exp(-7*dt));
      if(this.sw>2.3){this.sw=0;this.falls++;Object.assign(p,this.home,{vx:0,vy:0,vz:0,g:true,stun:0});this.phase='ebb';this.pt=0;this.ebbFrom=Math.max(this.H,1);this.F=null}return}
    p.stun=Math.max(0,p.stun-dt);p.land=Math.max(0,p.land-dt);p.hit=Math.max(0,p.hit-dt);
    const wd=this.level(p.x,p.z)-p.y;let ax=inp.x||0,az=inp.z||0;const m=Math.hypot(ax,az);if(m>1){ax/=m;az/=m}if(p.stun>0)ax=az=0;
    const sp=9.2*(wd>.3?.62:1),k=1-Math.exp(-(p.g?11:5)*dt);if(!(p.stun>0&&!p.g)){p.vx+=(ax*sp-p.vx)*k;p.vz+=(az*sp-p.vz)*k}
    p.coy=p.g?.1:p.coy-dt;
    if(inp.jump&&p.coy>0&&p.stun<=0){p.vy=11.2;p.g=false;p.coy=0;this.log('jump')}
    p.vy-=(p.vy>0&&!inp.jump?34:26)*dt;const oy=p.y;
    p.x=clamp(p.x+p.vx*dt,-9,232);p.z=clamp(p.z+p.vz*dt,-31,31);p.y+=p.vy*dt;
    for(const r of L.rocks)if(p.y<r.h-.45){const dx=p.x-r.x,dz=p.z-r.z,d=Math.hypot(dx,dz),q=r.r+.4;if(d<q&&d>.01){p.x=r.x+dx/d*q;p.z=r.z+dz/d*q}}
    const g=this.ground(p.x,p.z,Math.max(oy,p.y));const was=p.g;
    if(p.y<=g||(was&&p.vy<=0&&p.y-g<.35)){if(!was&&p.vy<-4){p.land=.16;this.log('land')}p.y=g;p.vy=0;p.g=true}else p.g=false;
    const v=Math.hypot(p.vx,p.vz);if(v>.6){const a=Math.atan2(p.vx,p.vz);let d=a-p.face;d=Math.atan2(Math.sin(d),Math.cos(d));p.face+=d*(1-Math.exp(-14*dt))}
    if(p.g){const o=p.run;p.run+=v*dt*.95;if(Math.floor(o/Math.PI)!=Math.floor(p.run/Math.PI)&&v>2)this.log('foot',{x:p.x,y:p.y,z:p.z,w:wd>0})}
    for(const s of L.shells)if(s.on&&Math.hypot(s.x-p.x,s.z-p.z)<1.4&&Math.abs(th(s.x,s.z)+.6-p.y)<2.2){s.on=false;this.score++;this.log('shell',{x:s.x,y:th(s.x,s.z)+.7,z:s.z})}
    for(const c of L.crabs)if(c.flip<=0&&p.stun<=0){const y=th(c.x,c.z);if(Math.hypot(c.x-p.x,c.z-p.z)<1.35&&p.y-y<1.2){if(p.vy<-2&&p.y-y>.25){p.vy=12;p.g=false;c.flip=3;this.log('stomp',{x:c.x,y,z:c.z})}else{p.vx=-9;p.vy=7;p.g=false;p.stun=.7;this.log('crab',{x:c.x,y,z:c.z})}}}
    if(this.rung<5){const s=SITES[this.rung];if(Math.hypot(s.x+.8-p.x,s.z-p.z)<(this.rung==4?3.4:2.7)&&p.y>s.h-.4){this.ringT[this.rung]=this.t;p.hit=.35;this.log('bell',{i:this.rung,x:s.x+.8,y:s.h+2.4*(this.rung==4?1.7:1),z:s.z});this.home={x:s.x-2,y:s.h,z:s.z};this.rung++;if(this.rung==5)this.won=this.t}}
    if(this.level(p.x,p.z)-p.y>1.15){this.sw=dt;this.log('swept',{x:p.x,y:p.y,z:p.z})}}
}
// ---------- scripted input: presses the same controls a player has ----------
export class Bot{
  constructor(o={}){this.o=o;this.leg=-1;this.i=0;this.wait=true;this.j=0}
  get(s){const p=s.p,o={x:0,z:0,jump:false};if(s.sw>0){this.leg=-1;this.wait=true;return o}
    if(s.rung>=5)return o;if(this.leg!=s.rung){this.leg=s.rung;this.i=0;this.wait=true;this.w0=s.t}
    if(this.wait){const g=this.o.gap?.[this.leg];if(g!=null?(s.phase=='surge'&&s.t-s.pt>this.w0&&p.x-s.F<g):(s.phase=='dry'||(s.phase=='ebb'&&s.pt>1.9)))this.wait=false;else return o}
    const L=s.L.legs[this.leg],pts=[...L.way.map(q=>({...q,rad:1.5})),...L.steps.map(q=>({...q,rad:.9})),{x:L.s.x-.4,z:L.s.z,h:L.s.h,r:L.s.r,rad:.5}];
    let q=pts[this.i];while(this.i<pts.length-1&&Math.hypot(q.x-p.x,q.z-p.z)<q.rad&&(q.h==null||(p.g&&p.y>q.h-.2)))q=pts[++this.i];
    const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1;o.x=dx/d;o.z=dz/d;if(q.h!=null&&d<1&&!p.g){o.x*=d;o.z*=d}
    if(this.o.stop&&this.leg==this.o.stop[0]&&p.x>this.o.stop[1]){o.x=o.z=0}
    if(p.g&&q.h!=null&&q.h>p.y+.4&&d-q.r<3)this.j=.5;
    for(const c of s.L.crabs)if(p.g&&c.flip<=0&&c.x-p.x>.5&&c.x-p.x<3.3&&Math.abs(c.z-p.z)<2.1)this.j=.5;
    this.j-=1/60;o.jump=this.j>0;return o}}
// ---------- picture ----------
const PAL=[ // sky top, horizon, fog, sun, sunI, hemi, shallow, deep, sand
 [0x6fb9cf,0xffe6c4,0xf3dcc0,0xfff0d2,2.9,1.25,0x74cfc0,0x1a7f89],[0x5c9fc0,0xffd29a,0xf0c89c,0xffd9a0,2.9,1.1,0x62bdb0,0x1a6d7c],
 [0x4f7fa6,0xffab6b,0xe9a070,0xffa860,2.8,.95,0x58a79f,0x1b5569],[0x3a4f78,0xe98068,0xb57874,0xff8f62,2.3,.85,0x4d8f97,0x173f58],
 [0x24344e,0xa8767a,0x6c6676,0xffb08c,2.0,1.05,0x4f8c97,0x15334b],[0x5f97c4,0xffd7a0,0xf0c9a2,0xffdca8,2.9,1.15,0x6cc3b8,0x1c6c80]];
const col=h=>new T.Color(h);
const SURGE=`uniform float uT,uB,uF,uHs,uOn;
float fd(vec2 p){return uF+2.5*sin(.13*p.y+.9*uT)-p.x;}
float lev(vec2 p){float d=fd(p);return uB+uOn*((uHs-uB)*smoothstep(-.5,3.5,d)+2.*exp(-pow((d-3.)/2.4,2.)))+.05*sin(p.x*.7+uT*1.6)+.05*sin(p.y*.9-p.x*.3+uT*1.3);}`;
const NOI=`float h21(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
export class View{
  constructor(canvas,sim,{w,h,dpr=1,shadow=2048}={}){this.s=sim;const r=this.r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
    r.setPixelRatio(dpr);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.14;
    const S=this.sc=new T.Scene();S.fog=new T.Fog(0xffffff,38,170);this.cam=new T.PerspectiveCamera(52,w/h,.1,700);
    this.hemi=new T.HemisphereLight(0xffffff,0xb98d63,1);S.add(this.hemi);const d=this.sun=new T.DirectionalLight(0xffffff,2.5);d.castShadow=true;d.shadow.mapSize.set(shadow,shadow);Object.assign(d.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140});d.shadow.bias=-.0006;d.shadow.normalBias=.05;S.add(d,d.target);
    this.pal=0;this.sky();this.land();this.water();this.props();this.hero();this.pool();this.cp=new T.Vector3(-10,8,0);this.cl=new T.Vector3()}
  mat(c,o={}){return new T.MeshStandardMaterial({color:c,roughness:.85,...o})}
  sky(){this.su={a:{value:col(0)},b:{value:col(0)},s:{value:new T.Vector3()},c:{value:col(0)},uT:{value:0},st:{value:0}};
    const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:this.su,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 d;uniform vec3 a,b,s,c;uniform float uT,st;${NOI}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 k=mix(b,a,pow(smoothstep(0.,.4,y),.7));float q=max(dot(n,normalize(s)),0.);k+=c*(pow(q,420.)*1.6+pow(q,14.)*.22);
      vec2 p=n.xz/(y+.16)*1.25+vec2(uT*.03,0.);float f=fb(p*vec2(1.1,2.1));float cl=smoothstep(mix(.56,.36,st),mix(.66,.62,st),f)*smoothstep(.015,.14,y);
      vec3 cc=mix(mix(b,vec3(1.),.55),mix(a,b,.28)*.62,st);cc=mix(cc,cc*.72,smoothstep(.6,.8,f));k=mix(k,cc,cl*mix(.75,.9,st));
      gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
    this.dome=new T.Mesh(new T.SphereGeometry(400,32,20),m);this.sc.add(this.dome)}
  land(){const g=new T.PlaneGeometry(440,190,330,140);g.rotateX(-Math.PI/2);g.translate(120,0,0);const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,th(P.getX(i),P.getZ(i)));g.computeVertexNormals();
    this.wl={value:0};const m=this.sandM=this.mat(0xe3b985,{roughness:.9});m.onBeforeCompile=s=>{s.uniforms.wl=this.wl;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wp;uniform float wl;'+NOI).replace('#include <color_fragment>',`#include <color_fragment>
      float n=fb(wp.xz*.16);float rp=sin(wp.x*3.1+sin(wp.z*.5)*1.6+n*9.);float w=smoothstep(.62,.02,wp.y-wl+n*.5-.2);
      diffuseColor.rgb*=mix(1.,.9,smoothstep(.1,.7,rp)*smoothstep(.35,.6,n));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.52,.53),w*.85);diffuseColor.rgb*=.93+.14*vn(wp.xz*1.7);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.38,w);')};
    const o=new T.Mesh(g,m);o.receiveShadow=true;this.sc.add(o);
    const R=rng(5),hi=this.mat(0xffffff,{vertexColors:true,flatShading:true,roughness:.95});
    for(const k of this.s.L.rocks){const H=k.h+2.2,G=new T.CylinderGeometry(k.r,k.r*1.22,H,k.r>4?15:10,Math.max(3,Math.round(H/1.1)),false),Q=G.attributes.position,C=[],sd=R()*50;
      for(let i=0;i<Q.count;i++){let x=Q.getX(i),y=Q.getY(i),z=Q.getZ(i);const top=y>H/2-.01,rr=Math.hypot(x,z);if(!top&&rr>.1){const a=Math.atan2(z,x),n=1+.11*Math.sin(a*3+sd+y*1.3)+.07*Math.sin(a*5-y*2.1+sd);x*=n;z*=n}else if(rr>.1){const a=Math.atan2(z,x),n=1+.045*Math.sin(a*3+sd);x*=n;z*=n}Q.setXYZ(i,x,y,z)}
      const N=G.toNonIndexed(),V=N.attributes.position;for(let i=0;i<V.count;i+=3){const y=(V.getY(i)+V.getY(i+1)+V.getY(i+2))/3-H/2+k.h,n=(R()-.5)*.09;const c=y>k.h-.02?col(0xf2dcb4):y>1.7?col(0xc08a68):y>.9?col(0x8f6a5c):col(0x55605a);c.offsetHSL(0,0,n*.6);for(let j=0;j<3;j++)C.push(c.r,c.g,c.b)}
      N.setAttribute('color',new T.Float32BufferAttribute(C,3));N.computeVertexNormals();const M=new T.Mesh(N,hi);M.position.set(k.x,k.h-H/2,k.z);M.castShadow=M.receiveShadow=true;this.sc.add(M)}}
  water(){const W=1024,Hh=512,d=new Uint16Array(W*Hh*4),f=T.DataUtils.toHalfFloat;for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const x=-60+i/(W-1)*340,z=-85+j/(Hh-1)*170;let q=9;for(const r of this.s.L.rocks)q=Math.min(q,Math.hypot(x-r.x,z-r.z)-r.r*1.1);const o=(j*W+i)*4;d[o]=f(th(x,z));d[o+1]=f(q);d[o+3]=f(1)}
    const tx=new T.DataTexture(d,W,Hh,T.RGBAFormat,T.HalfFloatType);tx.magFilter=tx.minFilter=T.LinearFilter;tx.needsUpdate=true;
    this.wu={uT:{value:0},uB:{value:0},uF:{value:0},uHs:{value:0},uOn:{value:0},hm:{value:tx},sh:{value:col(0)},dp:{value:col(0)},sk:{value:col(0)},hz:{value:col(0)},fg:{value:col(0)},sc:{value:col(0)},sd:{value:new T.Vector3()},fr:{value:new T.Vector2(38,170)},li:{value:1}};
    const m=new T.ShaderMaterial({uniforms:this.wu,transparent:true,vertexShader:`${SURGE}varying vec3 w;varying float vd;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;p.y=lev(p.xz);float d=fd(p.xz);w=p;p.x+=uOn*2.1*exp(-pow((d-2.6)/1.7,2.));vd=(viewMatrix*vec4(p,1.)).z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`${SURGE}${NOI}varying vec3 w;varying float vd;uniform sampler2D hm;uniform vec3 sh,dp,sk,hz,fg,sc,sd;uniform vec2 fr;uniform float li;
      void main(){vec2 p=w.xz,uv=vec2((p.x+60.)/340.,(p.y+85.)/170.);vec4 h=texture2D(hm,uv);float L=w.y,de=L-h.r;float d=fd(p);
      float e=.35,nz=.35;vec2 q=p*.55+vec2(-uT*.5,uT*.22);float a=fb(q),ax=fb(q+vec2(e,0.)),az=fb(q+vec2(0.,e));
      float l0=lev(p),lx=lev(p+vec2(.3,0.)),lz=lev(p+vec2(0.,.3));vec3 n=normalize(vec3(-(lx-l0)/.3-(ax-a)*nz*2.4,1.,-(lz-l0)/.3-(az-a)*nz*2.4));
      vec3 v=normalize(cameraPosition-w);float fre=pow(1.-max(dot(n,v),0.),4.);float df=max(dot(n,normalize(sd)),0.);
      vec3 c=mix(sh,dp,smoothstep(.1,2.8,de));c*=(.55+.6*df)*li;c=mix(c,mix(hz,sk,clamp(reflect(-v,n).y*1.6,0.,1.)),fre*.62);c+=sc*pow(max(dot(reflect(-normalize(sd),n),v),0.),90.)*.9;
      float fn=fb(p*1.5+vec2(uT*.35,-uT*.2)),fm=0.;
      fm=max(fm,step(de+.30*fn,.27+.05*sin(uT*1.5)));float rk=h.g+fn*.95-.35;fm=max(fm,step(rk,.34)*step(.1,de));fm=max(fm,step(abs(rk-.85-.25*sin(uT*1.4)),.07)*step(.3,de)*.7);
      float st=fb(vec2(p.y*1.9,L*.55-uT*2.2)+d*.08);float cr=uOn*smoothstep(-.6,.2,d)*(1.-smoothstep(4.2,6.5,d));
      float hg=clamp((L-uB)/max(uHs+2.-uB,.1),0.,1.);fm=max(fm,cr*step(.70-.50*smoothstep(.80,.99,hg)-.45*smoothstep(.22,.0,hg),st));fm=max(fm,uOn*step(4.,d)*step(mix(.50,.8,smoothstep(4.,34.,d)),fb(p*.8+vec2(-uT*.8,0.))));
      vec3 body=mix(dp*1.25,sh*1.15,smoothstep(.15,.85,hg));c=mix(c,body*li*(.8+.35*vn(vec2(p.y*.9,L*.4-uT))),cr*.85);
      c=mix(c,mix(vec3(1.,.98,.93),hz,.12)*(1.15+.55*df)*(.3+.7*li),fm);
      float al=max(mix(.52,.97,smoothstep(0.,1.5,de)),fm);al*=smoothstep(-.02,.05,de);if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)al=1.;
      c=mix(c,fg,smoothstep(fr.x,fr.y,-vd));gl_FragColor=vec4(c,al);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
    const g=new T.PlaneGeometry(420,900,1000,230);g.rotateX(-Math.PI/2);this.wm=new T.Mesh(g,m);this.wm.frustumCulled=false;this.sc.add(this.wm)}
  box(p,w,h,d,m,x,y,z,rx=0,ry=0,rz=0){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
  props(){const S=this.sc,red=this.mat(0xd8452b),cream=this.mat(0xfff0d8),wood=this.mat(0x6b3f2e),brz=this.mat(0xe0a22c,{metalness:.55,roughness:.34,emissive:0xff9a1c,emissiveIntensity:0});this.bells=[];
    const prof=[[0,1.5],[.34,1.47],[.5,1.3],[.56,.95],[.62,.55],[.78,.22],[1,.02],[1.02,-.08],[.9,-.08]].map(a=>new T.Vector2(...a));
    SITES.forEach((s,k)=>{const G=new T.Group(),q=k==4?1.75:1;G.position.set(s.x+.8,s.h,s.z);G.scale.setScalar(q);for(const z of[-1.75,1.75]){this.box(G,.34,3.7,.34,red,0,1.85,z);this.box(G,.3,1.9,.3,red,-.62,.8,z,0,0,-.55);this.box(G,.62,.24,.62,wood,0,.1,z)}
      this.box(G,.44,.36,4.5,cream,0,3.72,0);const roof=new T.Mesh(new T.CylinderGeometry(.05,1.35,1.05,4,1),red);roof.rotation.y=Math.PI/4;roof.scale.z=1.5;roof.position.y=4.42;roof.castShadow=true;G.add(roof);
      const b=new T.Group();b.position.y=3.5;const bm=brz.clone(),L=new T.Mesh(new T.LatheGeometry(prof,28),bm);L.position.y=-1.85;L.castShadow=true;b.add(L);const cl=new T.Mesh(new T.SphereGeometry(.17,12,10),wood);cl.position.y=-1.95;b.add(cl);G.add(b);
      const ring=new T.Mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({color:0xffdf8a,transparent:true,side:T.DoubleSide,depthWrite:false}));const ring2=ring.clone();ring2.material=ring.material.clone();ring.position.y=ring2.position.y=2.4;ring.rotation.x=ring2.rotation.x=-Math.PI/2;ring2.rotation.y=0;G.add(ring,ring2);S.add(G);this.bells.push({b,bm,ring,ring2,G,q});
      const pole=new T.Group();pole.position.set(s.x-1,s.h,s.z+(s.r-1));this.box(pole,.12,5,.12,cream,0,2.5,0);const fl=new T.Mesh(new T.PlaneGeometry(1.9,.9,10,1).translate(.95,0,0),new T.MeshStandardMaterial({color:0xffc81f,side:T.DoubleSide,roughness:.9}));fl.position.y=4.5;fl.castShadow=true;pole.add(fl);S.add(pole);(this.flags??=[]).push(fl)});
    // wreck ribs and stranded boats
    const wr=new T.Group();wr.position.set(56,-.3,15);wr.rotation.set(0,.5,.12);for(let i=0;i<9;i++){const e=1-Math.abs(i-4)/6.5,t=new T.Mesh(new T.TorusGeometry(3.6*e,.22,6,18,Math.PI*(i%3==1?.78:1)),wood);t.rotation.set(0,Math.PI/2,0);t.rotation.z=Math.PI;t.position.set(i*2-8,3.4*e,0);t.castShadow=true;wr.add(t)}this.box(wr,18,.4,.5,wood,0,.1,0);S.add(wr);const w2=wr.clone();w2.position.set(182,-.3,-17);w2.rotation.set(0,-.4,-.15);S.add(w2);
    const boat=(x,z,ry,rz,c)=>{const g=new T.Group(),sh=new T.Shape();sh.moveTo(-2.4,-.9);sh.lineTo(1.2,-.9);sh.quadraticCurveTo(2.9,-.7,3.3,0);sh.quadraticCurveTo(2.9,.7,1.2,.9);sh.lineTo(-2.4,.9);const e=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false}),this.mat(c));e.rotation.x=-Math.PI/2;e.castShadow=true;g.add(e);this.box(g,4.6,.14,1.5,cream,-.1,1.02,0);this.box(g,1.3,1.1,1.1,cream,-1,1.6,0);this.box(g,1.6,.14,1.4,wood,-1,2.2,0);g.position.set(x,th(x,z)-.1,z);g.rotation.set(rz,ry,.06);S.add(g)};
    boat(15,-10,.7,.28,0xd8452b);boat(50,-16,-.5,-.3,0x2c7f86);boat(97,15,2.6,.3,0xffc81f);boat(138,-15,.4,-.26,0xd8452b);boat(140,13,1.1,.3,0x2c7f86);boat(184,12,2.2,.26,0xfff0d8);
    // shells
    const sg=new T.SphereGeometry(.42,14,8,0,Math.PI*2,0,Math.PI/2);{const P=sg.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),n=1+.13*Math.cos(a*9);P.setXYZ(i,P.getX(i)*n,P.getY(i)*.6,P.getZ(i)*n)}sg.computeVertexNormals()}
    this.shM=this.s.L.shells.map(s=>{const m=new T.Mesh(sg,this.mat(0xfff4e6,{emissive:0xff8a70,emissiveIntensity:.28,roughness:.4}));m.castShadow=true;S.add(m);return m});
    const cb=this.mat(0xe2502c,{roughness:.55}),ck=this.mat(0x2a1a1a);this.crM=this.s.L.crabs.map(()=>{const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.72,18,12),cb);b.scale.set(.85,.55,1.15);b.position.y=.62;b.castShadow=true;g.add(b);g.legs=[];for(const s of[-1,1]){for(let i=0;i<3;i++){const l=this.box(g,.13,.75,.13,cb,-.35+i*.32,.38,s*.95,s*.75);g.legs.push(l)}const c=new T.Mesh(new T.SphereGeometry(.34,12,9),cb);c.scale.set(1.1,.8,.8);c.position.set(-.85,.85,s*.72);c.castShadow=true;g.add(c);const e=new T.Mesh(new T.SphereGeometry(.13,8,8),ck);e.position.set(-.45,1.12,s*.26);g.add(e);this.box(g,.07,.3,.07,cb,-.42,.96,s*.26)}S.add(g);return g})}
  hero(){const g=this.h=new T.Group(),b=this.hb=new T.Group();g.add(b);const y=this.mat(0xffc31a,{roughness:.5}),y2=this.mat(0xe89c0c,{roughness:.6}),dk=this.mat(0x22384a),sk=this.mat(0xf0b58c),red=this.mat(0xd8452b);
    const coat=new T.Mesh(new T.LatheGeometry([[.62,.52],[.6,.56],[.5,.95],[.38,1.3],[.2,1.42]].map(a=>new T.Vector2(...a)),20),y);coat.castShadow=true;coat.material=y;y.side=T.DoubleSide;b.add(coat);
    const hd=this.hd=new T.Group();hd.position.y=1.72;b.add(hd);const hood=new T.Mesh(new T.SphereGeometry(.47,22,16),y);hood.castShadow=true;hd.add(hood);const tip=new T.Mesh(new T.ConeGeometry(.22,.42,12),y);tip.position.set(0,.32,-.3);tip.rotation.x=-1;hd.add(tip);const fc=new T.Mesh(new T.SphereGeometry(.36,18,14),sk);fc.position.set(0,-.03,.17);hd.add(fc);const rim=new T.Mesh(new T.TorusGeometry(.35,.07,8,22),y2);rim.position.set(0,-.01,.28);hd.add(rim);for(const s of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.055,8,8),dk);e.scale.y=1.5;e.position.set(s*.13,.02,.515);hd.add(e)}
    const sc=this.scf=new T.Mesh(new T.TorusGeometry(.3,.11,8,18),red);sc.rotation.x=Math.PI/2;sc.position.y=1.38;b.add(sc);this.tail=new T.Mesh(new T.BoxGeometry(.2,.07,.95).translate(0,0,-.5),red);this.tail.position.set(.1,1.36,-.26);this.tail.castShadow=true;b.add(this.tail);
    this.box(b,.56,.6,.28,this.mat(0x2c7f86),0,1,-.5);
    const limb=(x,yy,len,m,r)=>{const p=new T.Group();p.position.set(x,yy,0);const o=new T.Mesh(new T.CapsuleGeometry(r,len,5,10),m);o.position.y=-len/2;o.castShadow=true;p.add(o);b.add(p);return p};
    this.lg=[limb(-.22,.62,.36,dk,.14),limb(.22,.62,.36,dk,.14)];for(const l of this.lg)this.box(l,.27,.2,.44,red,0,-.5,.07);
    this.ar=[limb(-.46,1.24,.42,y,.12),limb(.46,1.24,.42,y,.12)];const ham=new T.Group();ham.position.set(0,-.52,.05);this.box(ham,.09,.09,1.1,this.mat(0x6b3f2e),0,0,.42);this.box(ham,.34,.34,.5,this.mat(0xfff0d8),0,0,.95,Math.PI/2);this.ar[1].add(ham);g.scale.setScalar(1.12);this.sc.add(g)}
  pool(){this.N=900;this.im=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),this.N);this.im.frustumCulled=false;this.im.instanceMatrix.setUsage(T.DynamicDrawUsage);this.sc.add(this.im);this.clear()}
  clear(){this.ps=[];this.R=rng(3);this.ei=0;this.palSet=false}
  emit(x,y,z,vx,vy,vz,r,life,c,g=14){if(this.ps.length>=this.N)this.ps.shift();this.ps.push({x,y,z,vx,vy,vz,r,life,t:0,c,g})}
  fx(dt){const s=this.s,R=this.R;for(;this.ei<s.ev.length;this.ei++){const e=s.ev[this.ei];
      if(e.k=='foot')for(let i=0;i<(e.w?5:3);i++)this.emit(e.x-.2,e.y+.1,e.z,(R()-.5)*2-1.5,1+R()*(e.w?4:1.6),(R()-.5)*2.4,.07+R()*.1,.45,e.w?0xf6fbf4:0xe9c594,7);
      if(e.k=='shell')for(let i=0;i<10;i++){const a=i/10*6.28;this.emit(e.x,e.y,e.z,Math.cos(a)*4,3+R()*3,Math.sin(a)*4,.1,.5,0xfff0d0)}
      if(e.k=='bell')for(let i=0;i<70;i++){const a=R()*6.28,v=4+R()*9;this.emit(e.x,e.y,e.z,Math.cos(a)*v,2+R()*10,Math.sin(a)*v,.07+R()*.14,1+R()*.6,i%3?0xffc62a:0xfff3c8,12)}
      if(e.k=='land')for(let i=0;i<7;i++){const a=i/7*6.28;this.emit(s.p.x,s.p.y+.1,s.p.z,Math.cos(a)*3,1,Math.sin(a)*3,.12,.4,0xf2dcb4,5)}
      if(e.k=='crab'||e.k=='stomp')for(let i=0;i<12;i++)this.emit(e.x,e.y+.5,e.z,(R()-.5)*8,3+R()*4,(R()-.5)*8,.1,.6,0xffe2b0);
      if(e.k=='swept')for(let i=0;i<60;i++)this.emit(e.x,e.y+1.5,e.z,6+R()*9,3+R()*9,(R()-.5)*10,.06+R()*.16,1.1,0xf6fbf4)}
    if(s.F!=null){for(let i=0;i<9;i++){const z=s.p.z+(R()-.5)*60,x=s.F+2.5*Math.sin(.13*z+.9*s.t)-1.2;this.emit(x,s.Hs+1.3,z,13+R()*6,2+R()*6,(R()-.5)*3,.04+R()*R()*.17,.9,0xf8fbf2,17)}
      for(const r of s.L.rocks)if(Math.abs(s.F-1-r.x+r.r)<.28&&Math.abs(r.z-s.p.z)<26)for(let i=0;i<26;i++)this.emit(r.x-r.r,Math.min(r.h,s.Hs)+.5,r.z+(R()-.5)*r.r*2,2+R()*7,6+R()*10,(R()-.5)*7,.06+R()*R()*.24,1.3,0xf8fbf2,16)}
    for(const q of this.ps){q.t+=dt;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt}this.ps=this.ps.filter(q=>q.t<q.life)}
  play(dt){const p=this.s.p;const t=new T.Vector3(p.x-10.5,Math.max(p.y*.75+6.3,5.5),p.z*.8),l=new T.Vector3(p.x+7,p.y*.8+1,p.z*.9),k=1-Math.exp(-5*dt);this.cp.lerp(t,k);this.cl.lerp(l,1-Math.exp(-8*dt));this.cam.position.copy(this.cp);this.cam.lookAt(this.cl);this.cam.fov=56;this.cam.updateProjectionMatrix()}
  sync(dt=1/60){const s=this.s,p=s.p,t=s.t;
    let tp=s.won?4+ss(.2,2.6,t-s.won):Math.min(4,s.rung);if(!this.palSet){this.pal=tp;this.palSet=true}this.pal+=(tp-this.pal)*(s.won?1:1-Math.exp(-.9*dt));const a=Math.min(4,Math.floor(this.pal)),f=this.pal-a,A=PAL[a],Bb=PAL[a+1]||A,m=i=>col(A[i]).lerp(col(Bb[i]),f),n=i=>mix(A[i],Bb[i],f);
    const fog=m(2),sunc=m(3);this.sc.fog.color.copy(fog);this.sun.color.copy(sunc);this.sun.intensity=n(4);this.hemi.intensity=n(5);this.hemi.color.copy(m(0)).lerp(col(0xffffff),.55);
    const sd=new T.Vector3(-.3,mix(.64,.36,clamp(this.pal/4))+(this.pal>4?(this.pal-4)*.14:0),-.62).normalize();const U=this.su;U.a.value.copy(m(0));U.b.value.copy(m(1));U.c.value.copy(sunc);U.s.value.copy(sd);U.uT.value=t;U.st.value=this.pal>4?5-this.pal:ss(2.2,4,this.pal);
    this.sun.target.position.set(p.x+6,0,p.z);this.sun.position.copy(this.sun.target.position).addScaledVector(sd,70);
    const w=this.wu;w.uT.value=t;w.uB.value=s.B;w.uF.value=s.F??-999;w.uHs.value=s.Hs||0;w.uOn.value=s.F==null?0:1;w.sh.value.copy(m(6));w.dp.value.copy(m(7));w.sk.value.copy(m(0));w.hz.value.copy(m(1));w.fg.value.copy(fog);w.sc.value.copy(sunc);w.sd.value.copy(sd);w.li.value=mix(1.1,.85,ss(2,4,this.pal)*(this.pal>4?5-this.pal:1));this.wl.value=s.F==null?s.B:LOW;
    this.wm.position.x=Math.round(p.x/4)*4+30;this.dome.position.copy(this.cam.position);
    // hero
    const v=Math.hypot(p.vx,p.vz),h=this.h,b=this.hb,r=p.run,mv=clamp(v/7);h.position.set(p.x,p.y,p.z);h.rotation.set(0,p.face,0);b.rotation.set(0,0,0);b.position.y=0;
    if(s.sw>0){h.rotation.set(t*5,t*2.2,t*3.4);b.position.y=-.8;this.ar.forEach((q,i)=>q.rotation.set(Math.sin(t*9+i*3)*1.4-1.5,0,i?.9:-.9));this.lg.forEach((q,i)=>q.rotation.x=Math.sin(t*10+i*3)*.9)}
    else{const air=!p.g,idle=1-mv;b.rotation.x=.3*mv*(air?.4:1);b.position.y=p.g?Math.abs(Math.sin(r))*.17*mv+Math.sin(t*2.4)*.015*idle:0;const sq=p.land>0?1-.22*Math.sin(p.land/.16*Math.PI):air?1+clamp(Math.abs(p.vy)/40,0,.14):1;b.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));
      this.lg[0].rotation.x=air?-.9:Math.sin(r)*1.05*mv;this.lg[1].rotation.x=air?.7:-Math.sin(r)*1.05*mv;this.ar[0].rotation.set(air?-2.3:-Math.sin(r)*1*mv,0,air?-.6:-.2);const hit=p.hit>0?ss(0,.35,p.hit):0;this.ar[1].rotation.set(hit?-2.6+2.2*(1-hit):air?-2:Math.sin(r)*.8*mv-.25,0,.2);if(p.stun>0)b.rotation.z=Math.sin(t*30)*.2}
    this.tail.rotation.set(.35-.25*mv+Math.sin(t*13)*.16*mv,Math.sin(t*9)*.3*mv,0);this.hd.rotation.x=-.2*mv;
    s.L.shells.forEach((q,i)=>{const o=this.shM[i];o.visible=q.on;o.position.set(q.x,th(q.x,q.z)+.62+Math.sin(t*3+i)*.12,q.z);o.rotation.set(.5,t*2.2+i,0)});
    s.L.crabs.forEach((c,i)=>{const o=this.crM[i],y=th(c.x,c.z||0);o.position.set(c.x,y+(c.flip>0?.9:0)+Math.abs(Math.sin(t*11))*.06,c.z||0);o.rotation.set(c.flip>0?Math.PI:0,0,0);o.visible=s.level(c.x,c.z||0)-y<2;o.legs.forEach((l,j)=>l.rotation.z=Math.sin(t*14+j*2)*.35)});
    this.bells.forEach((q,i)=>{const e=s.ringT[i]==null?-1:t-s.ringT[i];q.b.rotation.z=e<0?Math.sin(t*1.1+i)*.03:Math.sin(e*7)*.85*Math.exp(-e*.55);q.bm.emissiveIntensity=e<0?0:.35+1.1*Math.exp(-e*2);[q.ring,q.ring2].forEach((g,j)=>{const u=e-j*.22;g.visible=u>0&&u<1.3;if(g.visible){g.scale.setScalar(1+u*17);g.material.opacity=(1-u/1.3)**1.5*.85}})});
    this.flags.forEach((f,i)=>{const P=f.geometry.attributes.position;for(let j=0;j<P.count;j++){const x=P.getX(j);P.setZ(j,Math.sin(x*3-t*7+i)*.16*x)}P.needsUpdate=true;f.geometry.computeVertexNormals()});
    const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),X=new T.Vector3(),c=new T.Color();for(let i=0;i<this.N;i++){const q=this.ps[i];if(q){const k=q.r*(1-(q.t/q.life)**3);Q.setFromAxisAngle(X.set(.6,.8,0),q.t*6+i);M.compose(V.set(q.x,q.y,q.z),Q,X.set(k,k,k));this.im.setColorAt(i,c.set(q.c))}else M.makeScale(0,0,0);this.im.setMatrixAt(i,M)}this.im.instanceMatrix.needsUpdate=true;if(this.im.instanceColor)this.im.instanceColor.needsUpdate=true}
  draw(){this.dome.position.copy(this.cam.position);this.r.render(this.sc,this.cam)}
}
// ---------- HUD ----------
const BELL='<svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 0 0-2 2c-3 1-4.500 3.500-4.500 7v4L3 18.500h18L18.500 15v-4c0-3.500-1.500-6-4.500-7a2 2 0 0 0-2-2zM9.500 20a2.500 2.500 0 0 0 5 0z"/></svg>';
export class Hud{constructor(el){this.el=el;el.innerHTML=`<div class="bl">${BELL.repeat(5)}</div><div class="sc"><i></i><b></b></div><div class="td"><span></span><div class="tr"><em></em><u></u></div></div>`;this.b=[...el.querySelectorAll('.bl svg')];this.sc=el.querySelector('.sc b');this.tx=el.querySelector('.td span');this.em=el.querySelector('em');this.td=el.querySelector('.td')}
  sync(s){this.b.forEach((b,i)=>b.classList.toggle('on',i<s.rung));this.sc.textContent=s.score;let tx,q=0,hot=false;if(s.won){tx='Все колокола звучат'}else if(s.phase=='dry'){tx='Море вернётся через '+Math.max(1,Math.ceil(s.left??9))}else if(s.phase=='surge'){const d=s.p.x-s.F;q=clamp(1-d/78);if(d<0)q=1;hot=d>0;tx=s.sw>0?'Смыло!':d>0?'Волна: '+Math.round(d)+' м':d>-9?'Волна здесь!':'Вода высоко, ждите'}else tx=s.phase=='high'?'Вода высоко, ждите':'Море уходит';this.tx.textContent=tx;this.em.style.width=q*100+'%';this.td.classList.toggle('hot',hot)}}
