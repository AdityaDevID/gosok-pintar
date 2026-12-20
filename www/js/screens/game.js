/* Layar kuis */
GP.screens.game = () => {
  const S = GP.session.game;
  if (!S) { return h('div', { class: 'game', 'data-bg': 'deep' }, 'Sesi tidak ditemukan.'); }

  let idx = 0, locked = false, deadline = 0, tick = 0, adv = 0, lastSec = -1, done = false;
  const total = S.items.length;

  const timerTxt = h('span', null, S.waktu ? GP.ui.mmss(S.waktu) : '∞');
  const timer = h('div', { class: 'pill timer' }, h('i', null, '⏱'), timerTxt);
  const counter = h('div', { class: 'pill counter' }, '1/' + total);
  const bar = h('div', { class: 'bar-fill' });
  const qCard = h('div', { class: 'qcard' });
  const opts = h('div', { class: 'opts' });
  const next = GP.ui.btn('Lanjut ▶', 'btn-yellow next hide', () => advance());
  const cat = GP.cat.create({ state: 'think', cls: 'cat-game' });
  cat.dataset.base = 'think';

  const el = h('div', { class: 'game', 'data-bg': 'deep' },
    h('div', { class: 'hdr game-hdr' },
      h('button', { class: 'back', type: 'button', 'aria-label': 'Keluar', onclick: () => { GP.audio.play('tap'); GP.nav.back(); } }, '‹'),
      h('div', { class: 'game-mid' }, S.waktu ? timer : h('div', { class: 'pill mapel' }, (S.emoji || '') + ' ' + S.materiNama)),
      counter),
    h('div', { class: 'bar' }, bar),
    h('div', { class: 'game-body' },
      h('div', { class: 'game-main' }, qCard, opts, next),
      cat));

  function stopTimer() { clearInterval(tick); tick = 0; }
  function cleanup() { done = true; stopTimer(); clearTimeout(adv); window.removeEventListener('keydown', onKey); }

  function render() {
    locked = false; lastSec = -1;
    const it = S.items[idx];
    counter.textContent = (idx + 1) + '/' + total;
    bar.style.width = (idx / total) * 100 + '%';
    next.classList.add('hide');
    timer.classList.remove('warn');
    cat.dataset.base = 'think'; cat.set('think');
    qCard.innerHTML = ''; opts.innerHTML = '';
    qCard.classList.remove('pop'); void qCard.offsetWidth; qCard.classList.add('pop');
    qCard.append(h('div', { class: 'q-no' }, 'Soal ' + (idx + 1)), h('div', { class: 'q-text' }, it.q));
    it.options.forEach((o, i) => {
      opts.appendChild(h('button', { type: 'button', class: 'opt', style: { animationDelay: (0.06 * i + 0.08) + 's' }, onclick: () => answer(i) },
        h('b', { class: 'opt-l' }, 'ABCD'[i]), h('span', { class: 'opt-t' }, o), h('i', { class: 'opt-mark' })));
    });
    if (S.waktu) startTimer();
  }

  function startTimer(ms) {
    stopTimer();
    deadline = performance.now() + (ms == null ? S.waktu * 1000 : ms);
    const upd = () => {
      const left = (deadline - performance.now()) / 1000;
      const sec = Math.ceil(left);
      timerTxt.textContent = GP.ui.mmss(left);
      if (sec !== lastSec) {
        lastSec = sec;
        if (sec <= 5 && sec > 0) { timer.classList.add('warn'); GP.audio.play('tick'); if (cat.dataset.s !== 'nervous') { cat.dataset.base = 'nervous'; cat.set('nervous'); } }
      }
      if (left <= 0) { stopTimer(); answer(-1); }
    };
    upd(); tick = setInterval(upd, 100);
  }

  function answer(i) {
    if (locked || done) return;
    locked = true; stopTimer();
    const it = S.items[idx];
    const timeout = i < 0;
    const pick = timeout ? null : it.options[i];
    const ok = !timeout && pick === it.benar;
    S.answers.push({ pick, ok, timeout });

    const btns = Array.from(opts.children);
    btns.forEach((b, k) => {
      b.disabled = true;
      if (it.options[k] === it.benar) { b.classList.add('right'); b.querySelector('.opt-mark').textContent = '✔'; }
      else if (k === i) { b.classList.add('wrong'); b.querySelector('.opt-mark').textContent = '✖'; }
      else b.classList.add('dim');
    });
    timer.classList.remove('warn');
    bar.style.width = ((idx + 1) / total) * 100 + '%';

    if (ok) {
      GP.audio.play('correct'); cat.dataset.base = 'happy'; cat.set('happy', 'think', 1400);
      const r = btns[i].getBoundingClientRect(); GP.fx.confetti(r.left + r.width / 2, r.top + r.height / 2, 36, 0.7);
    } else {
      GP.audio.play('wrong'); cat.dataset.base = 'sad'; cat.set('sad', 'think', 2200);
      if (timeout) GP.ui.toast('⏱ Waktu habis!', 1500);
    }
    next.classList.remove('hide');
    next.firstChild && (next.textContent = idx + 1 >= total ? 'Selesai 🏁' : 'Lanjut ▶');
    adv = setTimeout(advance, ok ? 1200 : 2600);
  }

  function advance() {
    if (!locked || done) return;
    clearTimeout(adv);
    idx++;
    if (idx >= total) {
      cleanup();
      const game = GP.engine.finish(S);
      GP.session.game = null;
      GP.nav.go('result', { id: game.id }, { replace: true });
    } else render();
  }

  function onKey(e) {
    if (document.querySelector('.modal-back')) return;
    const k = e.key.toUpperCase();
    const n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'ABCD'.indexOf(k);
    if (!locked && n >= 0 && n < S.items[idx].options.length && k.length === 1) answer(n);
    else if (locked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); advance(); }
  }
  window.addEventListener('keydown', onKey);

  el.onBack = async () => {
    const wasRunning = !!tick; const left = deadline - performance.now();
    stopTimer();
    const ok = await GP.ui.confirm('Keluar dari game? Kemajuan game ini tidak akan disimpan.', { title: 'Keluar?', ok: 'Keluar', cancel: 'Lanjut main', danger: true });
    if (ok) { cleanup(); return true; }
    if (wasRunning && !locked) startTimer(Math.max(0, left));
    return false;
  };
  el.onLeave = cleanup;
  el.onShow = () => render();
  return el;
};
