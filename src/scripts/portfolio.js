// @ts-nocheck
const root = document.querySelector('.z');
const bot = root.querySelector('.bot');
const bubble = root.querySelector('.bub');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/* Astronauta: 9 columnas de giro × 3 filas de altura; las 3 filas de abajo, con los ojos cerrados. */
const lines = ['¡Yujuu!', 'Hago webs y apps', '¿Qué construimos?'];
let x = 4, y = 1, tx = 4, ty = 1, shut = false, said = 0, turning, winking;

function paint() {
  bot.style.backgroundPosition = `${Math.round(x) * 12.5}% ${(Math.round(y) + (shut ? 3 : 0)) * 20}%`;
}
function turn() {
  x += (tx - x) * 0.2;
  y += (ty - y) * 0.2;
  paint();
  if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) turning = requestAnimationFrame(turn);
}
function aim(col, row) {
  tx = col;
  ty = row;
  if (calm.matches) return;
  cancelAnimationFrame(turning);
  turning = requestAnimationFrame(turn);
}
function wink(ms) {
  clearTimeout(winking);
  shut = true;
  paint();
  winking = setTimeout(() => { shut = false; paint(); }, ms);
}
const limit = (v, max) => Math.max(-max, Math.min(max, v));

addEventListener('pointermove', (e) => {
  const r = bot.getBoundingClientRect();
  aim(4 + limit((e.clientX - r.left - r.width / 2) / (r.width * 0.32), 4), 1 + limit((e.clientY - r.top - r.height * 0.36) / (r.height * 0.42), 1));
});
bot.addEventListener('click', () => {
  bubble.textContent = lines[said++ % lines.length];
  bot.classList.remove('hop');
  void bot.offsetWidth;
  bot.classList.add('hop');
  wink(600);
});
const touch = matchMedia('(hover: none)').matches;
setInterval(() => {
  if (calm.matches) return;
  wink(140);
  if (touch) aim(Math.random() * 8, Math.random() * 2);
}, 3600);

/* Contacto: la idea escrita viaja en el correo. */
const idea = document.querySelector('#idea');
const send = document.querySelector('.form .go');
const mail = send.getAttribute('href');
const compose = () => { send.href = `${mail}?subject=${encodeURIComponent('Tengo una idea')}&body=${encodeURIComponent(idea.value)}`; };
idea.addEventListener('input', compose);
compose();

/* Movimiento: cada pieza espera en su primer fotograma y se reproduce una sola vez. */
function motion() {
  const years = document.querySelector('#anios');
  const out = 'cubic-bezier(.16,1,.3,1)', pop = 'cubic-bezier(.34,1.4,.64,1)';
  const anims = [];
  const cue = (el, from, to, delay, duration, easing, pseudoElement) => {
    const a = el.animate([from, to], { delay, duration, easing, fill: 'backwards', pseudoElement });
    a.pause(); anims.push(a);
    return a;
  };
  const rise = [{ opacity: 0, translate: '0 32px' }, { opacity: 1, translate: '0 0' }];
  const all = (s, box = root) => [...box.querySelectorAll(s)];
  const intro = [
    cue(root.querySelector('.hi').parentElement, { translate: '-105% 0' }, { translate: '0 0' }, 0, 1000, out),
    ...all('.cl > span').map((el, i) => cue(el, { translate: '0 115%' }, { translate: '0 0' }, 250 + i * 110, 1000, out)),
    cue(root.querySelector('h1 + p'), ...rise, 550, 800, out),
    ...all('.right > .t').map((el, i) => cue(el, { opacity: 0, translate: '0 90px', scale: 0.92 }, { opacity: 1, translate: '0 0', scale: 1 }, 480 + i * 100, 1000, out)),
    cue(root.querySelector('.cof img'), { translate: '0 220px' }, { translate: '0 0' }, 800, 1100, out),
    cue(bot, { translate: '0 105%' }, { translate: '0 0' }, 650, 900, pop),
    cue(root.querySelector('.bub'), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1 }, 1400, 500, pop),
  ];
  x = 8;
  paint();
  years.textContent = '0';
  let stopped = false, begun = false, counting, stacking;
  const start = () => {
    if (begun || stopped) return;
    begun = true;
    intro.forEach((a) => a.play());
    setTimeout(() => aim(4, 1), 1200);
    const t0 = performance.now() + 700;
    const count = (t) => {
      if (stopped) return;
      const k = Math.min(1, Math.max(0, (t - t0) / 1100));
      years.textContent = Math.round(10 * (1 - (1 - k) ** 3));
      if (k < 1) counting = requestAnimationFrame(count);
    };
    counting = requestAnimationFrame(count);
  };
  Promise.race([document.fonts.ready, wait(1200)]).then(start);

  const cues = new Map();
  const when = (el, list) => cues.set(el, list);
  const photo = (el, delay, turn) => [
    cue(el, { opacity: 0, translate: '0 90px', rotate: turn, scale: 0.86 }, { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 }, delay, 900, pop),
    cue(el, { scale: '0 1' }, { scale: '1 1' }, delay + 620, 320, out, '::before'),
    cue(el, { scale: '0 1' }, { scale: '1 1' }, delay + 740, 320, out, '::after'),
  ];
  all('#experiencia > h2, #proyectos h2').forEach((el) => when(el, [cue(el, { fontStretch: '50%', opacity: 0 }, { fontStretch: '135%', opacity: 1 }, 0, 1100, out)]));
  all('.point').forEach((el) => when(el, [cue(el, { opacity: 0, translate: '160px 0', rotate: '14deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }, 250, 900, pop)]));
  all('.cab').forEach((el) => when(el, [
    ...all('.txt > *', el).map((c, i) => cue(c, ...rise, 100 + i * 80, 850, out)),
    cue(el.querySelector(':scope > img'), { transform: 'perspective(1400px) translateX(45%) rotateY(-32deg)' }, { transform: 'perspective(1400px) translateX(0) rotateY(0deg)' }, 0, 1400, out),
  ]));
  all('.jobs li').forEach((el, i) => when(el, [cue(el, { opacity: 0, translate: '0 80px', rotate: '3deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }, i * 90, 850, out)]));
  all('.fold').forEach((el, i) => when(el, photo(el.querySelector('.tape'), 80, i % 2 ? '-9deg' : '9deg')));
  all('.me').forEach((el) => when(el, [
    ...photo(el.querySelector('.tape'), 0, '-12deg'),
    ...all('h2, p', el).map((c, i) => cue(c, ...rise, 200 + i * 110, 850, out)),
  ]));
  all('.sit').forEach((el) => when(el, [cue(el, { opacity: 0, translate: '0 110px', scale: 0.9 }, { opacity: 1, translate: '0 0', scale: 1 }, 250, 850, pop)]));
  all('.fly').forEach((el) => when(el, [
    cue(el.querySelector('.float'), { translate: '-30% 130%', rotate: '-28deg' }, { translate: '0 0', rotate: '0deg' }, 0, 1700, out),
    ...all('h2, .form, .form ~ p', el).map((c, i) => cue(c, ...rise, 350 + i * 110, 850, out)),
  ]));
  const eye = new IntersectionObserver((seen) => seen.forEach((e) => {
    if (!e.isIntersecting) return;
    cues.get(e.target).forEach((a) => a.play());
    eye.unobserve(e.target);
  }), { threshold: 0.2 });
  cues.forEach((_, el) => eye.observe(el));

  // Las carpetas de atrás se alejan cuando la siguiente las tapa.
  const folds = all('.fold');
  const wide = matchMedia('(min-width: 901px)');
  const stack = () => {
    cancelAnimationFrame(stacking);
    stacking = requestAnimationFrame(() => {
      const tops = folds.map((f) => f.getBoundingClientRect().top);
      folds.forEach((f, i) => {
        let depth = 0;
        if (wide.matches) for (let j = i + 1; j < folds.length; j++) depth += Math.min(1, Math.max(0, 1 - (tops[j] - tops[i] - 54 * (j - i)) / f.offsetHeight));
        f.style.scale = String(1 - depth * 0.025);
      });
    });
  };
  addEventListener('scroll', stack, { passive: true, capture: true });
  addEventListener('resize', stack);

  return () => {
    stopped = true;
    anims.forEach((a) => a.cancel());
    eye.disconnect();
    removeEventListener('scroll', stack, { capture: true });
    removeEventListener('resize', stack);
    cancelAnimationFrame(counting);
    cancelAnimationFrame(stacking);
    folds.forEach((f) => { f.style.scale = ''; });
    years.textContent = '10';
  };
}

if (!calm.matches) {
  const stop = motion();
  // Lista aparte: leer .matches en cada cuadro hace que Chrome no avise del cambio.
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => { if (e.matches) stop(); });
}
document.documentElement.classList.remove('js');
