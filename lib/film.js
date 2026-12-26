// Adds the 30-second film made for this company in November 2026 near the bottom of
// the page, playing muted on a loop, with a handwritten note drawn above it (Tegaki).
const co = document.body.dataset.co || '';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const css = document.createElement('style');
css.textContent = `
.film{background:#0d0d0d;color:#fff;padding:12vh 4vw 14vh;text-align:center}
.film .note{width:min(88vw,820px);height:auto;min-height:40px;display:block;margin:0 auto 18px}
.film p{font:400 clamp(15px,1.3vw,18px)/1.5 system-ui,sans-serif;color:#cfcfcf;max-width:46ch;margin:0 auto 34px}
.film .fr{position:relative;width:min(92vw,1120px);margin:0 auto;border-radius:14px;overflow:hidden;box-shadow:0 30px 80px -30px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.08)}
.film video{display:block;width:100%;aspect-ratio:16/9;background:#000}
.film button{position:absolute;right:16px;bottom:16px;font:600 14px/1 system-ui,sans-serif;color:#111;background:#fff;border:0;border-radius:999px;padding:12px 18px;box-shadow:0 4px 16px rgba(0,0,0,.4)}
.film button:hover{background:#eee}.film.watch button{display:none}
`;
document.head.append(css);

const s = document.createElement('section');
s.className = 'film';
s.setAttribute('aria-label', 'The 30-second film made for ' + co + ' in November');
s.innerHTML = `
<img class="note" alt="The film I made for you in November" width="1100" height="104">
<p>The 30-second film I made for ${co} in November, now on the same page as the new idea above.</p>
<div class="fr">
  <video src="film.mp4" poster="film.jpg" muted loop playsinline preload="metadata" ${still ? '' : 'autoplay'}></video>
  <button type="button">Watch with sound</button>
</div>`;

const foot = document.querySelector('footer.concept');
foot ? foot.before(s) : document.body.append(s);

const v = s.querySelector('video'), note = s.querySelector('.note');
// Draw the handwriting only when the band comes into view, so it isn't finished off-screen.
new IntersectionObserver((es, o) => es.forEach(e => {
  if (e.isIntersecting) { note.src = '../lib/film-note.svg?' + Date.now(); o.disconnect(); }
}), { threshold: .35 }).observe(s);

s.querySelector('button').addEventListener('click', () => {
  s.classList.add('watch');
  v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0; v.play();
});
v.addEventListener('ended', () => { s.classList.remove('watch'); v.controls = false; v.muted = true; v.loop = true; if (!still) v.play(); });
