/* Statistik: keseluruhan + per materi */
GP.screens.stats = () => {
  const d = GP.store.get();
  let tab = 'all';
  const tabs = h('div', { class: 'tabs scroll' });
  const body = h('div', { class: 'stats-body' });

  const COLORS = ['#3b7bff', '#7ed957', '#ffb400', '#ff6b9d', '#b57bff', '#2fd1c5'];

  function chart(games) {
    const last = games.slice(-10);
    const wrap = h('div', { class: 'chart' });
    if (!last.length) { wrap.appendChild(h('div', { class: 'empty' }, 'Belum ada data')); return wrap; }
    const bars = h('div', { class: 'bars' });
    last.forEach((g, i) => {
      const mi = Math.max(0, d.materi.findIndex((m) => m.id === g.materiId));
      bars.appendChild(h('div', { class: 'bar-col', title: g.materiNama + ' ' + g.persen + '%' },
        h('span', { class: 'bar-val' }, g.persen),
        h('div', { class: 'bar-rect', style: { height: Math.max(4, g.persen) + '%', background: COLORS[mi % COLORS.length], animationDelay: (i * 0.05) + 's' } })));
    });
    wrap.appendChild(bars);
    wrap.appendChild(h('div', { class: 'chart-cap' }, 'Nilai ' + last.length + ' game terakhir (%)'));
    return wrap;
  }

  function box(label, val) { return h('div', { class: 'sbox' }, h('small', null, label), h('b', null, val)); }

  function render() {
    tabs.innerHTML = '';
    const items = [{ id: 'all', nama: 'Keseluruhan' }].concat(d.materi.map((m) => ({ id: m.id, nama: m.nama })));
    items.forEach((t) => tabs.appendChild(h('button', { type: 'button', class: 'tab' + (tab === t.id ? ' on' : ''), onclick: () => { GP.audio.play('tap'); tab = t.id; render(); } }, t.nama)));

    body.innerHTML = '';
    const games = (tab === 'all' ? d.games : d.games.filter((g) => g.materiId === tab)).slice().sort((a, b) => a.ts - b.ts);
    const s = GP.store.summarize(games);
    const tip = tab === 'all' ? GP.store.prizeCount() : games.filter((g) => g.prize && g.scratched && !g.prize.zonk).length;

    body.appendChild(h('div', { class: 'sgrid' },
      box('Total Game', s.total), box('Rata-rata', s.total ? s.avg + '%' : '–'),
      box('Tertinggi', s.total ? s.best + '%' : '–'), box('Lulus', s.lulus + '/' + s.total),
      box('Soal Benar', s.benar), box('Soal Salah', s.salah),
      box('Hadiah Didapat', tip), box('Gosok Tersisa', (tab === 'all' ? GP.store.pendingScratch() : GP.store.pendingScratch().filter((g) => g.materiId === tab)).length)));
    body.appendChild(chart(games));

    if (tab === 'all' && d.materi.length) {
      const per = h('div', { class: 'per' }, h('div', { class: 'per-title' }, 'Per Materi'));
      d.materi.forEach((m, i) => {
        const ms = GP.store.statsMateri(m.id);
        per.appendChild(h('div', { class: 'per-row' },
          h('span', { class: 'per-n' }, (m.emoji || '') + ' ' + m.nama),
          h('div', { class: 'per-bar' }, h('i', { style: { width: ms.avg + '%', background: COLORS[i % COLORS.length] } })),
          h('span', { class: 'per-v' }, ms.total ? ms.avg + '%' : '–'),
          h('small', null, ms.total + ' game')));
      });
      body.appendChild(per);
    }
  }
  render();

  return h('div', { class: 'stats', 'data-bg': 'deep' },
    GP.ui.header('🏆 Statistik'),
    tabs,
    h('div', { class: 'page-body' }, body),
    h('div', { class: 'foot' }, GP.ui.btn('← Kembali', 'btn-blue', () => GP.nav.back())));
};
