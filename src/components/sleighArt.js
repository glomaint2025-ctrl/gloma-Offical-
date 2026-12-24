/*
  Illustrated sleigh for the Christmas overlay: Santa in a red and gold
  sleigh pulled by two reindeer, facing right. Two frames (legs reaching and
  legs tucked) are swapped while it flies to give a gallop.

  Drawn in a 600 x 220 box; the sleigh sits on the left, the reindeer on the
  right. SeasonalFx turns each frame into an image once and draws that.
*/

export const SLEIGH_W = 600;
export const SLEIGH_H = 220;

const C = {
  red: '#c8202c',
  redLight: '#e8404a',
  redDark: '#8f1520',
  gold: '#f2b632',
  goldLight: '#ffe08a',
  goldDark: '#b9800f',
  fur: '#ffffff',
  furEdge: '#d5dbe8',
  skin: '#f6c7a6',
  deer: '#8a5530',
  deerLight: '#c99462',
  deerDark: '#5e3519',
  antler: '#d9b98c',
  hoof: '#2a180b',
  green: '#1f7a4a',
};

const LEGS = {
  // reaching: front legs forward, hind legs back
  reach: [
    'M22,6 C30,14 38,18 48,20', 'M16,8 C22,18 28,24 34,32',
    'M-22,6 C-32,14 -42,16 -52,16', 'M-16,8 C-22,18 -30,24 -38,28',
  ],
  // tucked: legs folded under the body
  tuck: [
    'M22,6 C28,14 30,20 24,28', 'M16,8 C20,16 20,22 12,28',
    'M-22,6 C-20,16 -16,22 -8,28', 'M-16,8 C-12,18 -6,22 2,26',
  ],
};

function reindeer(x, y, scale, legs, lead) {
  const legPaths = LEGS[legs];
  const hooves = legPaths.map((d) => {
    const m = d.match(/(-?\d+),(-?\d+)$/);
    return `<circle cx="${m[1]}" cy="${m[2]}" r="3.4" fill="${C.hoof}"/>`;
  }).join('');
  const nose = lead
    ? `<circle cx="67" cy="-33" r="9" fill="url(#noseGlow)"/><circle cx="67" cy="-33" r="3.6" fill="#ff4040"/>`
    : `<circle cx="67" cy="-33" r="3" fill="${C.deerDark}"/>`;
  return `
  <g transform="translate(${x},${y}) scale(${scale})">
    <g stroke="${C.deerDark}" stroke-width="5.5" stroke-linecap="round" fill="none">${legPaths.join(' ').split('M').filter(Boolean).map((p) => `<path d="M${p}"/>`).join('')}</g>
    ${hooves}
    <path d="M-33,-12 C-42,-17 -45,-9 -38,-5 Z" fill="${C.deerLight}"/>
    <path d="M-36,-4 C-36,-16 -18,-19 0,-18 C18,-18 30,-17 35,-8 C38,0 33,10 22,12 C8,14 -10,14 -25,12 C-33,10 -37,4 -36,-4 Z" fill="${C.deer}"/>
    <path d="M-24,8 C-8,12 10,12 24,8 C14,14 -14,15 -24,8 Z" fill="${C.deerLight}"/>
    <path d="M-30,-10 C-20,-16 0,-17 14,-15" stroke="${C.deerLight}" stroke-width="2" opacity="0.45" fill="none" stroke-linecap="round"/>
    <path d="M23,-12 C30,-22 34,-31 40,-38 L51,-34 C45,-26 41,-14 35,-3 Z" fill="${C.deer}"/>
    <path d="M30,-14 C34,-22 38,-28 42,-33" stroke="${C.deerLight}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
    <path d="M38,-40 C42,-47 53,-47 57,-43 L66,-37 C70,-35 69,-30 64,-30 L54,-30 C48,-30 42,-32 38,-36 Z" fill="${C.deer}"/>
    <path d="M56,-33 C60,-31 64,-30 66,-31" stroke="${C.deerLight}" stroke-width="3" stroke-linecap="round"/>
    <path d="M45,-44 L36,-51 L48,-46 Z" fill="${C.deerDark}"/>
    <g stroke="${C.antler}" stroke-width="2.6" stroke-linecap="round" fill="none">
      <path d="M46,-46 C44,-56 39,-62 32,-66"/><path d="M42,-56 L34,-57"/><path d="M38,-61 L36,-69"/>
      <path d="M49,-46 C53,-56 54,-63 51,-71"/><path d="M53,-58 L60,-62"/><path d="M52,-65 L58,-71"/>
    </g>
    <circle cx="53" cy="-40" r="2" fill="#1a1a1a"/><circle cx="53.6" cy="-40.6" r="0.7" fill="#fff"/>
    ${nose}
    <path d="M24,-14 C29,-6 30,4 26,11" stroke="${C.red}" stroke-width="4.5" fill="none"/>
    <path d="M-4,-18 C-6,-4 -6,6 -3,13" stroke="${C.red}" stroke-width="5" fill="none"/>
    <path d="M-4,-18 C-6,-4 -6,6 -3,13" stroke="${C.gold}" stroke-width="1.2" fill="none" stroke-dasharray="2 4"/>
    <circle cx="-5" cy="-4" r="3.6" fill="url(#bell)"/><circle cx="-5" cy="4" r="3.6" fill="url(#bell)"/>
    <circle cx="28" cy="-2" r="3.6" fill="url(#bell)"/>
  </g>`;
}

function sleigh() {
  return `
  <g>
    <!-- runner -->
    <path d="M14,186 L196,186 C222,186 236,174 234,156 C232,142 216,140 212,152" stroke="url(#goldStroke)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M56,166 L52,186 M160,166 L164,186" stroke="url(#goldStroke)" stroke-width="5" stroke-linecap="round"/>

    <!-- gift sack and presents behind the seat -->
    <rect x="22" y="44" width="22" height="20" rx="2" fill="${C.gold}" transform="rotate(-12 33 54)"/>
    <path d="M24,54 L44,50 M33,43 L36,63" stroke="${C.red}" stroke-width="3" transform="rotate(-12 33 54)"/>
    <rect x="46" y="48" width="18" height="16" rx="2" fill="#3b82f6" transform="rotate(10 55 56)"/>
    <path d="M55,47 L55,64 M46,56 L64,56" stroke="${C.fur}" stroke-width="2.5" transform="rotate(10 55 56)"/>
    <path d="M10,104 C2,78 14,58 38,56 C62,54 74,78 66,104 Z" fill="${C.green}"/>
    <path d="M18,96 C14,80 22,66 36,64" stroke="#2f9a62" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>

    <!-- Santa -->
    <path d="M84,134 C80,106 90,82 114,80 C138,78 150,102 148,134 Z" fill="${C.red}"/>
    <path d="M92,128 C90,108 98,92 112,88" stroke="${C.redLight}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.6"/>
    <rect x="86" y="114" width="60" height="9" rx="2" fill="#1d1d1d"/>
    <rect x="109" y="112" width="13" height="13" rx="2" fill="none" stroke="${C.gold}" stroke-width="2.5"/>
    <!-- waving arm -->
    <path d="M136,94 C148,84 156,72 160,58" stroke="${C.red}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M156,66 L162,56" stroke="${C.furEdge}" stroke-width="16" stroke-linecap="round"/><path d="M156,66 L162,56" stroke="${C.fur}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="163" cy="49" r="7.5" fill="${C.green}"/><path d="M157,47 C155,42 158,39 161,41" stroke="${C.green}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <!-- rein arm -->
    <path d="M108,98 C118,108 134,112 148,112" stroke="${C.redDark}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="151" cy="112" r="7" fill="${C.green}"/>
    <!-- head -->
    <circle cx="118" cy="64" r="15" fill="${C.skin}"/>
    <path d="M102,64 C101,84 112,94 120,94 C130,94 136,82 134,64 C128,72 108,72 102,64 Z" fill="${C.fur}" stroke="${C.furEdge}" stroke-width="1.5"/>
    <path d="M104,72 C110,86 118,90 124,90" stroke="#e8edf5" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="114" cy="69" rx="8" ry="3.6" fill="${C.fur}"/><ellipse cx="125" cy="69" rx="7" ry="3.4" fill="${C.fur}"/>
    <circle cx="124" cy="64" r="3" fill="#ef9a8a"/>
    <circle cx="127" cy="59" r="1.8" fill="#222"/>
    <path d="M123,56 C126,54.5 129,55 131,57" stroke="${C.fur}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <circle cx="131" cy="65" r="3.4" fill="#f39a9a" opacity="0.55"/>
    <!-- hat -->
    <path d="M103,50 C101,34 111,23 123,24 C133,25 139,36 135,50 Z" fill="${C.red}"/>
    <path d="M109,34 C99,24 87,26 81,38" stroke="${C.red}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="41" r="7.5" fill="${C.fur}" stroke="${C.furEdge}" stroke-width="1.5"/>
    <rect x="100" y="45" width="40" height="10" rx="5" fill="${C.fur}" stroke="${C.furEdge}" stroke-width="1.5"/>

    <!-- sleigh body -->
    <path d="M14,92 C10,82 18,74 28,76 C40,78 46,86 50,98 L60,132 L204,132 C214,132 218,140 216,148 L212,160 C208,170 198,174 186,174 L40,174 C30,174 24,166 22,158 Z" fill="${C.red}"/>
    <path d="M60,132 L204,132 L202,140 L64,140 Z" fill="${C.redLight}"/>
    <path d="M22,158 C26,168 32,174 40,174 L186,174 C198,174 208,170 212,160 L208,160 C200,166 192,168 184,168 L42,168 C34,168 28,164 24,156 Z" fill="${C.redDark}"/>
    <path d="M14,92 C10,82 18,74 28,76" stroke="${C.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M30,162 L200,162" stroke="url(#goldStroke)" stroke-width="4" stroke-linecap="round"/>
    <path d="M84,150 c10,-12 26,-12 32,0 c6,12 22,12 30,0 c6,-9 16,-9 22,-2" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M34,118 c4,-10 14,-10 16,0 c2,10 -8,14 -12,6" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <!-- front scroll -->
    <path d="M210,136 C214,114 230,106 242,112 C252,118 246,132 236,128 C230,125 233,118 238,119" stroke="url(#goldStroke)" stroke-width="6" fill="none" stroke-linecap="round"/>
  </g>`;
}

function frame(legs) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SLEIGH_W} ${SLEIGH_H}" width="${SLEIGH_W}" height="${SLEIGH_H}">
  <defs>
    <linearGradient id="goldStroke" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.goldLight}"/><stop offset="0.5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDark}"/>
    </linearGradient>
    <radialGradient id="bell" cx="0.35" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#fff6c8"/><stop offset="0.5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDark}"/>
    </radialGradient>
    <radialGradient id="noseGlow">
      <stop offset="0" stop-color="#ff6060" stop-opacity="0.9"/><stop offset="1" stop-color="#ff2020" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- traces from the sleigh to the reindeer, and the reins -->
  <path d="M214,140 C260,150 300,140 344,128 C390,118 420,112 470,104" stroke="${C.goldDark}" stroke-width="2" fill="none"/>
  <path d="M151,112 C220,104 300,104 380,98 C420,95 450,92 500,88" stroke="#7a4a22" stroke-width="1.6" fill="none"/>
  ${reindeer(340, 140, 1.25, legs === 'reach' ? 'tuck' : 'reach', false)}
  ${reindeer(480, 116, 1.25, legs, true)}
  ${sleigh()}
</svg>`;
}

export const SLEIGH_FRAMES = [frame('reach'), frame('tuck')];
