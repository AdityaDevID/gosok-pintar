/* Layar hadiah */
GP.screens.prize = (p) => {
  const g = GP.store.gameById(p.id);
  const prize = g && g.prize;
  if (!prize) return h('div', { class: 'prize', 'data-bg': 'warm' }, 'Hadiah tidak ditemukan.');

  const zonk = !!prize.zonk;
  const cat = GP.cat.create({ state: zonk ? 'sad' : 'cheer', cls: 'cat-prize' });
  cat.dataset.base = zonk ? 'sad' : 'cheer';

  const el = h('div', { class: 'prize', 'data-bg': zonk ? 'deep' : 'warm' },
    h('div', { class: 'prize-card' },
      cat,
      h('div', { class: 'ribbon ' + (zonk ? 'blue' : 'orange') }, zonk ? 'Yah...' : 'Selamat!'),
      h('div', { class: 'prize-ico' + (zonk ? ' sad' : '') }, prize.emoji),
      h('div', { class: 'prize-txt' }, zonk ? 'Kali ini belum beruntung' : 'Kamu mendapatkan'),
      h('div', { class: 'prize-name' }, zonk ? 'Coba lagi ya! 💪' : prize.nama + '!'),
      h('div', { class: 'res-actions' },
        zonk ? GP.ui.btn('Main Lagi ▶', 'btn-yellow btn-lg', () => GP.nav.go('materi', {}, { replace: true })) : null,
        GP.ui.btn('Kembali ke Menu', 'btn-blue', () => GP.nav.go('home', {}, { root: true })))));

  el.onShow = () => {
    if (zonk) { GP.audio.play('zonk'); return; }
    GP.audio.play('fanfare'); GP.fx.confetti(null, null, 140, 1.2); GP.fx.rain(2600);
    setTimeout(() => GP.fx.stars(window.innerWidth / 2, window.innerHeight * 0.35, 20), 500);
  };
  el.onBack = () => { GP.nav.go('home', {}, { root: true }); return false; };
  return el;
};
