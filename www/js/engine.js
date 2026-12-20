/* Mesin game: acak soal & pilihan, hitung hasil, undi hadiah */
GP.engine = (() => {
  /* angka acak 0..1 yang kuat */
  function rnd() {
    if (window.crypto && crypto.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    return Math.random();
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* susun satu sesi permainan dari sebuah materi */
  function build(materi) {
    const total = Math.max(1, Math.min(materi.jumlahSoal || 10, materi.soal.length));
    const items = shuffle(materi.soal).slice(0, total).map((s, i) => {
      const wrongs = shuffle(s.salah).slice(0, 3);
      return { n: i + 1, id: s.id, q: s.pertanyaan, benar: s.benar, options: shuffle([s.benar].concat(wrongs)) };
    });
    return {
      materiId: materi.id, materiNama: materi.nama, emoji: materi.emoji,
      waktu: materi.waktu || 0, minPersen: materi.minPersen == null ? 70 : materi.minPersen,
      items, answers: [],
    };
  }

  function evaluate(session) {
    const detail = session.answers.map((a, i) => ({
      n: i + 1, q: session.items[i].q, benar: session.items[i].benar, pick: a.pick, ok: a.ok, timeout: !!a.timeout,
    }));
    const benar = detail.filter((d) => d.ok).length;
    const total = session.items.length;
    const persen = total ? Math.round((benar / total) * 100) : 0;
    return { detail, benar, salah: total - benar, total, persen, lulus: persen >= session.minPersen };
  }

  /* undi hadiah berdasarkan bobot. Hadiah dengan stok habis / nonaktif tidak ikut. */
  function drawPrize(hadiah) {
    const pool = hadiah.filter((h) => h.aktif !== false && h.bobot > 0 && (h.stok == null || h.stok > 0));
    const sum = pool.reduce((a, h) => a + h.bobot, 0);
    if (!pool.length || sum <= 0) return null;
    let r = rnd() * sum;
    for (const h of pool) { r -= h.bobot; if (r < 0) return h; }
    return pool[pool.length - 1];
  }

  /* persen peluang tiap hadiah (untuk pratinjau) */
  function odds(hadiah) {
    const pool = hadiah.filter((h) => h.aktif !== false && h.bobot > 0 && (h.stok == null || h.stok > 0));
    const sum = pool.reduce((a, h) => a + h.bobot, 0);
    const map = {};
    hadiah.forEach((h) => { map[h.id] = sum && pool.includes(h) ? (h.bobot / sum) * 100 : 0; });
    return map;
  }

  /* selesaikan game: hitung, undi hadiah, kurangi stok, simpan */
  function finish(session) {
    const ev = evaluate(session);
    const d = GP.store.get();
    let prize = null;
    if (ev.lulus) {
      const h = drawPrize(d.hadiah);
      if (h) {
        if (h.stok != null) h.stok = Math.max(0, h.stok - 1);
        prize = { id: h.id, nama: h.nama, emoji: h.emoji, zonk: !!h.zonk };
      }
    }
    const game = Object.assign({
      id: GP.store.uid(), ts: Date.now(), materiId: session.materiId, materiNama: session.materiNama,
      emoji: session.emoji, prize, scratched: false,
    }, ev);
    GP.store.addGame(game);
    return game;
  }

  return { rnd, shuffle, build, evaluate, drawPrize, odds, finish };
})();
