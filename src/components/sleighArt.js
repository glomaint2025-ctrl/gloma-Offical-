/*
  Illustrated sleigh for the Christmas overlay: Santa in a red and gold
  sleigh pulled by two reindeer, facing right. Two frames (legs reaching and
  legs tucked) are swapped while it flies to give a gallop, and Santa's
  waving arm is a separate sprite so it can swing.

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
    <path d="M-36,-4 C-36,-16 -18,-19 0,-18 C18,-18 30,-17 35,-8 C38,0 33,10 22,12 C8,14 -10,14 -25,12 C-33,10 -37,4 -36,-4 Z" fill="url(#deerBody)"/>
    <path d="M-24,8 C-8,12 10,12 24,8 C14,14 -14,15 -24,8 Z" fill="${C.deerLight}"/>
    <path d="M-30,-10 C-20,-16 0,-17 14,-15" stroke="${C.deerLight}" stroke-width="2" opacity="0.45" fill="none" stroke-linecap="round"/>
    <path d="M23,-12 C30,-22 34,-31 40,-38 L51,-34 C45,-26 41,-14 35,-3 Z" fill="url(#deerBody)"/>
    <path d="M30,-14 C34,-22 38,-28 42,-33" stroke="${C.deerLight}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
    <path d="M38,-40 C42,-47 53,-47 57,-43 L66,-37 C70,-35 69,-30 64,-30 L54,-30 C48,-30 42,-32 38,-36 Z" fill="url(#deerHead)"/>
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
    <path d="M10,104 C2,78 14,58 38,56 C62,54 74,78 66,104 Z" fill="url(#sack)"/>
    <path d="M18,96 C14,80 22,66 36,64" stroke="#2f9a62" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>

    <!-- Santa, shaded for depth -->
    <path d="M82,136 C78,104 90,80 115,78 C140,76 152,102 150,136 Z" fill="url(#coat)"/>
    <path d="M90,128 C88,106 97,90 112,86" stroke="#ff8a8f" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.35"/>
    <!-- fur trim down the front and along the hem -->
    <path d="M116,80 C118,96 119,114 118,134" stroke="url(#furV)" stroke-width="9" stroke-linecap="round" fill="none"/>
    <rect x="80" y="128" width="72" height="10" rx="5" fill="url(#fur)" stroke="${C.furEdge}" stroke-width="1"/>
    <!-- belt -->
    <rect x="84" y="112" width="64" height="9" rx="2" fill="url(#leather)"/>
    <rect x="111" y="110" width="14" height="13" rx="2" fill="none" stroke="url(#goldStroke)" stroke-width="3"/>
    <!-- rein arm -->
    <path d="M106,98 C118,108 134,112 147,112" stroke="url(#sleeveDark)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M143,108 L145,117" stroke="url(#fur)" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="151" cy="112" rx="7" ry="7.5" fill="url(#glove)"/>
    <!-- head -->
    <ellipse cx="119" cy="63" rx="15" ry="16" fill="url(#skin)"/>
    <ellipse cx="104" cy="64" rx="3.2" ry="5" fill="#e8a888"/>
    <!-- beard: layered, with curls -->
    <path d="M101,62 C99,80 106,96 114,100 C118,104 124,104 128,100 C136,94 139,80 137,62 C131,72 108,72 101,62 Z" fill="url(#beard)" stroke="${C.furEdge}" stroke-width="1.2"/>
    <g stroke="#cfd7e4" stroke-width="1.6" fill="none" stroke-linecap="round">
      <path d="M106,76 c2,4 0,8 2,12"/><path d="M112,80 c2,5 0,10 3,14"/><path d="M119,82 c1,5 -1,10 1,15"/>
      <path d="M126,80 c-1,5 1,9 -1,13"/><path d="M132,74 c-1,4 1,8 -1,11"/>
    </g>
    <!-- moustache -->
    <path d="M106,70 C110,64 118,65 121,69 C124,65 132,64 136,70 C132,74 124,73 121,71 C118,73 110,74 106,70 Z" fill="url(#fur)" stroke="${C.furEdge}" stroke-width="1"/>
    <!-- nose, cheek, eye, brow -->
    <ellipse cx="128" cy="65" rx="4.2" ry="3.6" fill="url(#noseSkin)"/>
    <ellipse cx="131" cy="60" rx="4.5" ry="3.4" fill="#f28b8b" opacity="0.45"/>
    <ellipse cx="128" cy="57" rx="2.3" ry="2.6" fill="#2b2320"/><circle cx="128.8" cy="56.2" r="0.9" fill="#fff"/>
    <path d="M122,52.5 C125,50 130,50 133,53" stroke="url(#fur)" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    <!-- hat -->
    <path d="M103,48 C101,32 111,21 124,22 C134,23 140,34 136,48 Z" fill="url(#hat)"/>
    <path d="M110,33 C100,22 87,24 81,37" stroke="url(#sleeve)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="41" r="8" fill="url(#pom)" stroke="${C.furEdge}" stroke-width="1"/>
    <rect x="99" y="43" width="42" height="11" rx="5.5" fill="url(#fur)" stroke="${C.furEdge}" stroke-width="1.2"/>
    <g fill="#ffffff" opacity="0.9"><circle cx="104" cy="45" r="1.6"/><circle cx="112" cy="44" r="1.4"/><circle cx="122" cy="45" r="1.6"/><circle cx="132" cy="44" r="1.4"/></g>

    <!-- sleigh body -->
    <path d="M14,92 C10,82 18,74 28,76 C40,78 46,86 50,98 L60,132 L204,132 C214,132 218,140 216,148 L212,160 C208,170 198,174 186,174 L40,174 C30,174 24,166 22,158 Z" fill="url(#gloss)"/>
    <path d="M70,144 L196,144 C200,144 202,146 201,149 L70,149 Z" fill="#ffffff" opacity="0.18"/>
    <path d="M20,96 C18,88 22,84 28,84" stroke="#ffffff" stroke-width="3" opacity="0.25" fill="none" stroke-linecap="round"/>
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

function defs() {
  return `  <defs>
    <radialGradient id="coat" cx="0.35" cy="0.25" r="0.85"><stop offset="0" stop-color="#ef4a53"/><stop offset="0.55" stop-color="#c8202c"/><stop offset="1" stop-color="#7a0f18"/></radialGradient>
    <linearGradient id="sleeve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8404a"/><stop offset="1" stop-color="#a5161f"/></linearGradient>
    <linearGradient id="sleeveDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b81c27"/><stop offset="1" stop-color="#6f0d15"/></linearGradient>
    <linearGradient id="hat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ee4650"/><stop offset="1" stop-color="#9c141d"/></linearGradient>
    <radialGradient id="fur" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.7" stop-color="#f1f4f9"/><stop offset="1" stop-color="#d3dae6"/></radialGradient>
    <linearGradient id="furV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6dce8"/></linearGradient>
    <radialGradient id="pom" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cdd5e2"/></radialGradient>
    <radialGradient id="beard" cx="0.45" cy="0.2" r="0.9"><stop offset="0" stop-color="#ffffff"/><stop offset="0.75" stop-color="#eef1f6"/><stop offset="1" stop-color="#c9d1de"/></radialGradient>
    <radialGradient id="skin" cx="0.6" cy="0.4" r="0.7"><stop offset="0" stop-color="#ffdcc4"/><stop offset="0.7" stop-color="#f3bf9f"/><stop offset="1" stop-color="#d9957a"/></radialGradient>
    <radialGradient id="noseSkin" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffc0b0"/><stop offset="1" stop-color="#e0786a"/></radialGradient>
    <radialGradient id="glove" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#4a4a4a"/><stop offset="1" stop-color="#0e0e0e"/></radialGradient>
    <linearGradient id="leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a1f"/><stop offset="1" stop-color="#140d08"/></linearGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e23a44"/><stop offset="0.55" stop-color="#c41d29"/><stop offset="1" stop-color="#7e0f18"/></linearGradient>
    <radialGradient id="sack" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#3aa56b"/><stop offset="0.6" stop-color="#1f7a4a"/><stop offset="1" stop-color="#0f4a2b"/></radialGradient>
    <linearGradient id="deerBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4120"/><stop offset="0.55" stop-color="#8f5a32"/><stop offset="1" stop-color="#b27f52"/></linearGradient>
    <linearGradient id="deerHead" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4a26"/><stop offset="1" stop-color="#a26e44"/></linearGradient>
    <linearGradient id="goldStroke" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.goldLight}"/><stop offset="0.5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDark}"/>
    </linearGradient>
    <radialGradient id="bell" cx="0.35" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#fff6c8"/><stop offset="0.5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDark}"/>
    </radialGradient>
    <radialGradient id="noseGlow">
      <stop offset="0" stop-color="#ff6060" stop-opacity="0.9"/><stop offset="1" stop-color="#ff2020" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

function frame(legs) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SLEIGH_W} ${SLEIGH_H}" width="${SLEIGH_W}" height="${SLEIGH_H}">
${defs()}
  <!-- traces from the sleigh to the reindeer, and the reins -->
  <path d="M214,140 C260,150 300,140 344,128 C390,118 420,112 470,104" stroke="${C.goldDark}" stroke-width="2" fill="none"/>
  <path d="M151,112 C220,104 300,104 380,98 C420,95 450,92 500,88" stroke="#7a4a22" stroke-width="1.6" fill="none"/>
  ${reindeer(340, 140, 1.25, legs === 'reach' ? 'tuck' : 'reach', false)}
  ${reindeer(480, 116, 1.25, legs, true)}
  ${sleigh()}
</svg>`;
}

export const SLEIGH_FRAMES = [frame('reach'), frame('tuck')];

/*
  Santa's waving arm, drawn separately so SeasonalFx can swing it from the
  shoulder. ARM_BOX is the part of the 600 x 220 artwork the sprite covers,
  and ARM_PIVOT the shoulder, both in artwork coordinates.
*/
export const ARM_BOX = { x: 120, y: 30, w: 60, h: 76 };
export const ARM_PIVOT = { x: 136, y: 96 };
export const SLEIGH_ARM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ARM_BOX.x} ${ARM_BOX.y} ${ARM_BOX.w} ${ARM_BOX.h}" width="${ARM_BOX.w}" height="${ARM_BOX.h}">
  ${defs()}
    <path d="M136,94 C148,84 156,72 160,58" stroke="url(#sleeve)" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M156,66 L162,56" stroke="${C.furEdge}" stroke-width="17" stroke-linecap="round"/><path d="M156,66 L162,56" stroke="url(#fur)" stroke-width="14" stroke-linecap="round"/>
    <ellipse cx="164" cy="48" rx="7.5" ry="8.5" fill="url(#glove)"/>
    <path d="M158,46 C156,41 159,38 162,40" stroke="#2a2a2a" stroke-width="5" stroke-linecap="round" fill="none"/>
    <ellipse cx="166" cy="45" rx="2" ry="3" fill="#fff" opacity="0.25"/>
</svg>`;
