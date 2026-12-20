/* Halaman awal */
GP.screens.home = () => {
  GP.session.unlocked = false;
  const st = GP.store.statsAll();
  const pending = GP.store.pendingScratch().length;

  const cat = GP.cat.create({ state: 'wave', cls: 'cat-home' });
  cat.dataset.base = 'wave';

  const logo = GP.logo.el('logo-home');
  const tag = h('div', { class: 'tagline' }, 'Main Kuis, Gosok Hadiahnya!');

  const play = GP.ui.btn(h('span', null, 'MAIN ', h('i', { class: 'tri' }, '▶')), 'btn-yellow btn-xl', () => GP.nav.go('materi'));
  const hist = GP.ui.btn(h('span', null, 'RIWAYAT', pending ? h('b', { class: 'badge' }, '🎟️ ' + pending) : null), 'btn-blue btn-lg', () => GP.nav.go('history'));
  const stat = GP.ui.btn('STATISTIK', 'btn-blue btn-lg', () => GP.nav.go('stats'));
  const sett = GP.ui.btn(h('span', null, '⚙ SETTING ', h('i', { class: 'lock' }, '🔒')), 'btn-blue btn-lg', () => GP.nav.go('lock'));

  const chips = h('div', { class: 'chips' },
    h('span', { class: 'chip' }, '⭐ Rata-rata ' + (st.total ? st.avg : '–')),
    h('span', { class: 'chip' + (pending ? ' glow' : '') }, '🎟️ ' + pending + ' kesempatan gosok'));

  const el = h('div', { class: 'home', 'data-bg': 'sky' },
    h('div', { class: 'home-art' }, cat, h('div', { class: 'home-brand' }, logo, tag)),
    h('div', { class: 'home-menu' }, play, hist, stat, sett, chips));

  el.onShow = () => { GP.audio.play('whoosh'); };
  return el;
};
