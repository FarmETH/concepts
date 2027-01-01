import * as T from '../lib/three.module.min.js';
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,box=$('#table'),say=$('#say');
const LOOK={colour:'Colour. Every surface painted, one 2K texture set.',clay:'Clay. No colour, so you can judge the shape.',wire:'Wire. 5,770 triangles, exactly as the file ships.'};
/* ---------- the .glb, read by hand: one material, three meshes ---------- */
async function glb(url){
  const b=await(await fetch(url)).arrayBuffer(),v=new DataView(b),n=v.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),o=28+n;
  const view=i=>{const q=j.bufferViews[i];return[o+(q.byteOffset||0),q.byteLength]};
  const acc=i=>{const a=j.accessors[i],[s]=view(a.bufferView),k={SCALAR:1,VEC2:2,VEC3:3}[a.type],C=a.componentType===5126?Float32Array:a.componentType===5125?Uint32Array:Uint16Array;return new T.BufferAttribute(new C(b,s+(a.byteOffset||0),a.count*k),k)};
  const tex=await Promise.all(j.textures.map(async(t)=>{const m=j.images[t.source],[s,l]=view(m.bufferView),x=new T.Texture(await createImageBitmap(new Blob([new Uint8Array(b,s,l)],{type:m.mimeType}),{colorSpaceConversion:'none'}));x.flipY=false;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=8;x.needsUpdate=true;return x}));
  const m=j.materials[0],p=m.pbrMetallicRoughness,sr=x=>{x.colorSpace=T.SRGBColorSpace;return x};
  const mat=new T.MeshStandardMaterial({map:sr(tex[p.baseColorTexture.index]),metalnessMap:tex[p.metallicRoughnessTexture.index],roughnessMap:tex[p.metallicRoughnessTexture.index],aoMap:tex[m.occlusionTexture.index],normalMap:tex[m.normalTexture.index],normalScale:new T.Vector2(1,-1),emissiveMap:sr(tex[m.emissiveTexture.index]),emissive:0xffffff,emissiveIntensity:1.5,metalness:1,roughness:1,side:T.DoubleSide});
  const nodes=j.nodes.map(d=>{const q=j.meshes[d.mesh].primitives[0],g=new T.BufferGeometry();g.setAttribute('position',acc(q.attributes.POSITION));g.setAttribute('normal',acc(q.attributes.NORMAL));g.setAttribute('uv',acc(q.attributes.TEXCOORD_0));g.setIndex(acc(q.indices));const e=new T.Mesh(g,mat);e.name=d.name;e.castShadow=e.receiveShadow=true;if(d.translation)e.position.fromArray(d.translation);return e});
  j.nodes.forEach((d,i)=>(d.children||[]).forEach(c=>nodes[i].add(nodes[c])));
  return{root:nodes[j.scenes[0].nodes[0]],mat,nodes,tris:nodes.reduce((a,e)=>a+e.geometry.index.count/3,0)};
}
/* ---------- scene ---------- */
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:location.hash==='#shot'});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;
const C=R.domElement;C.setAttribute('role','img');C.setAttribute('aria-label','The Warden’s Bell, a small fantasy bell shrine, standing on a playing card. Drag or use the arrow keys to turn it.');C.tabIndex=0;box.append(C);
const S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,200);
{const e=new T.Scene(),pn=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=new T.Color('#4a3258');pn('#ffd9a0',9,-7,6,5,6,5);pn('#c9c2ff',5,7,4,3,4,5);pn('#8fb9ff',6,3,5,-7,6,3);pn('#35664f',1,0,-5,0,14,14);S.environment=new T.PMREMGenerator(R).fromScene(e,.03).texture;S.environmentIntensity=.75}
const sun=new T.DirectionalLight('#ffdcae',3.1);sun.position.set(-5,8,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=6;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:2,far:22});S.add(sun);const rim=new T.DirectionalLight('#8fb9ff',1.6);rim.position.set(4,5,-7);S.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(120,120),new T.ShadowMaterial({color:0x1b0d22,opacity:.42}));floor.rotation.x=-Math.PI/2;floor.position.y=-.05;floor.receiveShadow=true;S.add(floor);
const load=u=>new T.TextureLoader().load(u,()=>dirty=1),pic=u=>{const t=load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
/* card: a rounded slab with a printed front and back */
const cw=3.3,ch=4.7,card=new T.Group(),sh=new T.Shape(),r=.19,a=-cw/2,b=-ch/2;sh.moveTo(a+r,b);sh.lineTo(-a-r,b);sh.absarc(-a-r,b+r,r,-Math.PI/2,0);sh.lineTo(-a,-b-r);sh.absarc(-a-r,-b-r,r,0,Math.PI/2);sh.lineTo(a+r,-b);sh.absarc(a+r,-b-r,r,Math.PI/2,Math.PI);sh.lineTo(a,b+r);sh.absarc(a+r,b+r,r,Math.PI,Math.PI*1.5);
const face=(tx,back)=>{const g=new T.ShapeGeometry(sh,10),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(back?-1:1)*p.getX(i)/cw+.5,p.getY(i)/ch+.5);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:tx,roughness:.55,side:back?T.BackSide:T.FrontSide}));m.position.z=back?-.022:.022;m.receiveShadow=true;return m};
const art={colour:pic('card-colour.jpg'),clay:pic('card-clay.jpg'),wire:pic('card-wire.jpg')},front=face(art.colour),rear=face(pic('card-back.jpg'),1),core=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:false,curveSegments:10}),new T.MeshStandardMaterial({color:'#efdcb8',roughness:.8}));core.position.z=-.02;core.castShadow=true;card.add(front,rear,core);card.rotation.x=-Math.PI/2;card.position.set(0,-.02,.62);S.add(card);
/* more cards and a few gems, so it is a table and not a stage */
const extra=new T.Group();S.add(extra);{const lie=(x,z,a,n=1)=>{for(let i=0;i<n;i++){const g=card.clone();g.rotation.set(-Math.PI/2,0,a+i*.03);g.scale.set(1,-1,1);g.position.set(x+i*.02,-.02+i*.045,z);g.rotation.x=Math.PI/2;extra.add(g)}};lie(-2.4,-6.4,-.2);lie(1.9,-7.4,.12);lie(5.2,-4.6,.3,5);
const gm=(x,z,s,c)=>{const m=new T.Mesh(new T.IcosahedronGeometry(s,0),new T.MeshStandardMaterial({color:c,roughness:.22,metalness:.1,flatShading:true}));m.position.set(x,s*.72-.05,z);m.rotation.set(x,z,s*9);m.castShadow=true;extra.add(m)};gm(-2.9,.1,.2,'#1fb39c');gm(-3.5,.5,.14,'#f0922e');gm(-2.75,.75,.13,'#1fb39c');gm(3.1,-.6,.15,'#1fb39c');gm(3.55,0,.19,'#f0922e');gm(3.0,2.5,.19,'#f0922e');gm(-2.7,3.1,.17,'#1fb39c')}
/* the light that opens in the card */
const gate=new T.Mesh(new T.CircleGeometry(1.52,64),new T.MeshBasicMaterial({color:new T.Color('#ffe2a0').multiplyScalar(1.5),transparent:true,opacity:0,depthWrite:false}));gate.rotation.x=-Math.PI/2;gate.position.y=.012;S.add(gate);
const cut=new T.Plane(new T.Vector3(0,1,0),0),rig=new T.Group();S.add(rig);
const clay=new T.MeshStandardMaterial({color:'#d9c9dc',roughness:.72,side:T.DoubleSide,clippingPlanes:[cut],polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),ink=new T.LineBasicMaterial({color:'#33204a',transparent:true,opacity:.8,clippingPlanes:[cut]});
let P,bell,clap,wires=[],look='colour',dirty=1,yaw=-.62,vy=0,pitch=.30,drag=0,last=0,t0=0,play=null,swing=null,seen=true,idle=!calm;
function dress(k){P.nodes.forEach(n=>n.material=k==='colour'?P.mat:clay);wires.forEach(w=>w.visible=k==='wire');front.material.map=art[k];look=k}
const ez=x=>x<0?0:x>1?1:x*x*(3-2*x),out=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3),back=x=>x<=0?0:x>=1?1:1+2.1*Math.pow(x-1,3)+1.1*Math.pow(x-1,2);
function playCard(k){if(!P||play||k===look)return;say.textContent=LOOK[k];if(calm){dress(k);dirty=1;return}play={k,t:performance.now(),done:0}}
/* the bell tone: hum, strike note, minor third, fifth, octave */
let AC;function toll(){const A=AC||(AC=new(window.AudioContext||window.webkitAudioContext)()),n=A.currentTime+.02,g=A.createGain();g.gain.value=.16;g.connect(A.destination);for(const[r,v,d]of[[.5,.55,3.2],[1,.8,2.6],[1.2,.5,2],[1.5,.3,1.5],[2,.8,1.7],[3.01,.25,.9],[4.1,.16,.6]]){const o=A.createOscillator(),e=A.createGain();o.frequency.value=311.13*r;e.gain.setValueAtTime(0,n);e.gain.linearRampToValueAtTime(v,n+.004);e.gain.exponentialRampToValueAtTime(.0004,n+d);o.connect(e).connect(g);o.start(n);o.stop(n+d)}}
function ring(){if(!P)return;say.textContent='Ring. The bell and its clapper are separate parts, so they can swing in the game.';swing=performance.now();try{toll()}catch(e){}}
function size(){const w=box.clientWidth,h=box.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;const tall=w<900;cam.fov=tall?30:26;const d=tall?12.4:16.2;cam.userData.d=d;cam.setViewOffset(w,h,tall?0:-w*.2,tall?-h*.02:h*.055,w,h);dirty=1}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!seen)return;
  if(!drag){if(Math.abs(vy)>.02){yaw+=vy*dt;vy*=Math.pow(.04,dt);dirty=1}else if(idle){yaw+=dt*.28;dirty=1}}
  if(play&&P){const t=(now-play.t)/1000;gate.material.opacity=ez(t/.25)*(1-ez((t-1.5)/.45));let y=0;if(t<.5)y=-3.95*ez(t/.5);else if(t<.95)y=-3.95;else y=-3.95*(1-back((t-.95)/.62));rig.position.y=y;rig.visible=y>-3.9;
    const f=ez((t-.42)/.56);card.rotation.set(-Math.PI/2,0,0);card.rotateY(f*Math.PI*2);card.position.y=-.02+Math.sin(f*Math.PI)*1.9;gate.visible=f<=0||f>=1;if(f>.5&&!play.done){dress(play.k);play.done=1}if(t>2){rig.position.y=0;play=null}dirty=1}
  if(swing&&P){const t=(now-swing)/1000,k=Math.exp(-t*.95),an=calm?0:.34*k*Math.sin(t*5.2);bell.rotation.z=an;clap.rotation.z=calm?0:.46*k*Math.sin(t*5.2-.9);if(t>5){bell.rotation.z=clap.rotation.z=0;swing=null}dirty=1}
  if(!dirty)return;dirty=0;const d=cam.userData.d,c=Math.cos(pitch);cam.position.set(0,1.45+Math.sin(pitch)*d,c*d);cam.lookAt(0,1.45,.15);rig.rotation.y=yaw;R.render(S,cam)}
C.addEventListener('pointerdown',e=>{drag=1;idle=false;vy=0;C.setPointerCapture(e.pointerId);C._x=e.clientX;C._y=e.clientY;C._t=e.timeStamp;C._m=0});
C.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-C._x,dy=e.clientY-C._y,dt=Math.max(8,e.timeStamp-C._t)/1000;yaw+=dx*.0085;if(e.pointerType==='mouse')pitch=Math.max(.06,Math.min(.95,pitch+dy*.004));vy=dx*.0085/dt*.5;C._m+=Math.abs(dx)+Math.abs(dy);C._x=e.clientX;C._y=e.clientY;C._t=e.timeStamp;dirty=1});
const up=e=>{if(drag&&C._m<5&&e.type==='pointerup'){const q=C.getBoundingClientRect(),m=new T.Vector2((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2),y=new T.Raycaster();y.setFromCamera(m,cam);if(P&&y.intersectObject(rig,true).length)ring()}drag=0};C.addEventListener('pointerup',up);C.addEventListener('pointercancel',up);
C.addEventListener('keydown',e=>{const k={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(k){yaw+=k;idle=false;dirty=1;e.preventDefault()}});
new ResizeObserver(size).observe(box);size();new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(box);
/* ---------- the hand of cards ---------- */
const hand=[...document.querySelectorAll('.hand [data-card]')];
hand.forEach(h=>h.addEventListener('click',()=>{const k=h.dataset.card;document.body.classList.add('played');if(k==='take'){say.textContent='Take it. The .glb is downloading, 2.8 MB.';return}if(k==='ring'){ring();return}if(play)return;playCard(k);hand.forEach(x=>{if(LOOK[x.dataset.card])x.setAttribute('aria-pressed',x===h)})}));
glb('wardens-bell.glb').then(m=>{P=m;rig.add(m.root);m.mat.clippingPlanes=[cut];bell=m.nodes.find(n=>/_Bell$/.test(n.name));clap=m.nodes.find(n=>/Clapper$/.test(n.name));m.nodes.forEach(n=>{const w=new T.LineSegments(new T.WireframeGeometry(n.geometry),ink);w.visible=false;n.add(w);wires.push(w)});document.body.classList.add('ready');dirty=1;
  if(location.hash==='#shot'){idle=false;S.background=null;card.visible=extra.visible=floor.visible=gate.visible=false}
  window.demo={dress:k=>{dress(k);dirty=1},yaw:y=>{yaw=y;idle=false;dirty=1},tris:m.tris,play:playCard}}).catch(()=>document.body.classList.add('flat'));
requestAnimationFrame(frame);
