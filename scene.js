// Сцена: сплэш с параллаксом и 3D-объекты игровых экранов. Координаты — из макета Figma.
const A = 'assets/';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUT = 'cubic-bezier(.16,1,.3,1)', BACK = 'cubic-bezier(.34,1.56,.64,1)';

const mask = g => `-webkit-mask:linear-gradient(90deg,${g});mask:linear-gradient(90deg,${g})`;
const FADE_R = mask('#000 88%,#0000'), FADE_LR = mask('#0000,#000 14%,#000 86%,#0000');
const FADE_B = '-webkit-mask:linear-gradient(#000 78%,#0000);mask:linear-gradient(#000 78%,#0000)';
const FADE_M = '-webkit-mask:linear-gradient(#000 45%,#0000 84%);mask:linear-gradient(#000 45%,#0000 84%)'; // у картинки холмика плоский низ
const box = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
const pic = (src, x, y, w, h, extra = '') =>
  `<img src="${A}${src}" alt="" draggable="false" style="${box(x, y, w, h)};${extra}">`;

const stampHTML = (n, cls = '', style = '') => `<div class="stamp ${cls}" style="${style}">
  <img class="edge" src="${A}stamp.svg" alt=""><div class="art"><img src="${A}stamp${n}.webp" alt=""></div></div>`;

const SPLASH = {
  desktop: { w: 1440, h: 900, horizon: 645, title: 930, cut: 20, layers: [
    { d: .1, cls: 'sky', html: `<div class="in"><div class="skyfill"></div>${pic('l0.svg', -56.2, -128, 1545.85, 1028)}</div>` },
    { d: .2, cls: 'sparks', html: `<div class="in">${pic('l1.svg', 0, 0, 1440, 900)}</div>` },
    { d: .3, cls: 'far', html: `<div class="in">${pic('village.webp', -59, 64, 1349, 897, FADE_R)}${pic('snowhills.webp', 53, 141, 994, 758, FADE_LR)}
        <div class="snowfill" style="${box(-300, 640, 2040, 700)}"></div></div>
`, side: `<div class="sideR"><div class="in house">${pic('house-hill.webp', 900, 245, 641, 426)}</div></div>` },
    { d: .45, cls: 'bank1', html: `<div class="in">${pic('snowhills.webp', -60, 100, 1560, 883, FADE_B)}</div>` },
    { d: .6, cls: 'whale', solo: true, html: `<div class="in shadow">${pic('shadow.svg', 560, 590, 320, 60)}</div>
        <div class="in fly"><div class="bob">${pic('whale-postman.webp', 492, 198, 456, 454)}</div></div>` },
    { d: .75, cls: 'bank2', html: `<div class="in">${pic('snowhills.webp', -60, 220, 1560, 881)}<div class="fade" style="${box(-300, 625, 2040, 1300)};--f:42px"></div></div>` },
    { d: .9, cls: 'tree', side: `<div class="sideL"><div class="in treein">${pic('tree.webp', 82.5, 316, 225, 337.5)}</div><div class="in mound">${pic('mound.webp', -50, 551, 520, 200, FADE_M)}</div></div>`,
      html: `<div class="in fadein"><div class="fade" style="${box(-300, 605, 2040, 1300)};--f:90px"></div></div>` },
    { d: 1, cls: 'snowfall', html: `<div class="in"><div class="fall">${pic('l7.svg', 0, 0, 1495, 900)}${pic('l7.svg', 0, -900, 1495, 900)}</div></div>` },
  ] },
  // планшет вертикально: те же слои, собранные под 820×1180
  tablet: { w: 820, h: 1180, horizon: 848, title: 770, cut: 40, layers: [
    { d: .1, cls: 'sky', html: `<div class="in"><div class="skyfill"></div>${pic('l0.svg', -556, -110, 1932, 1285)}</div>` },
    { d: .2, cls: 'sparks', html: `<div class="in">${pic('l1.svg', -454, 0, 1728, 1080)}</div>` },
    { d: .3, cls: 'far', html: `<div class="in">${pic('village.webp', -330, 267, 1349, 897, FADE_R)}${pic('snowhills.webp', -220, 344, 994, 758, FADE_LR)}
        <div class="snowfill" style="${box(-600, 843, 2020, 900)}"></div></div>`,
      side: `<div class="sideR"><div class="in house">${pic('house-hill.webp', 445, 490, 560, 372)}</div></div>` },
    { d: .45, cls: 'bank1', html: `<div class="in">${pic('snowhills.webp', -370, 303, 1560, 883, FADE_B)}</div>` },
    { d: .6, cls: 'whale', solo: true, html: `<div class="in shadow">${pic('shadow.svg', 240, 800, 340, 60)}</div>
        <div class="in fly"><div class="bob">${pic('whale-postman.webp', 146, 384, 465, 463)}</div></div>` },
    { d: .75, cls: 'bank2', html: `<div class="in">${pic('snowhills.webp', -370, 423, 1560, 881)}<div class="fade" style="${box(-600, 828, 2020, 1300)};--f:42px"></div></div>` },
    { d: .9, cls: 'tree', side: `<div class="sideL"><div class="in treein">${pic('tree.webp', -52, 480, 250, 375)}</div><div class="in mound">${pic('mound.webp', -170, 754, 520, 200, FADE_M)}</div></div>`,
      html: `<div class="in fadein"><div class="fade" style="${box(-600, 808, 2020, 1300)};--f:90px"></div></div>` },
    { d: 1, cls: 'snowfall', html: `<div class="in"><div class="fall">${pic('l7.svg', -570, 0, 1960, 1180)}${pic('l7.svg', -570, -1180, 1960, 1180)}</div></div>` },
  ] },
  mobile: { w: 390, h: 844, horizon: 606, title: 392, cut: 40, layers: [
    { d: .1, cls: 'sky', html: `<div class="in"><div class="skyfill"></div>${pic('m-l0.svg', -64, -44, 506, 888)}</div>` },
    { d: .2, cls: 'sparks', html: `<div class="in">${pic('m-l1.svg', 0, 0, 390, 844)}</div>` },
    { d: .3, cls: 'far', html: `<div class="in">${pic('m-farhouse.webp', -28, 185, 426, 323)}<div class="snowfill" style="${box(-140, 425, 670, 800)}"></div></div>` },
    { d: .45, cls: 'bank1', html: `<div class="in">${pic('snowhills.webp', -70, 330, 530, 300, FADE_B)}</div>` },
    { d: .6, cls: 'whale', solo: true, html: `<div class="in shadow">${pic('m-shadow.svg', 128, 494, 170, 43)}</div>
        <div class="in fly"><div class="bob">${pic('whale-postman.webp', 85, 250, 244, 243, 'transform:scaleX(-1)')}</div></div>` },
    { d: .75, cls: 'bank2', html: `<div class="in">${pic('snowhills.webp', -90, 372, 570, 322)}<div class="fade" style="${box(-140, 540, 670, 1300)};--f:46px"></div></div>` },
    { d: .9, cls: 'tree', side: `<div class="sideL"><div class="in treein">${pic('tree.webp', -100, 238, 208, 312)}</div><div class="in mound">${pic('mound.webp', -136, 500, 260, 100, FADE_M)}</div></div>`,
      html: `<div class="in fadein"><div class="fade" style="${box(-140, 530, 670, 1300)};--f:63px"></div></div>` },
    { d: 1, cls: 'snowfall', html: `<div class="in"><div class="fall">${pic('m-l7.svg', 0, 0, 406, 844)}${pic('m-l7.svg', 0, -844, 406, 844)}</div></div>` },
  ] },
};

function buildSplash(art) {
  const S = SPLASH[art], el = document.getElementById('splash');
  const title = art === 'desktop' ? ['С', 'наступающим,', 'Маша!'] : ['С', 'наступающим,', '<br>', 'Маша!'];
  el.className = 'a-' + art;
  el.innerHTML = `
    <div class="scene" style="width:${S.w}px;height:${S.h}px;--fh:${S.h}px">
      ${S.layers.map(l => { const o = `transform-origin:50% ${S.horizon}px`, main = `<div class="lx${l.solo ? ' solo' : ''}" style="${o}">${l.html}</div>`, side = l.side ? `<div class="lx solo">${l.side}</div>` : '';
        return `<div class="layer ${l.cls}" style="--d:${l.d}"><div class="cam" style="position:absolute;inset:0;${o}">${l.cls === 'tree' ? side + main : main + side}</div></div>`; }).join('')}
      <div class="splash-top"><img class="logo" src="${A}logo.svg" alt="Whale">
        <h1>${title.map(w => w === '<br>' ? w : `<span class="w"><span>${w}</span></span>`).join(' ')}</h1></div>
    </div>
    <div class="splash-ui">
      <p>Тебе пришло письмо. Собери 5 новогодних марок ${art === 'desktop' ? '<br>' : ''}и подарок откроется.</p>
      <div class="teaser">${[6, -4, 3, -5, 5].map((r, i) => stampHTML(i + 1, '', `--r:${r}deg`)).join('')}</div>
      <button class="btn primary" id="startBtn">Открыть письмо</button>
    </div>`;
}

// Горизонт картинки всегда ложится ровно над текстом, каким бы ни был экран.
function placeSplash(art, W, H) {
  const S = SPLASH[art], el = document.getElementById('splash'), ui = el.querySelector('.splash-ui');
  if (!ui) return;
  const top = H - ui.offsetHeight;
  const k = Math.min(top / (S.horizon - S.cut), W / S.title, art === 'desktop' ? H / 900 : 9);
  const extra = (W / k - S.w) / 2;
  const sc = el.querySelector('.scene');
  sc.style.transform = `translate(${-S.w * k / 2}px,${top - S.horizon * k}px) scale(${k})`;
  sc.style.setProperty('--hz', S.h - S.horizon + 15 + 'px');
  sc.style.setProperty('--cov', Math.max(1, W / k / S.w * 1.02));
  sc.style.setProperty('--ox', (extra < 0 ? extra * .9 : extra * .72) + 'px');
}

// Интро: слои выезжают из-за горизонта от дальнего к ближнему, чем ближе — тем больше ход.
function playIntro(art) {
  const root = document.getElementById('splash'), m = art === 'mobile', S = SPLASH[art];
  const $ = s => root.querySelectorAll(s);
  const go = (sel, frames, delay, duration, easing = OUT) => [...$(sel)].map(e =>
    e.animate(frames, { delay, duration, easing, fill: 'backwards' }));
  const up = y => [{ transform: `translateY(${y}px)` }, { transform: 'none' }];
  const all = [
    go('.sky .in', [{ transform: 'scale(1.35)' }, { transform: 'none' }], 0, 2600),
    go('.sparks .in', [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'none' }], 200, 2200),
    // снег: передний план → средний → дальний. Каждый следующий встаёт из-за уже стоящего,
    // поэтому нижние срезы картинок всегда закрыты. Без scale: иначе край может вылезти сбоку.
    go('.bank2 .in', up(S.h), 0, 1300),
    go('.mound', up(S.h), 800, 1300),
    // белая дымка под текст приходит позже, чтобы сначала были видны сами сугробы
    go('.bank2 .fade', up(m ? 56 : 240), 1150, 1200),
    go('.fadein', [{ opacity: 0 }, { opacity: 1 }], 1200, 650, 'ease-out'),
    // когда снег встал, небо под ним убирается: по краям экрана нечему просвечивать
    go('.sky', [{ clipPath: 'inset(-50% -50% -50% -50%)' }, { clipPath: 'inset(-50% -50% -50% -50%)' }], 0, 2600),
    go('.bank1 .in', up(S.h * 1.05), 620, 1300),
    go('.far .lx:first-child > .in', up(S.h * 1.05), 1080, 1300),
    go('.house', up(S.h * 1.05), 1380, 1200),
    // ёлка вырастает из-за переднего сугроба
    go('.treein', [{ transform: `translateY(${S.h * 1.05}px)` }, { transform: 'translateY(-6px) rotate(2deg)', offset: .7 }, { transform: 'none' }], 1750, 1300),
    go('.fly', [
      { transform: `translate(${m ? 380 : -1000}px,${m ? -120 : 60}px) rotate(${m ? 24 : -30}deg) scale(.45)`, easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: `translate(${m ? -14 : 30}px,-46px) rotate(${m ? -7 : 8}deg) scale(1.08)`, offset: .66, easing: 'ease-in-out' },
      { transform: 'none' }], 1750, 1900, 'linear'),
    go('.shadow', [{ opacity: 0, transform: 'scaleX(.4)' }, { opacity: 1, transform: 'none' }], 2750, 900),
    go('.snowfall .in', [{ opacity: 0 }, { opacity: 1 }], 900, 1600),
    go('.logo', [{ opacity: 0, transform: 'translateY(-60px) rotate(180deg)' }, { opacity: 1, transform: 'rotate(180deg)' }], 2150, 900),
    [...$('h1 .w > span')].map((e, i) => e.animate([{ transform: 'translateY(150%) rotate(5deg)' }, { transform: 'none' }],
      { delay: 2300 + i * 130, duration: 1000, easing: OUT, fill: 'backwards' })),
    go('.splash-ui p', [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], 2750, 900),
    [...$('.teaser .stamp')].map((e, i) => e.animate(
      [{ opacity: 0, transform: `translateY(-110px) rotate(${i % 2 ? 40 : -40}deg) scale(1.9)` }, { opacity: 1, transform: `rotate(var(--r)) scale(.92)`, offset: .75 }, { opacity: 1, transform: 'rotate(var(--r))' }],
      { delay: 2950 + i * 110, duration: 560, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' })),
    go('#startBtn', [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 3500, 700, BACK),
  ].flat();
  root.classList.remove('set'); clearTimeout(playIntro.t);
  playIntro.t = setTimeout(() => root.classList.add('set'), REDUCED ? 0 : 3200);
  if (REDUCED) all.forEach(a => a.finish());
  return all;
}

// Выход: камера «влетает» в сцену, ближние слои разъезжаются быстрее дальних.
function leaveSplash() {
  const root = document.getElementById('splash');
  if (REDUCED) return Promise.resolve();
  // сначала уходит текст, чтобы не накладываться на заголовок следующего экрана
  const out = (sel, y) => root.querySelectorAll(sel).forEach(e => e.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `0 ${y}px` }], { duration: 260, easing: 'ease-in', fill: 'forwards' }));
  out('.splash-top', -40); out('.splash-ui', 40);
  root.querySelectorAll('.layer').forEach(l => {
    const d = +l.style.getPropertyValue('--d');
    l.firstElementChild.animate([{}, { transform: `scale(${1 + d * 1.1}) translateY(${d * 30}px)` }], { duration: 900, easing: 'cubic-bezier(.45,0,.8,.6)', fill: 'forwards' });
  });
  return root.animate([{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished;
}

// [картинка, bbox x, y, w, h, ширина, высота, поворот, глубина, опции]
const OBJECTS = {
  wide: {
    map:     { back: [['envelope', 0, 234, 338.6, 338.6, 244.6, 244.6, -33.19, .5]], front: [['whale', 29, 360, 660, 660, 660, 660, 0, .9]] },
    puzzle:  { back: [['bell', -174.1, 256, 765.1, 765.1, 631.2, 631.2, -14, .7, 'swing']], front: [['ball', 394.3, 379.3, 367.4, 367.4, 303.1, 303.1, 14, 1.3, 'swing', 4.1], ['stars', 395, 330, 140, 140, 140, 140, 0, .4, 'twinkle']] },
    quiz:    { back: [['gift', -53.7, 316.3, 747.4, 747.4, 661.7, 661.7, -8, .7]], front: [['stars', 485, 330, 140, 140, 140, 140, 0, .4, 'twinkle']] },
    piano:   { back: [['lock', 47.6, 155.6, 650.4, 650.4, 524.4, 524.4, 16.29, .7]], front: [['bell', 431.3, 667.5, 311.2, 311.2, 262.7, 262.7, -11.88, 1.3, 'swing', 3.25], ['branch', -360, 441, 1014.2, 945.8, 846.1, 560, 35.28, 1.1, 'still']] },
    spanish: { back: [['bell', -25, 410, 329.9, 329.9, 233.6, 233.6, 42.21, .4, 'swing', 2.1]], front: [['stars', 495, 330, 140, 140, 140, 140, 0, .4, 'twinkle'], ['ball', -21, 175, 960, 960, 709.8, 709.8, -28, .9, 'swing']] },
    frost:   { back: [['bell', 11, 288, 213.5, 213.5, 170, 170, -17.62, .4, 'swing', 3.7]], front: [['stars', 464, 196, 140, 140, 140, 140, 0, .4, 'twinkle'], ['house', 27, 298, 749, 749, 749, 749, 0, .8, 'still']] },
    final:   { back: [['whale', -56.2, 243.8, 412.4, 412.4, 365.1, 365.1, 8, .5]], front: [['gift', -21.9, 355.1, 819.7, 819.7, 709.7, 709.7, -9.76, .9]] },
  },
  // координаты для ширины 820, край карточки на y=400
  tablet: {
    map:     { back: [['stars', 420, 285, 92, 92, 92, 92, 0, .4, 'twinkle'], ['whale', 478, 112, 330, 330, 330, 330, 0, .9]] },
    puzzle:  { back: [['bell', 500, 92, 310, 310, 290, 290, -14, .8, 'swing'], ['stars', 440, 262, 92, 92, 92, 92, 0, .4, 'twinkle']] },
    quiz:    { back: [['gift', 478, 128, 310, 310, 300, 300, -8, .8], ['stars', 398, 160, 88, 88, 88, 88, 0, .4, 'twinkle']] },
    piano:   { back: [['branch', 400, 78, 460, 304, 430, 285, -6, .8, 'still flip']] },
    spanish: { back: [['ball', 575, 60, 340, 340, 320, 320, -24, .9, 'swing'], ['bell', 512, 232, 130, 130, 124, 124, 22, .6, 'swing']] },
    frost:   { back: [['hill', -70, 245, 420, 279, 400, 266, -3.3, .4, 'still'], ['house', 455, 98, 340, 340, 340, 340, 0, .8, 'still']] },
    final:   { back: [['whale', 372, 205, 250, 250, 230, 230, -6, .5], ['gift', 498, 130, 350, 350, 340, 340, -6, .9]] },
  },
  phone: {
    map:     { back: [['stars', 305, 124, 80, 80, 80, 80, 0, .4, 'twinkle'], ['envelope', 195, 178, 182.6, 171.3, 163.3, 150, 8, .6], ['whale', 30, 193, 190, 190, 190, 190, 0, .9]] },
    puzzle:  { back: [['bell', 236, 49.7, 181.8, 181.8, 150, 150, -14, .8, 'swing'], ['stars', 216, 167, 54, 54, 54, 54, 0, .4, 'twinkle']] },
    quiz:    { back: [['gift', 240, 101, 158.1, 158.1, 140, 140, -8, .8], ['stars', 206, 113, 50, 50, 50, 50, 0, .4, 'twinkle']] },
    piano:   { back: [['branch', 165, 56, 251, 180, 236, 156, -6, .8, 'still flip']] },
    spanish: { back: [['ball', 237, -35, 258.2, 258.2, 185.6, 185.6, -34.6, .9, 'swing'], ['bell', 219, 94, 115, 115, 82.6, 82.6, 35, .6, 'swing'], ['stars', 332, 176, 44, 44, 44, 44, 0, .4, 'twinkle']] },
    frost:   { back: [['hill', -79.4, 134.2, 223.4, 155.5, 215.6, 143, -3.3, .4, 'still'], ['house', 214.2, 102, 180.5, 180.5, 180.5, 180.5, 0, .8, 'still']] },
    final:   { back: [['stars', 306, 112, 70, 70, 70, 70, 0, .4, 'twinkle'], ['whale', 34, 181, 154.7, 154.7, 136.3, 136.3, 8, .5], ['gift', 180, 158, 310.9, 310.9, 283, 283, -6, .9]] },
  },
};

function renderObjects(mode, screen, animate = true) {
  const set = OBJECTS[mode][screen];
  for (const side of ['back', 'front']) {
    const host = document.getElementById(side === 'back' ? 'objsBack' : 'objsFront');
    host.innerHTML = (set[side] || []).map(([img, x, y, bw, bh, w, h, rot, d, opt = 'float', blur], i) => {
      const left = mode !== 'wide' && x < 100 ? 'margin-left:var(--shiftL);' : '';
      return `<div class="obj" data-img="${img}" style="${left}${box(x + (bw - w) / 2, y + (bh - h) / 2, w, h)};--d:${d}">
        <div class="enter"><div style="height:100%;transform:rotate(${rot}deg)${opt.includes('flip') ? ' scaleX(-1)' : ''}">
        <img class="${opt}" src="${A}${img}.webp" alt="" draggable="false" style="animation-delay:${-i * 1.7}s;${blur ? `filter:blur(${blur}px)` : ''}"></div></div></div>`;
    }).join('');
    if (animate && !REDUCED) host.querySelectorAll('.enter').forEach((e, i) => {
      const d = +e.parentElement.style.getPropertyValue('--d');
      e.animate([{ opacity: 0, transform: `translateY(${140 + d * 260}px) rotate(${i % 2 ? 14 : -14}deg) scale(.75)` }, { opacity: 1, offset: .3 }, { transform: 'none' }],
        { duration: 1100, delay: 60 + i * 110 + (side === 'front' ? 120 : 0), easing: 'cubic-bezier(.2,1.2,.35,1)', fill: 'backwards' });
    });
  }
}
