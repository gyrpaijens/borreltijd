/* BorrelTijd: dynamische RGB-lasers van boven naar beneden */
import { isLowPerf, onPerfChange } from '../perf.js';
import { IS_SINT } from '../theme.js';

// Sinterklaas: rood en goud in plaats van paars/blauw.
const baseHue = (i) => (IS_SINT ? (i % 2 ? 42 : 352) : 255 + i * 17);
const rayStep = IS_SINT ? 1.2 : 5.2;

(() => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'borreltijd-laserfx';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '5', mixBlendMode: 'screen',
    opacity: '.9'
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1, raf = 0, lastDraw = 0;
  const fixtures = [0.08, 0.36, 0.64, 0.92].map((x, i) => ({
    x, phase: i * 1.7, hue: baseHue(i),
    rays: Array.from({length: 13}, (_, j) => ({
      spread: (j / 12 - .5) * .92,
      hue: (baseHue(i) + j * rayStep) % 360,
      width: .75 + (j % 4) * .38,
      phase: j * .63
    }))
  }));

  function resize() {
    // Zachte laserlijnen hebben geen hoge resolutie nodig; dat scheelt veel pixels.
    dpr = isLowPerf() ? 0.75 : Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(ms) {
    if (document.hidden) { raf = 0; return; }
    // Zuinige modus: 30 fps is ruim genoeg voor langzaam zwaaiende lasers.
    if (isLowPerf() && ms - lastDraw < 31) { raf = requestAnimationFrame(draw); return; }
    lastDraw = ms;
    const t = ms * .001;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    fixtures.forEach((f, fi) => {
      const ox = f.x * w;
      const oy = -h * .015;
      const reach = h * 1.32;
      f.rays.forEach((r, ri) => {
        const sway = Math.sin(t * (.35 + fi * .04) + r.phase + f.phase) * .055;
        const a = r.spread + sway;
        const x = ox + Math.sin(a) * reach;
        const y = oy + Math.cos(a) * reach;
        const hue = (r.hue + Math.sin(t * .42 + r.phase) * 18 + 360) % 360;
        const grad = ctx.createLinearGradient(ox, oy, x, y);
        grad.addColorStop(0, `hsla(${hue},100%,83%,.92)`);
        grad.addColorStop(.16, `hsla(${hue},100%,66%,.68)`);
        grad.addColorStop(.72, `hsla(${hue},100%,57%,.24)`);
        grad.addColorStop(1, `hsla(${hue},100%,55%,0)`);
        // Gloed: brede, transparante lijnen onder de kern. Veel goedkoper dan
        // ctx.shadowBlur, dat per lijn een blur over het halve scherm rekent.
        const core = Math.max(.65, r.width * (w / 1200));
        const glow = 9 + (ri % 4) * 3;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(x, y);
        ctx.strokeStyle = grad;
        ctx.globalAlpha = .07;
        ctx.lineWidth = core + glow * 1.6;
        ctx.stroke();
        ctx.globalAlpha = .16;
        ctx.lineWidth = core + glow * .6;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = core;
        ctx.stroke();
      });
      // Gloed rond de plafondfixture, met een zachte neerwaartse lichtbundel.
      const glow = ctx.createRadialGradient(ox, 0, 0, ox, h * .12, Math.max(34, w * .055));
      glow.addColorStop(0, `hsla(${f.hue},100%,88%,.28)`);
      glow.addColorStop(.28, `hsla(${f.hue},100%,65%,.12)`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(ox - w*.07, 0, w*.14, h*.28);
    });

    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize, {passive:true});
  onPerfChange(resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf) {
      raf = requestAnimationFrame(draw);
    }
  });
  resize();
  raf = requestAnimationFrame(draw);
})();
