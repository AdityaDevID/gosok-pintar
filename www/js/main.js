/* Router sederhana + boot aplikasi */
GP.screens = GP.screens || {};
GP.session = { unlocked: false, game: null };

GP.nav = (() => {
  const stack = [];           // [{name, params}]
  let cur = null;             // {el, name}
  const app = () => document.getElementById('app');

  function mount(name, params, dir) {
    const make = GP.screens[name];
    if (!make) throw new Error('Layar tidak ada: ' + name);
    GP.fx.clear();
    const el = make(params || {});
    el.classList.add('screen', 'screen-' + name, dir === 'back' ? 'in-back' : 'in');
    document.body.dataset.bg = el.dataset.bg || 'deep';
    const old = cur;
    app().appendChild(el);
    cur = { el, name, params };
    if (old) {
      old.el.classList.add('out');
      if (old.el.onLeave) old.el.onLeave();
      setTimeout(() => old.el.remove(), 260);
    }
    if (el.onShow) setTimeout(() => el.onShow(), 30);
  }

  function go(name, params, opt) {
    opt = opt || {};
    if (opt.replace) stack.pop();
    if (opt.root) stack.length = 0;
    stack.push({ name, params: params || {} });
    mount(name, params, 'fwd');
  }

  /* kembali satu layar; layar bisa menolak lewat el.onBack() */
  async function back() {
    if (cur && cur.el.onBack) { const ok = await cur.el.onBack(); if (ok === false) return; }
    if (stack.length <= 1) return false;
    stack.pop();
    const t = stack[stack.length - 1];
    mount(t.name, t.params, 'back');
    return true;
  }

  const current = () => cur;
  const depth = () => stack.length;
  return { go, back, current, depth };
})();

/* mode lebar (laptop) vs HP */
function updateMode() {
  const w = window.innerWidth, h = window.innerHeight;
  document.body.classList.toggle('wide', w >= 860 && w > h * 1.12);
}
window.addEventListener('resize', updateMode);
updateMode();

/* tombol Back Android + Esc di laptop */
(function hookBack() {
  try {
    const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (App && App.addListener) {
      App.addListener('backButton', async () => {
        if (GP.nav.depth() > 1) await GP.nav.back(); else if (App.exitApp) App.exitApp();
      });
    }
  } catch (e) { /* abaikan */ }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('.modal-back')) {
      const c = GP.nav.current();
      if (c && c.name !== 'home' && c.name !== 'setup') GP.nav.back();
    }
  });
})();

/* tombol bergetar halus saat disentuh */
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest && e.target.closest('.btn');
  if (b) { b.classList.remove('press'); void b.offsetWidth; b.classList.add('press'); }
}, { passive: true });

window.addEventListener('DOMContentLoaded', () => {
  GP.store.get();
  GP.audio.applyMusic();
  if (GP.auth.hasPassword()) GP.nav.go('home', {}, { root: true });
  else GP.nav.go('setup', {}, { root: true });
});
