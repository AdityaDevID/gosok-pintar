/* Layar hasil game */
GP.screens.result = (p) => {
  const g = GP.store.gameById(p.id);
  if (!g) return h('div', { class: 'result', 'data-bg': 'rays' }, 'Data game tidak ditemukan.');

  const lulus = g.lulus;
  const cat = GP.cat.create({ state: lulus ? 'cheer' : 'sad', cls: 'cat-result' });
  cat.dataset.base = lulus ? 'cheer' : 'sad';

  const ribbon = h('div', { class: 'ribbon ' + (lulus ? 'green' : 'orange') }, lulus ? 'Lulus!' : 'Belum Lulus');
  const skor = h('div', { class: 'skor' },
    h('small', null, 'Skor Kamu'),
    h('div', { class: 'skor-num ' + (lulus ? 'ok' : 'no') }, g.persen + '%'),
    h('div', { class: 'skor-det' }, 'Benar: ', h('b', null, g.benar), ' | Salah: ', h('b', null, g.salah)),
    h('div', { class: 'skor-mat' }, (g.emoji || '') + ' ' + g.materiNama));

  const actions = h('div', { class: 'res-actions' });
  if (lulus && g.prize && !g.scratched) {
    actions.appendChild(GP.ui.btn('🎟️ Dapat 1 Kesempatan Gosok!', 'btn-yellow btn-lg pulse', () => GP.nav.go('scratch', { id: g.id })));
  } else if (lulus && g.prize && g.scratched) {
    actions.appendChild(h('div', { class: 'note' }, 'Kesempatan gosok sudah dipakai ✔'));
  } else if (lulus) {
    actions.appendChild(h('div', { class: 'note' }, 'Lulus! Tapi belum ada hadiah yang diatur di Setting.'));
  } else {
    actions.appendChild(h('div', { class: 'note' }, `Butuh minimal ${GP.store.materiById(g.materiId) ? GP.store.materiById(g.materiId).minPersen : 70}% untuk dapat kesempatan gosok. Semangat, coba lagi ya! 💪`));
  }
  actions.appendChild(GP.ui.btn('Lihat Detail', 'btn-blue', () => {
    GP.ui.modal({ title: 'Detail Jawaban', wide: true, body: GP.ui.answerList(g), buttons: [{ label: 'Tutup', cls: 'btn-yellow' }] });
  }));
  actions.appendChild(GP.ui.btn('🏠 Kembali ke Menu', 'btn-blue', () => GP.nav.go('home', {}, { root: true })));

  const el = h('div', { class: 'result', 'data-bg': 'rays' },
    h('div', { class: 'res-card' }, cat, ribbon, skor, actions));

  el.onShow = () => {
    if (lulus) { GP.audio.play('win'); GP.fx.confetti(null, null, 110, 1.1); GP.fx.rain(1800); }
    else { GP.audio.play('zonk'); }
  };
  return el;
};
