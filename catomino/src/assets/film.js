(() => {
const B=60/124, b=n=>n*B, D=12.5, C=224, GX=176, GY=330, INK='#3a2018', NS='http://www.w3.org/2000/svg';
const $=s=>document.querySelector(s), P=Math.PI, clamp=(v,a=0,z=1)=>Math.max(a,Math.min(z,v));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- floor and rug ---------- */
{ let h='',r=rng(7),cols=['#dd8036','#d67630','#e18a41','#d27029'];
  for(let i=-3;i<12;i++){ let x=-500+r()*300; const y=i*118;
    while(x<2500){const w=520+r()*420; h+=`<rect x="${x}" y="${y}" width="${w}" height="118" fill="${cols[r()*4|0]}" stroke="#b55c20" stroke-width="5"/>`;
      for(let k=0;k<2;k++){const gy=y+30+k*48+r()*12,gx=x+40+r()*120,l=140+r()*200;h+=`<path d="M${gx} ${gy}q${l/2} ${r()*16-8} ${l} 0" stroke="#bf6524" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>`}
      h+=`<circle cx="${x+20}" cy="${y+24}" r="5" fill="#a9531c"/><circle cx="${x+20}" cy="${y+94}" r="5" fill="#a9531c"/>`; x+=w; } }
  $('#floor').innerHTML=h;
  const rx=GX-50,ry=GY-46,rw=C*7+100,rh=C*3+92; let z='';
  for(let i=-1;i<11;i++){let d='';const y=ry+i*80;for(let x=0;x<=rw+60;x+=60)d+=`${x?'L':'M'}${rx+x} ${y+((x/60)%2?52:0)}`;z+=`<path d="${d}" fill="none" stroke="${i%2?'#ffc2cf':'#ee6f92'}" stroke-width="34" stroke-linejoin="round"/>`}
  let fr='';for(let y=ry+16;y<ry+rh;y+=30)fr+=`<path d="M${rx-34} ${y}h40M${rx+rw-6} ${y}h40" stroke="#fff1e0" stroke-width="12" stroke-linecap="round"/>`;
  let g='';for(let c=0;c<7;c++)for(let q=0;q<3;q++)g+=`<rect class="cell" id="c${c}_${q}" x="${GX+c*C+8}" y="${GY+q*C+8}" width="${C-16}" height="${C-16}" rx="40" fill="#b93f68" fill-opacity=".62" stroke="#fff1e0" stroke-width="7" stroke-dasharray="26 17" stroke-linecap="round"/>`;
  $('#rug').innerHTML=`<rect x="${rx-6}" y="${ry+16}" width="${rw+12}" height="${rh+6}" rx="40" fill="#8e3f12" opacity=".45"/>${fr}<clipPath id="rc"><rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="36"/></clipPath><g clip-path="url(#rc)"><rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#f792ab"/>${z}</g><rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="36" fill="none" stroke="#fff1e0" stroke-width="14"/>${g}`;
}

/* ---------- cats ---------- */
function outline(pts,inset=7,rad=92){ // rounded, inset rectilinear polygon (clockwise, cell units)
  const n=pts.length,p=pts.map(([x,y])=>[x*C,y*C]),o=[];
  const dir=(a,c)=>[Math.sign(c[0]-a[0]),Math.sign(c[1]-a[1])];
  for(let i=0;i<n;i++){const a=p[(i+n-1)%n],q=p[i],c=p[(i+1)%n],d1=dir(a,q),d2=dir(q,c);
    o.push({x:q[0]+inset*(-d1[1]-d2[1]),y:q[1]+inset*(d1[0]+d2[0]),d1,d2,r:(d1[0]*d2[1]-d1[1]*d2[0])>0?rad:44})}
  return o.map((v,i)=>`${i?'L':'M'}${v.x-v.d1[0]*v.r} ${v.y-v.d1[1]*v.r}Q${v.x} ${v.y} ${v.x+v.d2[0]*v.r} ${v.y+v.d2[1]*v.r}`).join('')+'Z'; }
const HEAD='M-162 12C-162-88-98-116 0-116C98-116 162-88 162 12C162 92 96 132 0 132C-96 132-162 92-162 12Z';
const defs={
 black:{pts:[[0,0],[6,0],[6,1],[0,1]],w:6,h:1,base:'#453d55',dark:'#332c42',lite:'#5b5270',iris:'#ffd84d',muz:'#6b6183',
  head:[150,104,.76],paws:[[108,206],[196,206]],ext:`<path d="M1120 200Q1090 90 1210 70" class="ln"/><ellipse cx="1180" cy="206" rx="62" ry="20" class="pw"/>`,
  marks:'<path d="M380 34Q700 16 1040 36" stroke="#6d6386" stroke-width="16" stroke-linecap="round" fill="none"/>',hm:''},
 calico:{pts:[[0,0],[3,0],[3,2],[1,2],[1,1],[0,1]],w:3,h:2,base:'#fff3e2',dark:'#f0d9bd',lite:'#fffaf2',iris:'#7cc46a',muz:'#ffffff',
  head:[448,136,1.04],paws:[[388,424],[508,424]],ext:'',
  marks:'<path d="M-20 -20H190Q230 90 130 130Q60 160 -20 130Z" fill="#f2913d"/><path d="M560 250Q700 210 700 470H540Q500 330 560 250Z" fill="#4a3f4f"/><path d="M215 330Q330 300 320 400Q300 470 200 470Z" fill="#f2913d"/>',
  hm:'<path d="M-170-130H-16Q0-50-60-26Q-120-6-180 20Z" fill="#f2913d"/><path d="M40-130H180V30Q110 10 86-34Q50-60 40-130Z" fill="#4a3f4f"/>'},
 grey:{pts:[[0,0],[2,0],[2,1],[3,1],[3,2],[0,2]],w:3,h:2,base:'#a9b4c8',dark:'#8c98af',lite:'#bfc9da',iris:'#ffb340',muz:'#eef2f8',
  head:[224,136,1.04],paws:[[164,424],[284,424]],ext:'',
  marks:'<g stroke="#76829b" stroke-width="24" stroke-linecap="round" fill="none"><path d="M14 250Q50 262 66 290M14 330Q50 336 66 360M500 236Q510 270 500 300M570 236Q584 262 578 290"/></g><ellipse cx="224" cy="372" rx="84" ry="70" fill="#eef2f8"/>',
  hm:'<g stroke="#76829b" stroke-width="20" stroke-linecap="round"><path d="M0-106V-62M-42-102L-36-70M42-102L36-70"/></g>'},
 orange:{pts:[[0,0],[2,0],[2,3],[1,3],[1,2],[0,2]],w:2,h:3,base:'#ffb24a',dark:'#ee9430',lite:'#ffc873',iris:'#5fae7a',muz:'#fff1d8',
  head:[224,136,1.04],paws:[[150,424],[268,424]],ext:`<ellipse cx="296" cy="646" rx="48" ry="20" class="pw"/>`,
  marks:'<g stroke="#df7a1e" stroke-width="26" stroke-linecap="round" fill="none"><path d="M436 290Q396 300 380 330M436 370Q396 376 384 404M436 480Q400 486 388 510"/></g><ellipse cx="208" cy="376" rx="80" ry="66" fill="#fff1d8"/>',
  hm:'<g stroke="#df7a1e" stroke-width="22" stroke-linecap="round"><path d="M0-106V-58M-44-102L-36-66M44-102L36-66"/></g>'}};
const S={}; // animated state per cat
let html='',sh='';
for(const k of ['calico','orange','grey','black']){const c=defs[k],d=outline(c.pts),[hx,hy,hs]=c.head;c.d=d;
 $('#defs').innerHTML+=`<clipPath id="k_${k}"><path d="${d}"/></clipPath><clipPath id="h_${k}"><path d="${HEAD}"/></clipPath>`;
 sh+=`<path id="sh_${k}" d="${d}" fill="#5a1630"/>`;
 const eye=s=>`<g class="op" transform="translate(${s*72} 8)"><g class="lid"><ellipse rx="32" ry="37" fill="${c.iris}" stroke="${INK}" stroke-width="6"/><g class="pu"><ellipse rx="17" ry="25" fill="#20131a"/><circle cx="-6" cy="-10" r="8" fill="#fff"/></g></g></g>`;
 const fl=k==='black'?'#f5ecff':INK;
 html+=`<g id="${k}"><g class="sq"><style>#${k} .pw{fill:${c.lite};stroke:${INK};stroke-width:8}#${k} .ln{fill:none;stroke:${c.dark};stroke-width:12;stroke-linecap:round}</style>
 <path d="${d}" fill="${c.dark}"/><g clip-path="url(#k_${k})"><path d="${d}" fill="${c.base}" transform="translate(0 -16)"/>${c.marks}</g>
 <path d="${d}" fill="none" stroke="${INK}" stroke-width="10"/>${c.ext}<path class="t1" fill="none" stroke="${INK}" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/><path class="t2" fill="none" stroke="${k==='calico'?'#4a3f4f':k==='black'?'#655b7d':c.base}" stroke-width="43" stroke-linecap="round" stroke-linejoin="round"/>
 ${c.paws.map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${46*Math.max(hs,.85)}" ry="${k==='black'?20:26}" class="pw"/>`).join('')}
 <g class="hd" data-x="${hx}" data-y="${hy}" data-s="${hs}">
  <g stroke="${INK}" stroke-width="10" stroke-linejoin="round"><path d="M-150 0L-148-138Q-146-164-122-152L-30-96Z" fill="${k==='calico'?'#f2913d':c.base}"/><path d="M150 0L148-138Q146-164 122-152L30-96Z" fill="${k==='calico'?'#4a3f4f':c.base}"/></g>
  <path d="M-128-70L-127-122L-74-92Z" fill="#ff9db0"/><path d="M128-70L127-122L74-92Z" fill="#ff9db0"/>
  <path d="${HEAD}" fill="${c.base}"/><g clip-path="url(#h_${k})">${c.hm}<ellipse cx="0" cy="92" rx="76" ry="48" fill="${c.muz}"/></g><path d="${HEAD}" fill="none" stroke="${INK}" stroke-width="10"/>
  <ellipse cx="-116" cy="66" rx="25" ry="16" fill="#ff8fa6" opacity=".75"/><ellipse cx="116" cy="66" rx="25" ry="16" fill="#ff8fa6" opacity=".75"/>
  ${eye(-1)}${eye(1)}
  <g class="ha" fill="none" stroke="${fl}" stroke-width="12" stroke-linecap="round"><path d="M-102 20Q-72-20-42 20M42 20Q72-20 102 20"/></g>
  <g class="ma" fill="none" stroke="${fl}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M-98-16L-52 10L-98 34M98-16L52 10L98 34"/></g>
  <path d="M-15 48H15L0 64Z" fill="#ff7f96" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path class="m1" d="M-34 76Q-17 98 0 72Q17 98 34 76" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
  <ellipse class="m2" cx="0" cy="92" rx="20" ry="18" fill="#8a2f45" stroke="${INK}" stroke-width="7"/>
  <path d="M-134 84L-186 78M-132 102L-180 112M134 84L186 78M132 102L180 112" stroke="${k==='black'?'#cfc4e6':INK}" stroke-width="6" stroke-linecap="round" opacity=".8"/>
 </g></g></g>`;}
$('#camF').innerHTML=`<g id="shg">${sh}</g><g id="ring"></g>${html}<g id="flash"></g><g id="fx"></g>`;
{let f='';for(let c=0;c<7;c++)for(let q=0;q<3;q++)f+=`<rect id="f${c}_${q}" x="${GX+c*C+4}" y="${GY+q*C+4}" width="${C-8}" height="${C-8}" rx="44" fill="#fffbe0"/>`;$('#flash').innerHTML=f}
const el={};for(const k in defs){const g=$('#'+k);el[k]={g,sq:g.querySelector('.sq'),hd:g.querySelector('.hd'),op:g.querySelectorAll('.op'),lid:g.querySelectorAll('.lid'),pu:g.querySelectorAll('.pu'),ha:g.querySelector('.ha'),ma:g.querySelector('.ma'),m1:g.querySelector('.m1'),m2:g.querySelector('.m2'),t1:g.querySelector('.t1'),t2:g.querySelector('.t2'),sh:$('#sh_'+k)}}

/* ---------- words ---------- */
const W=(id,txt,x,y,fs,cls='')=>{const e=document.createElement('div');e.id=id;e.className='w '+cls;e.textContent=txt;e.style.cssText=`left:${x}px;top:${y}px;`+(fs?`font-size:${fs}px`:'');$('#words').append(e);return '#'+id};
W('w1','Every',380,198,236);W('w2','cat',1078,198,236);W('w3','has a',380,450,236);W('w4','spot.',1006,450,236);
[...'Catomino'].forEach((ch,i)=>W('t'+i,ch,0,0,0,'tl'));
document.querySelectorAll('.tl').forEach(e=>e.style.top='22px');
const ADV=[156,138,106,138,196,62,140,138];{const tot=ADV.reduce((a,c)=>a+c,0);let x=960-tot/2;ADV.forEach((a,i)=>{$('#t'+i).style.left=x+'px';x+=a})}
const WRITE=[b(9),b(13)];
const eng=new TG.TegakiEngine($('#hand'),{text:'Every cat has opinions.',font:TG.caveat,time:{mode:'controlled',value:0,unit:'progress'},quality:{pixelRatio:2}});

/* ---------- choreography (inner GSAP timeline) ---------- */
const st=(x,y,lift,o={})=>({x,y,lift,sx:1,sy:1,rot:0,hr:0,hx:0,hy:0,face:0,px:0,py:0,wide:0,mouth:0,jig:0,sc:1,...o}); // face 0 open 1 happy 2 mad
S.black=st(0,2,715,{rot:-2.5,t0:0,tc:-2.5,tl:400,tx:0}); S.calico=st(2,0,1250); S.grey=st(5,0,1250); S.orange=st(5,0,1250);
const cam={x:960,y:1010,z:1.13,sh:0,dy:0}, tx={bulge:0};
const tl=gsap.timeline({paused:true});
const land=(o,t,sx=1.1,sy=.72)=>{tl.to(o,{sx,sy,duration:.07,ease:'power2.out'},t).to(o,{sx:1,sy:1,duration:.75,ease:'elastic.out(1,.38)'},t+.07)};
const bump=(o,t,a=.9)=>{tl.to(o,{sy:a,sx:1+(1-a)*.5,duration:.08,ease:'power2.out'},t).to(o,{sy:1,sx:1,duration:.5,ease:'elastic.out(1,.4)'},t+.08)};
const K=S.black,A=S.calico,G=S.grey,O=S.orange;
// scene 1
tl.to(K,{lift:640,rot:1.5,duration:b(1),ease:'sine.out'},0).set(K,{wide:1},0)
  .to(K,{lift:0,rot:0,duration:B,ease:'power3.in'},b(1)).to(K,{sy:1.16,sx:.97,duration:B*.8,ease:'power2.in'},b(1)).set(K,{wide:0,face:1},b(2));
land(K,b(2),1.07,.58);
tl.to(cam,{sh:14,duration:.01},b(2)).to(cam,{sh:0,duration:.35},b(2)+.02).to(cam,{z:1.17,duration:b(5)},b(2)+.1)
  .set(K,{face:0},b(3.5)).to(K,{px:5,py:-9,duration:.2},b(3.5)).to(K,{hr:6,duration:.3,ease:'back.out(2)'},b(4)).to(K,{hr:-5,px:9,duration:.3,ease:'back.out(2)'},b(5));
[['#w1',3],['#w2',3.5],['#w3',4],['#w4',5]].forEach(([s,n])=>tl.fromTo(s,{opacity:0,scaleY:.2,scaleX:1.25,y:30},{opacity:1,scaleY:1,scaleX:1,y:0,duration:.42,ease:'back.out(2.4)'},b(n)-.04));
bump(K,b(5),.92);
tl.set(K,{wide:1,mouth:1},b(6.5)).to(K,{py:-14,px:8,hr:0,hy:8,duration:.15},b(6.5)).to(K,{t0:-2.7,tc:3.9,tl:235,tx:-78,duration:.3,ease:'power2.inOut'},b(6.9));
// slam at 3.87
tl.to([A,G],{lift:0,duration:B*.95,ease:'power2.in'},b(8)-B*.95).to([A],{sy:1.18,sx:.95,duration:.3},b(7.3)).set([A,G],{wide:1},0).set(G,{x:5-.42},0);
['#w1','#w2','#w3','#w4'].forEach((s,i)=>tl.to(s,{scaleY:.06,scaleX:1.25,y:i<2?170:0,duration:.1,ease:'power3.in',overwrite:false},b(8)-.085).to(s,{opacity:0,duration:.01},b(8)-.02));
land(A,b(8),1.1,.62);
tl.to(G,{sx:.84,sy:.66,duration:.07},b(8)).to(G,{sx:.72,sy:1.08,duration:.8,ease:'elastic.out(1,.35)'},b(8)+.07).set(G,{wide:0,face:2},b(8)).set(A,{wide:0,face:2},b(8)).set(A,{face:0},b(9));
bump(K,b(8),.66); tl.set(K,{face:2,mouth:0,hy:0,wide:0},b(8)).set(K,{face:0,px:10,py:-10},b(10));
tl.to(cam,{x:960,y:960,z:1,dy:24,duration:.22,ease:'power4.out'},b(8)).to(cam,{sh:30,duration:.01},b(8)).to(cam,{sh:0,duration:.5,ease:'power2.out'},b(8)+.03);
tl.fromTo('#paper',{y:-330,rotation:-4},{y:0,rotation:-1,duration:.42,ease:'back.out(1.5)'},b(8.25));
// grey wriggles in the too-small gap
tl.to(G,{sx:.78,sy:1.0,duration:.14,ease:'sine.inOut'},b(10)).to(G,{sx:.7,sy:1.1,duration:.14,ease:'sine.inOut'},b(10.35)).to(G,{sx:.78,sy:1.0,duration:.14,ease:'sine.inOut'},b(10.7)).to(G,{sx:.72,sy:1.08,duration:.3,ease:'back.out(3)'},b(11));
tl.to(A,{px:12,py:2,hr:5,duration:.18},b(10)).set(G,{face:0,px:-10,py:0},b(11));
// head shake b12..b13
tl.set(G,{face:2},b(12)-.02);
[1,-1,1,-1,.6,0].forEach((v,i)=>tl.to(G,{hx:v*34,hr:v*9,duration:B/6,ease:'sine.inOut'},b(12)+i*B/6));
// hop b14 -> b15
tl.set(G,{face:0,px:-12,py:-4},b(13.1)).to(G,{sy:.74,sx:.8,duration:B*.8,ease:'power2.inOut'},b(13.1)).to(G,{sy:1.05,sx:.97,duration:.12,ease:'power2.out'},b(14)-.02)
  .to(G,{x:0,duration:B,ease:'sine.inOut'},b(14)).to(G,{lift:68,sc:1.02,duration:B/2,ease:'power2.out'},b(14)).to(G,{lift:0,sc:1,duration:B/2,ease:'power2.in'},b(14.5))
  .to(G,{rot:-5,duration:B/2,ease:'sine.out'},b(14)).to(G,{rot:0,duration:B/2,ease:'sine.in'},b(14.5)).set(G,{face:1},b(15));
tl.to(A,{px:-12,py:-10,hr:-6,duration:B},b(14)).to(A,{sy:.84,sx:1.04,duration:.2},b(14)).to(A,{sy:1,sx:1,duration:.4,ease:'elastic.out(1,.4)'},b(14.6));
land(G,b(15),1.08,.66); bump(A,b(15),.9); bump(K,b(15),.86); tl.to(K,{px:-2,py:-12,hr:-4,duration:.2},b(14.5));
tl.to(cam,{sh:14,duration:.01},b(15)).to(cam,{sh:0,duration:.35},b(15)+.02).to('#paper',{y:-10,rotation:.6,duration:.2,ease:'sine.out'},b(14.1)).to('#paper',{y:0,rotation:-1,duration:.5,ease:'elastic.out(1,.5)'},b(15));
// scene 3
tl.to('#paper',{y:-340,rotation:5,duration:.3,ease:'back.in(1.4)'},b(16)-.1).to(cam,{x:1030,y:930,z:1.07,dy:0,duration:.55,ease:'power3.inOut'},b(16)-.12);
tl.set(O,{wide:1},0).to(O,{lift:610,rot:5,duration:B,ease:'back.out(1.3)'},b(16)).to([A,K],{px:13,py:-13,hr:4,duration:.25},b(16.2)).set(G,{face:0,px:13,py:-8},b(16.4));
tl.to(O,{lift:0,rot:0,duration:B,ease:'power3.in'},b(17)).to(O,{sy:1.16,sx:.94,duration:B*.8,ease:'power2.in'},b(17)).set(O,{wide:0,face:1},b(18));
land(O,b(18),1.07,.68);
[A,G,K].forEach((o,i)=>{bump(o,b(18)+i*.04,[.84,.88,.76][i]);tl.set(o,{face:1,hr:0},b(18.5)+i*.06)});
tl.to(cam,{sh:20,duration:.01},b(18)).to(cam,{sh:0,duration:.4},b(18)+.02);
[A,G,K,O].forEach(o=>tl.to(o,{jig:1,duration:.25},b(18.6)).to(o,{jig:.45,duration:.5},b(21)));
tl.to(cam,{x:960,y:1046,z:.87,duration:.5,ease:'back.out(1.25)'},b(20)-.06);
[A,G,K,O].forEach((o,i)=>bump(o,b(20)+i*.05,.9));
for(let i=0;i<8;i++){tl.fromTo('#t'+i,{opacity:0,y:130,scaleY:.3,scaleX:1.3},{opacity:1,y:0,scaleY:1,scaleX:1,duration:.5,ease:'back.out(2.2)'},b(20)+i*B/8);
  tl.to('#t'+i,{y:-14,duration:.16,ease:'sine.out'},b(23)+i*.05).to('#t'+i,{y:0,duration:.35,ease:'bounce.out'},b(23)+i*.05+.16)}
tl.fromTo('#small',{opacity:0,y:36},{opacity:1,y:0,duration:.35,ease:'back.out(1.8)'},b(22));
tl.to(G,{hr:-6,duration:.5,ease:'sine.inOut'},b(22)).to(O,{hr:6,duration:.5,ease:'sine.inOut'},b(22.5)).to(A,{hr:-5,duration:.5,ease:'sine.inOut'},b(23));
tl.set({}, {}, D);

/* ---------- per-frame drawing from the same clock ---------- */
const puffs=[[b(2),0,6,3],[b(8),2,5,2],[b(8),5,7,2],[b(15),0,3,2],[b(18),5,7,3]];
const hearts=[[18.6,1,0],[19,3.6,0],[19.2,6,0],[19.5,2.6,2],[19.9,.6,0],[20.6,5.3,0],[21.4,3.2,0],[22,1.3,0],[22.6,6.1,0],[23.2,4,0],[23.8,2,0],[24.4,5.5,0]];
const HE='M0 14C-34-12-22-38 0-20C22-38 34-12 0 14Z';
function tail(x,y,th,curl,len,sway){let d=`M${x} ${y}`;const n=22;for(let i=1;i<=n;i++){const s=i/n;th+=curl/n+sway*Math.sin(s*3)/n;x+=Math.cos(th)*len/n;y+=Math.sin(th)*len/n;d+=`L${x.toFixed(1)} ${y.toFixed(1)}`}return d}
function draw(t){
  const sx=Math.sin(t*71)*cam.sh, sy=Math.cos(t*83)*cam.sh, z=cam.z*(1+.006*Math.sin(t*1.3));
  const cm=`translate(${960+sx} ${cam.y+cam.dy+sy}) scale(${z}) translate(${-cam.x} ${-cam.y})`;
  $('#camB').setAttribute('transform',cm);$('#camF').setAttribute('transform',cm);
  let i=0;for(const k in defs){const c=defs[k],s=S[k],e=el[k],w=c.w*C,h=c.h*C,ph=i++*1.7;
    const gx=GX+s.x*C,gy=GY+s.y*C,jx=s.jig*3.2*Math.sin(t*75+ph),br=1+.012*Math.sin(t*4.2+ph);
    e.g.setAttribute('transform',`translate(${gx+jx} ${gy-s.lift})`);
    e.sq.setAttribute('transform',`translate(${w/2} ${h}) rotate(${s.rot}) scale(${s.sx*s.sc*(2-br)} ${s.sy*s.sc*br}) translate(${-w/2} ${-h})`);
    const q=clamp(1-s.lift/1150);e.sh.setAttribute('transform',`translate(${gx+w/2} ${gy+h+6+Math.min(s.lift*.05,30)}) scale(${s.sx*(.72+.28*q)} ${.72+.28*q}) translate(${-w/2} ${-h})`);e.sh.setAttribute('opacity',s.lift>1200?0:.12+.3*q);
    const [hx,hy]=[+e.hd.dataset.x,+e.hd.dataset.y],hs=+e.hd.dataset.s;
    e.hd.setAttribute('transform',`translate(${hx+s.hx} ${hy+s.hy+3*Math.sin(t*4.2+ph+.6)}) rotate(${s.hr+1.5*Math.sin(t*2.1+ph)}) scale(${hs})`);
    const bl=[[1.1+ph,0],[3.1+ph*.9,0],[5.6+ph*.4,0]].reduce((m,[q0])=>Math.min(m,clamp(Math.abs(t-q0)/.07)),1);
    e.op.forEach(o=>o.style.opacity=s.face===0||(s.face!==1&&s.face!==2)?1:0);e.ha.style.opacity=s.face===1?1:0;e.ma.style.opacity=s.face===2?1:0;
    e.lid.forEach(o=>o.setAttribute('transform',`scale(${1+.14*s.wide} ${Math.max(.06,(1+.14*s.wide)*(s.wide?1:bl))})`));
    e.pu.forEach(o=>o.setAttribute('transform',`translate(${s.px} ${s.py}) scale(${1-.22*s.wide})`));
    e.m2.style.opacity=s.mouth||(s.wide&&s.lift>20)?1:0;e.m1.style.opacity=s.mouth||(s.wide&&s.lift>20)?0:1;
    const sw=.9*Math.sin(t*5.2+ph);
    const d=k==='black'?tail(1282+s.tx,150,s.t0,s.tc,s.tl,sw):k==='grey'?tail(500,404,0,-4.3+sw*.25,390,sw*.5):k==='calico'?tail(190,182,P,4.3+sw*.25,390,sw*.5):tail(330,470,P/2-.9,2.9+sw*.3,300,sw*.5);
    e.t1.setAttribute('d',d);e.t2.setAttribute('d',d);
  }
  // empty cells breathe, the last hole calls for its cat
  for(let c=0;c<7;c++)for(let q=0;q<3;q++){const hole=(c>=5&&q<2)||(c===6&&q===2);const on=hole&&t>b(16)-.1&&t<b(18)?.5+.5*Math.cos((t-b(16))/B*2*P):0;
    const e=$(`#c${c}_${q}`);e.setAttribute('fill',on?`rgb(${185+70*on|0},${63+150*on|0},${104+10*on|0})`:'#b93f68');e.setAttribute('stroke-dashoffset',(-t*26).toFixed(1));
    const dl=Math.hypot(c-5.5,q-.8)*.055,a=t-b(20)-dl,f=a<0?0:a<.05?a/.05:Math.max(0,1-(a-.05)/.34);$(`#f${c}_${q}`).setAttribute('opacity',(f*.88).toFixed(3));}
  let fx='';
  for(const [t0,x0,x1,y] of puffs){const a=(t-t0)/.5;if(a<0||a>1)continue;const r=rng(x0*9+y+t0*10|0),o=1-(1-a)**3;
    for(let j=0;j<12;j++){const side=j%2?1:-1,px=side>0?GX+x1*C:GX+x0*C,dx=side*o*(40+r()*130),dy=-r()*110*o,rr=(18+r()*26)*(1-a);if(rr>4)fx+=`<circle cx="${px+dx}" cy="${GY+y*C-16+dy}" r="${rr}" fill="#fff6e3" stroke="${INK}" stroke-width="${Math.min(6,rr*.3)}"/>`}}
  for(const [n,c,q] of hearts){const a=(t-b(n))/1.25;if(a<0||a>1)continue;const s=Math.min(1,a*6)*(a>.75?(1-a)/.25:1)*1.25;fx+=`<path d="${HE}" transform="translate(${GX+c*C+Math.sin(a*7)*16} ${GY+q*C+(n>20.4?34-a*52:10-a*95)}) scale(${s})" fill="#ff5f86" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`}
  {const a=(t-b(20))/.7;if(a>0&&a<1){const r=rng(5),o=1-(1-a)**3;for(let j=0;j<26;j++){const an=j/26*2*P+r()*.2,R=.3+(.35+.4*r())*o,s=(1-a)*(26+r()*22);fx+=`<path transform="translate(${960+Math.cos(an)*1050*R} ${660+Math.sin(an)*560*R}) rotate(${a*120}) scale(${s/20})" d="M0-20Q4-4 20 0Q4 4 0 20Q-4 4-20 0Q-4-4 0-20Z" fill="#fff3a8" stroke="${INK}" stroke-width="4"/>`}}}
  $('#fx').innerHTML=fx;
  let rg='';for(const [t0,cx,cy,R] of [[b(8),4.5,1,1150],[b(18),6,1,620]]){const a=(t-t0)/.4;if(a<0||a>1)continue;const o=1-(1-a)**3;for(let j=0;j<22;j++){const an=j/22*2*P,c=Math.cos(an),s=Math.sin(an)*.7,r0=R*(.35+.5*o),r1=r0+150*(1-a);rg+=`<path d="M${GX+cx*C+c*r0} ${GY+cy*C+s*r0}L${GX+cx*C+c*r1} ${GY+cy*C+s*r1}" stroke="#fff6e3" stroke-width="${20*(1-a)}" stroke-linecap="round"/>`}}
  $('#ring').innerHTML=rg;
  eng.update({time:{mode:'controlled',value:clamp((t-WRITE[0])/(WRITE[1]-WRITE[0])),unit:'progress'}});
}
/* master clock: the setter seeks the choreography, then draws, so any frame can be rendered alone */
let now=0;const clock={get t(){return now},set t(v){now=v;const q=v+1/60;tl.totalTime(q,true);draw(q)}};
const master=gsap.timeline({paused:true});master.fromTo(clock,{t:0},{t:D,duration:D,ease:'none'},0);
window.__timelines=window.__timelines||{};window.__timelines.main=master;clock.t=0;
window.seek=v=>{master.totalTime(v,false)};
})();
