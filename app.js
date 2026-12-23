// Навигация, масштаб сцены, параллакс, прогресс, вручение марок и финал.
const View = { s: 1, W: 0, H: 0, mode: '', art: '' };
const root = document.documentElement, stage = $q('#stage'), game = $q('#game'), splash = $q('#splash'), sheet = $q('#sheet');
let screen = 'splash', busy = false;

const KEY = 'masha-2027';
if (new URLSearchParams(location.search).has('reset')) { try { localStorage.removeItem(KEY); } catch {} }
let stamps = 0;
try { stamps = Math.min(5, Math.max(0, parseInt(localStorage.getItem(KEY)) || 0)); } catch {}
const save = () => { try { localStorage.setItem(KEY, stamps); } catch {} };

const ART_OF = { wide: 'desktop', short: 'desktop', tablet: 'tablet', phone: 'mobile' };
const clamp = (a, x, b) => Math.max(a, Math.min(x, b));

// Четыре раскладки. s — сколько реальных пикселей в одном пикселе макета (через rem), сами блоки тянутся по контейнеру.
function layout() {
  const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
  let mode, s;
  if (W > H && H < 500) { mode = 'short'; s = clamp(.82, H / 400, 1.1); }
  else if (W > H * 1.05 && W >= 860) { mode = 'wide'; const d = Math.min(W / 1440, H / 900); s = d >= 1 ? d : Math.min(1, W / 1180, H / 740); }
  else if (W >= 600 && H >= 800) { mode = 'tablet'; s = Math.min(W / 820, H / 1040); }
  else { mode = 'phone'; const b = W / 390; s = Math.min(b, Math.max(H / 844, b * .9), H / 640); }
  const w = W / s, h = H / s, rem = n => n / 16 + 'rem';
  root.style.fontSize = 16 * s + 'px';
  const fw = Math.min(w, mode === 'wide' ? 1600 : w), k = mode === 'wide' || mode === 'short' ? Math.min(fw / 1440, h / 900) : 1;
  const def = mode === 'phone' ? clamp(0, 844 - h, 90) : 0, st = clamp(372, h * .365, 470);
  const v = { k, def: rem(def), lift: rem(Math.min(28, def * .35)), st: rem(st) };
  for (const n in v) root.style.setProperty('--' + n, v[n]);
  const sheetH = mode === 'wide' ? h - 64 : h - st;
  document.body.className = [mode, mode === 'phone' || mode === 'short' ? 'small' : sheetH < (mode === 'tablet' ? 640 : 800) ? 'tight' : ''].join(' ').trim();

  // 3D-объекты: контейнер в пикселях макета
  const O = { wide: [k, 0, h - 900 * k], short: [k * 1.05, 0, h - 900 * k * 1.05], tablet: [1, w - 820, st - 400], phone: [1, w - 390, -Math.min(28, def * .35)] }[mode];
  $$q('.objs').forEach(o => { o.style.transform = `translate(${O[1] * s}px,${O[2] * s}px) scale(${O[0] * s})`; o.style.setProperty('--shiftL', -O[1] + 'px'); });

  const art = ART_OF[mode], fresh = !View.mode, newArt = art !== View.art, newMode = mode !== View.mode;
  Object.assign(View, { s, W, H, mode, art });
  if (newArt) { buildSplash(art); $q('#startBtn').onclick = openLetter; if (!fresh) splash.classList.add('ready', 'set'); }
  placeSplash(art, W, H);
  if (newMode && screen !== 'splash') renderObjects(objSet(), screen, false); // задание при повороте не сбрасывается
  fit(); sizeFlakes(); underlay();
}
// подложка под страницей: тёмная только там, где низ экрана красный
const underlay = () => root.classList.toggle('dark', screen !== 'splash' && (View.mode === 'wide' || View.mode === 'short'));
const objSet = () => View.mode === 'short' ? 'wide' : View.mode;

// Главный элемент задания занимает всё свободное место карточки — ни обрезков, ни лишнего скролла.
function fit() {
  if (View.mode === 'tablet') { const b = document.body.classList; b.remove('tight'); if (View.H / View.s < 1000 || sheet.scrollHeight > sheet.clientHeight + 2) b.add('tight'); }
  const el = $q('[data-fit]', sheet), sp = $q('.spacer', sheet); if (!el || !sp) return;
  const kind = el.dataset.fit, small = document.body.classList.contains('small'), t = View.mode === 'tablet', px = 16 * View.s;
  const [min, max] = { square: [190, small ? 342 : t ? 600 : 520], piano: [View.mode === 'short' ? 96 : 120, small ? 200 : t ? 400 : 320], cards: [small ? 92 : 150, small ? 150 : 240] }[kind];
  sheet.style.setProperty('--fit', min / 16 + 'rem');
  const free = sp.getBoundingClientRect().height / (px / 16), rows = kind === 'cards' ? 2 : 1;
  let size = clamp(min, min + (free - 2) / rows, max);
  if (kind === 'square') size = Math.min(size, el.parentElement.clientWidth / View.s - 48);
  sheet.style.setProperty('--fit', size / 16 + 'rem');
}

/* параллакс */
const P = { x: 0, y: 0, tx: 0, ty: 0, touched: 0 };
addEventListener('pointermove', e => { P.tx = e.clientX / innerWidth * 2 - 1; P.ty = e.clientY / innerHeight * 2 - 1; P.touched = performance.now(); }, { passive: true });

/* снег на игровых экранах */
const fc = $q('#flakes'), fx = fc.getContext('2d');
const flakes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 1.6 + Math.random() * 2.6, v: .018 + Math.random() * .03, p: Math.random() * 7, a: .35 + Math.random() * .5 }));
function sizeFlakes() { const k = Math.min(devicePixelRatio || 1, 2); fc.width = View.W * k; fc.height = View.H * k; fx.setTransform(k, 0, 0, k, 0, 0); }

let prev = 0;
function frame(t) {
  const dt = Math.min(.05, (t - prev) / 1000); prev = t;
  if (!REDUCED && screen === 'splash') { // параллакс — только на первом экране
    if (t - P.touched > 2500) { P.tx = Math.sin(t / 3100) * .55; P.ty = Math.cos(t / 4300) * .4; } // сам покачивается, если указатель молчит
    P.x += (P.tx - P.x) * .055; P.y += (P.ty - P.y) * .055;
    root.style.setProperty('--mx', P.x.toFixed(4)); root.style.setProperty('--my', P.y.toFixed(4));
  }
  if (!game.hidden) {
    fx.clearRect(0, 0, View.W, View.H); fx.fillStyle = '#fff';
    for (const f of flakes) {
      if (!REDUCED) f.y += f.v * dt; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      fx.globalAlpha = f.a; fx.beginPath(); fx.arc(f.x * View.W + Math.sin(t / 1400 + f.p) * 14, f.y * View.H, f.r * View.s, 0, 7); fx.fill();
    }
  }
  drawConfetti(dt); requestAnimationFrame(frame);
}

/* конфетти */
const cc = $q('#confetti'), cx = cc.getContext('2d'); let bits = [];
function confetti(n = 130, x = innerWidth / 2, y = innerHeight * .45) {
  if (REDUCED) return; cc.width = innerWidth; cc.height = innerHeight;
  const col = ['#ffd36b', '#fff', '#e3122b', '#f0ad2e', '#ff8c4d', '#2ba84a'];
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 200 + Math.random() * 620; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 320, r: 4 + Math.random() * 6, a: a, w: (Math.random() - .5) * 12, c: col[i % 6], l: 2.4 + Math.random() }); }
}
function drawConfetti(dt) {
  if (!bits.length) return; cx.clearRect(0, 0, cc.width, cc.height);
  bits = bits.filter(b => (b.l -= dt) > 0 && b.y < cc.height + 40);
  for (const b of bits) {
    b.vy += 900 * dt; b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.scale(1, Math.cos(b.a * 2)); cx.globalAlpha = Math.min(1, b.l * 2); cx.fillStyle = b.c; cx.fillRect(-b.r, -b.r / 2, b.r * 2, b.r); cx.restore();
  }
  if (!bits.length) cx.clearRect(0, 0, cc.width, cc.height);
}

/* экраны */
function renderProgress(pop) {
  const p = $q('#progress'); if (!pop && p.dataset.n === String(stamps)) return; p.dataset.n = stamps; // не обрываем анимацию марки
  $q('#progress').innerHTML = `<b>${stamps} из 5</b>` + [1, 2, 3, 4, 5].map(i => `<div class="slot${i <= stamps ? ' got' : ''}${i === pop ? ' pop' : ''}">${i <= stamps ? stampHTML(i) : ''}</div>`).join('');
}
function setHeading(lines, kicker) {
  const h = $q('#heading'); h.className = 'heading' + (kicker ? '' : ' big');
  h.innerHTML = `${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h2>${lines.join('<br>')}</h2>`;
}

function renderMap() {
  const open = stamps === 5;
  sheet.innerHTML = `<h3 class="t1">${open ? 'Подарок открыт' : 'Подарок заперт'}</h3>
    <p class="muted sub">${open ? 'Все 5 марок на месте. Забирай!' : 'Собери 5 марок — и подарок твой.'}</p>
    <div class="cards" data-fit="cards">${CONTENT.tasks.map((t, i) => { const st = i < stamps ? 'done' : i === stamps ? 'now' : '';
      return `<button class="card ${st}" data-go="${st ? t.id : ''}"><small>${st === 'done' ? 'Собрана' : st === 'now' ? 'Сейчас' : 'Марка ' + (i + 1)}</small>${stampHTML(i + 1, '', `--r:${i % 2 ? -4 : 4}deg`)}<span>${t.card}</span></button>`; }).join('')}
      <button class="card ${open ? 'now' : ''}" data-go="${open ? 'final' : ''}"><small>Финал</small><img class="lockpic" src="assets/${open ? 'gift' : 'lock'}.webp" alt=""><span>Подарок</span></button></div>
    <div class="spacer"></div><div class="footer"><button class="btn primary" style="flex:1">${open ? 'Открыть подарок' : stamps ? 'Продолжить' : 'Открыть открытку'}</button></div>`;
  stagger($q('.cards', sheet));
  $$q('.card', sheet).forEach(c => c.onclick = () => {
    if (c.dataset.go) return show(c.dataset.go);
    $q('.cards', sheet).classList.remove('stagger'); c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); Sound.no();
  });
  $q('.footer .btn', sheet).onclick = () => show(open ? 'final' : CONTENT.tasks[stamps].id);
}

function renderFinal() {
  const f = CONTENT.final;
  sheet.innerHTML = `<p class="letter">${f.letter}</p><p class="muted sign" style="font-weight:500">${f.sign}</p>
    <div class="gift"><img src="assets/gift.webp" alt=""><div><span>Твой подарок</span><b>${f.gift}</b><span>${f.giftNote}</span></div></div>
    <div class="promo"><span>${f.code}</span><button id="copy">Скопировать</button></div>
    <p class="muted small-note">Введи промокод на arzamas.academy/promo</p><div class="spacer"></div>
    <div class="footer"><a class="btn secondary" id="cert" href="assets/radio-arzamas-certificate.pdf" download="${f.certificate}">Скачать сертификат</a><a class="btn primary" href="${f.link}" target="_blank" rel="noopener">Активировать подписку</a></div>`;
  stagger(sheet);
  $q('#copy').onclick = async e => {
    const b = e.currentTarget; let ok = true;
    try { await navigator.clipboard.writeText(f.code); } catch {
      const r = document.createRange(); r.selectNodeContents($q('.promo span', sheet)); getSelection().removeAllRanges(); getSelection().addRange(r); ok = document.execCommand('copy');
    }
    b.textContent = ok ? 'Готово!' : 'Выделено'; setTimeout(() => b.textContent = 'Скопировать', 1600);
  };
  setTimeout(() => { if (screen === 'final') { confetti(200); Sound.fanfare(); } }, 500);
}

// Уход экрана: содержимое гаснет, а сама карточка остаётся на месте — ничего не мигает.
let nav = 0, underTimer;
function leaveScreen() {
  sheet.style.pointerEvents = 'none';
  const out = { duration: 180, easing: 'ease-in', fill: 'forwards' };
  [...sheet.children].forEach(e => e.animate({ opacity: 0 }, out));
  $$q('#heading > *').forEach(e => e.animate({ opacity: 0, transform: 'translateY(-14px)' }, out));
  $$q('.obj').forEach(e => e.animate({ opacity: 0, translate: '0 50px' }, out));
}

async function show(name, animate = true) {
  const id = ++nav, from = screen, first = from === 'splash';
  animate = animate && !REDUCED;
  if (animate && !first) { leaveScreen(); await wait(190); if (id !== nav) return; } // успели уйти в другое место
  const oldTop = sheet.getBoundingClientRect().top;
  screen = name; game.hidden = false; $q('#award').hidden = true; sheet.style.pointerEvents = '';
  const task = CONTENT.tasks.find(t => t.id === name), i = CONTENT.tasks.indexOf(task);
  if (name === 'map') setHeading(['Маша,', 'тебе открытка!']); else if (name === 'final') setHeading(['Чудесного', 'нового года!']); else setHeading(task.title, task.kicker);
  renderProgress(); renderObjects(objSet(), name, animate);
  underlay(); clearTimeout(underTimer); underTimer = setTimeout(() => game.classList.add('under'), first ? 1500 : 0);
  sheet.className = 'sheet s-' + name; sheet.scrollTop = 0; sheet.style.removeProperty('--i');
  name === 'map' ? renderMap() : name === 'final' ? renderFinal() : GAMES[name](sheet, () => award(i));
  fit();
  if (!animate) return;
  const m = View.mode === 'phone' || View.mode === 'tablet';
  if (first) {
    sheet.animate([{ transform: m ? 'translateY(100%)' : 'translateX(110%) rotate(5deg)' }, { transform: 'none' }], { duration: 1000, easing: OUT });
    $q('.topbar').animate([{ transform: 'translateY(-120px)' }, {}], { duration: 900, delay: 250, easing: OUT, fill: 'backwards' });
  } else {
    // у карты и заданий разная высота карточки — плавно доезжаем от старой к новой
    const dy = oldTop - sheet.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) sheet.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 520, easing: OUT });
    enterSheet(sheet);
  }
  $$q('#heading > *').forEach((e, k) => e.animate([{ opacity: 0, transform: 'translateY(34px)' }, {}], { duration: 700, delay: 80 + k * 80, easing: OUT, fill: 'backwards' }));
}

async function award(i) {
  if (busy) return; busy = true;
  const isNew = i >= stamps, el = $q('#award'), slot = $$q('.slot')[i];
  el.innerHTML = `<div class="rays"></div>${stampHTML(i + 1, '', '--r:0deg')}`; el.hidden = false;
  const st = $q('.stamp', el);
  if (!REDUCED) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], 250); Sound.fanfare(); setTimeout(() => confetti(110), 260);
    await st.animate([{ transform: 'scale(3) rotate(-50deg)', opacity: 0 }, { transform: 'scale(.9) rotate(6deg)', opacity: 1, offset: .45 }, { transform: 'scale(1.05) rotate(-5deg)', offset: .65 }, { transform: 'rotate(-3deg)' }], { duration: 750, easing: 'ease-out', fill: 'forwards' }).finished;
    await wait(750);
    const a = st.getBoundingClientRect(), b = slot.getBoundingClientRect();
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, k = slot.offsetWidth / st.offsetWidth;
    $q('.rays', el).animate([{}, { opacity: 0 }], { duration: 400, fill: 'forwards' }); el.animate([{}, { backgroundColor: '#5a030f00' }], { duration: 550, fill: 'forwards' });
    await st.animate([{ transform: 'rotate(-3deg)' }, { transform: `translate(${dx * .45}px,${dy * .45 + 90}px) rotate(-14deg) scale(${(1 + k) / 1.8})`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }], { duration: 650, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' }).finished;
  }
  if (isNew) { stamps = i + 1; save(); }
  el.getAnimations().forEach(x => x.cancel()); el.hidden = true; el.innerHTML = ''; renderProgress(i + 1);
  if (!REDUCED) await wait(420);
  busy = false;
  show(!isNew ? 'map' : stamps === 5 ? 'final' : CONTENT.tasks[stamps].id);
}

async function openLetter() {
  if (busy) return; busy = true; Sound.tap();
  // сцена разъезжается поверх игры; карточка выезжает, когда сцена начинает таять
  game.classList.add('blank'); game.hidden = false;
  const left = leaveSplash(); if (!REDUCED) await wait(380);
  game.classList.remove('blank'); show('map');
  await left; splash.hidden = true; busy = false;
}
async function toSplash() {
  if (busy) return; busy = true; nav++; screen = 'splash'; underlay();
  buildSplash(View.art); splash.hidden = false; placeSplash(View.art, View.W, View.H); splash.getAnimations().forEach(a => a.cancel()); splash.classList.add('ready'); $q('#startBtn').onclick = openLetter;
  if (!REDUCED) { leaveScreen(); splash.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' }); }
  playIntro(View.art);
  if (!REDUCED) await wait(350);
  clearTimeout(underTimer); game.hidden = true; game.classList.remove('under'); sheet.style.pointerEvents = ''; busy = false;
}
$q('#backBtn').onclick = () => { if (!busy && sheet.style.pointerEvents !== 'none') screen === 'map' ? toSplash() : show('map'); };

/* старт: ждём картинки сплэша, потом играем интро */
layout(); new ResizeObserver(layout).observe(stage);
// кнопка липнет к низу, только когда карточка действительно не помещается
const stick = () => { const on = sheet.scrollHeight > sheet.clientHeight + 2; if (sheet.classList.contains('scrolls') !== on) sheet.classList.toggle('scrolls', on); };
sheet.addEventListener('animationend', stick); new ResizeObserver(stick).observe(sheet);
new MutationObserver(stick).observe(sheet, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] }); requestAnimationFrame(frame);
(async () => {
  const imgs = $$q('#splash img').map(i => i.decode().catch(() => {}));
  await Promise.race([Promise.all([...imgs, document.fonts.ready]), wait(6000)]);
  layout(); splash.classList.add('ready'); playIntro(View.art);
  ['whale', 'envelope', 'bell', 'ball', 'gift', 'lock', 'branch', 'house', 'stars', 'hill', 'puzzle', 'postcard'].forEach(n => { new Image().src = `assets/${n}.webp`; });
})();
