const $=q=>document.querySelector(q),box=$('#box'),ov=$('#ov'),msg=$('#msg'),go=$('#go'),hudEl=$('#hud');
let G=null,on=false,last=0,acc=0,ac=null,seen=0,done=false;const K=new Set(),USE=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
const tone=(f,d,g,type='sine',t=0,to)=>{if(!ac)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);a.gain.setValueAtTime(0,n);a.gain.linearRampToValueAtTime(g,n+.005);a.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)};
let sea;const seaOn=()=>{const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=600;const g=ac.createGain();g.gain.value=.03;s.connect(f).connect(g).connect(ac.destination);s.start();sea={f,g}};
const size=()=>{if(!G)return;const r=box.getBoundingClientRect();G.view.r.setPixelRatio(Math.min(1.5,devicePixelRatio||1));G.view.r.setSize(r.width,r.height,false);G.view.cam.aspect=r.width/r.height;G.view.cam.updateProjectionMatrix()};
const stop=(t,b)=>{on=false;K.clear();msg.textContent=t;go.textContent=b;ov.hidden=false;if(ac)ac.suspend()};
const restart=()=>{G.sim.reset();G.view.clear();seen=0;done=false};
async function start(){if(!G){go.textContent='Загрузка';try{const m=await import('./game.js');const sim=new m.Sim();G={sim,view:new m.View($('#c'),sim,{w:960,h:540,shadow:1024}),hud:new m.Hud(hudEl)};size();addEventListener('resize',size)}catch(e){msg.textContent='Не получилось запустить 3D в этом браузере';go.hidden=true;return}}
  if(!ac)try{ac=new AudioContext();seaOn()}catch(e){ac=null}if(ac)ac.resume();if(done)restart();hudEl.hidden=false;ov.hidden=true;box.focus({preventScroll:true});on=true;last=performance.now();acc=0;requestAnimationFrame(loop)}
function loop(n){if(!on)return;const dt=Math.min(.1,(n-last)/1000);last=n;acc+=dt;const{sim,view,hud}=G,h=q=>K.has(q);
  while(acc>=1/60){acc-=1/60;sim.step(1/60,{x:(h('KeyW')||h('ArrowUp'))-(h('KeyS')||h('ArrowDown')),z:(h('KeyD')||h('ArrowRight'))-(h('KeyA')||h('ArrowLeft')),jump:h('Space')});
    for(;seen<sim.ev.length;seen++){const e=sim.ev[seen];if(e.k=='bell')[1,1.5,2,2.52].forEach((m,i)=>tone([330,392,440,523,220][e.i]*m,2.4/(1+i*.5),.14/(1+i)));if(e.k=='shell')tone(1318,.25,.05);if(e.k=='jump')tone(260,.14,.06,'sine',0,520);if(e.k=='crab'||e.k=='stomp')tone(180,.2,.12,'triangle',0,80);if(e.k=='surge'){tone(147,1.2,.16,'sawtooth');tone(139,1.2,.12,'sawtooth',.1)}if(e.k=='swept')tone(120,.8,.2,'sine',0,40)}
    view.fx(1/60);view.play(1/60);view.sync(1/60)}
  if(sea){const d=sim.F==null?99:Math.abs(sim.p.x-sim.F),q=Math.max(0,1-d/78);sea.g.gain.value=.03+.2*q*q;sea.f.frequency.value=600+1800*q}
  hud.sync(sim);view.draw();
  if(sim.won&&!done&&sim.t-sim.won>4.5){done=true;const s=Math.round(sim.won);stop(`Все пять колоколов звучат! Время ${s/60|0}:${String(s%60).padStart(2,'0')}, ракушек ${sim.score}`,'Сыграть ещё');return}
  requestAnimationFrame(loop)}
go.onclick=start;box.addEventListener('keydown',e=>{if(!on)return;if(USE.includes(e.code)){K.add(e.code);e.preventDefault()}else if(e.code=='KeyR')restart();else if(e.code=='Escape'){stop('Пауза','Продолжить');go.focus()}});
addEventListener('keyup',e=>K.delete(e.code));box.addEventListener('focusout',e=>{if(on&&!box.contains(e.relatedTarget))stop('Пауза','Продолжить')});addEventListener('blur',()=>{if(on)stop('Пауза','Продолжить')});
