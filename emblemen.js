// Getekende emblemen per persoon (viewBox 0 0 100 100) en de gingerbread-mascotte.
(() => {
  const muts = (x, y, s = 1, r = -14) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M2 22 C6 4 24 -6 40 2 C46 5 48 12 46 22 Z" fill="#d7263d"/><path d="M40 2 C48 4 52 10 50 16" stroke="#d7263d" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="-2" y="18" width="52" height="11" rx="5.5" fill="#fff"/><circle cx="51" cy="17" r="6.5" fill="#fff"/></g>`;
  const E = {
    halaman: `<path d="M30 63 H70 L64 91 H36 Z" fill="#c8663b"/><rect x="26" y="57" width="48" height="11" rx="5" fill="#de7b4c"/>
      <path d="M50 58 C50 48 47 42 50 34" stroke="#2f8f46" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="39" cy="49" rx="10" ry="5" fill="#3aa65a" transform="rotate(-32 39 49)"/><ellipse cx="61" cy="47" rx="10" ry="5" fill="#3aa65a" transform="rotate(32 61 47)"/>
      <g transform="translate(50 30)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-10" rx="8" ry="11" fill="#ff4f6d" transform="rotate(${a})"/>`).join("")}<circle r="5" fill="#ffd34d"/><path d="M0 0 L9 -9" stroke="#ffd34d" stroke-width="2.5" stroke-linecap="round"/></g>
      <g transform="rotate(24 78 60)"><rect x="76" y="42" width="5" height="20" rx="2" fill="#8b5a2b"/><path d="M72 60 H85 L81 76 L76 76 Z" fill="#c3ccd4"/></g>
      ${muts(32, 4, .62, -18)}`,
    tour: `<g stroke="#26343a" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="26" cy="72" r="15"/><circle cx="74" cy="72" r="15"/><path d="M26 72 L42 50 L62 50 L74 72 M42 50 L52 72 L62 50 M52 72 L26 72 M60 44 L64 44 M40 46 L36 42"/></g>
      <circle cx="52" cy="72" r="3.5" fill="#26343a"/>
      <path d="M30 34 C24 20 36 12 44 18 C46 8 60 8 62 18 C72 12 80 22 72 34 Z" fill="#fff" stroke="#dfe4e7" stroke-width="2"/>
      <rect x="32" y="32" width="38" height="10" rx="3" fill="#fff" stroke="#dfe4e7" stroke-width="2"/><rect x="32" y="35" width="38" height="4" fill="#d7263d"/>
      <circle cx="54" cy="9" r="5" fill="#d7263d"/>
      <path d="M64 56 h12 v-6 h-12 z" fill="#b84a2a"/><path d="M63 50 h14" stroke="#8a3620" stroke-width="3" stroke-linecap="round"/>`,
    filipinotime: `<circle cx="34" cy="34" r="9" fill="#f2c14e" stroke="#7a5a12" stroke-width="3"/><circle cx="66" cy="34" r="9" fill="#f2c14e" stroke="#7a5a12" stroke-width="3"/>
      <path d="M36 82 L30 92 M64 82 L70 92" stroke="#3a3a3a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="50" cy="58" r="28" fill="#fff8e8" stroke="#3a3a3a" stroke-width="5"/>
      ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<path d="M50 34 v4" stroke="#b9ab8c" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a} 50 58)"/>`).join("")}
      <path d="M41 53 q4 3 8 0 M53 53 q4 3 8 0" stroke="#3a3a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M50 58 L50 44 M50 58 L42 62" stroke="#d7263d" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="58" r="3" fill="#3a3a3a"/>
      <text x="64" y="76" font-family="Fredoka,sans-serif" font-weight="700" font-size="12" fill="#7a5aa6">zZ</text>
      <rect x="63" y="15" width="30" height="16" rx="8" fill="#d7263d"/><text x="78" y="27" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="12" fill="#fff">+10</text>
      ${muts(26, 6, .6, -20)}`,
    bangus: `<path d="M18 58 L4 44 L6 72 Z" fill="#cfdbe3" stroke="#8ea3b0" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M14 58 C26 36 62 32 82 50 C88 55 88 61 82 66 C62 84 26 80 14 58 Z" fill="#f4f8fb" stroke="#8ea3b0" stroke-width="3"/>
      <path d="M40 44 Q52 30 62 42" fill="#dbe6ed" stroke="#8ea3b0" stroke-width="2.5"/>
      <path d="M30 60 q6 3 10 0 M42 62 q6 3 10 0" stroke="#c9d6df" stroke-width="2" fill="none"/>
      <rect x="60" y="46" width="22" height="8" rx="4" fill="#1d2326"/><circle cx="66" cy="51" r="5.5" fill="#1d2326"/><circle cx="77" cy="51" r="5.5" fill="#1d2326"/>
      <path d="M78 62 q4 3 8 0" stroke="#8ea3b0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="58" cy="80" r="11" fill="#b86f2a"/><circle cx="54" cy="76" r="1.6" fill="#fff"/><circle cx="61" cy="78" r="1.6" fill="#fff"/><circle cx="57" cy="83" r="1.6" fill="#fff"/><circle cx="63" cy="84" r="1.4" fill="#fff"/>
      <path d="M50 70 q2 6 6 4" stroke="#8ea3b0" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${muts(54, 14, .56, -10)}`,
    murmel: `<ellipse cx="50" cy="66" rx="30" ry="27" fill="#a8743f"/><ellipse cx="50" cy="72" rx="18" ry="17" fill="#d9b48a"/>
      <circle cx="28" cy="40" r="7" fill="#8c5d30"/><circle cx="72" cy="40" r="7" fill="#8c5d30"/>
      <circle cx="50" cy="46" r="22" fill="#a8743f"/><ellipse cx="50" cy="54" rx="12" ry="9" fill="#d9b48a"/>
      <circle cx="42" cy="42" r="3.2" fill="#1d1d1d"/><circle cx="58" cy="42" r="3.2" fill="#1d1d1d"/><circle cx="43" cy="41" r="1" fill="#fff"/><circle cx="59" cy="41" r="1" fill="#fff"/>
      <ellipse cx="50" cy="50" rx="3.6" ry="2.6" fill="#3a2414"/><rect x="47" y="55" width="6" height="6" rx="1.2" fill="#fff" stroke="#e5dccf" stroke-width="1"/>
      <path d="M58 70 h20 v14 a8 8 0 0 1 -8 8 h-4 a8 8 0 0 1 -8 -8 z" fill="#fff" stroke="#d9cfc0" stroke-width="2"/><path d="M78 74 q8 0 8 6 q0 6 -8 6" stroke="#d9cfc0" stroke-width="3" fill="none"/>
      <rect x="58" y="74" width="20" height="5" fill="#59c9a5"/>
      <path d="M64 64 q-3 -5 0 -9 M71 64 q-3 -5 0 -9" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".85"/>
      ${muts(30, 6, .6, -16)}`,
    gpt: `<rect x="16" y="26" width="68" height="46" rx="7" fill="#26343a"/><rect x="21" y="31" width="58" height="36" rx="4" fill="#123a35"/>
      <text x="50" y="56" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="17" fill="#7ff0c2">GPT</text>
      <path d="M30 40 l2 4 4 .6 -3 3 .8 4 -3.8 -2 -3.8 2 .8 -4 -3 -3 4 -.6z" fill="#f6c453"/>
      <path d="M8 74 H92 L84 86 H16 Z" fill="#b9c4cb"/><rect x="40" y="76" width="20" height="4" rx="2" fill="#8d9aa2"/>
      ${muts(56, 6, .55, 12)}`,
  };
  window.EMB = id => `<svg viewBox="0 0 100 100" class="emb" aria-hidden="true">${E[id] || ""}</svg>`;
  window.MASCOTTE = `<svg viewBox="0 0 100 120" class="masc" aria-hidden="true"><g class="mlijf">
    <circle cx="50" cy="26" r="20" fill="#c47a3a"/><path d="M22 52 C20 44 30 42 34 46 H66 C70 42 80 44 78 52 C76 58 70 58 66 56 V78 L76 104 C78 110 70 114 66 108 L50 86 L34 108 C30 114 22 110 24 104 L34 78 V56 C30 58 24 58 22 52 Z" fill="#c47a3a"/>
    <circle cx="43" cy="23" r="3" fill="#2a1a10"/><circle cx="57" cy="23" r="3" fill="#2a1a10"/><path class="mond" d="M42 31 Q50 38 58 31" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="58" r="3.5" fill="#d7263d"/><circle cx="50" cy="69" r="3.5" fill="#3aa65a"/>
    <path d="M26 50 l4 -3 4 3 M66 50 l4 -3 4 3 M30 103 l4 -3 4 3 M62 103 l4 -3 4 3" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M32 10 C36 -2 58 -6 66 6 L70 14 Z" fill="#d7263d"/><rect x="29" y="8" width="44" height="8" rx="4" fill="#fff"/><circle cx="72" cy="8" r="5" fill="#fff"/></g></svg>`;
})();
