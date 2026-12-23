import { $, $$, calm } from './core.js?v=abdd6778';
$$('.flip').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
if (!calm) {
  const box = $('.time__box'), line = $('.time__line'), draw = () => { if (!box) return; const r = box.getBoundingClientRect(); line.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height)).toFixed(3)); };
  addEventListener('scroll', draw, { passive: true }); draw();
  const pic = $('[data-tilt]'), sec = $('.ahero');
  if (matchMedia('(hover: hover)').matches) { sec.addEventListener('pointermove', e => { pic.style.setProperty('--mx', e.clientX / innerWidth * 2 - 1); pic.style.setProperty('--my', e.clientY / innerHeight * 2 - 1); }); sec.addEventListener('pointerleave', () => { pic.style.setProperty('--mx', 0); pic.style.setProperty('--my', 0); }); }
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target, end = +el.dataset.num, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  $$('[data-num]').forEach(n => io.observe(n));
}
