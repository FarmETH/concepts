(()=>{const P=window.P,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=s=>document.querySelector(s),v=$('video'),NS='http://www.w3.org/2000/svg';
const pens=new Map(),U=x=>({mode:'controlled',value:x,unit:'progress'});
function write(el,text,keep){const o=pens.get(el);if(o&&o.t===text)return;let from=0;if(o){if(keep)for(;from<text.length&&text[from]===o.t[from];)from++;try{o.e&&o.e.destroy()}catch(e){}}el.textContent='';if(!text){pens.delete(el);return}if(!window.Tg||calm){el.textContent=text;pens.set(el,{t:text});return}
const b=document.createElement('div');el.append(b);const s=from/text.length,e=new Tg.TegakiEngine(b,{text,font:Tg.font,time:U(s)}),r={t:text,e},t0=performance.now(),len=Math.max(keep?220:650,(text.length-from)*48);pens.set(el,r);(function f(){if(pens.get(el)!==r)return;const k=Math.min(1,(performance.now()-t0)/len);e.update({time:U(s+(1-s)*k)});if(k<1)requestAnimationFrame(f)})()}
const again=el=>{el.classList.remove('go');el.getBoundingClientRect();el.classList.add('go')};
document.querySelectorAll('[data-toy]').forEach(e=>{e.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true">'+P.toy+'</svg>'});document.querySelectorAll('.big path').forEach(p=>p.setAttribute('pathLength',1));
const line=$('.line'),svg=line.querySelector('svg'),toy=$('.toy'),stills=[...document.querySelectorAll('.still')],T=P.notes,D=P.len;let W=0,H=0,base,done,L=0;
const y=x=>H*.34+Math.sin(x/97)*9+Math.sin(x/41+2)*4+Math.sin(x/230+1)*10;
function lay(){W=line.clientWidth;H=line.clientHeight;svg.innerHTML='';const mk=(c,d)=>{const p=document.createElementNS(NS,'path');p.setAttribute('class',c);p.setAttribute('d',d);svg.append(p);return p};let d='';for(let x=0;x<=W;x+=8)d+=(x?'L':'M')+x+' '+y(x).toFixed(1);
const box=line.getBoundingClientRect();T.forEach((n,i)=>{const r=stills[i].getBoundingClientRect(),a=n[0]/D*W,b=r.left+r.width/2-box.left,c=r.top-box.top-8;mk('tie',`M${a} ${y(a)+8}C${a} ${y(a)+46} ${b} ${c-46} ${b} ${c}`)});base=mk('base',d);done=mk('done',d);L=done.getTotalLength();done.style.strokeDasharray=L+' '+L;tick(1)}
let cur=-1,px=0;
function tick(force){const k=Math.min(1,v.currentTime/D),x=k*W;done.style.strokeDashoffset=L*(1-k);toy.style.transform=`translate(${x}px,${y(x)}px) rotate(${P.roll?x*1.6:Math.sin(x/38)*11}deg)`;line.setAttribute('aria-valuenow',v.currentTime.toFixed(1));let i=-1;T.forEach((n,j)=>{if(v.currentTime>=n[0]-.05)i=j});if(i<0)i=0;if(i!==cur){cur=i;stills.forEach((s,j)=>s.classList.toggle('on',j===i));write($('.note .hand'),T[i][1]);again($('.arrow'))}}
(function loop(){if(!v.paused||v.seeking)tick();requestAnimationFrame(loop)})();
const seek=t=>{v.currentTime=Math.max(0,Math.min(D-.05,t));tick()};v.addEventListener('seeked',()=>tick());
let drag=false,was=false;const at=e=>seek((e.clientX-line.getBoundingClientRect().left)/W*D);
line.addEventListener('pointerdown',e=>{drag=true;was=!v.paused;v.pause();line.setPointerCapture(e.pointerId);at(e)});line.addEventListener('pointermove',e=>drag&&at(e));['pointerup','pointercancel'].forEach(n=>line.addEventListener(n,()=>{if(drag&&was)v.play().catch(()=>{});drag=false}));
line.addEventListener('keydown',e=>{const s={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5}[e.key];if(s){e.preventDefault();seek(v.currentTime+s)}});
stills.forEach((s,i)=>s.onclick=()=>{seek(T[i][0]);v.play().catch(()=>{})});
const play=$('#play'),snd=$('#snd'),lab=()=>{play.textContent=v.paused?'Play':'Pause';snd.textContent=v.muted?'Play with sound':'Sound off'};
play.onclick=()=>v.paused?v.play():v.pause();v.onclick=play.onclick;snd.onclick=()=>{v.muted=!v.muted;if(!v.muted){v.currentTime=0;v.play().catch(()=>{})}lab()};['play','pause','volumechange'].forEach(n=>v.addEventListener(n,lab));
v.muted=true;v.loop=true;if(!calm)v.play().catch(()=>{});lab();
const inp=$('#ask'),out=$('.sheet .hand'),big=$('.big'),cp=$('#copy');let first=true;
const set=t=>{write(out,t||P.first,true);cp.textContent='Copy it for your reply'};inp.oninput=()=>set(inp.value.trimStart());
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{inp.value=b.textContent;set(inp.value)});
cp.onclick=async()=>{const t='For my free test: '+(inp.value.trim()||P.first);try{await navigator.clipboard.writeText(t);cp.textContent='Copied, paste it in your reply'}catch(e){inp.value=t;inp.select();cp.textContent='Select and copy the text'}};
new IntersectionObserver((a,o)=>{if(a[0].isIntersecting&&first){first=false;again(big);setTimeout(()=>{if(!inp.value)write(out,P.first)},500)}},{threshold:.35}).observe($('.sheet'));
if(document.fonts)document.fonts.ready.then(lay);lay();addEventListener('resize',lay);addEventListener('load',lay)})();
