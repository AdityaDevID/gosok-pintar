/* Pilih materi sebelum main */
GP.screens.materi = () => {
  const d = GP.store.get();
  const list = h('div', { class: 'materi-list' });

  d.materi.forEach((m) => {
    const n = m.soal.length;
    const per = Math.min(m.jumlahSoal || 10, n);
    const st = GP.store.statsMateri(m.id);
    const card = h('button', { type: 'button', class: 'materi-card' + (n ? '' : ' off'), onclick: () => {
      GP.audio.play('pop');
      if (!n) { GP.ui.toast('Materi ini belum punya soal. Isi dulu di Setting ya.'); return; }
      GP.session.game = GP.engine.build(m);
      GP.nav.go('game');
    } },
      h('span', { class: 'm-ico' }, m.emoji || '📚'),
      h('span', { class: 'm-txt' },
        h('b', null, m.nama),
        h('small', null, n ? `${per} soal · ${m.waktu ? '⏱ ' + m.waktu + ' dtk' : 'tanpa batas waktu'} · lulus ≥ ${m.minPersen}%` : 'Belum ada soal')),
      st.total ? h('span', { class: 'm-best' }, '🏆 ' + st.best + '%') : h('span', { class: 'm-go' }, '▶'));
    list.appendChild(card);
  });
  if (!d.materi.length) list.appendChild(h('div', { class: 'empty card' }, 'Belum ada materi. Tambahkan di Setting 🔒'));

  const cat = GP.cat.create({ state: 'think', cls: 'cat-side' });

  return h('div', { class: 'materi', 'data-bg': 'deep' },
    GP.ui.header('📖 Pilih Materi'),
    h('div', { class: 'materi-body' }, list),
    cat,
    h('div', { class: 'foot' }, GP.ui.btn('← Kembali', 'btn-blue', () => GP.nav.back())));
};
