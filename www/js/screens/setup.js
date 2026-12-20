/* Layar pertama kali: buat password + pertanyaan pemulihan */
GP.screens.setup = () => {
  const QS = ['Siapa nama hewan peliharaan pertamamu?', 'Apa nama panggilan masa kecilmu?', 'Di kota mana ibumu lahir?',
    'Apa makanan favoritmu?', 'Apa nama sekolah dasarmu?', 'Tulis pertanyaan sendiri…'];

  const cat = GP.cat.create({ state: 'wave', cls: 'cat-setup' });
  const pass = h('input', { type: 'password', placeholder: 'Password (min. 4 karakter)', autocomplete: 'new-password', maxlength: 40 });
  const pass2 = h('input', { type: 'password', placeholder: 'Ulangi password', autocomplete: 'new-password', maxlength: 40 });
  const sel = h('select', null, QS.map((q) => h('option', { value: q }, q)));
  const custom = h('input', { type: 'text', placeholder: 'Tulis pertanyaanmu', maxlength: 80, class: 'hide' });
  const ans = h('input', { type: 'text', placeholder: 'Jawaban pemulihan', maxlength: 60, autocomplete: 'off' });
  const err = h('div', { class: 'form-err' });

  sel.addEventListener('change', () => custom.classList.toggle('hide', sel.value !== QS[QS.length - 1]));

  const submit = async () => {
    err.textContent = '';
    const q = sel.value === QS[QS.length - 1] ? custom.value.trim() : sel.value;
    if (pass.value.length < 4) return fail('Password minimal 4 karakter.');
    if (pass.value !== pass2.value) return fail('Ulangi password belum sama.');
    if (!q) return fail('Pertanyaan pemulihan belum diisi.');
    if (ans.value.trim().length < 2) return fail('Jawaban pemulihan belum diisi.');
    saveBtn.disabled = true;
    await GP.auth.create(pass.value, q, ans.value);
    GP.audio.play('win');
    GP.nav.go('home', {}, { root: true });
  };
  const fail = (m) => { err.textContent = m; cat.set('sad', 'wave', 1600); GP.audio.play('wrong'); };
  const saveBtn = GP.ui.btn('Simpan & Mulai ▶', 'btn-yellow btn-lg', submit);

  const card = h('div', { class: 'card setup-card' },
    h('h2', null, 'Selamat Datang! 🎉'),
    h('p', { class: 'muted' }, 'Buat password untuk mengunci Setting (soal & hadiah). Password hanya dibuat sekali, jangan sampai lupa ya!'),
    h('label', null, 'Password'), pass, pass2,
    h('label', null, 'Pertanyaan pemulihan (kalau lupa password)'), sel, custom, ans,
    err, saveBtn);

  [pass, pass2, ans, custom].forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); }));

  const el = h('div', { class: 'setup', 'data-bg': 'sky' },
    h('div', { class: 'setup-top' }, GP.logo.el('logo-sm'), cat),
    card);
  return el;
};
