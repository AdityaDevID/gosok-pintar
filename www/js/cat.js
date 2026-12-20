/* Mochi si kucing: karakter SVG orisinal yang bereaksi (idle, wave, happy, cheer, sad, nervous, wow, think, wink) */
GP.cat = (() => {
  const OUT = '#7a3a12', FUR = '#ffa53a', STR = '#e8761b', CREAM = '#fff6e8', PINK = '#ff8fa3', EYE = '#3b2314';

  const SVG = `
<svg class="cat-svg" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g class="tail">
    <path d="M138 196 C186 200 198 150 170 124" fill="none" stroke="${OUT}" stroke-width="24" stroke-linecap="round"/>
    <path d="M138 196 C186 200 198 150 170 124" fill="none" stroke="${FUR}" stroke-width="16" stroke-linecap="round"/>
    <path d="M176 146 l10 -4 M180 166 l10 -3" stroke="${STR}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="170" cy="124" r="8" fill="#fff"/>
  </g>
  <!-- badan -->
  <ellipse cx="100" cy="176" rx="46" ry="46" fill="${FUR}" stroke="${OUT}" stroke-width="4"/>
  <ellipse cx="100" cy="182" rx="26" ry="30" fill="${CREAM}"/>
  <path d="M62 176 h76 v24 a38 38 0 0 1 -76 0 z" fill="#3b7bff" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M74 170 L80 146 M126 170 L120 146" stroke="#2b5fdb" stroke-width="9" stroke-linecap="round"/>
  <circle cx="80" cy="160" r="5" fill="#ffd23f" stroke="${OUT}" stroke-width="2"/>
  <circle cx="120" cy="160" r="5" fill="#ffd23f" stroke="${OUT}" stroke-width="2"/>
  <rect x="88" y="186" width="24" height="18" rx="6" fill="#2b5fdb" stroke="${OUT}" stroke-width="3"/>
  <ellipse cx="78" cy="224" rx="19" ry="11" fill="#fff" stroke="${OUT}" stroke-width="4"/>
  <ellipse cx="122" cy="224" rx="19" ry="11" fill="#fff" stroke="${OUT}" stroke-width="4"/>
  <!-- lengan kiri -->
  <g class="arm-l">
    <ellipse cx="56" cy="176" rx="12" ry="24" fill="${FUR}" stroke="${OUT}" stroke-width="4" transform="rotate(14 56 176)"/>
    <circle cx="51" cy="198" r="9" fill="#fff" stroke="${OUT}" stroke-width="3"/>
  </g>
  <!-- lengan kanan (melambai) -->
  <g class="arm-r">
    <ellipse cx="146" cy="176" rx="12" ry="24" fill="${FUR}" stroke="${OUT}" stroke-width="4" transform="rotate(-14 146 176)"/>
    <circle cx="151" cy="198" r="9" fill="#fff" stroke="${OUT}" stroke-width="3"/>
    <circle cx="148" cy="196" r="2" fill="${PINK}"/><circle cx="154" cy="196" r="2" fill="${PINK}"/><circle cx="151" cy="201" r="2.6" fill="${PINK}"/>
  </g>
  <!-- telinga -->
  <path d="M36 74 L40 20 Q42 12 50 17 L92 46 Z" fill="${FUR}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M164 74 L160 20 Q158 12 150 17 L108 46 Z" fill="${FUR}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M47 60 L50 31 L76 48 Z" fill="${PINK}"/>
  <path d="M153 60 L150 31 L124 48 Z" fill="${PINK}"/>
  <!-- kepala -->
  <ellipse cx="100" cy="92" rx="70" ry="57" fill="${FUR}" stroke="${OUT}" stroke-width="4"/>
  <path d="M100 38 v18 M83 42 q3 9 5 16 M117 42 q-3 9 -5 16 M32 90 h16 M34 102 h14 M168 90 h-16 M166 102 h-14" stroke="${STR}" stroke-width="5" stroke-linecap="round" fill="none"/>
  <ellipse cx="100" cy="114" rx="38" ry="25" fill="${CREAM}"/>
  <!-- mata -->
  <g class="st s-idle s-wave s-nervous s-wow s-think s-wink eyeL">
    <g class="blink"><ellipse cx="72" cy="92" rx="12" ry="15" fill="${EYE}"/>
    <g class="pupil"><circle cx="76" cy="86" r="4.6" fill="#fff"/><circle cx="68" cy="98" r="2.2" fill="#fff"/></g></g>
  </g>
  <g class="st s-idle s-wave s-nervous s-wow s-think eyeR">
    <g class="blink"><ellipse cx="128" cy="92" rx="12" ry="15" fill="${EYE}"/>
    <g class="pupil"><circle cx="132" cy="86" r="4.6" fill="#fff"/><circle cx="124" cy="98" r="2.2" fill="#fff"/></g></g>
  </g>
  <path class="st s-wink" d="M116 96 Q128 80 140 96" fill="none" stroke="${EYE}" stroke-width="5.5" stroke-linecap="round"/>
  <g class="st s-happy s-cheer"><path d="M60 96 Q72 78 84 96 M116 96 Q128 78 140 96" fill="none" stroke="${EYE}" stroke-width="5.5" stroke-linecap="round"/></g>
  <g class="st s-sad">
    <ellipse cx="72" cy="94" rx="12" ry="15" fill="${EYE}"/><ellipse cx="128" cy="94" rx="12" ry="15" fill="${EYE}"/>
    <circle cx="76" cy="86" r="5.4" fill="#fff"/><circle cx="132" cy="86" r="5.4" fill="#fff"/><circle cx="68" cy="99" r="2.4" fill="#fff"/><circle cx="124" cy="99" r="2.4" fill="#fff"/>
    <path d="M56 72 L86 80 M144 72 L114 80" stroke="${OUT}" stroke-width="4.5" stroke-linecap="round"/>
  </g>
  <!-- hidung & mulut -->
  <path d="M93 103 h14 l-7 8 z" fill="${PINK}" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <g class="st s-idle s-think s-wink"><path d="M100 111 q-3 9 -14 6 M100 111 q3 9 14 6" fill="none" stroke="${EYE}" stroke-width="3.6" stroke-linecap="round"/></g>
  <g class="st s-wave s-happy s-cheer"><path d="M84 114 Q100 142 116 114 Q100 120 84 114 Z" fill="#7a1f2b" stroke="${EYE}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="100" cy="127" rx="8" ry="4.6" fill="${PINK}"/></g>
  <g class="st s-sad"><path d="M88 126 Q100 114 112 126" fill="none" stroke="${EYE}" stroke-width="3.6" stroke-linecap="round"/></g>
  <g class="st s-wow"><ellipse cx="100" cy="123" rx="7" ry="9" fill="#7a1f2b" stroke="${EYE}" stroke-width="3"/></g>
  <g class="st s-nervous"><path d="M85 123 q7.5 -7 15 0 t15 0" fill="none" stroke="${EYE}" stroke-width="3.6" stroke-linecap="round"/></g>
  <!-- kumis & pipi -->
  <path d="M64 108 L28 100 M64 115 L26 117 M136 108 L172 100 M136 115 L174 117" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>
  <ellipse cx="54" cy="112" rx="10" ry="6" fill="${PINK}" opacity=".6"/><ellipse cx="146" cy="112" rx="10" ry="6" fill="${PINK}" opacity=".6"/>
  <!-- hiasan emosi -->
  <path class="st s-nervous sweat" d="M160 54 q-9 14 0 20 q9 -6 0 -20 z" fill="#8fdcff" stroke="#3a9bd6" stroke-width="2.5"/>
  <path class="st s-sad tear" d="M62 112 q-6 10 0 14 q6 -4 0 -14 z" fill="#8fdcff" stroke="#3a9bd6" stroke-width="2"/>
  <g class="st s-happy s-cheer s-wow spark" fill="#ffd23f" stroke="#e0a800" stroke-width="1.5" stroke-linejoin="round">
    <path class="sp1" d="M24 40 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/>
    <path class="sp2" d="M176 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/>
    <path class="sp3" d="M184 82 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z"/>
  </g>
  <g class="st s-think qmark"><circle cx="164" cy="40" r="17" fill="#fff" stroke="${OUT}" stroke-width="3"/><text x="164" y="48" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#3b7bff">?</text></g>
</svg>`;

  const STATES = ['idle', 'wave', 'happy', 'cheer', 'sad', 'nervous', 'wow', 'think', 'wink'];

  /* buat karakter. opts: {state, cls} */
  function create(opts) {
    opts = opts || {};
    const el = document.createElement('div');
    el.className = 'cat ' + (opts.cls || '');
    el.dataset.s = opts.state || 'idle';
    el.innerHTML = '<div class="cat-in">' + SVG + '</div>';
    let timer = 0;
    el.set = (s, back, ms) => {
      if (STATES.indexOf(s) < 0) s = 'idle';
      el.dataset.s = s;
      el.classList.remove('hop'); void el.offsetWidth;
      if (/^(happy|wow|cheer)$/.test(s)) el.classList.add('hop');
      clearTimeout(timer);
      if (back) timer = setTimeout(() => { if (el.isConnected) el.set(back); }, ms || 1800);
    };
    /* ketuk karakter: meong + loncat + bintang */
    if (opts.tappable !== false) {
      el.addEventListener('pointerdown', (e) => {
        GP.audio.play('meow');
        el.set(Math.random() < 0.5 ? 'happy' : 'wink', el.dataset.base || 'idle', 1300);
        const r = el.getBoundingClientRect();
        GP.fx.stars(r.left + r.width / 2, r.top + r.height * 0.3, 8);
        e.stopPropagation();
      });
    }
    el.dataset.base = opts.state || 'idle';
    return el;
  }

  return { create, STATES, SVG };
})();
