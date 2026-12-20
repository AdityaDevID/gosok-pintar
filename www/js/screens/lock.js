/* Kunci Setting: minta password; ada alur lupa password via pertanyaan pemulihan */
GP.screens.lock = () => {
  const cat = GP.cat.create({ state: 'think', cls: 'cat-lock' });
  const pass = h('input', { type: 'password', placeholder: 'Masukkan password', autocomplete: 'current-password', maxlength: 40 });
  const err = h('div', { class: 'form-err' });

  const submit = async () => {
    err.textContent = '';
    const left = GP.auth.lockLeft();
    if (left > 0) { err.textContent = `Terlalu banyak salah. Tunggu ${left} detik.`; return; }
    if (!pass.value) return;
    btn.disabled = true;
    const ok = await GP.auth.verify(pass.value);
    btn.disabled = false;
    if (ok) {
      GP.session.unlocked = true; GP.audio.play('coin');
      GP.nav.go('settings', {}, { replace: true });
    } else {
      GP.audio.play('wrong'); cat.set('sad', 'think', 1500);
      const l = GP.auth.lockLeft();
      err.textContent = l > 0 ? `Password salah. Tunggu ${l} detik.` : 'Password salah.';
      pass.value = ''; pass.focus();
      const c = pass.closest('.card'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
    }
  };
  const btn = GP.ui.btn('Masuk', 'btn-yellow btn-lg', submit);
  pass.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  const forgot = h('button', { type: 'button', class: 'link', onclick: () => recover() }, 'Lupa Password?');

  function recover() {
    GP.audio.play('tap');
    const ans = h('input', { type: 'text', placeholder: 'Jawabanmu', autocomplete: 'off', maxlength: 60 });
    const e1 = h('div', { class: 'form-err' });
    const n1 = h('input', { type: 'password', placeholder: 'Password baru (min. 4)', maxlength: 40 });
    const n2 = h('input', { type: 'password', placeholder: 'Ulangi password baru', maxlength: 40 });
    const step2 = h('div', { class: 'hide' }, h('label', null, 'Buat password baru'), n1, n2);
    let verified = false;
    GP.ui.modal({
      title: 'Lupa Password',
      body: h('div', null, h('p', { class: 'modal-text' }, 'Jawab pertanyaan pemulihan:'), h('div', { class: 'rec-q' }, GP.auth.question()), ans, step2, e1),
      buttons: [
        { label: 'Batal', cls: 'btn-white' },
        { label: 'Lanjut', cls: 'btn-yellow', onClick: async () => {
          e1.textContent = '';
          if (!verified) {
            const left = GP.auth.lockLeft();
            if (left > 0) { e1.textContent = `Tunggu ${left} detik.`; return false; }
            if (!(await GP.auth.verifyAnswer(ans.value))) { e1.textContent = GP.auth.lockLeft() > 0 ? `Salah. Tunggu ${GP.auth.lockLeft()} detik.` : 'Jawaban salah.'; GP.audio.play('wrong'); return false; }
            verified = true; ans.disabled = true; step2.classList.remove('hide'); GP.audio.play('correct'); return false;
          }
          if (n1.value.length < 4) { e1.textContent = 'Password minimal 4 karakter.'; return false; }
          if (n1.value !== n2.value) { e1.textContent = 'Ulangi password belum sama.'; return false; }
          await GP.auth.setPassword(n1.value);
          GP.ui.toast('Password berhasil diganti ✔'); GP.audio.play('win');
        } },
      ],
    });
  }

  const el = h('div', { class: 'lock', 'data-bg': 'deep' },
    GP.ui.header('⚙ Setting'),
    h('div', { class: 'lock-body' },
      h('div', { class: 'card lock-card' },
        h('div', { class: 'lock-ico' }, '🔒'),
        h('h2', null, 'Masukkan Password'), pass, err, btn, forgot),
      cat));
  el.onShow = () => setTimeout(() => pass.focus(), 250);
  return el;
};
