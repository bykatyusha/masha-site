// Пять заданий. Каждое получает sheet и вызывает win(i), когда марка заслужена.
const $q = (s, r = document) => r.querySelector(s), $$q = (s, r = document) => [...r.querySelectorAll(s)];

const Sound = {
  ctx: null,
  ac() { this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  tone(f, len = 1.1, vol = .22, when = 0) {
    const c = this.ac(), t = c.currentTime + when;
    [[1, 1], [2, .35], [3, .14], [4.02, .08]].forEach(([k, v]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = f * k; o.type = k === 1 ? 'triangle' : 'sine';
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + len / Math.sqrt(k));
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .05);
    });
  },
  yes() { this.tone(784, .5, .1); this.tone(1175, .8, .1, .09); },
  no() { this.tone(196, .3, .12); this.tone(185, .35, .12, .1); },
  tap() { this.tone(520, .12, .06); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .9, .1, i * .09)); },
};

function say(el, kind, text) {
  el.className = 'say grow ' + kind; el.textContent = text;
  void el.offsetWidth; el.classList.add('show');
}
const stagger = el => { el.classList.add('stagger'); [...el.children].forEach((c, i) => c.style.setProperty('--i', i)); };

// Появление содержимого карточки. Кнопка внизу только проявляется, без сдвига, чтобы не прыгала.
function enterSheet(sheet) {
  if (REDUCED || sheet.classList.contains('stagger')) return;
  [...sheet.children].filter(e => !e.classList.contains('stagger')).forEach((e, i) =>
    e.animate([{ opacity: 0, transform: e.classList.contains('footer') ? 'none' : 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 30 + i * 35, easing: OUT, fill: 'backwards' }));
}

const GAMES = {
  puzzle(sheet, win) {
    sheet.innerHTML = `<h3 class="t1">Собери картину</h3>
      <div class="puzzle" data-fit="square"><img class="peek" src="assets/puzzle.webp" alt="Оригинал картины"></div>
      <p class="say muted" style="font-weight:400" aria-live="polite">Тапни два кусочка, чтобы поменять их местами. Присмотрись в картину, может, встретишь знакомые лица</p>
      <div class="spacer"></div>
      <div class="footer"><div class="actions grow"><button class="btn secondary small" id="peekBtn">Подсмотреть оригинал</button><span id="moves">ходов: 0</span></div>
      <button class="btn primary main" disabled>Дальше</button></div>`;
    const board = $q('.puzzle', sheet), order = [...CONTENT.puzzleOrder]; // order[место] = кусочек
    const G = 2.05, SZ = (100 - 2 * G) / 3; // всё в процентах, чтобы доска тянулась под экран
    let sel = null, moves = 0, done = false;
    const tiles = {};
    order.forEach(n => {
      const b = document.createElement('button');
      b.className = 'tile'; b.setAttribute('aria-label', 'Кусочек ' + n); board.append(b); tiles[n] = b;
    });
    const place = () => order.forEach((n, i) => {
      const s = done ? 100 / 3 : SZ, step = done ? 100 / 3 : SZ + G;
      Object.assign(tiles[n].style, { left: (i % 3) * step + '%', top: (i / 3 | 0) * step + '%', width: s + (done ? .15 : 0) + '%', height: s + (done ? .15 : 0) + '%',
        backgroundPosition: `${(n - 1) % 3 * 50}% ${((n - 1) / 3 | 0) * 50}%` });
    });
    const swap = (a, b) => {
      const i = order.indexOf(a), j = order.indexOf(b);
      [order[i], order[j]] = [b, a]; $q('#moves', sheet).textContent = 'ходов: ' + ++moves; Sound.tap();
      if (order.every((n, k) => n === k + 1)) {
        done = true; board.classList.add('done');
        setTimeout(() => { board.classList.add('joined'); place(); }, 480);
        setTimeout(() => board.classList.add('whole'), 1000); // цельная картина поверх кусочков — без швов
        setTimeout(() => { if (!board.isConnected) return; Sound.yes(); say($q('.say', sheet), 'yes', 'Готово! Картина собрана — и все на своих местах'); $q('.say', sheet).classList.remove('grow');
          const m = $q('.main', sheet); m.disabled = false; m.textContent = 'Забрать марку'; m.onclick = win; jumpObj(); }, 1000);
        $$q('.tile', board).forEach(t => t.tabIndex = -1);
      }
      place();
    };
    const pick = n => {
      if (done) return;
      if (sel === null) { sel = n; tiles[n].classList.add('sel'); Sound.tap(); return; }
      tiles[sel].classList.remove('sel');
      const prev = sel; sel = null;
      if (prev !== n) swap(prev, n);
    };
    order.forEach(n => {
      const t = tiles[n]; let start = null, dragged = false;
      const drop = () => { start = null; t.classList.remove('drag'); t.style.translate = ''; };
      t.onpointerdown = e => { if (done) return; start = [e.clientX, e.clientY]; dragged = false; t.setPointerCapture(e.pointerId); };
      t.onpointermove = e => {
        if (!start) return;
        const dx = e.clientX - start[0], dy = e.clientY - start[1];
        if (!dragged && Math.hypot(dx, dy) < 9) return;
        dragged = true; t.classList.add('drag'); t.style.translate = `${dx}px ${dy}px`;
      };
      t.onpointerup = e => {
        if (!start) return; drop();
        if (!dragged) return;
        if (sel !== null) { tiles[sel].classList.remove('sel'); sel = null; }
        const r = board.getBoundingClientRect(), col = Math.floor((e.clientX - r.left) / r.width * 3), row = Math.floor((e.clientY - r.top) / r.height * 3);
        const target = col >= 0 && col < 3 && row >= 0 && row < 3 ? order[row * 3 + col] : n;
        if (target !== n) swap(n, target);
      };
      t.onpointercancel = drop;
      t.onclick = () => { if (dragged) { dragged = false; return; } pick(n); };
    });
    place();
    let timer; board.addEventListener('pointerdown', () => $q('.peek', board).classList.remove('on'));
    $q('#peekBtn', sheet).onclick = () => { const p = $q('.peek', sheet); p.classList.toggle('on'); clearTimeout(timer); timer = setTimeout(() => p.classList.remove('on'), 2200); };
  },

  // Общий движок для «Кто это?» и испанского
  ask(sheet, win, list, draw, nextLabel, idleLabel) {
    let i = 0;
    const show = () => {
      const it = list[i], last = i === list.length - 1, label = last ? 'Забрать марку' : nextLabel;
      sheet.innerHTML = `${draw(it, i)}<div class="opts">${it.options.map(o => `<button class="opt">${o}</button>`).join('')}</div>
        <div class="spacer"></div><div class="footer"><p class="say grow" aria-live="polite"></p><button class="btn primary main" disabled>${idleLabel || label}</button></div>`;
      sheet.scrollTop = 0; stagger($q('.opts', sheet)); if (i) enterSheet(sheet);
      const next = $q('.main', sheet), msg = $q('.say', sheet), opts = $$q('.opt', sheet);
      opts.forEach((b, k) => b.onclick = () => {
        opts.forEach(o => o.classList.remove('no'));
        $q('.opts', sheet).classList.remove('stagger');
        if (k === it.right) {
          b.classList.add('yes'); opts.forEach(o => o.disabled = true); say(msg, 'yes', it.yes); Sound.yes(); jumpObj();
          next.disabled = false; next.textContent = label;
          next.onclick = () => { if (last) return win(); i++; show(); };
        } else { void b.offsetWidth; b.classList.add('no'); say(msg, 'no', it.no || CONTENT.spanishNo); Sound.no(); }
      });
    };
    show();
  },
  quiz(sheet, win) {
    this.ask(sheet, win, CONTENT.quiz, (it, i) => `<div class="qcard"><small>Вопрос ${i + 1} из ${CONTENT.quiz.length}</small><p>${it.q}</p><strong>${it.year}</strong><img src="assets/stars.webp" alt=""></div>`, 'Следующий вопрос', 'Дальше');
  },
  spanish(sheet, win) {
    this.ask(sheet, win, CONTENT.spanish, (it, i) => `<p class="count">Фраза ${i + 1} из ${CONTENT.spanish.length}</p><div class="phrase" lang="es">${it.q}</div><p class="ask">Как это перевести?</p>`, 'Следующая фраза');
  },

  piano(sheet, win) {
    const names = ['До', 'Ре', 'Ми', 'Фа', 'Соль', 'Ля', 'Си', 'До'], freq = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
    const blacks = [[0, 277.18], [1, 311.13], [3, 369.99], [4, 415.3], [5, 466.16]];
    const song = CONTENT.melody.filter(Boolean); let pos = 0, done = false, demo = 0;
    sheet.innerHTML = `<p class="lead">Дверь откроется под мелодию, которая в декабре играет в каждом торговом центре.</p>
      <div class="melody">${CONTENT.melody.map(n => n ? `<span class="note">${n}</span>` : '<i></i>').join('')}</div>
      <div class="piano" data-fit="piano">${names.map((n, i) => `<button class="key" data-n="${n}" data-f="${freq[i]}" style="left:${i * 12.646}%">${n}</button>`).join('')}
        ${blacks.map(([i, f]) => `<button class="key black" aria-label="Чёрная клавиша" data-f="${f}" style="left:${i * 12.646 + 8.552}%"></button>`).join('')}</div>
      <p class="say" aria-live="polite"></p><div class="spacer"></div>
      <div class="footer"><div class="actions grow"><button class="btn secondary small" id="hintBtn">Подсказать ноты</button><span id="cnt">0 из ${song.length}</span></div>
      <button class="btn primary main" disabled>Дальше</button></div>`;
    const notes = $$q('.note', sheet), keys = $$q('.key', sheet), msg = $q('.say', sheet);
    const paint = () => { notes.forEach((e, i) => e.classList.toggle('on', i < pos)); $q('#cnt', sheet).textContent = `${pos} из ${song.length}`; };
    const stopDemo = () => { demo++; keys.forEach(k => k.classList.remove('hint')); };
    const press = k => {
      stopDemo(); Sound.tone(+k.dataset.f);
      k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 260);
      if (done) return;
      if (k.dataset.n === song[pos]) {
        pos++; if (msg.textContent) { msg.className = 'say'; msg.textContent = ''; }
        if (pos === song.length) {
          done = true; say(msg, 'yes', 'Дзынь! Замок открыт. Пусть 2027 звучит так же'); msg.classList.remove('grow');
          const m = $q('.main', sheet); m.disabled = false; m.textContent = 'Забрать марку'; m.onclick = win; jumpObj(); setTimeout(() => Sound.fanfare(), 350);
        }
      } else { pos = 0; say(msg, 'no', 'Фальшивим! Замок не поддался, начни сначала'); msg.classList.remove('grow'); }
      paint();
    };
    keys.forEach(k => { k.onpointerdown = e => { e.preventDefault(); press(k); }; k.onclick = e => { if (e.detail === 0) press(k); }; });
    $q('#hintBtn', sheet).onclick = async () => {
      stopDemo(); const id = demo;
      for (const n of CONTENT.melody.concat()) {
        if (id !== demo || !sheet.contains(msg)) return;
        if (!n) { await wait(260); continue; }
        const k = keys.find(x => x.dataset.n === n); k.classList.add('hint'); Sound.tone(+k.dataset.f, .7, .14);
        await wait(300); k.classList.remove('hint'); await wait(90);
      }
    };
  },

  frost(sheet, win) {
    const g = (n, x, y, w) => `<img class="glint" src="assets/${n}.svg" alt="" style="left:${x / 5.2}%;top:${y / 5.2}%;width:${w / 5.2}%">`;
    sheet.innerHTML = `<p class="lead">Води пальцем по открытке — под инеем кое⁠-⁠что есть.</p>
      <div class="postcard" data-fit="square"><img class="photo" src="assets/postcard.webp" alt="Открытка от команды Whale"><canvas width="780" height="780"></canvas>
        ${g('glint', 310, 358.5, 212.6)}${g('glint2', -48, -35.4, 181)}${g('glint3', 390.6, 137.9, 102.4)}</div>
      <div class="spacer"></div>
      <div class="footer"><div class="meter grow"><div><span>Стёрто</span><span id="pct">0%</span></div><div class="track"><div></div></div></div>
      <button class="btn secondary main">Стереть всё сразу</button></div>`;
    const card = $q('.postcard', sheet), cv = $q('canvas', sheet), c = cv.getContext('2d', { willReadFrequently: true }), S = 780, btn = $q('.main', sheet);
    const grad = c.createLinearGradient(0, 0, 0, S); grad.addColorStop(0, '#f7faff'); grad.addColorStop(1, '#d9e7fb');
    c.fillStyle = grad; c.fillRect(0, 0, S, S);
    // тонкие ледяные узоры
    c.strokeStyle = '#ffffffb0'; c.lineCap = 'round';
    const fern = (x, y, a, len, w) => { if (len < 9) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
      for (let t = .25; t < 1; t += .19) for (const k of [-1, 1]) fern(x + (x2 - x) * t, y + (y2 - y) * t, a + k * .85, len * .36 * (1.15 - t), w * .6); };
    [[0, S, -.9, 330], [S, S, -2.3, 250], [S, 0, 2.4, 280], [0, 0, .7, 210], [S * .5, S, -1.5, 200], [0, S * .5, -.2, 190], [S, S * .5, 3.3, 200]].forEach(f => fern(...f, 3.5));
    c.globalCompositeOperation = 'destination-out';
    let last = null, done = false, tick = 0;
    const N = 26, cells = new Uint8Array(N * N); let wiped = 0;
    const brush = (x, y, r = 58) => {
      const gr = c.createRadialGradient(x, y, r * .72, x, y, r); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#0000');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      const q = S / N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!cells[j * N + i] && Math.hypot((i + .5) * q - x, (j + .5) * q - y) < r * .86) { cells[j * N + i] = 1; wiped++; }
    };
    const meter = p => { $q('#pct', sheet).textContent = p + '%'; $q('.track div', sheet).style.width = p + '%'; };
    const finish = () => {
      if (done) return; done = true; card.classList.add('clear'); meter(100); Sound.fanfare(); jumpObj();
      say($q('.lead', sheet), 'lead', 'А вот и мы! С Новым годом 💙'); btn.className = 'btn primary main'; btn.textContent = 'Забрать марку'; btn.onclick = win;
    };
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * S, (e.clientY - r.top) / r.height * S]; };
    const move = e => {
      if (!last || done) return; const p = at(e), d = Math.hypot(p[0] - last[0], p[1] - last[1]), n = Math.ceil(d / 14) || 1;
      for (let i = 1; i <= n; i++) brush(last[0] + (p[0] - last[0]) * i / n, last[1] + (p[1] - last[1]) * i / n);
      last = p; const pct = Math.round(wiped / N / N * 100); meter(pct); if (pct >= 80) finish();
    };
    card.onpointerdown = e => { if (done) return; card.setPointerCapture(e.pointerId); last = at(e); move(e); };
    card.onpointermove = move; card.onpointerup = card.onpointercancel = () => last = null;
    btn.onclick = async () => {
      btn.disabled = true;
      for (let k = 0; k <= 34 && sheet.contains(cv) && !done; k++) {
        const t = k / 34, y = t * S; for (let i = 0; i < 9; i++) brush((k % 2 ? 8 - i : i) * S / 8, y + Math.sin(i) * 14, 70);
        meter(Math.max(tick, Math.round(wiped / N / N * 100))); await wait(24);
      }
      btn.disabled = false; if (sheet.contains(cv)) finish();
    };
  },
};
const wait = ms => new Promise(r => setTimeout(r, ms));
function jumpObj() { const o = $q('#objsFront .obj:last-child') || $q('#objsBack .obj:last-child'), b = $q('#objsBack .obj'); [o, b].forEach(x => { if (!x) return; x.classList.remove('jump'); void x.offsetWidth; x.classList.add('jump'); }); }
