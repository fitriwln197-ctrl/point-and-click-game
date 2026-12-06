// config.js — every tunable number, colour and line of dialogue for
// "Lentera Terakhir di Pasar Malam". One job: hold the game's constants
// so the other modules never hard-code a value twice.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PALETTE = {
  skyTop: '#1c1445',
  skyMid: '#3a2a6e',
  horizon: '#c65f43',
  duskGlow: '#ff9a5a',
  roof: '#191238',
  waterTop: '#0e3540',
  waterDeep: '#071e26',
  pierWood: '#6b4226',
  pierDark: '#4a2c18',
  plankLine: '#3a2113',
  cream: '#fff8e7',
  ink: '#241a2e',
  gold: '#ffd166',
  amber: '#ffb347',
  flame: '#ffcf5c',
  crimson: '#e63946',
  teal: '#2ec4b6',
  panel: 'rgba(16, 10, 36, 0.88)',
  panelEdge: '#ffd166',
  muted: '#b9a8d9',
};

export const GAME = {
  dawnSeconds: 240,
  lanternBonusSeconds: 20,
  comboWindowSeconds: 10,
  comboWindowShrink: 2,
  scoreKey: 50,
  scoreChest: 100,
  scoreLanternBase: 100,
  scoreTalk: 10,
  walkSpeed: 260,
};

export const HOTSPOTS = [
  { id: 'lantern1', kind: 'lantern', index: 0, label: 'Lentera 1', x: 200, y: 330, r: 52 },
  { id: 'lantern2', kind: 'lantern', index: 1, label: 'Lentera 2', x: 640, y: 262, r: 56 },
  { id: 'lantern3', kind: 'lantern', index: 2, label: 'Lentera 3', x: 1090, y: 330, r: 52 },
  { id: 'chest', kind: 'chest', label: 'Peti Tua', x: 420, y: 512, r: 58 },
  { id: 'boat', kind: 'boat', label: 'Perahu', x: 945, y: 606, r: 62 },
  { id: 'moci', kind: 'moci', label: 'Moci', x: 762, y: 498, r: 48 },
];

export const ITEMS = {
  kunci: { id: 'kunci', name: 'Kunci Kuningan', short: 'Kunci' },
  minyak: { id: 'minyak', name: 'Minyak Bulan', short: 'Minyak' },
};

export const LINES = {
  mociFirst: [
    { speaker: 'MOCI', text: 'Miauw. Kau Nara, ya? Pasar ini akan gelap kalau tiga lentera tidak menyala sebelum fajar.' },
    { speaker: 'MOCI', text: 'Kunci kuningan itu ada di perahu. Ambil, lalu buka Peti Tua — minyak bulan ada di dalamnya.' },
    { speaker: 'NARA', text: 'Baik, Moci. Tiga lentera, sebelum fajar. Aku bisa.' },
  ],
  mociAfterKey: [
    { speaker: 'MOCI', text: 'Kunci sudah di tanganmu. Peti Tua itu menunggumu — minyak bulan di dalamnya.' },
  ],
  mociAfterChest: [
    { speaker: 'MOCI', text: 'Minyak bulan! Sekarang nyalakan tiga lenteranya. Cepat, sebelum angin berubah.' },
  ],
  mociAfterOneLantern: [
    { speaker: 'MOCI', text: 'Satu lentera menyala! Pasar mulai bernapas lagi. Dua lagi, Nara.' },
  ],
  mociIdle: [
    { speaker: 'MOCI', text: 'Miauw. Aku menjaga pasar ini sejak sebelum kau lahir. Jangan kecewakan lentera-lentera itu.' },
  ],
  needMoci: [
    { speaker: 'NARA', text: 'Kunci di perahu itu... rasanya dijaga seseorang. Sebaiknya aku bicara dengan Moci dulu.' },
  ],
  gotKey: [
    { speaker: 'NARA', text: 'Kunci Kuningan! Beratnya pas di tangan. Sekarang, Peti Tua.' },
  ],
  chestLocked: [
    { speaker: 'NARA', text: 'Terkunci rapat. Gembok kuningan ini butuh Kunci Kuningan.' },
  ],
  chestOpened: [
    { speaker: 'NARA', text: 'Minyak Bulan! Botolnya dingin dan berpendar seperti bulan purnama.' },
  ],
  chestEmpty: [
    { speaker: 'NARA', text: 'Peti sudah kosong. Minyak bulan sudah di tasku.' },
  ],
  lanternNoOil: [
    { speaker: 'NARA', text: 'Lentera ini padam. Butuh Minyak Bulan untuk menyalakannya.' },
  ],
  lanternLit: [
    { speaker: 'NARA', text: 'Menyala! Cahayanya hangat sekali.' },
  ],
  lanternAlready: [
    { speaker: 'NARA', text: 'Lentera ini sudah menyala terang.' },
  ],
  boatEmpty: [
    { speaker: 'NARA', text: 'Perahu kosong. Kuncinya sudah kuambil.' },
  ],
};
