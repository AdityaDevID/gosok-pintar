/* Penyimpanan lokal (localStorage) + statistik */
GP.store = (() => {
  const KEY = 'gosokpintar.v1';
  let mem = null;      // cache di memori
  let fallback = {};   // kalau localStorage tidak tersedia

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function read() {
    try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { /* abaikan */ }
    return fallback[KEY] ? JSON.parse(fallback[KEY]) : null;
  }
  function write(obj) {
    const s = JSON.stringify(obj);
    try { localStorage.setItem(KEY, s); } catch (e) { fallback[KEY] = s; }
  }

  function fresh() {
    const seed = GP.seed.create();
    return {
      v: 1,
      auth: null,
      settings: { sfx: true, music: false, sfxVol: 0.8, musicVol: 0.5 },
      materi: seed.materi,
      hadiah: seed.hadiah,
      games: [],
    };
  }

  function get() {
    if (!mem) {
      mem = read() || fresh();
      // migrasi ringan: pastikan field ada
      mem.settings = Object.assign({ sfx: true, music: false, sfxVol: 0.8, musicVol: 0.5 }, mem.settings || {});
      mem.games = mem.games || [];
      mem.materi = mem.materi || [];
      mem.hadiah = mem.hadiah || [];
    }
    return mem;
  }
  function save() { write(get()); }
  function resetAll() { mem = fresh(); save(); return mem; }

  /* ---- materi ---- */
  const materiById = (id) => get().materi.find((m) => m.id === id);
  function addMateri(p) {
    const m = Object.assign({
      id: uid(), nama: 'Materi Baru', emoji: '📚', url: '', soal: [], sumber: 'kosong',
      jumlahSoal: 10, waktu: 30, minPersen: 70, updated: Date.now(),
    }, p || {});
    get().materi.push(m); save(); return m;
  }
  function removeMateri(id) { const d = get(); d.materi = d.materi.filter((m) => m.id !== id); save(); }

  /* ---- hadiah ---- */
  function addHadiah(p) {
    const x = Object.assign({ id: uid(), nama: 'Hadiah Baru', emoji: '🎁', bobot: 10, stok: null, zonk: false, aktif: true }, p || {});
    get().hadiah.push(x); save(); return x;
  }
  function removeHadiah(id) { const d = get(); d.hadiah = d.hadiah.filter((x) => x.id !== id); save(); }

  /* ---- game / riwayat ---- */
  function addGame(g) { get().games.push(g); save(); return g; }
  const gameById = (id) => get().games.find((g) => g.id === id);
  const gamesDesc = () => get().games.slice().sort((a, b) => b.ts - a.ts);
  const pendingScratch = () => get().games.filter((g) => g.lulus && g.prize && !g.scratched);

  /* ---- statistik ---- */
  function summarize(list) {
    const n = list.length;
    if (!n) return { total: 0, avg: 0, best: 0, lulus: 0, benar: 0, salah: 0 };
    const sum = list.reduce((a, g) => a + g.persen, 0);
    return {
      total: n,
      avg: Math.round(sum / n),
      best: Math.max.apply(null, list.map((g) => g.persen)),
      lulus: list.filter((g) => g.lulus).length,
      benar: list.reduce((a, g) => a + g.benar, 0),
      salah: list.reduce((a, g) => a + g.salah, 0),
    };
  }
  const statsAll = () => summarize(get().games);
  const statsMateri = (id) => summarize(get().games.filter((g) => g.materiId === id));
  function prizeCount() { return get().games.filter((g) => g.prize && g.scratched && !g.prize.zonk).length; }

  return { get, save, resetAll, uid, materiById, addMateri, removeMateri, addHadiah, removeHadiah,
    addGame, gameById, gamesDesc, pendingScratch, summarize, statsAll, statsMateri, prizeCount };
})();
