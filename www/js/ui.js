/* Helper UI kecil: pembuat elemen, modal, toast, tombol */
window.GP = window.GP || {};
GP.screens = GP.screens || {};
GP.VERSION = '1.0.0';

GP.h = function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const k of Object.keys(attrs)) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  const add = (kid) => {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(add);
    else el.appendChild(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  };
  kids.forEach(add);
  return el;
};
const h = GP.h;

GP.ui = (() => {
  const layer = () => document.getElementById('layer');

  function btn(label, cls, onclick, extra) {
    return h('button', Object.assign({ class: 'btn ' + (cls || 'btn-blue'), type: 'button', onclick: (e) => {
      GP.audio && GP.audio.play('tap');
      onclick && onclick(e);
    } }, extra || {}), label);
  }

  function toast(msg, ms = 2200) {
    const t = h('div', { class: 'toast' }, msg);
    layer().appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
  }

  /* modal umum. body = elemen; buttons = [{label, cls, onClick -> return false utk tidak menutup}] */
  function modal({ title, body, buttons, wide, onClose }) {
    const close = () => { back.classList.remove('show'); setTimeout(() => back.remove(), 220); onClose && onClose(); };
    const foot = h('div', { class: 'modal-foot' });
    (buttons || []).forEach((b) => {
      foot.appendChild(btn(b.label, b.cls || 'btn-blue', async () => {
        const r = b.onClick ? await b.onClick(close) : undefined;
        if (r !== false && !b.keep) close();
      }));
    });
    const box = h('div', { class: 'modal' + (wide ? ' modal-wide' : '') },
      title ? h('div', { class: 'modal-title' }, title) : null,
      h('div', { class: 'modal-body' }, body),
      buttons && buttons.length ? foot : null);
    const back = h('div', { class: 'modal-back', onclick: (e) => { if (e.target === back && !(buttons && buttons.length > 1 && false)) { /* tap luar = tutup */ close(); } } }, box);
    layer().appendChild(back);
    requestAnimationFrame(() => back.classList.add('show'));
    return { close, box };
  }

  function confirm(message, opt = {}) {
    return new Promise((resolve) => {
      let done = false;
      const fin = (v) => { if (!done) { done = true; resolve(v); } };
      modal({
        title: opt.title || 'Yakin?',
        body: h('p', { class: 'modal-text' }, message),
        buttons: [
          { label: opt.cancel || 'Batal', cls: 'btn-white', onClick: () => fin(false) },
          { label: opt.ok || 'Ya', cls: opt.danger ? 'btn-red' : 'btn-yellow', onClick: () => fin(true) },
        ],
        onClose: () => fin(false),
      });
    });
  }

  function alertBox(message, title) {
    return new Promise((resolve) => {
      modal({ title: title || 'Info', body: h('p', { class: 'modal-text' }, message),
        buttons: [{ label: 'OK', cls: 'btn-yellow' }], onClose: resolve });
    });
  }

  /* header standar layar: tombol kembali + judul */
  function header(title, onBack, right) {
    return h('div', { class: 'hdr' },
      h('button', { class: 'back', type: 'button', 'aria-label': 'Kembali', onclick: () => { GP.audio.play('tap'); onBack ? onBack() : GP.nav.back(); } }, '‹'),
      h('div', { class: 'hdr-title' }, title),
      h('div', { class: 'hdr-right' }, right || ''));
  }

  function fmtDate(ts) {
    const d = new Date(ts);
    const bln = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getDate()} ${bln[d.getMonth()]} ${d.getFullYear()}, ${p(d.getHours())}.${p(d.getMinutes())}`;
  }

  function mmss(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }

  /* daftar jawaban benar / salah (dipakai hasil & riwayat) */
  function answerList(game) {
    const benar = game.detail.filter((d) => d.ok);
    const salah = game.detail.filter((d) => !d.ok);
    let tab = salah.length ? 'salah' : 'benar';
    const wrap = h('div', { class: 'ans' });
    const tabs = h('div', { class: 'tabs' });
    const list = h('div', { class: 'ans-list' });
    const render = () => {
      tabs.innerHTML = ''; list.innerHTML = '';
      [['benar', `✔ Benar (${benar.length})`], ['salah', `✖ Salah (${salah.length})`]].forEach(([k, label]) => {
        tabs.appendChild(h('button', { type: 'button', class: 'tab' + (tab === k ? ' on' : ''), onclick: () => { GP.audio.play('tap'); tab = k; render(); } }, label));
      });
      const items = tab === 'benar' ? benar : salah;
      if (!items.length) list.appendChild(h('div', { class: 'empty' }, tab === 'benar' ? 'Belum ada yang benar.' : 'Tidak ada yang salah. Hebat! 🎉'));
      items.forEach((d, i) => {
        list.appendChild(h('div', { class: 'ans-item ' + (d.ok ? 'ok' : 'no') },
          h('div', { class: 'ans-q' }, h('b', null, (d.n || i + 1) + '. '), d.q),
          d.ok ? null : h('div', { class: 'ans-row wrong' }, h('span', null, 'Jawabanmu'), d.timeout ? '⏱ Waktu habis' : d.pick),
          h('div', { class: 'ans-row right' }, h('span', null, 'Yang benar'), d.benar)));
      });
    };
    render();
    wrap.append(tabs, list);
    return wrap;
  }

  return { btn, toast, modal, confirm, alertBox, header, fmtDate, mmss, answerList };
})();
