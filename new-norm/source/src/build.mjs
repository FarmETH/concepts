import fs from 'fs';
const G='#05a357',C='#ff6f59',K='#0f1512',P='#e3f4ea',L='#bfe5cf',S='#ffe6df';
const bar=(x,y,w,h,f,cls='')=>`<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${f}"/>`;
const face=(x,y,r,f,cls)=>`<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><circle cx="${x-r*.33}" cy="${y-r*.12}" r="${r*.1}" fill="#fff"/><circle cx="${x+r*.33}" cy="${y-r*.12}" r="${r*.1}" fill="#fff"/><path d="M${x-r*.38} ${y+r*.2}Q${x} ${y+r*.68} ${x+r*.38} ${y+r*.2}" fill="none" stroke="#fff" stroke-width="${r*.13}" stroke-linecap="round"/></g>`;
const heart=(x,y,s,f,cls='')=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="${cls}" d="M0 38C-62 -6 -44 -50 -18 -46C-6 -44 0 -32 0 -26C0 -32 6 -44 18 -46C44 -50 62 -6 0 38Z" fill="${f}"/></g>`;
const wave=Array.from({length:12},(_,i)=>{const h=[40,80,120,70,150,100,60,130,90,150,70,110,50][i];return `<rect class="wv" x="${172+i*32}" y="${590-h/2}" width="16" height="${h}" rx="8" fill="#fff"/>`}).join('');
const talk=`
<g class="u1 b">${face(110,300,74,C,'f')}<path d="M262 190H660a60 60 0 0 1 60 60V350a60 60 0 0 1-60 60H212V240a50 50 0 0 1 50-50Z" fill="${P}"/>${bar(270,250,370,34,G)}${bar(270,316,250,34,L)}</g>
<g class="u1 b">${face(700,620,74,G,'f')}<path d="M170 480H540a60 60 0 0 1 60 60V700H170a60 60 0 0 1-60-60V540a60 60 0 0 1 60-60Z" fill="${G}"/>${wave}</g>
<g class="u1 b">${face(110,910,74,C,'f')}<path d="M262 770H580a60 60 0 0 1 60 60V950a60 60 0 0 1-60 60H212V820a50 50 0 0 1 50-50Z" fill="${S}"/>${heart(426,896,1.9,C,'ht')}</g>
<g class="u1 b">${face(700,1200,74,G,'f')}<path d="M250 1080H540a60 60 0 0 1 60 60V1290H250a60 60 0 0 1-60-60V1140a60 60 0 0 1 60-60Z" fill="${P}"/>${[0,1,2].map(i=>`<circle class="ty" cx="${315+i*80}" cy="1185" r="24" fill="${G}"/>`).join('')}</g>`;
const note=(x,y,r,f,i)=>`<g class="nt"><g transform="translate(${x} ${y}) rotate(${r})"><rect x="-120" y="-95" width="240" height="190" rx="26" fill="${f}"/>${i==3?heart(0,2,1.3,'#fff'):bar(-80,-45,160,26,'#fff')+bar(-80,5,105,26,'#fff')}</g></g>`;
const keeper=`<g transform="translate(0 100)">
<path d="M150 400Q90 430 90 530V1130Q90 1270 230 1270H570Q710 1270 710 1130V530Q710 430 650 400Z" fill="${P}"/>
<clipPath id="jar"><path d="M150 -900V400Q90 430 90 530V1130Q90 1270 230 1270H570Q710 1270 710 1130V530Q710 430 650 400V-900Z"/></clipPath>
<g clip-path="url(#jar)">${note(250,1130,-9,G,0)}${note(530,1120,12,C,1)}${note(330,925,8,'#6cc797',2)}${note(560,890,-10,G,0)}${note(400,690,-5,C,3)}</g>
<path d="M150 400Q90 430 90 530V1130Q90 1270 230 1270H570Q710 1270 710 1130V530Q710 430 650 400Z" fill="none" stroke="${K}" stroke-width="18"/>
<path d="M150 560V880" stroke="#fff" stroke-width="26" stroke-linecap="round"/>
<g class="lid"><rect x="130" y="280" width="540" height="120" rx="36" fill="${G}"/><rect x="130" y="330" width="540" height="18" fill="#fff" opacity=".35"/></g></g>`;
const N=[[420,560,62,C],[230,450,40,G],[440,310,44,G],[620,440,48,G],[590,660,36,G],[400,790,46,G],[210,650,34,G],[580,860,30,C]];
const E=[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,2],[2,3],[3,4],[5,6],[4,7],[5,7],[1,6]];
const mind=`<path class="head" d="M190 1420C240 1200 225 1060 165 960C75 820 50 650 95 480C150 280 310 160 480 165C650 172 735 300 738 450C739 500 725 540 738 585C750 630 792 690 796 722C798 752 770 760 742 766C738 792 756 806 746 828C734 842 748 856 740 878C730 905 746 935 730 975C714 1015 650 1015 600 1012C565 1020 560 1100 575 1180L600 1420Z" fill="${P}"/>
${E.map(([a,b])=>`<path class="ed" pathLength="100" stroke-dasharray="100 100" d="M${N[a][0]} ${N[a][1]}L${N[b][0]} ${N[b][1]}" stroke="${K}" stroke-width="9" fill="none"/>`).join('')}
${N.map(([x,y,r,f],i)=>`<g class="nd"><circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>${i?'':`<circle class="pl" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C}" stroke-width="10"/>`}</g>`).join('')}`;
const row=(y,ic,f)=>`<g class="rw"><rect x="50" y="${y}" width="700" height="230" rx="56" fill="${f}"/>${ic}${bar(260,y+66,250,36,K)}${bar(260,y+130,170,32,L)}<circle cx="650" cy="${y+115}" r="58" fill="#fff"/><circle class="ck" cx="650" cy="${y+115}" r="58" fill="${G}"/><path class="tk" pathLength="100" stroke-dasharray="100 110" d="M622 ${y+118}L643 ${y+140}L681 ${y+94}" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const sun=(x,y)=>`<circle cx="${x}" cy="${y}" r="34" fill="${C}"/>${[...Array(8)].map((_,i)=>`<path d="M${x} ${y-50}V${y-66}" stroke="${C}" stroke-width="13" stroke-linecap="round" transform="rotate(${i*45} ${x} ${y})"/>`).join('')}`;
const leaf=(x,y)=>`<path d="M${x-52} ${y+48}C${x-70} ${y-40} ${x} ${y-66} ${x+58} ${y-58}C${x+62} ${y+14} ${x+20} ${y+70} ${x-52} ${y+48}Z" fill="${G}"/><path d="M${x-62} ${y+62}L${x+18} ${y-18}" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`;
const moon=(x,y)=>`<path d="M${x+14} ${y-62}A64 64 0 1 0 ${x+58} ${y+34}A54 54 0 0 1 ${x+14} ${y-62}Z" fill="${K}"/>`;
const plan=`${['M','T','W','T','F'].map((d,i)=>`<g class="dy"><rect x="${50+i*144}" y="180" width="124" height="190" rx="50" fill="${i==2?C:P}"/><text x="${112+i*144}" y="298" text-anchor="middle" font-size="68" font-weight="800" fill="${i==2?'#fff':K}">${d}</text></g>`).join('')}
${row(430,sun(155,545),S)}${row(700,leaf(155,815),P)}${row(970,moon(150,1085),'#eef1ef')}${row(1240,heart(155,1362,1.35,C),S)}`;
const card=(i,name,svg,tint)=>`<div class="card" id="c${i}"><div class="blob" style="background:${tint}"></div><div class="name">${name}</div><div class="phone"><div class="isl"></div><svg viewBox="0 0 800 1420" width="800" height="1420">${svg}</svg></div></div>`;
const html=`<!doctype html><html><head><meta charset="utf-8"><title>New Norm concept sample</title>
<script src="gsap.min.js"></script><script src="hand.js"></script>
<style>
@font-face{font-family:"Figtree";src:url(fonts/figtree.woff2) format("woff2");font-weight:300 900}
*{margin:0;padding:0;box-sizing:border-box}body{background:#fff}
#main{position:relative;width:1080px;height:1920px;overflow:hidden;background:#fff;font-family:"Figtree",sans-serif;color:${K}}
.sc{position:absolute;inset:0;will-change:transform}
.soft{position:absolute;border-radius:50%}
.hw{position:absolute;left:-16px;width:1080px;color:${G};line-height:1;white-space:nowrap}
#flood,#hole{position:absolute;width:200px;height:200px;border-radius:50%;left:0;top:0}
#flood{background:${G}}#hole{background:#fff}
#dot{position:absolute;width:64px;height:64px;border-radius:50%;background:${C}}
.big{position:absolute;left:56px;font-weight:900;letter-spacing:-.045em;line-height:.9;white-space:nowrap}
.card{position:absolute;inset:0}.blob{position:absolute;width:1500px;height:1500px;border-radius:50%;left:-210px;top:330px}
.name{position:absolute;top:150px;left:0;width:1080px;text-align:center;font-weight:900;font-size:184px;letter-spacing:-.05em;line-height:1;white-space:nowrap}
.phone{position:absolute;left:110px;top:410px;width:860px;height:1640px;border-radius:120px;background:#fff;border:20px solid ${K};padding:0 10px;overflow:hidden}
.phone svg{position:absolute;left:10px;top:0;overflow:visible;font-family:"Figtree"}.isl{position:absolute;left:280px;top:34px;width:260px;height:72px;border-radius:36px;background:${K};z-index:2}
.ln{position:absolute;left:72px;font-weight:900;letter-spacing:-.045em;line-height:1;white-space:nowrap;font-size:160px}
#nn{left:-15px;right:15px}#nn div{position:absolute;left:0;width:1080px;text-align:center;font-weight:900;letter-spacing:-.05em;line-height:1;color:${G};white-space:nowrap}
.um{position:absolute;border-radius:50%;background:${C}}
#s4{background:#fff}#small{position:absolute;top:1716px;width:1080px;text-align:center;font-size:40px;font-weight:600;line-height:1.35}
</style></head><body>
<div id="main" data-composition-id="main" data-start="0" data-duration="13" data-width="1080" data-height="1920">
<div class="sc" id="s1"><div class="soft" id="g1" style="width:1250px;height:1250px;left:-85px;top:330px;background:${P}"></div>
<div id="wr" class="sc"><div class="hw" id="p1"><div id="h1"></div></div><div class="hw" id="p2"><div id="h2"></div></div><div class="hw" id="p3"><div id="h3"></div></div><div id="dot"></div></div></div>
<div id="flood"></div><div id="hole"></div>
<div class="soft" id="g2" style="width:1300px;height:1300px;left:-110px;top:300px;background:${P}"></div><div class="sc" id="s2"><div class="big" id="w1">Lower</div><div class="big" id="w2">Healthcare</div><div class="big" id="w3">Costs<span style="color:${C}">.</span></div></div>
<div class="sc" id="s3">${card(1,'Talk Space',talk,P)}${card(2,'Keeper',keeper,S)}${card(3,'Mind Graph',mind,S)}${card(4,'Planner',plan,P)}</div>
<div class="sc" id="s4"><div class="sc" id="lines">${[['Prevent','Earlier.'],['Support','Continuously.'],['Connect','Treatment.']].map(([a,b],i)=>`<div class="ln l${i}" style="top:${250+i*480}px">${a}</div><div class="ln l${i}" style="top:${410+i*480}px;color:${G}">${b}</div>`).join('')}</div>
<div class="sc" id="nn"><div id="n1" style="top:690px;font-size:470px">New</div><div id="n2" style="top:1110px;font-size:400px">Norm</div><i class="um" style="left:382px;top:1138px;width:80px;height:80px"></i><i class="um" style="left:490px;top:1138px;width:80px;height:80px"></i></div>
<div id="small">Concept sample by Tosco.<br>Not an official New Nörm video.</div></div>
</div>
<script>
(function(){
const $=s=>document.querySelector(s),B=60/124,b=n=>n*B;window.CUES=[];
const cue=(n,what,kind)=>CUES.push({t:+(b(n)).toFixed(3),what,kind});
const tl=gsap.timeline({paused:true});
// --- scene 1, Tegaki strokes driven by this timeline
const fit=[['#h1','Better',420,280],['#h2','Mental',374,750],['#h3','Health.',384,1170]].map(([id,t,fs,y])=>{const e=$(id);e.style.fontSize=fs+'px';e.parentNode.style.top=y+'px';e.style.width='1080px';e.style.textAlign='center';return makeHand(e,t)});
window.HANDS=fit;
tl.fromTo(fit[0],{p:.1},{p:1,duration:b(2),ease:'none'},0)
  .fromTo(fit[1],{p:0},{p:1,duration:b(2),ease:'none'},b(2))
  .fromTo(fit[2],{p:0},{p:1,duration:b(2.75),ease:'none'},b(4));
const DX=966,DY=1451;
gsap.set('#dot',{x:DX-32,y:-200});
tl.fromTo('#g1',{scale:.82},{scale:1.08,duration:b(8),ease:'sine.inOut'},0)
  .fromTo('#wr',{scale:.95},{scale:1.02,duration:b(8),ease:'none'},0)
  .fromTo('#dot',{y:-200,scaleY:1.3},{y:DY-32,duration:b(.9),ease:'power2.in'},b(6.1))
  .to('#dot',{scaleY:.6,scaleX:1.35,duration:.06,ease:'power2.out'},b(7)).to('#dot',{scaleY:1,scaleX:1,duration:.16,ease:'back.out(3)'},b(7)+.06);
// --- hit at beat 8 = 3.871 s
gsap.set('#flood,#hole',{x:DX-100,y:DY-100,scale:0});
tl.to('#flood',{scale:19,duration:.27,ease:'power2.in'},b(8)-.27)
  .set('#s1',{autoAlpha:0},b(8)).to('#hole',{scale:19,duration:.42,ease:'power2.out'},b(8)+.05)
  .set('#flood,#hole',{autoAlpha:0},b(9.5));
const fitW=(id,w,top)=>{const e=$(id);e.style.fontSize='200px';const f=200*w/e.offsetWidth;e.style.fontSize=f+'px';e.style.top=top+'px';return f};
window.__fit=()=>{fitW('#w1',968,470);fitW('#w2',968,860);fitW('#w3',968,1080);let y=130;document.querySelectorAll('.ln').forEach((e,i)=>{e.style.fontSize='200px';const f=200*930/e.offsetWidth;e.style.fontSize=f+'px';e.style.top=y+'px';y+=f*.9+[6,56,34,64,8,0][i]})};
gsap.set('#w1,#w2,#w3,#small',{autoAlpha:0});
tl.set('#w1',{autoAlpha:1},b(8)-.16).fromTo('#w1',{y:-900,scaleY:1.25,transformOrigin:'50% 100%'},{y:0,scaleY:1,duration:.16,ease:'power1.in',immediateRender:false},b(8)-.16)
  .fromTo('#s2',{y:34},{y:0,duration:.4,ease:'elastic.out(1,.4)',immediateRender:false},b(8))
  .set('#w2',{autoAlpha:1},b(9)-.18).fromTo('#w2',{x:1100},{x:0,duration:.18,ease:'power3.out',immediateRender:false},b(9)-.18)
  .set('#w3',{autoAlpha:1},b(10)-.22).fromTo('#w3',{y:950},{y:0,duration:.22,ease:'power3.out',immediateRender:false},b(10)-.22)
  .to('#w3',{scaleY:.9,transformOrigin:'50% 100%',duration:.05},b(10)).to('#w3',{scaleY:1,duration:.25,ease:'back.out(2.5)'},b(10)+.05)
  .fromTo('#s2',{scale:1},{scale:1.035,duration:b(4),ease:'none',immediateRender:false},b(8))
  .fromTo('#g2',{autoAlpha:0,scale:.5,y:-420},{autoAlpha:1,scale:1,y:40,duration:b(2),ease:'power2.out'},b(9)).to('#g2',{y:140,duration:b(2),ease:'none'},b(11)).to('#g2',{x:-1400,duration:.44,ease:'power3.inOut'},b(12)-.3)
  .to('#s2',{x:-1180,duration:.4,ease:'power3.inOut'},b(12)-.3);
// --- phones
gsap.set('.card',{x:1250});
[1,2,3,4].forEach((i,k)=>{const t=b(12+2*k),c='#c'+i;
 tl.to(c,{x:0,duration:.34,ease:'power3.inOut'},t-.26)
   .fromTo(c+' .phone',{rotation:7,y:60},{rotation:0,y:0,duration:.5,ease:'power2.out'},t-.3)
   .to(c+' .phone',{y:-26,rotation:-1.2,duration:b(2)-.3,ease:'sine.inOut'},t+.2)
   .fromTo(c+' .name',{x:260},{x:0,duration:.46,ease:'power3.out'},t-.2)
   .fromTo(c+' .blob',{scale:.8},{scale:1.12,duration:b(2),ease:'none'},t-.3);
 if(i<4) tl.to(c,{x:-1250,duration:.34,ease:'power3.inOut'},t+b(2)-.26);});
const pop={scale:0,transformOrigin:'50% 50%'};
tl.from('.u1',{...pop,duration:.28,ease:'back.out(1.6)',stagger:b(.25)},b(12)-.16)
  .fromTo('.wv',{scaleY:.3,transformOrigin:'50% 50%'},{scaleY:1,duration:.16,stagger:.03,ease:'sine.inOut',yoyo:true,repeat:3},b(12)+.1)
  .from('.ht',{scale:0,duration:.3,ease:'back.out(3)'},b(13)-.06)
  .fromTo('.ty',{y:0},{y:-22,duration:.14,stagger:.08,yoyo:true,repeat:3,ease:'sine.inOut'},b(13))
  .from('.lid',{y:-720,x:120,rotation:24,transformOrigin:'50% 50%',duration:.2,ease:'power2.in'},b(15.25)-.2)
  .from('.nt',{y:-1500,duration:.26,ease:'power2.in',stagger:b(.25)},b(14)-.26)
  .from('.nd',{...pop,duration:.24,ease:'back.out(2)',stagger:b(.125)},b(16)-.14)
  .fromTo('.ed',{strokeDashoffset:100},{strokeDashoffset:0,duration:.24,ease:'power2.out',stagger:.035},b(16)+.02)
  .fromTo('.pl',{scale:1,opacity:1,transformOrigin:'50% 50%'},{scale:2.9,opacity:0,duration:.44,ease:'power2.out'},b(17))
  .from('.dy',{y:-150,opacity:0,duration:.26,ease:'power3.out',stagger:.04},b(18)-.18)
  .from('.rw',{x:700,duration:.34,ease:'power3.out',stagger:.07},b(18)-.2)
  .from('.ck',{...pop,duration:.2,ease:'back.out(2)',stagger:b(.25)},b(18.5)-.08)
  .fromTo('.tk',{strokeDashoffset:105},{strokeDashoffset:0,duration:.14,ease:'power2.out',stagger:b(.25)},b(18.5));
// --- end
gsap.set('#s4',{y:1920,autoAlpha:0});tl.set('#s4',{autoAlpha:1},b(20)-.37).to('#s4',{y:0,duration:.36,ease:'power3.inOut'},b(20)-.36).to('#s3',{y:-700,duration:.36,ease:'power3.inOut'},b(20)-.36).set('#s3',{autoAlpha:0},b(20));
[0,1,2].forEach(i=>{const t=b(20+i),els=document.querySelectorAll('.l'+i);
 tl.fromTo(els[0],{x:i?-1100:0},{x:0,duration:.24,ease:'power3.out'},t-.2)
   .fromTo(els[1],{x:i?1100:0},{x:0,duration:.24,ease:'power3.out'},t-.16);});
gsap.set('#lines',{y:500,transformOrigin:'0 0'});tl.fromTo('#lines',{scale:1},{scale:1.03,duration:b(3)-.28,ease:'none',immediateRender:false},b(20)).to('#lines',{y:240,duration:.34,ease:'power3.inOut'},b(21)-.28).to('#lines',{y:0,duration:.34,ease:'power3.inOut'},b(22)-.28)
  .to('#lines',{scale:.395,x:326,y:30,duration:.24,ease:'power3.out'},b(23)-.27)
  .fromTo('#n1',{y:1400},{y:0,duration:.2,ease:'power2.out'},b(23)-.15)
  .fromTo('#n2',{y:1000},{y:0,duration:.2,ease:'power2.out'},b(23)-.12)
  .fromTo('.um',{scale:0,y:-70,transformOrigin:'50% 50%'},{scale:1,y:0,duration:.2,ease:'power2.in',stagger:b(.25)},b(23.5)-.2)
  .to('.um',{keyframes:[{y:-46,duration:.1,ease:'power2.out'},{y:0,duration:.1,ease:'power2.in'}],stagger:b(.25)},b(23.5))
  .set('#small',{autoAlpha:1},b(23)).fromTo('#small',{y:60,opacity:0},{y:0,opacity:1,duration:.28,ease:'power2.out',immediateRender:false},b(23))
  .fromTo('#nn',{scale:1},{scale:1.03,duration:13-b(24),ease:'none',transformOrigin:'50% 50%'},b(24));
// one place for every cue
cue(0,'Better (pen starts)','scene');cue(2,'Mental (pen)','word');cue(4,'Health (pen)','word');cue(7,'Coral full stop lands','landing');
cue(8,'Green wave, Lower','hit');cue(8,'Lower Healthcare Costs scene','scene');cue(9,'Healthcare','word');cue(10,'Costs.','landing');
cue(12,'Talk Space phone','scene');[.25,.5,.75].forEach(x=>cue(12+x,'Chat bubble pops','landing'));cue(13,'Coral heart pops','hit');
cue(14,'Keeper phone','scene');[0,.25,.5,.75,1].forEach(x=>cue(14+x,'Note drops in jar','landing'));cue(15.25,'Lid closes','hit');
cue(16,'Mind Graph phone','scene');cue(17,'Coral node pulses','hit');
cue(18,'Planner phone','scene');[18.5,18.75,19,19.25].forEach(x=>cue(x,'Check mark','landing'));
cue(20,'End scene','scene');cue(20,'Prevent Earlier.','word');cue(21,'Support Continuously.','word');cue(22,'Connect Treatment.','word');
cue(23,'New Nörm','hit');cue(23.5,'Umlaut dot 1 lands','landing');cue(23.75,'Umlaut dot 2 lands','landing');
window.__fit();document.fonts.ready.then(()=>{window.__fit();});
window.__timelines=window.__timelines||{};window.__timelines.main=tl;
})();
</script></body></html>`;
fs.writeFileSync(new URL('../comp/index.html',import.meta.url),html);
