/* Password & pertanyaan pemulihan. Disimpan sebagai hash + salt (PBKDF2), bukan teks asli. */
GP.auth = (() => {
  const ITER = 120000;
  const enc = new TextEncoder();

  const toHex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  const fromHex = (hex) => new Uint8Array((hex.match(/.{2}/g) || []).map((x) => parseInt(x, 16)));
  const randHex = (n) => toHex(crypto.getRandomValues(new Uint8Array(n)));

  /* SHA-256 murni JS: cadangan kalau crypto.subtle tidak tersedia */
  function sha256(bytes) {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const l = bytes.length, bitLen = l * 8;
    const padLen = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(padLen); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 4294967296)); dv.setUint32(padLen - 4, bitLen >>> 0);
    const w = new Uint32Array(64);
    const rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < padLen; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rr(w[i-15], 7) ^ rr(w[i-15], 18) ^ (w[i-15] >>> 3);
        const s1 = rr(w[i-2], 17) ^ rr(w[i-2], 19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, hh] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (hh + S1 + ch + K[i] + w[i]) | 0;
        const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + hh) | 0;
    }
    const out = new Uint8Array(32); const od = new DataView(out.buffer);
    H.forEach((v, i) => od.setUint32(i * 4, v >>> 0));
    return out;
  }

  async function derive(text, saltHex) {
    const salt = fromHex(saltHex);
    if (window.crypto && crypto.subtle && crypto.subtle.importKey) {
      try {
        const key = await crypto.subtle.importKey('raw', enc.encode(text), 'PBKDF2', false, ['deriveBits']);
        const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, key, 256);
        return 'p:' + toHex(bits);
      } catch (e) { /* jatuh ke cadangan */ }
    }
    let cur = new Uint8Array([...salt, ...enc.encode(text)]);
    for (let i = 0; i < 4000; i++) cur = sha256(new Uint8Array([...cur, ...salt]));
    return 's:' + toHex(cur);
  }

  const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const db = () => GP.store.get();

  /* pembatas percobaan salah */
  let fails = 0, lockUntil = 0;
  const lockLeft = () => Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
  function failed() { fails++; if (fails >= 3) { lockUntil = Date.now() + Math.min(60000, 10000 * (fails - 2)); } }
  function ok() { fails = 0; lockUntil = 0; }

  async function make(password, question, answer) {
    const salt = randHex(16), aSalt = randHex(16);
    return { salt, hash: await derive(password, salt), q: question, aSalt, aHash: await derive(norm(answer), aSalt) };
  }

  const hasPassword = () => !!db().auth;
  const question = () => (db().auth ? db().auth.q : '');

  async function create(password, question, answer) {
    db().auth = await make(password, question.trim(), answer);
    GP.store.save();
  }
  async function verify(password) {
    const a = db().auth; if (!a) return false;
    if (lockLeft() > 0) return false;
    const good = (await derive(password, a.salt)) === a.hash;
    good ? ok() : failed();
    return good;
  }
  async function verifyAnswer(answer) {
    const a = db().auth; if (!a) return false;
    if (lockLeft() > 0) return false;
    const good = (await derive(norm(answer), a.aSalt)) === a.aHash;
    good ? ok() : failed();
    return good;
  }
  async function setPassword(newPassword) {
    const a = db().auth; const salt = randHex(16);
    a.salt = salt; a.hash = await derive(newPassword, salt); GP.store.save();
  }
  async function setQuestion(q, answer) {
    const a = db().auth; a.q = q.trim(); a.aSalt = randHex(16); a.aHash = await derive(norm(answer), a.aSalt); GP.store.save();
  }

  return { hasPassword, question, create, verify, verifyAnswer, setPassword, setQuestion, lockLeft };
})();
