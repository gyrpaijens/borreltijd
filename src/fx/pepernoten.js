/* Sinterklaas: pepernoten en gouden sterretjes die rustig over het scherm vallen. */
import { IS_SINT } from '../theme.js';
import { isLowPerf } from '../perf.js';

(() => {
  if (!IS_SINT) return;
  document.documentElement.classList.add('sint');
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'borreltijd-pepernoten';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '6',
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1, last = 0;
  const items = [];

  function resize() {
    dpr = isLowPerf() ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(randomY) {
    const star = Math.random() < 0.18;
    return {
      star,
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -20,
      r: star ? 3 + Math.random() * 3 : 5 + Math.random() * 5,
      vy: 25 + Math.random() * 45,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 2,
      shade: Math.random(),
    };
  }

  function drawPepernoot(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const g = ctx.createRadialGradient(-p.r * 0.3, -p.r * 0.3, p.r * 0.1, 0, 0, p.r);
    g.addColorStop(0, p.shade > 0.5 ? '#c98a4b' : '#b9773a');
    g.addColorStop(1, '#6e3a17');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStar(p, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 3 + p.sway);
    ctx.fillStyle = '#ffd770';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      const r = i % 2 ? p.r * 0.45 : p.r;
      ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
    ctx.fill();
    ctx.restore();
  }

  function frame(ms) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = ms; return; }
    if (isLowPerf() && ms - last < 31) return;
    const dt = Math.min(0.05, (ms - last) / 1000 || 0);
    last = ms;
    const target = isLowPerf() ? 18 : 45;
    while (items.length < target) items.push(spawn(false));
    if (items.length > target) items.length = target;

    ctx.clearRect(0, 0, w, h);
    const t = ms / 1000;
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      p.y += p.vy * dt;
      p.x += Math.sin(t * 0.8 + p.sway) * 12 * dt;
      p.rot += p.vr * dt;
      if (p.y > h + 20) { items[i] = spawn(false); continue; }
      if (p.star) drawStar(p, t); else drawPepernoot(p);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < 45; i++) items.push(spawn(true));
  requestAnimationFrame(frame);
})();
