const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(e=>o.observe(e));
const c=document.createElement('footer');c.className='concept';c.innerHTML='Design concept made by Tosco for '+document.body.dataset.co+'. Not their official website. <a href="https://farmeth.github.io/">farmeth.github.io</a>';document.body.append(c);
