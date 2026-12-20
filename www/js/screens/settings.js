/* Setting (dikunci password): materi, hadiah, suara, keamanan, data */
GP.screens.settings = () => {
  if (!GP.session.unlocked) return GP.screens.lock();
  const d = GP.store.get();
  let sec = 'materi';

  const SECS = [
    ['materi', '📚', 'Materi'], ['hadiah', '🎁', 'Hadiah'], ['suara', '🔊', 'Suara'],
    ['keamanan', '🔒', 'Keamanan'], ['data', '🗂️', 'Data'],
  ];
  const nav = h('div', { class: 'set-nav' });
  const body = h('div', { class: 'set-body' });

  const field = (label, input, hint) => h('div', { class: 'fld' }, h('label', null, label), input, hint ? h('small', null, hint) : null);
  const num = (val, min, max, on) => h('input', { type: 'number', inputmode: 'numeric', min, max, value: val, onchange: (e) => {
    let v = parseInt(e.target.value, 10); if (isNaN(v)) v = min; v = Math.max(min, Math.min(max, v)); e.target.value = v; on(v);
  } });

  /* ================= MATERI ================= */
  function viewMateri() {
    const box = h('div', null);
    box.appendChild(h('div', { class: 'set-head' }, h('h3', null, 'Daftar Materi'),
      GP.ui.btn('＋ Tambah', 'btn-yellow btn-sm', () => { const m = GP.store.addMateri({ nama: 'Materi ' + (d.materi.length + 1) }); editMateri(m); })));
    box.appendChild(h('p', { class: 'muted' }, 'Setiap materi punya link soal sendiri (format JSON) serta aturan mainnya.'));
    if (!d.materi.length) box.appendChild(h('div', { class: 'empty card' }, 'Belum ada materi.'));
    d.materi.forEach((m) => {
      box.appendChild(h('div', { class: 'srow' },
        h('span', { class: 'srow-ico' }, m.emoji || '📚'),
        h('span', { class: 'srow-txt' }, h('b', null, m.nama),
          h('small', null, `${m.soal.length} soal · ${m.jumlahSoal}/game · ${m.waktu ? m.waktu + ' dtk' : 'tanpa waktu'} · lulus ${m.minPersen}% · ` + (m.sumber === 'link' ? 'dari link' : m.sumber === 'contoh' ? 'contoh' : m.sumber === 'tempel' ? 'tempel' : 'kosong'))),
        GP.ui.btn('Edit', 'btn-blue btn-sm', () => editMateri(m))));
    });
    return box;
  }

  function editMateri(m) {
    const draft = JSON.parse(JSON.stringify(m));
    let pending = null; // hasil parse yang belum disimpan
    const status = h('div', { class: 'status' }, m.soal.length ? `${m.soal.length} soal tersimpan (${m.sumber}).` : 'Belum ada soal.');
    const setStatus = (t, cls) => { status.textContent = t; status.className = 'status ' + (cls || ''); };

    const nama = h('input', { type: 'text', value: draft.nama, maxlength: 30, oninput: (e) => { draft.nama = e.target.value; } });
    const emoji = h('input', { type: 'text', value: draft.emoji, maxlength: 4, class: 'emo', oninput: (e) => { draft.emoji = e.target.value; } });
    const url = h('input', { type: 'url', placeholder: 'https://drive.google.com/… atau link GitHub', value: draft.url, oninput: (e) => { draft.url = e.target.value.trim(); } });
    const paste = h('textarea', { rows: 5, placeholder: 'Atau tempel isi JSON soal di sini…' });

    const applyParsed = (res, sumber) => {
      pending = { soal: res.soal, sumber };
      let t = `✔ ${res.soal.length} soal valid`;
      if (res.skipped) t += `, ${res.skipped} dilewati (${res.errors.slice(0, 2).join('; ')}${res.errors.length > 2 ? '…' : ''})`;
      if (res.materi && (!draft.nama || /^Materi \d+$/.test(draft.nama))) { draft.nama = res.materi; nama.value = res.materi; }
      setStatus(t + '. Tekan Simpan.', res.skipped ? 'warn' : 'ok');
    };

    const fetchBtn = GP.ui.btn('⬇ Ambil / Perbarui Soal', 'btn-blue btn-sm', async () => {
      if (!draft.url) { setStatus('Isi link soal dulu.', 'bad'); return; }
      setStatus('Mengambil soal…', '');
      try { applyParsed(await GP.source.load(draft.url, draft.nama.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'q'), 'link'); }
      catch (e) { setStatus('✖ ' + e.message, 'bad'); }
    });
    const pasteBtn = GP.ui.btn('✔ Pakai JSON Tempelan', 'btn-white btn-sm', () => {
      try { applyParsed(GP.source.parse(paste.value, draft.nama.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'q'), 'tempel'); }
      catch (e) { setStatus('✖ ' + e.message, 'bad'); }
    });
    const exBtn = h('button', { type: 'button', class: 'link', onclick: () => GP.ui.modal({ title: 'Contoh Format JSON', wide: true, body: h('pre', { class: 'code' }, GP.source.EXAMPLE), buttons: [{ label: 'Tutup', cls: 'btn-yellow' }] }) }, 'Lihat contoh format JSON');

    const body = h('div', { class: 'form' },
      h('div', { class: 'row2' }, field('Nama pelajaran', nama), field('Ikon', emoji)),
      field('Link soal (Google Drive / GitHub / URL)', url, 'Google Drive: bagikan sebagai "Siapa saja yang memiliki link".'),
      h('div', { class: 'row2 btns' }, fetchBtn, exBtn), paste, h('div', { class: 'row2 btns' }, pasteBtn), status,
      h('div', { class: 'sep' }, 'Aturan main materi ini'),
      h('div', { class: 'row3' },
        field('Soal per game', num(draft.jumlahSoal, 1, 100, (v) => { draft.jumlahSoal = v; }), 'Diambil acak dari bank soal'),
        field('Waktu per soal (detik)', num(draft.waktu, 0, 600, (v) => { draft.waktu = v; }), '0 = tanpa batas'),
        field('Minimal benar (%)', num(draft.minPersen, 0, 100, (v) => { draft.minPersen = v; }), 'Untuk dapat gosok')));

    GP.ui.modal({
      title: 'Edit Materi', wide: true, body,
      buttons: [
        { label: '🗑 Hapus', cls: 'btn-red', onClick: async (close) => {
          if (await GP.ui.confirm(`Hapus materi "${m.nama}" beserta soalnya? Riwayat tetap tersimpan.`, { danger: true, ok: 'Hapus' })) { GP.store.removeMateri(m.id); show(); close(); } return false; } },
        { label: 'Batal', cls: 'btn-white' },
        { label: 'Simpan', cls: 'btn-yellow', onClick: () => {
          if (!draft.nama.trim()) { setStatus('Nama pelajaran tidak boleh kosong.', 'bad'); return false; }
          Object.assign(m, { nama: draft.nama.trim(), emoji: draft.emoji || '📚', url: draft.url, jumlahSoal: draft.jumlahSoal, waktu: draft.waktu, minPersen: draft.minPersen });
          if (pending) { m.soal = pending.soal; m.sumber = pending.sumber; m.updated = Date.now(); }
          GP.store.save(); GP.ui.toast('Materi disimpan ✔'); show();
        } },
      ],
    });
  }

  /* ================= HADIAH ================= */
  function viewHadiah() {
    const box = h('div', null);
    const odds = GP.engine.odds(d.hadiah);
    box.appendChild(h('div', { class: 'set-head' }, h('h3', null, 'Hadiah & Peluang'),
      GP.ui.btn('＋ Tambah', 'btn-yellow btn-sm', () => { const x = GP.store.addHadiah({}); editHadiah(x); })));
    box.appendChild(h('p', { class: 'muted' }, 'Peluang dihitung dari bobot. Makin besar bobot, makin sering keluar. Stok kosong = tak terbatas.'));

    const total = d.hadiah.filter((x) => x.aktif !== false && x.bobot > 0 && (x.stok == null || x.stok > 0)).reduce((a, x) => a + x.bobot, 0);
    const pv = h('div', { class: 'odds' });
    d.hadiah.forEach((x) => { if (odds[x.id] > 0) pv.appendChild(h('i', { title: x.nama, style: { width: odds[x.id] + '%', background: x.zonk ? '#9aa3b2' : ['#ffb400', '#3b7bff', '#7ed957', '#ff6b9d', '#b57bff'][d.hadiah.indexOf(x) % 5] } }, x.emoji)); });
    box.appendChild(pv);
    if (!total) box.appendChild(h('div', { class: 'status bad' }, 'Belum ada hadiah aktif — tidak ada kesempatan gosok yang bisa diberikan.'));

    d.hadiah.forEach((x) => {
      const off = x.aktif === false || (x.stok != null && x.stok <= 0);
      box.appendChild(h('div', { class: 'srow' + (off ? ' off' : '') },
        h('span', { class: 'srow-ico' }, x.emoji),
        h('span', { class: 'srow-txt' }, h('b', null, x.nama + (x.zonk ? ' (zonk)' : '')),
          h('small', null, `Bobot ${x.bobot} · peluang ${odds[x.id] ? odds[x.id].toFixed(1) : 0}% · stok ${x.stok == null ? '∞' : x.stok}` + (x.aktif === false ? ' · nonaktif' : ''))),
        GP.ui.btn('Edit', 'btn-blue btn-sm', () => editHadiah(x))));
    });
    return box;
  }

  function editHadiah(x) {
    const dr = JSON.parse(JSON.stringify(x));
    const stok = h('input', { type: 'number', inputmode: 'numeric', min: 0, placeholder: 'kosong = tak terbatas', value: dr.stok == null ? '' : dr.stok, oninput: (e) => { const v = e.target.value.trim(); dr.stok = v === '' ? null : Math.max(0, parseInt(v, 10) || 0); } });
    const body = h('div', { class: 'form' },
      h('div', { class: 'row2' },
        field('Nama hadiah', h('input', { type: 'text', value: dr.nama, maxlength: 40, oninput: (e) => { dr.nama = e.target.value; } })),
        field('Ikon', h('input', { type: 'text', value: dr.emoji, maxlength: 4, class: 'emo', oninput: (e) => { dr.emoji = e.target.value; } }))),
      h('div', { class: 'row2' },
        field('Bobot peluang', num(dr.bobot, 0, 10000, (v) => { dr.bobot = v; }), 'Angka relatif, bukan persen'),
        field('Stok', stok, 'Berkurang tiap kali keluar')),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: dr.zonk, onchange: (e) => { dr.zonk = e.target.checked; } }), ' Ini hadiah "Zonk / Coba Lagi"'),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: dr.aktif !== false, onchange: (e) => { dr.aktif = e.target.checked; } }), ' Aktif'));
    GP.ui.modal({
      title: 'Edit Hadiah', body,
      buttons: [
        { label: '🗑 Hapus', cls: 'btn-red', onClick: async (close) => { if (await GP.ui.confirm(`Hapus hadiah "${x.nama}"?`, { danger: true, ok: 'Hapus' })) { GP.store.removeHadiah(x.id); show(); close(); } return false; } },
        { label: 'Batal', cls: 'btn-white' },
        { label: 'Simpan', cls: 'btn-yellow', onClick: () => { if (!dr.nama.trim()) { GP.ui.toast('Nama hadiah kosong'); return false; } Object.assign(x, dr, { nama: dr.nama.trim(), emoji: dr.emoji || '🎁' }); GP.store.save(); show(); } },
      ],
    });
  }

  /* ================= SUARA ================= */
  function viewSuara() {
    const s = d.settings;
    const sw = (label, key, after) => h('label', { class: 'switch' }, h('span', null, label),
      h('input', { type: 'checkbox', checked: s[key], onchange: (e) => { s[key] = e.target.checked; GP.store.save(); after && after(); } }), h('i'));
    const vol = (label, key) => field(label, h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s[key], oninput: (e) => { s[key] = parseFloat(e.target.value); GP.store.save(); GP.audio.applyMusic(); }, onchange: () => GP.audio.play('coin') }));
    return h('div', { class: 'form' }, h('h3', null, 'Suara & Karakter'),
      sw('Suara efek', 'sfx', () => GP.audio.play('coin')), vol('Volume efek', 'sfxVol'),
      sw('Musik latar', 'music', () => GP.audio.applyMusic()), vol('Volume musik', 'musicVol'),
      h('div', { class: 'sep' }, 'Karakter'),
      h('div', { class: 'char-pick' }, GP.cat.create({ state: 'wave', cls: 'cat-mini' }), h('div', null, h('b', null, 'Mochi si kucing'), h('small', null, 'Ketuk Mochi untuk mendengar meong! Karakter lain akan hadir di versi berikutnya.'))));
  }

  /* ================= KEAMANAN ================= */
  function viewKeamanan() {
    const p0 = h('input', { type: 'password', placeholder: 'Password lama' });
    const p1 = h('input', { type: 'password', placeholder: 'Password baru (min. 4)' });
    const p2 = h('input', { type: 'password', placeholder: 'Ulangi password baru' });
    const e1 = h('div', { class: 'form-err' });
    const q = h('input', { type: 'text', value: d.auth.q, maxlength: 80 });
    const a = h('input', { type: 'text', placeholder: 'Jawaban baru', maxlength: 60, autocomplete: 'off' });
    const pw0 = h('input', { type: 'password', placeholder: 'Password (untuk konfirmasi)' });
    const e2 = h('div', { class: 'form-err' });
    return h('div', { class: 'form' }, h('h3', null, 'Ganti Password'), p0, p1, p2, e1,
      GP.ui.btn('Simpan Password', 'btn-yellow btn-sm', async () => {
        e1.textContent = ''; e1.className = 'form-err';
        if (!(await GP.auth.verify(p0.value))) { e1.textContent = 'Password lama salah.'; return; }
        if (p1.value.length < 4) { e1.textContent = 'Password baru minimal 4 karakter.'; return; }
        if (p1.value !== p2.value) { e1.textContent = 'Ulangi password belum sama.'; return; }
        await GP.auth.setPassword(p1.value); p0.value = p1.value = p2.value = ''; e1.textContent = 'Password diganti ✔'; e1.className = 'form-err ok'; GP.audio.play('win');
      }),
      h('div', { class: 'sep' }, 'Pertanyaan Pemulihan'), field('Pertanyaan', q), a, pw0, e2,
      GP.ui.btn('Simpan Pertanyaan', 'btn-yellow btn-sm', async () => {
        e2.textContent = ''; e2.className = 'form-err';
        if (!(await GP.auth.verify(pw0.value))) { e2.textContent = 'Password salah.'; return; }
        if (!q.value.trim() || a.value.trim().length < 2) { e2.textContent = 'Pertanyaan dan jawaban wajib diisi.'; return; }
        await GP.auth.setQuestion(q.value, a.value); a.value = pw0.value = ''; e2.textContent = 'Tersimpan ✔'; e2.className = 'form-err ok'; GP.audio.play('win');
      }));
  }

  /* ================= DATA ================= */
  function viewData() {
    return h('div', { class: 'form' }, h('h3', null, 'Data'),
      h('p', { class: 'muted' }, `${d.games.length} game tersimpan di riwayat.`),
      GP.ui.btn('Reset Riwayat & Statistik', 'btn-red', async () => {
        if (await GP.ui.confirm('Hapus semua riwayat dan statistik? Soal, hadiah, dan password tidak ikut terhapus.', { danger: true, ok: 'Hapus' })) { d.games = []; GP.store.save(); GP.ui.toast('Riwayat dihapus'); show(); }
      }),
      h('div', { class: 'sep' }, 'Kembalikan soal contoh'),
      h('p', { class: 'muted' }, 'Menambahkan kembali materi contoh (PKN, IPA, dll) yang sudah terhapus.'),
      GP.ui.btn('Tambah Materi Contoh', 'btn-blue', () => {
        const seed = GP.seed.create(); let n = 0;
        seed.materi.forEach((m) => { if (!d.materi.some((x) => x.id === m.id)) { d.materi.push(m); n++; } });
        GP.store.save(); GP.ui.toast(n ? n + ' materi ditambahkan' : 'Semua materi contoh sudah ada'); show();
      }),
      h('div', { class: 'sep' }, 'Tentang'),
      h('p', { class: 'muted' }, 'Gosok Pintar v' + GP.VERSION + ' · dibuat dengan ❤ untuk adik.'));
  }

  const VIEWS = { materi: viewMateri, hadiah: viewHadiah, suara: viewSuara, keamanan: viewKeamanan, data: viewData };

  function show() {
    nav.innerHTML = '';
    SECS.forEach(([k, ico, label]) => nav.appendChild(h('button', { type: 'button', class: 'set-tab' + (sec === k ? ' on' : ''), onclick: () => { GP.audio.play('tap'); sec = k; show(); } },
      h('span', null, ico), h('b', null, label))));
    body.innerHTML = ''; body.appendChild(VIEWS[sec]());
    body.scrollTop = 0;
  }
  show();

  const cat = GP.cat.create({ state: 'idle', cls: 'cat-set' });
  const el = h('div', { class: 'settings', 'data-bg': 'deep' },
    GP.ui.header('⚙ Setting', () => GP.nav.go('home', {}, { root: true })),
    h('div', { class: 'set-wrap' }, nav, h('div', { class: 'set-main' }, body, cat)));
  el.onBack = () => { GP.nav.go('home', {}, { root: true }); return false; };
  return el;
};
