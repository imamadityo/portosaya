'use strict';

// ── Particle Canvas (light-friendly) ─────────
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let W, H, particles = [];

function resizeCanvas() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x  = Math.random() * W;
    this.y  = Math.random() * H;
    this.vx = (Math.random() - .5) * .25;
    this.vy = (Math.random() - .5) * .25;
    this.r  = Math.random() * 2 + .5;
    this.a  = Math.random() * .35 + .08;
    const t = Math.random();
    this.color = t > .6
      ? `rgba(26,109,255,${this.a})`
      : t > .3
        ? `rgba(96,165,250,${this.a})`
        : `rgba(13,51,128,${this.a * .6})`;
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}
for (let i = 0; i < 100; i++) particles.push(new Particle());

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d  = Math.sqrt(dx*dx + dy*dy);
      if (d < 110) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(26,109,255,${.04 * (1 - d/110)})`;
        ctx.lineWidth = .6;
        ctx.stroke();
      }
    }
  }
}
(function anim() { ctx.clearRect(0,0,W,H); particles.forEach(p=>{p.update();p.draw()}); drawConnections(); requestAnimationFrame(anim); })();

// ── Custom Cursor ─────────────────────────────
const dot  = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; dot.style.left=mx+'px'; dot.style.top=my+'px'; });
document.addEventListener('mouseleave', () => { dot.style.opacity=0; ring.style.opacity=0; });
document.addEventListener('mouseenter', () => { dot.style.opacity=1; ring.style.opacity=1; });
(function fr(){ rx+=(mx-rx)*.1; ry+=(my-ry)*.1; ring.style.left=rx+'px'; ring.style.top=ry+'px'; requestAnimationFrame(fr); })();

// ── Navbar ────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', scrollY > 40));

// ── Mobile Menu ───────────────────────────────
const toggle = document.getElementById('navToggle');
const menu   = document.getElementById('navMenu');
toggle.addEventListener('click', () => {
  toggle.classList.toggle('open'); menu.classList.toggle('open');
  document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
});
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  toggle.classList.remove('open'); menu.classList.remove('open'); document.body.style.overflow = '';
}));

// ── Smooth Scroll ─────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h==='#') return;
    e.preventDefault();
    const t = document.querySelector(h);
    if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' });
  });
});

// ── Typewriter ────────────────────────────────
const roles = ['QA IT Specialist','Automation Tester','Playwright Expert','Software QA Engineer'];
let ri=0,ci=0,del=false;
const tw = document.getElementById('typewriter');
function type() {
  if (!tw) return;
  const cur = roles[ri];
  if (!del) { tw.textContent=cur.slice(0,++ci); if(ci===cur.length){del=true;return setTimeout(type,2200);} setTimeout(type,80); }
  else { tw.textContent=cur.slice(0,--ci); if(ci===0){del=false;ri=(ri+1)%roles.length;return setTimeout(type,500);} setTimeout(type,45); }
}
setTimeout(type, 900);

// ── Counter ───────────────────────────────────
function countUp(el, target) {
  const s = performance.now(), d = 1800;
  const run = now => { const p=Math.min((now-s)/d,1),e=1-Math.pow(1-p,3); el.textContent=Math.round(e*target); if(p<1) requestAnimationFrame(run); else el.textContent=target; };
  requestAnimationFrame(run);
}

// ── Reveal Observer ───────────────────────────
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting){e.target.classList.add('visible');revObs.unobserve(e.target);} });
}, { threshold:.12, rootMargin:'0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

// ── Skill Bars ────────────────────────────────
const barObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting){e.target.querySelectorAll('.sb-f').forEach(b=>{b.style.setProperty('--w',b.dataset.w+'%');b.classList.add('on');}); barObs.unobserve(e.target);} });
}, { threshold:.3 });
document.querySelectorAll('.sk-card').forEach(c => barObs.observe(c));

// ── Counter Trigger ───────────────────────────
const cntObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting){e.target.querySelectorAll('.sv').forEach(el=>countUp(el,+el.dataset.count)); cntObs.unobserve(e.target);} });
}, { threshold:.5 });
const hm = document.querySelector('.hero-stats');
if (hm) cntObs.observe(hm);

// ── 3D Tilt + Glare ───────────────────────────
function initTilt(el) {
  const glare = document.createElement('div');
  glare.style.cssText = 'position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:10;opacity:0;transition:opacity .3s;';
  el.style.position = 'relative';
  el.appendChild(glare);

  let id, trx=0, try_=0, crx=0, cry=0, hovered=false;
  const lerp = (a,b,t) => a+(b-a)*t;

  function tick() {
    crx=lerp(crx,trx,.1); cry=lerp(cry,try_,.1);
    el.style.transform = `perspective(900px) rotateX(${crx}deg) rotateY(${cry}deg) translateZ(${hovered?14:0}px) scale(${hovered?1.02:1})`;
    if (hovered || Math.abs(crx)>.01 || Math.abs(cry)>.01) id=requestAnimationFrame(tick);
    else { crx=0;cry=0; el.style.transform=''; cancelAnimationFrame(id); }
  }

  el.addEventListener('mouseenter', () => { hovered=true; glare.style.opacity='1'; cancelAnimationFrame(id); tick(); });
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX-r.left)/r.width-.5;
    const y = (e.clientY-r.top)/r.height-.5;
    trx = -y*16; try_ = x*16;
    glare.style.background = `radial-gradient(circle at ${(x+.5)*100}% ${(y+.5)*100}%, rgba(255,255,255,0.6) 0%, rgba(26,109,255,0.06) 40%, transparent 65%)`;
    el.style.boxShadow = `${-x*24}px ${-y*24}px 48px rgba(26,109,255,0.14), 0 28px 72px rgba(26,109,255,0.1)`;
  });
  el.addEventListener('mouseleave', () => { hovered=false; trx=0; try_=0; glare.style.opacity='0'; el.style.boxShadow=''; id=requestAnimationFrame(tick); });
}
document.querySelectorAll('[data-tilt]').forEach(initTilt);

// ── Hero Mouse Parallax ───────────────────────
const heroSec  = document.querySelector('.hero');
const heroName = document.querySelector('.hero-title');
const profScene= document.querySelector('.profile-scene');
const blob1    = document.querySelector('.hero-blob.b1');
const blob2    = document.querySelector('.hero-blob.b2');
let hx=0,hy=0,tx=0,ty=0;

if (heroSec) {
  heroSec.addEventListener('mousemove', e => {
    const r = heroSec.getBoundingClientRect();
    tx = (e.clientX - r.width/2)  / r.width;
    ty = (e.clientY - r.height/2) / r.height;
  });
  heroSec.addEventListener('mouseleave', () => { tx=0; ty=0; });
}
(function pl(){ hx+=(tx-hx)*.06; hy+=(ty-hy)*.06;
  if(heroName)  heroName.style.transform  = `translate(${hx*-14}px,${hy*-10}px)`;
  if(profScene) profScene.style.transform = `translate(${hx*18}px,${hy*14}px)`;
  if(blob1)     blob1.style.transform     = `translate(${hx*35}px,${hy*25}px)`;
  if(blob2)     blob2.style.transform     = `translate(${hx*-30}px,${hy*-22}px)`;
  requestAnimationFrame(pl);
})();

// ── Floating badges independent orbit ─────────
document.querySelectorAll('.float-badge').forEach((b,i) => {
  const rx=8+i*3, ry=5+i*2, spd=3+i*.6, off=(i/4)*Math.PI*2; let t=off;
  (function f(){ t+=.01/spd; b.style.transform=`translate(${Math.sin(t)*rx}px,${Math.cos(t*1.2)*ry}px)`; requestAnimationFrame(f); })();
});

// ── Section titles 3D entry ───────────────────
const titleObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting){ e.target.style.animation='titleIn .8s cubic-bezier(.16,1,.3,1) forwards'; titleObs.unobserve(e.target); } });
},{ threshold:.5 });
const style = document.createElement('style');
style.textContent = `@keyframes titleIn{from{opacity:0;transform:perspective(600px) rotateX(25deg) translateY(24px)}to{opacity:1;transform:perspective(600px) rotateX(0deg) translateY(0)}}`;
document.head.appendChild(style);
document.querySelectorAll('.s-title').forEach(t => { t.style.opacity='0'; t.style.transform='perspective(600px) rotateX(25deg) translateY(24px)'; titleObs.observe(t); });

// ── Stagger delays ────────────────────────────
document.querySelectorAll('.proj-grid .proj-card').forEach((c,i)=>c.style.transitionDelay=i*.07+'s');
document.querySelectorAll('.skills-grid .sk-card').forEach((c,i)=>c.style.transitionDelay=i*.09+'s');

// ── Active nav ────────────────────────────────
const navLinks = document.querySelectorAll('.nav-menu a');
const navObs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting){ const id=e.target.id; navLinks.forEach(a=>{a.style.color=a.getAttribute('href')==='#'+id?'var(--blue)':''}); } });
},{threshold:.4});
document.querySelectorAll('section[id]').forEach(s=>navObs.observe(s));

// ── Contact Form ──────────────────────────────
const form = document.getElementById('contactForm');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(form);
  window.location.href = `mailto:imamadityo290599@gmail.com?subject=${encodeURIComponent(fd.get('subject'))}&body=${encodeURIComponent('Name: '+fd.get('name')+'\nEmail: '+fd.get('email')+'\n\n'+fd.get('message'))}`;
  form.reset();
});

// ── Footer year ───────────────────────────────
const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();

console.log('%c[ IA ] Imam Adityo','color:#1a6dff;font-size:1.5rem;font-family:monospace;font-weight:bold');
console.log('%cQA Specialist | imamadityo290599@gmail.com','color:#4a5568;font-family:monospace');
