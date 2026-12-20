/* Riwayat game */
GP.screens.history = () => {
  const list = h('div', { class: 'hist-list' });
  const games = GP.store.gamesDesc();

  const render = () => {
    list.innerHTML = '';
    const gs = GP.store.gamesDesc();
    if (!gs.length) {
      list.appendChild(h('div', { class: 'empty card' }, h('div', { class: 'big' }, '📜'), 'Belum ada riwayat. Yuk main dulu!'));
      return;
    }
    gs.forEach((g) => {
      const pending = g.lulus && g.prize && !g.scratched;
      const prizeTxt = !g.lulus ? 'Belum lulus' : !g.prize ? 'Lulus' : pending ? '🎟️ Belum digosok' : (g.prize.zonk ? g.prize.emoji + ' Zonk' : g.prize.emoji + ' ' + g.prize.nama);
      list.appendChild(h('button', { type: 'button', class: 'hist-item' + (pending ? ' pend' : ''), onclick: () => {
        GP.audio.play('pop');
        const buttons = [{ label: 'Tutup', cls: 'btn-white' }];
        if (pending) buttons.unshift({ label: '🎟️ Gosok Sekarang', cls: 'btn-yellow', onClick: (close) => { close(); GP.nav.go('scratch', { id: g.id }); return false; } });
        GP.ui.modal({
          title: `${g.emoji || ''} ${g.materiNama} · ${g.persen}%`, wide: true,
          body: h('div', null, h('div', { class: 'modal-sub' }, GP.ui.fmtDate(g.ts) + ' — ' + prizeTxt), GP.ui.answerList(g)),
          buttons,
        });
      } },
        h('span', { class: 'hi-ico' }, g.emoji || '📚'),
        h('span', { class: 'hi-txt' }, h('b', null, g.materiNama), h('small', null, GP.ui.fmtDate(g.ts)), h('small', { class: 'hi-prize' }, prizeTxt)),
        h('span', { class: 'hi-score ' + (g.lulus ? 'ok' : 'no') }, g.persen + '%', h('small', null, g.benar + '/' + g.total))));
    });
  };
  render();

  const cat = GP.cat.create({ state: 'idle', cls: 'cat-side' });
  return h('div', { class: 'history', 'data-bg': 'deep' },
    GP.ui.header('📜 Riwayat'),
    h('div', { class: 'page-body' }, list),
    cat,
    h('div', { class: 'foot' }, GP.ui.btn('← Kembali', 'btn-blue', () => GP.nav.back())));
};
