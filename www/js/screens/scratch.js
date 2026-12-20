/* Kartu gosok: foil perak yang terhapus mengikuti jari / mouse */
GP.screens.scratch = (p) => {
  const g = GP.store.gameById(p.id);
  if (!g || !g.prize) return h('div', { class: 'scratch', 'data-bg': 'rays' }, 'Tidak ada kartu.');

  const prize = g.prize;
  const cat = GP.cat.create({ state: 'wow', cls: 'cat-scratch' });
  cat.dataset.base = 'wow'; cat.set('wow');

  const hint = h('div', { class: 'scratch-hint' }, 'Gosok kartu di sini!');
  const hand = h('div', { class: 'hand' }, '👆');
  const under = h('div', { class: 'under' },
    h('div', { class: 'under-ico' }, prize.emoji),
    h('div', { class: 'under-name' }, prize.nama));
  const cv = h('canvas', { class: 'foil' });
  const progress = h('div', { class: 'prog' }, h('i'));
  const card = h('div', { class: 'scard' }, under, cv, hint, hand);

  const el = h('div', { class: 'scratch', 'data-bg': 'rays' },
    GP.ui.header('🎟️ Kartu Gosok', () => GP.nav.back()),
    h('div', { class: 'scratch-body' }, h('div', { class: 'scratch-title' }, 'Gosok untuk membuka hadiah!'), card, progress, cat));

  let ctx, W = 0, H = 0, dpr = 1, drawing = false, last = null, revealed = false, started = false, sampleT = 0;

  function paintFoil() {
    const r = card.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(10, Math.round(r.width)); H = Math.max(10, Math.round(r.height));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    // dasar perak metalik
    const gr = ctx.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, '#9aa3b2'); gr.addColorStop(0.25, '#e9edf3'); gr.addColorStop(0.5, '#aab3c2');
    gr.addColorStop(0.75, '#eef1f6'); gr.addColorStop(1, '#8e97a8');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // goresan halus
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 260; i++) {
      ctx.strokeStyle = Math.random() < 0.5 ? '#fff' : '#6b7486';
      ctx.lineWidth = Math.random() * 1.4 + 0.2; ctx.beginPath();
      const x = Math.random() * W, y = Math.random() * H, l = 20 + Math.random() * 80, a = -0.5 + Math.random() * 0.3;
      ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // bintang timbul
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 14; i++) {
      const x = (i % 5) * (W / 4.4) + 30 + (i % 2) * 18, y = Math.floor(i / 5) * (H / 2.6) + 40;
      ctx.font = '700 ' + (22 + (i % 3) * 8) + 'px Fredoka, sans-serif'; ctx.fillText('★', x, y);
    }
  }

  function pos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  function scratchTo(a, b) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(34, Math.min(W, H) * 0.12);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    const sp = Math.hypot(b.x - a.x, b.y - a.y);
    GP.audio.play('scratch', sp);
    const r = cv.getBoundingClientRect();
    GP.fx.flakes(r.left + b.x, r.top + b.y, sp > 6 ? 3 : 1);
  }

  /* hitung persen area yang sudah terbuka (sampling piksel) */
  function cleared() {
    const stepPx = 12; let clear = 0, tot = 0;
    const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const sx = Math.max(1, Math.round(stepPx * dpr));
    for (let y = 0; y < cv.height; y += sx) for (let x = 0; x < cv.width; x += sx) { tot++; if (data[(y * cv.width + x) * 4 + 3] < 40) clear++; }
    return tot ? clear / tot : 0;
  }

  function maybeReveal(force) {
    if (revealed) return;
    const c = force ? 1 : cleared();
    progress.firstChild.style.width = Math.min(100, (c / 0.6) * 100) + '%';
    if (c >= 0.6) reveal();
  }

  function reveal() {
    if (revealed) return; revealed = true;
    card.classList.add('opened');
    cv.style.transition = 'opacity .5s'; cv.style.opacity = '0';
    hint.classList.add('hide'); hand.classList.add('hide');
    g.scratched = true; GP.store.save();
    setTimeout(() => GP.nav.go('prize', { id: g.id }, { replace: true }), 900);
    if (prize.zonk) { GP.audio.play('zonk'); cat.dataset.base = 'sad'; cat.set('sad'); }
    else { GP.audio.play('win'); cat.dataset.base = 'cheer'; cat.set('cheer'); GP.fx.confetti(null, null, 90, 1); GP.fx.stars(window.innerWidth / 2, window.innerHeight * 0.4, 16); }
  }

  function down(e) {
    if (revealed) return;
    drawing = true; last = pos(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    if (!started) { started = true; hint.classList.add('hide'); hand.classList.add('hide'); }
    scratchTo(last, { x: last.x + 0.1, y: last.y + 0.1 }); e.preventDefault();
  }
  function move(e) {
    if (!drawing || revealed) return;
    const cur = pos(e); scratchTo(last, cur); last = cur;
    const now = performance.now(); if (now - sampleT > 140) { sampleT = now; maybeReveal(); }
    e.preventDefault();
  }
  function up() { if (!drawing) return; drawing = false; maybeReveal(); }

  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.style.touchAction = 'none';

  /* tombol buka cepat untuk yang kesulitan menggosok */
  const skip = h('button', { type: 'button', class: 'skip', onclick: () => { GP.audio.play('tap'); started = true; maybeReveal(true); } }, 'Buka langsung');
  el.querySelector('.scratch-body').appendChild(skip);

  el.onShow = () => { paintFoil(); GP.audio.play('whoosh'); };
  window.addEventListener('resize', onResize);
  function onResize() { if (!revealed && el.isConnected && !started) paintFoil(); }
  el.onLeave = () => window.removeEventListener('resize', onResize);
  el.onBack = async () => { if (revealed) return true; return true; };
  return el;
};
