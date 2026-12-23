// Efeitos da home. Tudo é opcional: sem GSAP ou com movimento reduzido, a página segue completa.
import { $, $$, calm, lenis, site, abrirZap, contar } from './core.js?v=abdd6778';
import { agendaText, isoDay, avisoDia } from './logic.js?v=abdd6778';
const { gsap, ScrollTrigger, Draggable, InertiaPlugin } = window, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const motion = !calm && gsap && ScrollTrigger, play = motion && fine;
if (motion) gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);

/* Abertura: halo que segue o cursor, cartões em 3D e botão magnético. No máximo uma atualização por quadro. */
function follow(el, move, leave) {
  let raf = 0, ev;
  el.addEventListener('pointermove', e => { ev = e; raf ||= requestAnimationFrame(() => { raf = 0; const r = el.getBoundingClientRect(); move(ev.clientX - r.left, ev.clientY - r.top, r); }); });
  el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); raf = 0; leave(); });
}
if (fine && !calm) {
  const stage = $('.hero__stage'), set = (e, o) => { for (const k in o) e.style.setProperty('--' + k, o[k]); };
  follow(stage, (x, y) => { set(stage, { mx: x + 'px', my: y + 'px' }); stage.dataset.spot = 'on'; }, () => delete stage.dataset.spot);
  $$('[data-tilt]').forEach(c => follow(c, (x, y, r) => { const a = x / r.width, b = y / r.height; set(c, { ry: ((a - .5) * 14).toFixed(2) + 'deg', rx: ((.5 - b) * 14).toFixed(2) + 'deg', gx: a * 100 + '%', gy: b * 100 + '%' }); }, () => set(c, { rx: '0deg', ry: '0deg' })));
  // O vão em volta fica parado e só o botão se mexe, senão ele fugiria do próprio cursor.
  $$('[data-magnet]').forEach(m => { const b = m.firstElementChild, lim = v => Math.max(-10, Math.min(10, v * .25)); b.style.transition += ', translate .3s var(--spring)'; follow(m, (x, y, r) => { b.style.translate = `${lim(x - r.width / 2)}px ${lim(y - r.height / 2)}px`; }, () => { b.style.translate = '0 0'; }); });
}

/* Barra de cima: aparece depois da abertura, some ao descer e volta ao subir */
const nb = $('.nb'), hero = $('.hero'), dim = $('.nb__dim'), bigfoot = $('.bigfoot'), firstLight = $('.fan'); let nbY = scrollY;
const bar = () => {
  const y = scrollY, d = y - nbY; nbY = y; nb.classList.toggle('is-past', y >= hero.offsetHeight - 100);
  const mid = nb.offsetHeight / 2; nb.classList.toggle('on-dark', !(firstLight.getBoundingClientRect().top <= mid && bigfoot.getBoundingClientRect().top > mid));
  if (d < -6 || nb.matches(':focus-within') || $('.nb__side.is-open')) nb.classList.remove('is-away'); else if (d > 8) nb.classList.add('is-away');
};
addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar); bar();
$$('[data-pop]').forEach(s => {
  const box = $('.nb__box', s), kids = [...$('.nb__in', box).children], trig = s.firstElementChild, st = $('.burst', trig), right = s.classList.contains('nb__side--r'); let isOn = false, timer;
  const show = () => {
    clearTimeout(timer); if (isOn) return; isOn = true; s.classList.add('is-open'); dim.classList.add('on');
    if (!motion) { box.style.cssText = 'visibility:visible;opacity:1'; return; }
    gsap.killTweensOf([box, kids]); gsap.fromTo(box, { visibility: 'visible', scale: 0, opacity: 0, transformOrigin: right ? 'calc(100% - 24px) 24px' : '38px 20px' }, { scale: 1, opacity: 1, duration: .8, ease: 'expo.out' });
    gsap.fromTo(kids, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .06, delay: .18, ease: 'power3.out', clearProps: 'transform' }); if (st) gsap.to(st, { rotation: '+=360', duration: .7, ease: 'power3.inOut' });
  };
  const hide = () => {
    if (!isOn) return; isOn = false; s.classList.remove('is-open'); dim.classList.remove('on');
    if (!motion) { box.style.cssText = ''; return; }
    gsap.killTweensOf([box, kids]); gsap.to(box, { scale: 0, opacity: 0, duration: .3, delay: .05, ease: 'expo.in', onComplete: () => gsap.set(box, { visibility: 'hidden' }) }); if (st) { gsap.killTweensOf(st); gsap.to(st, { rotation: 0, duration: .5, ease: 'power2.out' }); }
  };
  if (fine) { s.addEventListener('pointerenter', show); s.addEventListener('pointerleave', () => { if (!s.contains(document.activeElement) || !document.activeElement.matches(':focus-visible')) hide(); }); }
  s.addEventListener('focusin', e => { if (fine && e.target.matches(':focus-visible')) show(); }); s.addEventListener('focusout', e => { if (!s.contains(e.relatedTarget)) timer = setTimeout(hide, 60); }); s.addEventListener('keydown', e => { if (e.key === 'Escape') { hide(); trig.focus(); hide(); } });
});

/* Tremidinha em dois quadros, como desenho animado */
const jitter = (el, target, deg, extra) => { let t; el.addEventListener('pointerenter', () => { t = gsap.to(target, { rotation: deg, duration: .16, repeat: -1, yoyo: true, ease: 'steps(1)', overwrite: true }); extra?.(1); }); el.addEventListener('pointerleave', () => { t?.kill(); gsap.to(target, { rotation: 0, duration: .3, ease: 'power2.out' }); extra?.(0); }); };
if (play) {
  $$('[data-wiggle]').forEach(w => jitter(w, w, +w.dataset.wiggle)); $$('.bigfoot .social a').forEach(a => jitter(a, a.firstElementChild, 5)); jitter($('.nb__logo'), $('.nb__logo'), 4); jitter($('.nb__all'), $('.nb__all span'), 4);
  $$('.nb__item').forEach(i => jitter(i, $('.nb__badge', i), 5, on => gsap.to($('img', i), on ? { rotation: 16, scale: 1.15, duration: .25 } : { rotation: 0, scale: 1, duration: .3 })));
  $$('.bf__link').forEach(a => { const p = $('path', a); p.style.strokeDasharray = 1; a.addEventListener('pointerenter', () => gsap.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .5, ease: 'power2.out', overwrite: true })); });
}

/* Rabisco colorido: cobre a tela, mostra a marca e se desfaz */
const scr = $('.scribble'), path = $('path', scr); let busy = false;
function cover(quick, then) {
  if (busy || !motion) return then?.(); busy = true;
  const [c, ink] = gsap.utils.random([['#781414', '#fff'], ['#f5c9a0', '#000'], ['#804820', '#fff'], ['#f2dc90', '#000'], ['#f26a1b', '#fff'], ['#b0202a', '#fff'], ['#f8d9c4', '#000']]), a = quick ? .6 : 2.2, z = quick ? .9 : 2.7;
  const logo = document.createElement('div'); logo.className = 'scribble-logo'; logo.ariaHidden = 'true'; logo.innerHTML = $('.nb__logo').innerHTML; logo.style.color = ink; document.body.append(logo); scr.style.color = c;
  gsap.timeline({ onComplete() { busy = false; scr.style.visibility = 'hidden'; logo.remove(); } })
    .set(scr, { visibility: 'visible' }, 0).fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: a, ease: 'power1.inOut' }, 0).fromTo(path, { strokeWidth: 80 }, { strokeWidth: 350, duration: a, ease: 'power2.inOut' }, 0)
    .to(logo, { opacity: 1, duration: a / 2, ease: 'power2.out' }, a / 2).to(logo, { rotation: 5, duration: .15, repeat: Math.ceil((a / 2 + z / 2) / .15), yoyo: true, ease: 'steps(1)' }, a / 2).call(() => then?.(), null, a)
    .to(path, { strokeDashoffset: -1, duration: z, ease: 'power2.inOut' }, a).to(path, { strokeWidth: 80, duration: z, ease: 'power2.inOut' }, a).set(logo, { opacity: 0 }, a + z * .48);
}
$('[data-replay]').addEventListener('click', () => cover(false, () => { lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0); $('.logo').focus({ preventScroll: true }); }));
if (play && scrollY < 50 && !location.hash) setTimeout(() => cover(true), 100);

/* Vídeos: carregam só quando visíveis, com o próximo já na agulha */
const reel = $('.reel'), vids = $$('video', reel), segs = $$('[data-clip]', reel), toggle = $('[data-reel=toggle]'); let cur = 0, paused = calm, seen = false;
const load = v => { if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; } };
function show(i) {
  const old = vids[cur]; cur = (i + vids.length) % vids.length; const v = vids[cur]; load(v); if (old !== v) { old.pause(); v.currentTime = 0; }
  segs.forEach((s, k) => $('i', s).style.setProperty('--p', k < cur ? 1 : 0)); segs.forEach((s, k) => k === cur ? s.setAttribute('aria-current', 'true') : s.removeAttribute('aria-current'));
  const reveal = () => { if (vids[cur] === v) vids.forEach(x => x.classList.toggle('on', x === v)); };
  v.readyState >= 2 ? reveal() : v.addEventListener('loadeddata', reveal, { once: true }); if (seen && !paused) v.play().catch(() => {});
}
vids.forEach((v, i) => {
  v.addEventListener('timeupdate', () => { if (i !== cur || !v.duration) return; $('i', segs[i]).style.setProperty('--p', v.currentTime / v.duration); if (v.currentTime > v.duration * .5) load(vids[(i + 1) % vids.length]); });
  v.addEventListener('ended', () => show(cur + 1)); v.addEventListener('error', () => i === cur && v.src && setTimeout(() => show(cur + 1), 1500));
});
const setPaused = p => { paused = p; reel.classList.toggle('is-paused', p); toggle.setAttribute('aria-label', p ? 'Reproduzir vídeos' : 'Pausar vídeos'); if (star) star.innerHTML = $(p ? '.i-play' : '.i-pause', toggle).outerHTML.replace(/i-(play|pause)/, ''); p ? vids[cur].pause() : (show(cur)); };
let star; toggle.addEventListener('click', () => setPaused(!paused)); segs.forEach((s, i) => s.addEventListener('click', () => { if (paused) setPaused(false); show(i); }));
$('[data-reel=full]').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : (reel.requestFullscreen?.() ?? vids[cur].webkitEnterFullscreen?.())?.catch?.(() => {}));
if (play) {
  star = document.createElement('div'); star.className = 'starplay'; star.setAttribute('aria-hidden', 'true'); document.body.append(star); gsap.set(star, { scale: 0, rotation: -30 });
  const sx = gsap.quickTo(star, 'x', { duration: .5, ease: 'power3' }), sy = gsap.quickTo(star, 'y', { duration: .5, ease: 'power3' }); let on = false;
  const tog = v => { if (v === on) return; on = v; gsap.killTweensOf(star, 'opacity,scale,rotation'); gsap.to(star, v ? { opacity: 1, scale: 1, rotation: 0, duration: 1.7, delay: .05, ease: 'elastic.out(1, .4)' } : { opacity: 0, scale: 0, rotation: -30, duration: .3, ease: 'sine.inOut' }); };
  addEventListener('pointermove', e => { sx(e.clientX + 13); sy(e.clientY - 43); tog(!!e.target.closest?.('.reel') && !e.target.closest('.reel__ctl')); }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => tog(false)); addEventListener('scroll', () => { if (on && !reel.matches(':hover')) tog(false); }, { passive: true });
  reel.addEventListener('click', e => { if (!e.target.closest('.reel__ctl')) setPaused(!paused); });
}
setPaused(paused);
// Cenário: noite das 18h às 6h, camadas em velocidades diferentes e bichos que pulam no clique.
const scene = $('.reel__scene'), night = () => { const h = new Date().getHours(); scene.classList.toggle('is-night', h < 6 || h >= 18); };
night(); setInterval(night, 6e4);
if (!calm) { let wait = false; addEventListener('scroll', () => { if (wait) return; wait = true; requestAnimationFrame(() => { wait = false; const y = -reel.getBoundingClientRect().top; if (Math.abs(y) < innerHeight) for (const [k, s] of [['sky', .08], ['clouds', .12], ['hills', .06], ['ground', .03]]) scene.style.setProperty('--' + k, `${Math.max(0, y) * s}px`); }); }, { passive: true }); }
$$('[data-bicho]', scene).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.classList.add('is-jump'); setTimeout(() => b.classList.remove('is-jump'), 600); }));
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) reel.classList.add('seen'); if (paused) return; seen ? (vids[cur].src ? vids[cur].play().catch(() => {}) : show(cur)) : vids[cur].pause(); }, { threshold: .25 }).observe(reel);

/* Cartões: próxima foto no celular */
const cards = $$('[data-card]'); let order = [...cards];
const stack = () => order.forEach((c, k) => { c.style.zIndex = 9 - k; });
function next(dir = 1) {
  const c = order.shift(); order.push(c); const done = () => { stack(); };
  if (!gsap || calm) return done();
  gsap.timeline().to(c, { x: dir * innerWidth * .7, rotation: dir * 14, duration: .28, ease: 'power2.in' }).add(done).to(c, { x: 0, y: 0, rotation: 0, duration: .55, ease: 'back.out(1.4)' });
}
$('[data-next]').addEventListener('click', () => next());

if (motion) {
  document.documentElement.classList.add('motion');
  const mm = gsap.matchMedia(), stage = $('.fan__stage');

  // Ao rolar, cada bicho afunda atrás da faixa em um ritmo
  mm.add('(min-width: 1024px)', () => { $$('.pet__in').forEach((p, i) => gsap.to(p, { yPercent: [18, 10, 22][i], ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .4 } })); });

  mm.add('(min-width: 1025px)', () => {
    const hw = $('.hw'), rel = $('.hw__rel'), track = $('.hw__track'), line = $('.hw__bar'), copy = $('.hw__copy');
    const from = () => innerWidth * .08 - track.offsetLeft, to = () => innerWidth * .8 - track.offsetLeft - track.offsetWidth, dist = () => Math.max(from() - to(), innerHeight * .9);
    const reveal = gsap.fromTo(copy, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, ease: 'power2.out', paused: true });
    const move = gsap.fromTo(rel, { x: from }, { x: to, ease: 'none', scrollTrigger: { trigger: hw, start: 'top top', end: () => '+=' + dist(), scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: s => { reveal.progress(gsap.utils.clamp(0, 1, (s.progress - .6) / .3)); line.style.setProperty('--p', s.progress); } } });
    gsap.fromTo(hw, { backgroundColor: '#f8f2e2', color: '#2e1c10' }, { backgroundColor: '#5c0f0f', color: '#f2dc90', ease: 'none', scrollTrigger: { trigger: hw, start: 'top 70%', end: 'top 10%', scrub: true } });
    $$('.hw__l').forEach((l, i) => gsap.from(l, { yPercent: 110 * Math.sin(.55 * i), rotation: 14 * Math.sin(.9 * i + 1), ease: 'back.out(1.6)', scrollTrigger: { trigger: l, containerAnimation: move, start: 'left 100%', end: 'left 60%', scrub: .5 } }));
    $$('.hw__s').forEach((s, i) => gsap.from(s, { scale: 0, rotation: i % 2 ? 24 : -24, ease: 'back.out(2)', scrollTrigger: { trigger: s, containerAnimation: move, start: 'left 100%', end: 'left 65%', scrub: .5 } }));
    $$('.hw__loop path').forEach(p => { const n = p.getTotalLength(); p.removeAttribute('pathLength'); const L = p.getTotalLength() || n; gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, scrollTrigger: { trigger: p.closest('svg'), containerAnimation: move, start: 'left 100%', end: p.closest('.hw__loop--2') ? 'left 91%' : 'left 55%', scrub: .5 } }); });
  });
  mm.add('(max-width: 1024px)', () => {
    gsap.from('.hw__l', { opacity: 0, yPercent: 60, rotation: i => 14 * Math.sin(.9 * i + 1), ease: 'back.out(1.7)', duration: .6, stagger: .03, scrollTrigger: { trigger: '.hw', start: 'top 75%', toggleActions: 'play none none reverse' } });
    gsap.from('.hw__s', { opacity: 0, scale: 0, rotation: -30, ease: 'elastic.out(1, .6)', duration: .8, stagger: .12, delay: .3, scrollTrigger: { trigger: '.hw', start: 'top 70%', toggleActions: 'play none none reverse' } });
  });

  // Leque: as fotos saem do centro, podem ser jogadas e voltam com mola
  const deal = wide => { const half = stage.offsetWidth / 2; gsap.timeline({ scrollTrigger: { trigger: '.fan', start: 'top 70%', once: true } })
    .fromTo(cards, { x: (i, c) => wide ? half - c.offsetLeft - c.offsetWidth / 2 : 0, y: 40, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .9, ease: 'back.out(1.3)', stagger: .07 })
    .from('.fan__st', { scale: 0, opacity: 0, rotation: -30, duration: 1.4, ease: 'elastic.out(1, .4)' }, .2).fromTo('.fan__txt > .underline path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out' }, .2); };
  mm.add('(min-width: 769px)', () => {
    deal(true); let z = 10; const back = c => gsap.to(c, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .55)', overwrite: 'auto' });
    const drags = Draggable.create(cards, { type: 'x,y', dragClickables: true, inertia: true, maxDuration: .6, minimumMovement: 6, onPress() { this.target.style.zIndex = ++z; }, onDragStart() { stage.classList.add('has-thrown'); }, onRelease() { if (!this.isThrowing) back(this.target); }, onThrowComplete() { back(this.target); } });
    return () => { drags.forEach(d => d.kill()); cards.forEach(c => { c.style.zIndex = ''; }); };
  });
  mm.add('(max-width: 768px)', () => {
    stack(); deal(false); const drags = cards.flatMap(c => Draggable.create(c, { type: 'x', dragClickables: true, minimumMovement: 8, allowNativeTouchScrolling: true, onDrag() { gsap.set(c, { rotation: this.x * .05 }); }, onDragEnd() { Math.abs(this.x) > 60 ? next(Math.sign(this.x)) : gsap.to(c, { x: 0, rotation: 0, duration: .4, ease: 'back.out(2)' }); } }));
    return () => { drags.forEach(d => d.kill()); cards.forEach(c => { c.style.zIndex = ''; }); };
  });

  gsap.fromTo('.aisles__h .underline path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.aisles__h', start: 'top 70%', once: true } });
  gsap.fromTo('.brands__st', { scale: 0, opacity: 0, rotation: -20 }, { scale: 1, opacity: 1, rotation: -10, duration: .6, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.brands', start: 'top 70%', toggleActions: 'play none none reverse' } });

  // Adesivos do rodapé brotam e depois fogem do cursor
  const fs = $$('.fs'), tilt = [-14, 6, 10, -4, 10, 5];
  gsap.fromTo(fs, { scale: 0, opacity: 0, transformOrigin: '50% 100%', rotation: i => tilt[i] }, { scale: 1, opacity: 1, rotation: i => tilt[i] * .7, duration: .7, ease: 'back.out(1.7)', stagger: .12, scrollTrigger: { trigger: '.bigfoot__logo', start: 'top bottom', toggleActions: 'play none none reverse' } });
  if (fine) { let px = 0, py = 0; addEventListener('pointermove', e => {
    const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; if (Math.hypot(dx, dy) <= 3 || bigfoot.getBoundingClientRect().top > innerHeight) return;
    fs.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d >= 180 || !r.width || +gsap.getProperty(s, 'opacity') < 1) return; const f = 1 - d / 180, lim = v => Math.max(-55, Math.min(55, v)), x = lim(4 * dx * f), y = lim(4 * dy * f), b = tilt[i] * .7;
      gsap.killTweensOf(s); gsap.set(s, { scale: 1 }); gsap.to(s, { x, y, rotation: b + x * .25, duration: .18, ease: 'power3.out' }); gsap.to(s, { x: 0, y: 0, rotation: b, duration: 1.1, delay: .18, ease: 'elastic.out(1, .35)' }); });
  }, { passive: true }); }

  // Balão rosa nos links da barra e do rodapé
  if (fine) {
    const b = document.createElement('div'); b.className = 'bubble'; b.ariaHidden = 'true'; document.body.append(b); gsap.set(b, { scale: 0, rotation: -30 });
    const bx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' }); let on = false;
    addEventListener('pointermove', e => { bx(e.clientX + 13); by(e.clientY - 43); }, { passive: true });
    const out = () => { if (!on) return; on = false; gsap.killTweensOf(b, 'opacity,scale,rotation'); gsap.to(b, { scale: 0, rotation: -30, duration: .3, ease: 'sine.inOut' }); };
    document.addEventListener('pointerover', e => { const h = e.target.closest?.('.bigfoot h2[data-wiggle], .bigfoot a, .nb__logo, .nb__all'); if (!h) return out(); b.textContent = h.matches('.nb__logo') ? 'ao topo' : 'clique'; if (on) return; on = true; gsap.killTweensOf(b, 'opacity,scale,rotation'); gsap.to(b, { opacity: 1, scale: 1, rotation: 0, duration: 1.7, delay: .1, ease: 'elastic.out(1, .4)' }); }); document.documentElement.addEventListener('pointerleave', out);
  }
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}

/* Carrossel de favoritos */
const rail = $('.rail'), [prev, nxt] = $$('[data-rail]');
const edge = () => { prev.disabled = rail.scrollLeft < 8; nxt.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8; };
[prev, nxt].forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: b.dataset.rail * 512, behavior: calm ? 'auto' : 'smooth' }))); rail.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge); edge();

/* Bolinhas dos corredores */
const row = $('.aisles__row'), dots = $$('.dots i'), dot = () => { const m = row.scrollLeft + row.clientWidth / 2, i = [...row.children].reduce((b, c, k, a) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - m) < Math.abs(a[b].offsetLeft + a[b].offsetWidth / 2 - m) ? k : b, 0); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
row.addEventListener('scroll', dot, { passive: true }); dot();

$('[data-lanes]').addEventListener('click', e => { const b = e.currentTarget, off = $('.lanes').classList.toggle('is-stopped'); b.setAttribute('aria-pressed', off); $('span', b).textContent = off ? 'continuar' : 'pausar'; });

// Agendamento: confere os campos e abre o WhatsApp com a mensagem pronta.
const ag = $('[data-form=agenda]'), agErr = $('[data-agenda-err]');
ag.dia.min = isoDay(); const servico = () => $('[name=servico]:checked', ag).value, fechado = () => avisoDia(servico(), ag.dia.value, site.horario);
for (let i = 1; i < 8; i++) { ag.dia.value = isoDay(new Date(Date.now() + i * 864e5)); if (!fechado()) break; }
ag.addEventListener('change', e => { if (!['dia', 'servico'].includes(e.target.name)) return; const m = fechado(); $('#dia-e').textContent = m; ag.dia.setAttribute('aria-invalid', !!m); });
const need = { pet: 'Qual é o nome do bicho?', dia: 'Escolha um dia, de hoje em diante.', tutor: 'Conta pra gente o seu nome.' };
ag.addEventListener('submit', e => {
  e.preventDefault(); let first = null;
  for (const [k, msg] of Object.entries(need)) { const i = ag[k], bad = !i.value.trim() || (k === 'dia' && i.value < isoDay()); i.setAttribute('aria-invalid', bad); $('#' + k + '-e').textContent = bad ? msg : ''; if (bad && !first) first = i; }
  const m = fechado(); if (m) { ag.dia.setAttribute('aria-invalid', true); $('#dia-e').textContent = m; first ??= ag.dia; }
  if (first) { agErr.textContent = 'Falta pouco: confira os campos marcados.'; return first.focus(); }
  agErr.textContent = ''; const v = k => ag[k].value.trim();
  const text = agendaText({ servico: servico(), pet: v('pet'), especie: v('especie'), porte: v('porte'), dia: v('dia'), periodo: $('[name=periodo]:checked', ag).value, busca: ag.busca.checked, tutor: v('tutor') }, site.marca);
  abrirZap('loja', text); contar({ acao: 'agendar', lugar: 'formulario' });
});
