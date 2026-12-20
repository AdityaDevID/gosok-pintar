/* Efek visual: konfeti, bintang, serpihan foil */
GP.fx = (() => {
  const cv = document.getElementById('fx');
  const g = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [], raf = 0, rainUntil = 0;
  const COLORS = ['#ff4d6d', '#ffd23f', '#3bd1ff', '#7ed957', '#b57bff', '#ff9f1c', '#ffffff'];

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize); resize();

  const rand = (a, b) => a + Math.random() * (b - a);

  function star(x, y, r, rot) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r, a = rot + (i * Math.PI) / 5 - Math.PI / 2;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
  }

  function loop() {
    g.clearRect(0, 0, W, H);
    const now = performance.now();
    if (now < rainUntil && parts.length < 160) {
      for (let i = 0; i < 3; i++) parts.push(make(rand(0, W), -10, { vy: rand(2, 4.5), vx: rand(-1, 1), life: rand(180, 260), g: 0.03 }));
    }
    parts = parts.filter((p) => p.life > 0 && p.y < H + 30);
    for (const p of parts) {
      p.life--; p.vy += p.g; p.vx *= p.drag; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      g.save(); g.globalAlpha = Math.min(1, p.life / 30);
      g.fillStyle = p.c;
      if (p.shape === 'rect') { g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.abs(Math.sin(p.rot * 1.7)) * 0.9 + 0.1); g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.6); }
      else if (p.shape === 'dot') { g.beginPath(); g.arc(p.x, p.y, p.s / 2, 0, 7); g.fill(); }
      else if (p.shape === 'flake') { g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); }
      else star(p.x, p.y, p.s, p.rot);
      g.restore();
    }
    if (parts.length || now < rainUntil) raf = requestAnimationFrame(loop); else { raf = 0; g.clearRect(0, 0, W, H); }
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  function make(x, y, o) {
    return Object.assign({
      x, y, vx: 0, vy: 0, g: 0.18, drag: 0.99, rot: rand(0, 6), vr: rand(-0.25, 0.25), s: rand(6, 11),
      c: COLORS[(Math.random() * COLORS.length) | 0], shape: ['rect', 'rect', 'dot', 'star'][(Math.random() * 4) | 0], life: rand(70, 130),
    }, o);
  }

  /* ledakan konfeti dari satu titik */
  function confetti(x, y, n = 80, power = 1) {
    if (x == null) { x = W / 2; y = H * 0.38; }
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(3, 11) * power;
      parts.push(make(x, y, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5 * power, life: rand(80, 150) }));
    }
    kick();
  }
  /* hujan konfeti dari atas selama ms milidetik */
  function rain(ms = 2500) { rainUntil = performance.now() + ms; kick(); }
  /* bintang-bintang berkilau */
  function stars(x, y, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(1.5, 5);
      parts.push(make(x, y, { shape: 'star', c: ['#ffd23f', '#fff6a8', '#ffffff'][(Math.random() * 3) | 0], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, g: 0.05, s: rand(7, 14), life: rand(40, 75) }));
    }
    kick();
  }
  /* serpihan foil saat menggosok */
  function flakes(x, y, n = 3) {
    for (let i = 0; i < n; i++) {
      parts.push(make(x, y, { shape: 'flake', c: ['#e6e9ee', '#c7ccd6', '#ffffff', '#aab2c0'][(Math.random() * 4) | 0], vx: rand(-2.2, 2.2), vy: rand(-3.2, -0.5), g: 0.22, s: rand(3, 7), life: rand(25, 45) }));
    }
    kick();
  }
  function clear() { parts = []; rainUntil = 0; g.clearRect(0, 0, W, H); }

  return { confetti, rain, stars, flakes, clear };
})();
