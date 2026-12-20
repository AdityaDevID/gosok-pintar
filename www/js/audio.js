/* Suara efek & musik latar, dibuat langsung dengan WebAudio (tanpa file, bebas hak cipta) */
GP.audio = (() => {
  let ctx = null, master = null, musicGain = null;
  let lastScratch = 0;

  const cfg = () => GP.store.get().settings;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, t0, dur, type, vol, slideTo, dest) {
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function noise(t0, dur, vol, f1, f2) {
    const c = ensure(); if (!c) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = f1 || 3000; f.Q.value = f2 || 0.8;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(t0);
  }

  const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, C6: 1046.5 };

  const sfx = {
    tap() { const t = ensure().currentTime; tone(620, t, 0.08, 'triangle', 0.18, 880); },
    pop() { const t = ensure().currentTime; tone(300, t, 0.12, 'sine', 0.25, 900); },
    whoosh() { const t = ensure().currentTime; noise(t, 0.25, 0.12, 900, 0.6); },
    correct() { const t = ensure().currentTime; [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, t + i * 0.075, 0.22, 'triangle', 0.28)); },
    wrong() { const t = ensure().currentTime; tone(220, t, 0.28, 'sawtooth', 0.16, 140); tone(165, t + 0.16, 0.34, 'sawtooth', 0.16, 100); },
    tick() { const t = ensure().currentTime; tone(1200, t, 0.04, 'square', 0.07); },
    coin() { const t = ensure().currentTime; tone(N.B4 * 2, t, 0.08, 'square', 0.12); tone(N.E5 * 2, t + 0.08, 0.3, 'square', 0.12); },
    win() {
      const t = ensure().currentTime;
      [[N.C5, 0], [N.E5, 0.11], [N.G5, 0.22], [N.C6, 0.33], [N.G5, 0.5], [N.C6, 0.6]].forEach(([f, d]) => tone(f, t + d, 0.3, 'triangle', 0.3));
      [N.C5, N.E5, N.G5].forEach((f) => tone(f, t + 0.7, 0.7, 'sine', 0.16));
      noise(t + 0.7, 0.5, 0.05, 6000, 0.5);
    },
    fanfare() {
      const t = ensure().currentTime;
      [[N.G4, 0], [N.G4, 0.14], [N.G4, 0.28], [N.C5, 0.42], [N.E5, 0.7], [N.C5, 0.95], [N.E5, 1.1], [N.G5, 1.3]].forEach(([f, d]) => tone(f, t + d, 0.28, 'square', 0.1));
      [N.C5, N.E5, N.G5].forEach((f) => tone(f, t + 1.3, 0.9, 'triangle', 0.18));
    },
    zonk() { const t = ensure().currentTime; [[N.G4, 0], [N.F4, 0.22], [N.E4, 0.44], [N.D4 * 0.9, 0.66]].forEach(([f, d], i) => tone(f, t + d, i === 3 ? 0.7 : 0.26, 'sawtooth', 0.12, i === 3 ? f * 0.7 : 0)); },
    meow() {
      const c = ensure(); const t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 3;
      o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(820, t + 0.14); o.frequency.linearRampToValueAtTime(430, t + 0.5);
      f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1800, t + 0.15); f.frequency.linearRampToValueAtTime(800, t + 0.5);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
      o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.6);
    },
    scratch(speed) {
      const c = ensure(); if (!c) return;
      const now = performance.now(); if (now - lastScratch < 55) return; lastScratch = now;
      noise(c.currentTime, 0.07, Math.min(0.14, 0.04 + (speed || 0) * 0.004), 2500 + Math.random() * 3500, 1.2);
    },
  };

  function play(name, arg) {
    try {
      if (!cfg().sfx) return;
      if (!sfx[name]) return;
      ensure();
      master.gain.value = cfg().sfxVol == null ? 0.8 : cfg().sfxVol;
      sfx[name](arg);
    } catch (e) { /* suara tidak boleh membuat app error */ }
  }

  /* ---- musik latar: melodi pentatonik riang ---- */
  let mTimer = null, mStep = 0, mNext = 0;
  const MEL = ['C5', 'E5', 'G5', 'E5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', null,
    'D5', 'F5', 'A5', 'F5', 'G5', 'E5', 'C5', 'E5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5', null];
  const BASS = ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'F4', 'G4'];
  function musicTick() {
    const c = ctx; if (!c) return;
    while (mNext < c.currentTime + 0.4) {
      const n = MEL[mStep % MEL.length];
      if (n) tone(N[n], mNext, 0.22, 'triangle', 0.5, 0, musicGain);
      if (mStep % 4 === 0) tone(N[BASS[(mStep / 4) % BASS.length]] / 2, mNext, 0.5, 'sine', 0.55, 0, musicGain);
      mNext += 0.2; mStep++;
    }
  }
  function applyMusic() {
    const on = cfg().music;
    if (on) {
      if (!ensure()) return;
      musicGain.gain.value = 0.12 * (cfg().musicVol == null ? 0.5 : cfg().musicVol) * 2;
      if (!mTimer) { mNext = ctx.currentTime + 0.1; mTimer = setInterval(musicTick, 120); }
    } else if (mTimer) { clearInterval(mTimer); mTimer = null; if (musicGain) musicGain.gain.value = 0; }
  }

  /* browser baru boleh bunyi setelah disentuh */
  function unlock() { ensure(); applyMusic(); }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { once: true, passive: true }));

  return { play, applyMusic, unlock };
})();
