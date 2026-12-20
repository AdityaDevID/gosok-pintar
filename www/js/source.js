/* Ambil soal dari link (Google Drive / GitHub / URL lain), validasi JSON */
GP.source = (() => {
  /* ubah link "halaman" menjadi link unduh langsung */
  function directUrl(raw) {
    let u = String(raw || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    let m;
    // Google Drive
    if (/drive\.google\.com|docs\.google\.com/i.test(u)) {
      m = u.match(/\/d\/([a-zA-Z0-9_-]{10,})/) || u.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
      if (m) return 'https://drive.google.com/uc?export=download&id=' + m[1];
    }
    // GitHub blob -> raw
    m = u.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/i);
    if (m) return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`;
    // Gist
    m = u.match(/^https?:\/\/gist\.github\.com\/([^/]+)\/([a-f0-9]+)\/?$/i);
    if (m) return `https://gist.githubusercontent.com/${m[1]}/${m[2]}/raw`;
    // Dropbox
    if (/dropbox\.com/i.test(u)) {
      u = u.replace(/([?&])dl=0/, '$1dl=1');
      if (!/[?&]dl=1/.test(u)) u += (u.includes('?') ? '&' : '?') + 'dl=1';
    }
    return u;
  }

  async function fetchText(url) {
    const direct = directUrl(url);
    if (!direct) throw new Error('Link soal masih kosong.');
    // Electron: lewat proses utama (bebas CORS)
    if (window.native && window.native.fetchText) {
      const r = await window.native.fetchText(direct);
      if (!r.ok) throw new Error(r.error || ('Gagal mengambil (HTTP ' + r.status + ')'));
      return r.text;
    }
    // Android (Capacitor): fetch diarahkan ke HTTP native (bebas CORS). Browser biasa: fetch normal.
    let res;
    try { res = await fetch(direct, { cache: 'no-store' }); }
    catch (e) { throw new Error('Tidak bisa terhubung. Cek internet, atau pastikan link dibagikan ke publik.'); }
    if (!res.ok) throw new Error('Gagal mengambil file (HTTP ' + res.status + ').');
    return await res.text();
  }

  const asStr = (v) => (v == null ? '' : String(v)).trim();

  /* parse + validasi. Mengembalikan {soal, materi, skipped, errors} atau melempar Error */
  function parse(text, prefix) {
    text = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!text) throw new Error('Isi file kosong.');
    if (text[0] === '<') throw new Error('Yang terambil halaman web, bukan file JSON. Pastikan link dibagikan "siapa saja yang memiliki link".');
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('Format JSON tidak valid: ' + e.message); }

    let arr = Array.isArray(data) ? data : (data.soal || data.questions || data.items);
    const materi = !Array.isArray(data) ? asStr(data.materi || data.mapel || data.nama) : '';
    if (!Array.isArray(arr)) throw new Error('Tidak ditemukan daftar "soal" di dalam JSON.');

    const out = [], errors = [], seen = new Set();
    arr.forEach((it, i) => {
      const no = i + 1;
      if (!it || typeof it !== 'object') { errors.push(`Soal ke-${no}: bukan objek`); return; }
      const pertanyaan = asStr(it.pertanyaan || it.soal || it.question);
      const benar = asStr(it.benar != null ? it.benar : (it.jawaban != null ? it.jawaban : it.answer));
      let salah = it.salah || it.pilihan_salah || it.wrong || it.salahan;
      if (!Array.isArray(salah)) salah = [];
      salah = salah.map(asStr).filter((s) => s && s !== benar);
      salah = Array.from(new Set(salah));
      if (!pertanyaan) { errors.push(`Soal ke-${no}: pertanyaan kosong`); return; }
      if (!benar) { errors.push(`Soal ke-${no}: tidak punya jawaban benar`); return; }
      if (!salah.length) { errors.push(`Soal ke-${no}: butuh minimal 1 jawaban salah`); return; }
      let id = asStr(it.id) || `${prefix || 'q'}-${String(no).padStart(3, '0')}`;
      while (seen.has(id)) id += '_';
      seen.add(id);
      out.push({ id, pertanyaan, benar, salah });
    });
    if (!out.length) throw new Error('Tidak ada soal yang valid. ' + (errors[0] || ''));
    return { soal: out, materi, skipped: errors.length, errors };
  }

  async function load(url, prefix) { return parse(await fetchText(url), prefix); }

  const EXAMPLE = JSON.stringify({
    materi: 'PKN',
    soal: [{
      id: 'pkn-001', pertanyaan: 'Sila pertama Pancasila berbunyi?', benar: 'Ketuhanan Yang Maha Esa',
      salah: ['Kemanusiaan yang adil dan beradab', 'Persatuan Indonesia', 'Keadilan sosial bagi seluruh rakyat Indonesia'],
    }],
  }, null, 2);

  return { directUrl, fetchText, parse, load, EXAMPLE };
})();
