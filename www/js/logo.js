/* Logo "Gosok Pintar" (SVG, dibuat sendiri) */
GP.logo = (() => {
  const layer = (txt, x, y, size, extra) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka,'Baloo 2',sans-serif" font-weight="700" font-size="${size}" ${extra}>${txt}</text>`;

  function word(txt, x, y, size, grad) {
    return layer(txt, x, y, size, 'fill="none" stroke="#2a1668" stroke-width="30" stroke-linejoin="round"') +
      layer(txt, x, y, size, 'fill="none" stroke="#ffffff" stroke-width="15" stroke-linejoin="round"') +
      layer(txt, x, y, size, `fill="url(#${grad})" stroke="#2a1668" stroke-width="2" stroke-linejoin="round"`);
  }

  const STAR = 'M0 -34 L10 -12 L34 -10 L16 6 L22 30 L0 17 L-22 30 L-16 6 L-34 -10 L-10 -12 Z';

  const svg = `
<svg class="logo-svg" viewBox="0 0 560 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gosok Pintar">
  <defs>
    <linearGradient id="lgY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59a"/><stop offset=".5" stop-color="#ffd02b"/><stop offset="1" stop-color="#ff9f1c"/></linearGradient>
    <linearGradient id="lgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9af0ff"/><stop offset=".5" stop-color="#39b8ff"/><stop offset="1" stop-color="#1c78e6"/></linearGradient>
    <linearGradient id="lgS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59a"/><stop offset="1" stop-color="#ffb400"/></linearGradient>
  </defs>
  <g transform="rotate(-4 280 165)">
    ${word('Gosok', 285, 150, 168, 'lgY')}
    ${word('Pintar', 262, 290, 150, 'lgB')}
    <g transform="translate(508 214) rotate(14)">
      <path d="${STAR}" fill="#2a1668" stroke="#2a1668" stroke-width="16" stroke-linejoin="round"/>
      <path d="${STAR}" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>
      <path d="${STAR}" fill="url(#lgS)"/>
    </g>
  </g>
</svg>`;

  function el(cls) {
    const d = document.createElement('div');
    d.className = 'logo ' + (cls || '');
    d.innerHTML = svg;
    return d;
  }
  return { el, svg };
})();
