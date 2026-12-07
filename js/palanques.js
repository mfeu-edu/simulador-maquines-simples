// SPDX-License-Identifier: AGPL-3.0-only
// Pantalla «Palanques»: teoria guiada, identificar P, C i A, classificar per graus i llei de la palanca.
// Cap dada surt del navegador: el nom només es mostra al resum final.

const $ = id => document.getElementById(id);
const W = '#c58f52', WD = '#8a5a25', M = '#9aa4ad', MD = '#5f6b75', SK = '#f2c9a0', SKD = '#c98f62', GR = '#7a6a50';
const hand = (x, y, r = 0) => `<g transform="translate(${x},${y}) rotate(${r})"><ellipse rx="16" ry="11" fill="${SK}" stroke="${SKD}" stroke-width="2"/><rect x="-6" y="-20" width="12" height="12" rx="5" fill="${SK}" stroke="${SKD}" stroke-width="2"/></g>`;
const arrow = (x, y, dy, c = '#555') => `<g stroke="${c}" stroke-width="4" fill="${c}"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + dy}"/><polygon points="${x - 8},${y + dy - Math.sign(dy) * 2} ${x + 8},${y + dy - Math.sign(dy) * 2} ${x},${y + dy + Math.sign(dy) * 12}" stroke="none"/></g>`;
const ground = y => `<line x1="10" y1="${y}" x2="390" y2="${y}" stroke="${GR}" stroke-width="3" stroke-dasharray="2 0"/>`;

// grau: 1, 2, 3 · h: posicions de P, C i A dins del dibuix (viewBox 400 x 300)
const OBJ = {
  balanci: { n: 'Balancí del parc', g: 1, guided: true, sim: true,
    d: 'Dues persones s\'enlairen per torns. La barra gira al mig.',
    svg: `${ground(232)}<polygon points="172,232 228,232 200,192" fill="${MD}"/>
      <g transform="rotate(4 200 190)"><rect x="40" y="183" width="320" height="14" rx="6" fill="${W}" stroke="${WD}" stroke-width="2"/>
      <rect x="62" y="150" width="34" height="34" rx="8" fill="#7f8fa6"/><circle cx="79" cy="138" r="14" fill="${SK}"/></g>
      ${hand(335, 168)}${arrow(335, 112, 30)}`,
    h: { P: [200, 193], C: [79, 150], A: [335, 170] },
    why: 'La barra gira al mig (P). La persona asseguda és la càrrega (C) i l\'altra empeny cap avall a l\'altre extrem (A).' },
  catapulta: { n: 'Catapulta', g: 1, sim: true,
    d: 'Un pes cau sobre un extrem i la bola de la cullera surt disparada.',
    svg: `${ground(234)}<polygon points="235,234 285,234 260,183" fill="${MD}"/>
      <line x1="55" y1="214" x2="355" y2="162" stroke="${WD}" stroke-width="14" stroke-linecap="round"/>
      <path d="M50 196 q22 24 44 -4" fill="none" stroke="${WD}" stroke-width="7"/><circle cx="72" cy="196" r="12" fill="#d35400"/>
      <rect x="322" y="64" width="44" height="40" rx="6" fill="#636e72"/>${arrow(344, 110, 26)}`,
    h: { P: [260, 184], C: [72, 196], A: [344, 160] },
    why: 'Gira al triangle (P), que és al mig. La bola és la càrrega (C) i el pes que cau fa la força (A) a l\'altre costat.' },
  tisores: { n: 'Tisores', g: 1, sim: true,
    d: 'Tallen paper quan tanquem les anelles.',
    svg: `<rect x="300" y="96" width="70" height="68" fill="#fff" stroke="#bbb" stroke-width="2" transform="rotate(8 335 130)"/>
      <path d="M220 130 L385 108 L385 118 Z" fill="${M}" stroke="${MD}" stroke-width="2"/><path d="M220 130 L385 152 L385 142 Z" fill="${M}" stroke="${MD}" stroke-width="2"/>
      <path d="M220 130 L120 104" stroke="#e17055" stroke-width="12" stroke-linecap="round"/><path d="M220 130 L120 156" stroke="#e17055" stroke-width="12" stroke-linecap="round"/>
      <ellipse cx="88" cy="96" rx="34" ry="22" fill="none" stroke="#e17055" stroke-width="11"/><ellipse cx="88" cy="164" rx="34" ry="22" fill="none" stroke="#e17055" stroke-width="11"/>
      <circle cx="220" cy="130" r="7" fill="${MD}"/>`,
    h: { P: [220, 130], C: [325, 130], A: [88, 130] },
    why: 'El cargol central és el punt de suport (P). El paper és la càrrega (C) i la mà tanca les anelles (A). P és al mig.' },
  pinca: { n: 'Pinça d\'estendre la roba', g: 1,
    d: 'Prems un extrem i l\'altre s\'obre per agafar la roba.',
    svg: `<path d="M20 70 q30 30 10 90 l60 0 q-20 -60 10 -90 z" fill="#74b9ff" opacity=".8"/>
      <rect x="60" y="112" width="290" height="16" rx="6" fill="${W}" stroke="${WD}" stroke-width="2" transform="rotate(-4 205 120)"/>
      <rect x="60" y="134" width="290" height="16" rx="6" fill="${W}" stroke="${WD}" stroke-width="2" transform="rotate(4 205 142)"/>
      <circle cx="205" cy="131" r="17" fill="none" stroke="${MD}" stroke-width="5"/>
      ${hand(335, 96, 180)}${hand(335, 168)}`,
    h: { P: [205, 131], C: [72, 131], A: [335, 131] },
    why: 'La molla del mig és el punt de suport (P). Els dits premen un extrem (A) i l\'altre extrem agafa la roba (C).' },
  carreto: { n: 'Carretó', g: 2, guided: true, sim: true,
    d: 'Porta terra o sorra. Aixequem els mànecs i la roda fa de suport.',
    svg: `${ground(236)}<circle cx="80" cy="206" r="30" fill="#2d3436"/><circle cx="80" cy="206" r="10" fill="#b2bec3"/>
      <polygon points="100,150 270,150 250,196 120,196" fill="#1abc9c" stroke="#117a65" stroke-width="3"/>
      <ellipse cx="185" cy="150" rx="70" ry="14" fill="#a0522d"/>
      <line x1="80" y1="200" x2="372" y2="146" stroke="${WD}" stroke-width="9" stroke-linecap="round"/>
      <line x1="250" y1="196" x2="262" y2="232" stroke="${WD}" stroke-width="7"/>${hand(366, 140)}${arrow(366, 116, -40)}`,
    h: { P: [80, 206], C: [185, 152], A: [366, 144] },
    why: 'La roda és el punt de suport (P). La terra és la càrrega (C) i aixequem els mànecs (A). Ara la C és al mig.' },
  porta: { n: 'Porta (vista des de dalt)', g: 2, sim: true,
    d: 'Obrim una porta empenyent prop del pom.',
    svg: `<rect x="20" y="40" width="22" height="200" fill="#dfe6e9"/><rect x="20" y="40" width="22" height="200" fill="none" stroke="#b2bec3" stroke-width="2"/>
      <path d="M354 131 A 306 306 0 0 0 325 2" fill="none" stroke="#b2bec3" stroke-width="2" stroke-dasharray="6 6"/>
      <rect x="44" y="120" width="310" height="22" rx="3" fill="${W}" stroke="${WD}" stroke-width="2"/>
      <circle cx="48" cy="131" r="8" fill="${MD}"/><circle cx="325" cy="114" r="7" fill="#f1c40f"/>
      ${hand(325, 166, 180)}${arrow(325, 196, 32)}`,
    h: { P: [48, 131], C: [195, 131], A: [325, 131] },
    why: 'Les frontisses són el punt de suport (P). La porta que movem és la càrrega (C), al mig, i empenyem prop del pom (A).' },
  cascanous: { n: 'Trencanous', g: 2, sim: true,
    d: 'Trenca la closca d\'una nou quan premem els mànecs.',
    svg: `<circle cx="56" cy="131" r="10" fill="${MD}"/>
      <line x1="56" y1="126" x2="365" y2="86" stroke="${M}" stroke-width="12" stroke-linecap="round"/><line x1="56" y1="136" x2="365" y2="176" stroke="${M}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="132" cy="131" r="17" fill="#a0522d"/><path d="M118 126 q14 -6 28 0 M118 136 q14 6 28 0" stroke="#6e3b1f" stroke-width="2" fill="none"/>
      ${hand(345, 66, 180)}${hand(345, 196)}`,
    h: { P: [56, 131], C: [132, 131], A: [345, 131] },
    why: 'L\'articulació de l\'extrem és el punt de suport (P). La nou és la càrrega (C) i és al mig. Premem els mànecs (A).' },
  obridor: { n: 'Obridor d\'ampolles', g: 2,
    d: 'Fa saltar la xapa d\'una ampolla.',
    svg: `<path d="M70 300 L70 210 q0 -16 14 -26 l0 -20 l52 0 l0 20 q14 10 14 26 L150 300 Z" fill="#55a630" opacity=".85"/>
      <rect x="76" y="156" width="68" height="14" rx="3" fill="#f1c40f" stroke="#b7950b" stroke-width="2"/>
      <path d="M60 150 L360 112 L366 128 L150 168 L138 168" fill="${M}" stroke="${MD}" stroke-width="3" stroke-linejoin="round"/>
      ${hand(345, 96)}${arrow(345, 72, -34)}`,
    h: { P: [70, 152], C: [140, 166], A: [345, 112] },
    why: 'L\'obridor es recolza a sobre de la xapa, a l\'extrem (P). La xapa que salta és la càrrega (C), al mig, i aixequem el mànec (A).' },
  canya: { n: 'Canya de pescar', g: 3, guided: true, sim: true,
    d: 'Aixeca un peix: una mà aguanta l\'extrem i l\'altra estira.',
    svg: `<line x1="58" y1="226" x2="372" y2="54" stroke="#2d3436" stroke-width="7" stroke-linecap="round"/>
      <line x1="372" y1="54" x2="372" y2="180" stroke="#636e72" stroke-width="2"/>
      <path d="M340 190 q22 -18 44 0 q-22 18 -44 0 z M384 190 l10 -10 l0 20 z" fill="#0984e3"/>
      ${hand(62, 222)}${hand(150, 176)}${arrow(150, 150, -32)}`,
    h: { P: [62, 222], C: [362, 190], A: [150, 176] },
    why: 'La mà de l\'extrem no es mou: és el punt de suport (P). L\'altra mà estira (A) i el peix és la càrrega (C). Ara la A és al mig.' },
  martell: { n: 'Martell clavant un clau', g: 3, sim: true,
    d: 'El canell fa de punt de gir i la mà empeny el mànec.',
    svg: `<rect x="0" y="232" width="400" height="20" fill="${W}"/><rect x="304" y="200" width="6" height="34" fill="${M}"/>
      <path d="M-10 250 Q 20 230 50 214" stroke="${SK}" stroke-width="30" stroke-linecap="round" fill="none"/>
      <line x1="56" y1="210" x2="290" y2="110" stroke="${WD}" stroke-width="12" stroke-linecap="round"/>
      <rect x="270" y="72" width="48" height="96" rx="6" fill="#636e72" transform="rotate(-23 294 120)"/>
      ${hand(132, 178, -23)}${arrow(132, 140, 24)}`,
    h: { P: [56, 212], C: [300, 140], A: [132, 180] },
    why: 'El canell és el punt de suport (P). La mà empeny el mànec (A) i el cap del martell colpeja el clau (C). La A és al mig.' },
  pinces: { n: 'Pinces de cuina', g: 3,
    d: 'Agafen una salsitxa quan premem pel mig.',
    svg: `<circle cx="52" cy="130" r="12" fill="${MD}"/>
      <line x1="52" y1="125" x2="345" y2="104" stroke="${M}" stroke-width="10" stroke-linecap="round"/><line x1="52" y1="135" x2="345" y2="156" stroke="${M}" stroke-width="10" stroke-linecap="round"/>
      <rect x="320" y="112" width="68" height="36" rx="18" fill="#c0392b"/>
      ${hand(195, 94, 180)}${hand(195, 166)}`,
    h: { P: [52, 130], C: [352, 130], A: [195, 130] },
    why: 'La unió de l\'extrem és el punt de suport (P). Premem pel mig (A) i la punta agafa la salsitxa (C).' },
  escombra: { n: 'Escombra', g: 3,
    d: 'Una mà a dalt aguanta i l\'altra empeny.',
    svg: `${ground(250)}<line x1="118" y1="36" x2="300" y2="222" stroke="${W}" stroke-width="10" stroke-linecap="round"/>
      <rect x="252" y="214" width="110" height="20" rx="4" fill="#e1b12c" transform="rotate(-10 307 224)"/>
      <path d="M258 236 l-6 14 M276 236 l-4 14 M294 234 l-2 14 M312 232 l0 14 M330 230 l2 14 M348 228 l4 14" stroke="#c49000" stroke-width="3"/>
      ${hand(122, 40)}${hand(205, 126)}${arrow(225, 110, 0)}<g stroke="#555" stroke-width="4" fill="#555"><line x1="215" y1="150" x2="250" y2="150"/><polygon points="250,142 250,158 264,150" stroke="none"/></g>`,
    h: { P: [122, 42], C: [307, 228], A: [205, 128] },
    why: 'La mà de dalt gairebé no es mou: és el punt de suport (P). La mà de baix empeny (A) i el raspall mou la brossa (C).' }
};
const GUIDED = ['balanci', 'carreto', 'canya'];
const REST = Object.keys(OBJ).filter(k => !GUIDED.includes(k));
const GTXT = {
  1: 'Al mig hi ha la <b>P</b> (el punt de suport). Les palanques amb el punt de suport al mig són de <b>1r grau</b>.',
  2: 'Al mig hi ha la <b>C</b> (la càrrega). Les palanques amb la càrrega al mig són de <b>2n grau</b>.',
  3: 'Al mig hi ha la <b>A</b> (la força aplicada). Les palanques amb la força aplicada al mig són de <b>3r grau</b>.'
};
const HINT = { P: 'Pista: la P va on l\'objecte gira o es recolza.', C: 'Pista: la C va sobre el que volem moure, aixecar, tallar o aguantar.', A: 'Pista: la A va on fem la força nosaltres.' };

// ---------- utilitats ----------
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
function fnv(str) { let h = 0x811c9dc5; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// ---------- codis de verificació amb les dades a dins ----------
// El codi porta la data i els resultats, i una part de control que depèn del grup i les inicials.
// Si es canvia qualsevol dada (o les inicials de la captura), el codi deixa de quadrar.
const DAY0 = Date.UTC(2026, 0, 1);
function dayIdx(d) { const [y, m, dd] = (d || today()).split('-').map(Number); return Math.round((Date.UTC(y, m - 1, dd) - DAY0) / 86400000); }
function dayStr(n) { const d = new Date(DAY0 + n * 86400000); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; }
function chk(str, n) { let h = fnv(str), out = ''; for (let i = 0; i < n; i++) { out += ALPH[h % 32]; h = (Math.floor(h / 32) ^ fnv(out + i + str)) >>> 0; } return out; }
// Converteix un nombre en n caràcters de l'alfabet del codi (5 bits per caràcter) i a la inversa
const toChars = (v, n) => { let out = ''; for (let i = n - 1; i >= 0; i--) out += ALPH[Math.floor(v / 2 ** (5 * i)) % 32]; return out; };
const fromChars = str => [...str].reduce((v, ch) => v * 32 + ALPH.indexOf(ch), 0);
const idPal = (grup, ini) => norm(String(grup).replace(/\s+/g, '')) + ' ' + String(ini).toUpperCase();
// Número d'intent: quantes vegades s'ha començat aquesta pantalla amb la mateixa identificació en aquest navegador
function nextAttempt(key) {
  let n = 1;
  try { n = (parseInt(localStorage.getItem('mq_intent|' + key), 10) || 0) + 1; localStorage.setItem('mq_intent|' + key, String(n)); } catch (e) { /* res */ }
  return n;
}
const minsOfDay = t => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
// Hora d'inici (en blocs de 5 min) i durada (minuts, fins a 63) → 15 bits
const timeBits = (t0, t1) => Math.floor(minsOfDay(t0) / 5) * 64 + Math.min(63, Math.max(0, Math.round((t1 - t0) / 60000)));
const timeInfo = v => { const st = Math.floor(v / 64) * 5, du = v % 64; return { start: st, end: st + du, dur: du }; };
const split = (str, a) => str.slice(0, a) + '-' + str.slice(a);
// Palanques: data 12 bits · graus i mode 5 · errors P, C, A 5 · intent 3 · hora 15 = 40 bits (8 caràcters) + 4 de control
function codePal(id, ok, err, help, attempt, t0, t1) {
  const v = (((dayIdx() * 32 + Math.min(ok, 15) * 2 + (help ? 1 : 0)) * 32 + Math.min(err, 31)) * 8 + Math.min(attempt, 7) - 1) * 32768 + timeBits(t0, t1);
  const data = toChars(v, 8);
  return 'P-' + split(data, 4) + '-' + chk(`pal|${id}|${data}`, 4);
}
function readPal(id, c) {
  const m = /^P([A-Z2-9]{8})([A-Z2-9]{4})$/.exec(String(c).toUpperCase().replace(/[\s-]/g, ''));
  if (!m) return null;
  if (chk(`pal|${id}|${m[1]}`, 4) !== m[2]) return { valid: false };
  let v = fromChars(m[1]);
  const t = timeInfo(v % 32768); v = Math.floor(v / 32768);
  const attempt = v % 8 + 1; v = Math.floor(v / 8);
  const err = v % 32; v = Math.floor(v / 32);
  const oh = v % 32; v = Math.floor(v / 32);
  return { valid: true, day: v, ok: oh >> 1, help: !!(oh & 1), err, attempt, ...t };
}
// Llei: data 12 · palanca 3 · intents de grau 4 · intents de càlcul 4 · intent 3 · hora 15 = 41 bits (9 caràcters) + 4 de control
function codeLl(team, piece, gTries, cTries, attempt, t0, t1) {
  const v = ((((dayIdx() * 8 + Object.keys(OWN).indexOf(piece)) * 16 + Math.min(gTries, 15)) * 16 + Math.min(cTries, 15)) * 8 + Math.min(attempt, 7) - 1) * 32768 + timeBits(t0, t1);
  const data = toChars(v, 9);
  return 'L-' + split(data, 5) + '-' + chk(`llei|${team.key}|${data}`, 4);
}
function readLl(team, c) {
  const m = /^L([A-Z2-9]{9})([A-Z2-9]{4})$/.exec(String(c).toUpperCase().replace(/[\s-]/g, ''));
  if (!m) return null;
  if (chk(`llei|${team.key}|${m[1]}`, 4) !== m[2]) return { valid: false };
  let v = fromChars(m[1]);
  const t = timeInfo(v % 32768); v = Math.floor(v / 32768);
  const attempt = v % 8 + 1; v = Math.floor(v / 8);
  const cTries = v % 16; v = Math.floor(v / 16);
  const gTries = v % 16; v = Math.floor(v / 16);
  const piece = Object.keys(OWN)[v % 8]; v = Math.floor(v / 8);
  return piece ? { valid: true, day: v, piece, gTries, cTries, attempt, ...t } : { valid: false };
}

// ---------- targeta (resum o fitxa) en SVG: es veu a la pantalla i es pot desar com a imatge ----------
const esc = t => String(t).replace(/[<>&"]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[ch]));
function cardSvg({ kicker, title, sub, rows, extra = '', extraH = 0, note, codeTxt }) {
  const Wd = 720, top = 150, rowH = 34, h = top + rows.length * rowH + extraH + 132;
  let y = top, out = '';
  rows.forEach(([k, v], i) => {
    out += `<rect x="30" y="${y}" width="${Wd - 60}" height="${rowH}" fill="${i % 2 ? '#fffdf8' : '#f6eedd'}"/>
      <text x="44" y="${y + 22}" font-size="17" fill="#4a3518">${esc(k)}</text>
      <text x="${Wd - 44}" y="${y + 22}" font-size="17" font-weight="700" fill="#2b2a28" text-anchor="end">${esc(v)}</text>`;
    y += rowH;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${h}" width="${Wd}" height="${h}" role="img" aria-label="${esc(kicker + ': ' + title)}" font-family="system-ui, 'Segoe UI', Arial, sans-serif" style="width:100%;max-width:${Wd}px;display:block;margin:10px auto">
    <rect x="1.5" y="1.5" width="${Wd - 3}" height="${h - 3}" rx="18" fill="#fffdf8" stroke="#8f5b22" stroke-width="3"/>
    <rect x="1.5" y="1.5" width="${Wd - 3}" height="44" rx="18" fill="#8f5b22"/><rect x="1.5" y="28" width="${Wd - 3}" height="18" fill="#8f5b22"/>
    <text x="30" y="31" font-size="16" font-weight="700" fill="#fff">⚙️ Taller de màquines simples · ${esc(kicker)}</text>
    <text x="30" y="92" font-size="28" font-weight="800" fill="#5a3b14">${esc(title)}</text>
    <text x="30" y="124" font-size="16" fill="#6b5a40">${esc(sub)}</text>
    ${out}
    <g transform="translate(0,${y + 6})">${extra}</g>
    <text x="${Wd / 2}" y="${y + extraH + 40}" font-size="12" fill="#6b5a40" text-anchor="middle">Codi de verificació</text>
    <text x="${Wd / 2}" y="${y + extraH + 66}" font-size="20" font-weight="700" fill="#8f5b22" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" letter-spacing="1.5">${esc(codeTxt)}</text>
    <text x="${Wd / 2}" y="${y + extraH + 96}" font-size="13" fill="#6b5a40" text-anchor="middle">${esc(note)}</text>
  </svg>`;
}
// Desa la targeta com a imatge PNG al mateix ordinador (no s'envia res)
function saveCard(svg, name) {
  const img = new Image();
  img.onload = () => {
    const k = 2, cv = document.createElement('canvas'); cv.width = img.width * k; cv.height = img.height * k;
    const g = cv.getContext('2d'); g.scale(k, k); g.drawImage(img, 0, 0);
    cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, 'image/png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const fileSafe = t => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const S = { name: '', order: [], i: 0, ok: 0, gErr: 0, pErr: 0, t0: 0, help: false };
const LLEI = new URLSearchParams(location.search).has('llei');
const HELP_REST = ['tisores', 'cascanous', 'pinces'];
const stage = $('stage');

function showRules(n) { document.querySelectorAll('.rule').forEach(r => r.classList.toggle('hide', +r.dataset.g > n)); $('trick').hidden = n < 3; }
function flashRule(g) { const r = document.querySelector(`.rule[data-g="${g}"]`); r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash'); }
function progress() {
  const tot = S.order.length;
  $('progress').innerHTML = S.name ? `Palanca ${Math.min(S.i + 1, tot)} de ${tot}${S.i >= tot ? ' · Nivell 3' : ''}` : '';
}
function steps(cur) {
  const L = LLEI ? ['La llei de la palanca', 'Reptes', 'La palanca de la teva màquina', 'Fitxa'] : ['Teoria', 'Nivell 1 · On és P, C i A?', 'Nivell 2 · De quin grau és?', 'Resum'];
  return `<div class="steps">${L.map((l, i) => `<span class="${i === cur ? 'on' : i < cur ? 'done' : ''}">${l}</span>`).join('')}</div>`;
}

// ---------- inici ----------
function intro() {
  showRules(0);
  stage.innerHTML = `${steps(0)}
  <h1>Palanques: on és P, C i A?</h1>
  <p class="lead">Una <b>palanca</b> és una barra rígida que <b>gira al voltant d'un punt</b>. Ens ajuda a moure coses fent menys força, o a moure-les més de pressa o més lluny.</p>
  <div class="card theory">Tota palanca té <b>tres punts</b>:
    <br><b class="tk P">P</b> <b>Punt de suport</b> (fulcre): on gira o es recolza.
    <br><b class="tk C">C</b> <b>Força de càrrega</b> (Fc): el que volem moure.
    <br><b class="tk A">A</b> <b>Força aplicada</b> (Fa): la força que fem nosaltres.
    <figure style="margin:8px 0">
    <svg viewBox="0 0 520 230" role="img" aria-labelledby="dgT" style="width:100%;max-width:560px;display:block;margin:0 auto;background:#fbf6ea;border-radius:14px">
      <title id="dgT">Esquema d'una palanca: una barra recolzada sobre un triangle. A l'esquerra, una caixa és la càrrega C; el triangle és el punt de suport P; a la dreta, una mà empeny cap avall: és la força aplicada A.</title>
      <line x1="20" y1="196" x2="500" y2="196" stroke="#7a6a50" stroke-width="3"/>
      <polygon points="220,196 280,196 250,142" fill="#5f6b75"/>
      <rect x="50" y="128" width="420" height="14" rx="6" fill="#c58f52" stroke="#8a5a25" stroke-width="2"/>
      <rect x="70" y="80" width="60" height="48" rx="6" fill="#e17055"/><text x="100" y="110" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">càrrega</text>
      <g stroke="#0984e3" stroke-width="5" fill="#0984e3"><line x1="100" y1="62" x2="100" y2="74"/></g>
      <g stroke="#00a36c" stroke-width="5" fill="#00a36c"><line x1="440" y1="66" x2="440" y2="110"/><polygon points="430,108 450,108 440,124" stroke="none"/></g>
      <ellipse cx="440" cy="52" rx="16" ry="11" fill="#f2c9a0" stroke="#c98f62" stroke-width="2"/>
      <g font-family="system-ui" font-weight="800" font-size="18" fill="#fff" text-anchor="middle">
        <circle cx="100" cy="40" r="17" fill="#0984e3"/><text x="100" y="46">C</text>
        <circle cx="250" cy="216" r="0" fill="none"/>
        <circle cx="285" cy="168" r="17" fill="#d63031"/><text x="285" y="174">P</text>
        <circle cx="480" cy="90" r="17" fill="#00a36c"/><text x="480" y="96">A</text>
      </g>
      <g font-family="system-ui" font-size="14" fill="#4a3518">
        <text x="125" y="44">càrrega: el que volem moure</text>
        <text x="308" y="173">punt de suport: on gira</text>
        <text x="420" y="64" text-anchor="end">força aplicada: on fem força</text>
      </g>
    </svg>
  </figure>
    Segons <b>quin d'aquests tres punts queda al mig</b>, la palanca és d'un grau o d'un altre. Ho descobriràs amb les tres primeres palanques.</div>
  <div class="card" style="border-left:6px solid #d63031"><b>Important:</b> encara que la màquina la feu en grup, <b>aquesta pantalla l'ha de fer cada membre del grup individualment</b>.</div>
  <p class="lead">Escriu el teu <b>grup de classe</b> i les teves <b>inicials</b> (tres lletres: nom, primer cognom i segon cognom). Si només tens un cognom, posa un punt en lloc del segon. Exemple: grup de classe <b>3rE</b> i inicials <b>AFM</b> → «3rE AFM». No s'envien ni es guarden enlloc.</p>
  <div class="row"><label>Grup de classe <input id="gr" type="text" placeholder="3rE" autocomplete="off" style="min-width:90px;width:100px"></label>
    <label>Inicials <input id="ini" type="text" placeholder="AFM" maxlength="3" autocomplete="off" style="min-width:90px;width:100px;text-transform:uppercase"></label></div>
  <div id="nmMsg"></div>
  <div class="row"><button id="go">Comença</button><button id="goH" class="sec">Comença amb ajuda</button></div>
  <p style="font-size:14px;color:#6b5a40;margin:4px 0">«Amb ajuda»: 6 palanques en lloc de 12, pistes des del principi, la nota màxima assolible d'aquest criteri serà AS.</p>`;
  const go = help => {
    const g = $('gr').value.trim().replace(/\s+/g, ''), ini = $('ini').value.trim().toUpperCase();
    if (!/\d/.test(g) || g.length > 6) { $('nmMsg').innerHTML = '<div class="card bad">Escriu el teu grup de classe, per exemple: 3rE.</div>'; $('gr').focus(); return; }
    if (!/^\p{L}\p{L}[\p{L}.]$/u.test(ini)) { $('nmMsg').innerHTML = '<div class="card bad">Les inicials han de ser tres lletres: nom, primer cognom i segon cognom (per exemple, AFM). Si només tens un cognom, posa un punt al final (per exemple, AF.).</div>'; $('ini').focus(); return; }
    const v = g + ' ' + ini; S.id = idPal(g, ini);
    S.name = v; S.t0 = Date.now(); S.help = help; S.attempt = nextAttempt('pal|' + S.id);
    const r = rng(fnv(norm(v) + today())); const rest = (help ? HELP_REST : REST).slice();
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    S.order = GUIDED.concat(rest); S.i = 0; S.rng = r;
    $('who').textContent = '👤 ' + v + (help ? ' · amb ajuda' : '');
    item();
  };
  $('go').onclick = () => go(false); $('goH').onclick = () => go(true); $('ini').onkeydown = e => { if (e.key === 'Enter') go(false); };
}

// ---------- nivell 1 i 2 ----------
function item() {
  progress();
  if (S.i >= S.order.length) return summary();
  const key = S.order[S.i], o = OBJ[key], guided = !!o.guided;
  const gi = GUIDED.indexOf(key);
  showRules(guided ? gi : 3);
  stage.innerHTML = `${steps(guided ? 1 : 2)}
    <div class="objname">${S.i + 1}. ${o.n}${o.sim ? ' <small style="font-size:13px;color:#8a5a25">· la trobaràs al simulador</small>' : ''}</div>
    <p class="lead" style="margin:2px 0 8px">${o.d}</p>
    ${S.help ? '<div class="card theory" style="font-size:17px">📍 <b class="tk P">P</b> = on <b>gira</b> · 📦 <b class="tk C">C</b> = el que <b>movem</b> · ✋ <b class="tk A">A</b> = on <b>fem força</b></div>' : ''}
    ${guided && gi === 0 ? '<div class="card theory">Arrossega les lletres <b class="tk P">P</b> <b class="tk C">C</b> <b class="tk A">A</b> de sota el dibuix fins als cercles. Quan les tinguis, prem «Comprova».</div>' : ''}
    <svg class="obj" id="sv" viewBox="0 0 400 300">${o.svg}
      ${['P', 'C', 'A'].map(k => `<circle class="spot" cx="${o.h[k][0]}" cy="${o.h[k][1]}" r="15" fill="#fff" fill-opacity=".55" stroke="#8a5a25" stroke-width="2" stroke-dasharray="4 3"/>`).join('')}
      <rect x="0" y="262" width="400" height="38" fill="#efe2c8"/>
    </svg>
    <div id="msg"></div>
    <div class="row" id="btns"><button id="chk">Comprova</button></div>`;
  const sv = $('sv'), NS = 'http://www.w3.org/2000/svg';
  const tray = { P: [150, 281], C: [200, 281], A: [250, 281] };
  const toks = {};
  const COL = { P: '#d63031', C: '#0984e3', A: '#00a36c' };
  for (const k of ['P', 'C', 'A']) {
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'tok');
    g.innerHTML = `<circle r="17" fill="${COL[k]}" stroke="#fff" stroke-width="3"/><text text-anchor="middle" dy="6" font-size="18" font-weight="800" fill="#fff" font-family="system-ui">${k}</text>`;
    sv.appendChild(g); toks[k] = { g, at: null };
    place(k, tray[k]);
  }
  function place(k, p) { toks[k].g.setAttribute('transform', `translate(${p[0]},${p[1]})`); toks[k].pos = p; }
  const pt = e => { const m = sv.getScreenCTM().inverse(); const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [q.x, q.y]; };
  let drag = null, locked = false;
  for (const k of ['P', 'C', 'A']) {
    toks[k].g.addEventListener('pointerdown', e => { if (locked) return; e.preventDefault(); drag = k; sv.setPointerCapture(e.pointerId); sv.appendChild(toks[k].g); });
  }
  sv.addEventListener('pointermove', e => { if (drag) place(drag, pt(e)); });
  sv.addEventListener('pointerup', e => {
    if (!drag) return;
    const k = drag; drag = null; const p = pt(e);
    let best = null, bd = 40;
    for (const s of ['P', 'C', 'A']) { const d = Math.hypot(p[0] - o.h[s][0], p[1] - o.h[s][1]); if (d < bd) { bd = d; best = s; } }
    if (best) {
      for (const q of ['P', 'C', 'A']) if (q !== k && toks[q].at === best) { toks[q].at = null; place(q, tray[q]); }
      toks[k].at = best; place(k, o.h[best]);
    } else { toks[k].at = null; place(k, tray[k]); }
  });
  $('chk').onclick = () => {
    if (['P', 'C', 'A'].some(k => !toks[k].at)) { $('msg').innerHTML = '<div class="card bad">Col·loca les tres lletres sobre els cercles.</div>'; return; }
    const wrong = ['P', 'C', 'A'].filter(k => toks[k].at !== k);
    if (wrong.length) {
      S.pErr++;
      wrong.forEach(k => { toks[k].at = null; place(k, tray[k]); });
      $('msg').innerHTML = `<div class="card bad">Encara no. ${wrong.map(k => HINT[k]).join(' ')}</div>`;
      return;
    }
    locked = true;
    if (guided) {
      flashRule(o.g); showRules(gi + 1);
      $('msg').innerHTML = `<div class="card ok">✅ Molt bé! ${o.why}</div><div class="card theory">${GTXT[o.g]}${gi === 2 ? '<br><br>Ara ja tens la guia completa a la dreta. <b>Truc: P, C, A → 1, 2, 3.</b> A partir d\'ara hauràs de decidir tu el grau.' : ''}</div>`;
      $('btns').innerHTML = '<button id="nx">Següent palanca →</button>'; $('nx').onclick = () => { S.i++; item(); };
    } else {
      $('msg').innerHTML = '<div class="card theory">✅ P, C i A ben col·locats. Ara: <b>quina lletra ha quedat al mig?</b> De quin grau és aquesta palanca?</div>';
      let first = true;
      let opts = [1, 2, 3];
      if (S.help) { const others = opts.filter(g => g !== o.g); const other = others[Math.floor(S.rng() * 2)]; opts = [o.g, other].sort(); }
      if (S.help) $('msg').innerHTML = '<div class="card theory">✅ Molt bé! Ara mira <b>quina lletra ha quedat al mig</b> i tria el grau. Ajuda: <b>P al mig = 1r</b> · <b>C al mig = 2n</b> · <b>A al mig = 3r</b>.</div>';
      $('btns').innerHTML = opts.map(g => `<button class="g sec" data-g="${g}">${g === 1 ? '1r' : g === 2 ? '2n' : '3r'} grau</button>`).join('');
      $('btns').querySelectorAll('button').forEach(b => b.onclick = () => {
        const g = +b.dataset.g;
        if (g !== o.g) { if (first) S.gErr++; first = false; b.disabled = true; $('msg').innerHTML = `<div class="card bad">No és ${b.textContent}. Mira quina lletra queda entre les altres dues i busca-la a la guia de la dreta.</div>`; return; }
        if (first) S.ok++;
        flashRule(g);
        $('msg').innerHTML = `<div class="card ok">✅ Palanca de <b>${b.textContent}</b>. ${o.why}</div>`;
        $('btns').innerHTML = `<button id="nx">${S.i + 1 < S.order.length ? 'Següent palanca →' : 'Veure el resum →'}</button>`;
        $('nx').onclick = () => { S.i++; item(); };
      });
    }
  };
}

// ---------- nivell 3: llei de la palanca ----------
function level3() {
  showRules(3); $('progress').textContent = '';
  const L = 6, FC = 60, X0 = 50, X1 = 550, k = (X1 - X0) / L;
  const pos = { C: 0, P: 3, A: 6 };
  const TASKS = [
    { t: 'Repte 1 · La motxilla (C) pesa <b>60 N</b>: Fc = 60 N. Ara mateix has de fer 60 N de força per aixecar-la.<br>👉 <b>Arrossega la P (el triangle) cap a la motxilla</b> fins que la força que fas sigui només <b>20 N</b> (mira el càlcul de sota: Fa = 20 N). Després prem «Comprova».',
      ok: (g, fa) => g === 1 && Math.abs(fa - 20) < 0.01, bad: g => g !== 1 ? 'La P ha de quedar al mig (1r grau).' : 'Encara no és 20 N. Prova d\'acostar la P a la càrrega.' },
    { t: 'Repte 2 · La motxilla continua pesant <b>60 N</b> (Fc = 60 N).<br>👉 Mou les lletres perquè la <b>C quedi al mig</b>, entre la P i la A (palanca de 2n grau). Prova diverses posicions i mira el valor de Fa al càlcul de sota.',
      ok: g => g === 2, bad: () => 'La C ha de quedar entre la P i la A.', q: 'Amb la C al mig, Fa és sempre <b>més petita</b> que Fc?', ans: true,
      exp: 'Sí. A les palanques de 2n grau la A sempre és més lluny de la P que la C (Da > Dc), així que sempre fem menys força.' },
    { t: 'Repte 3 · La motxilla continua pesant <b>60 N</b> (Fc = 60 N).<br>👉 Ara mou les lletres perquè la <b>A quedi al mig</b>, entre la P i la C (palanca de 3r grau). Mira el valor de Fa.',
      ok: g => g === 3, bad: () => 'La A ha de quedar entre la P i la C.', q: 'Amb la A al mig, Fa és sempre <b>més gran</b> que Fc?', ans: true,
      exp: 'Sí. A les de 3r grau fem més força que la càrrega, però la càrrega es mou més lluny i més de pressa (com el peix de la canya).' }
  ];
  let ti = 0;
  stage.innerHTML = `${steps(1)}
    <h2 class="t">La llei de la palanca</h2>
    <div class="card theory">Quan una palanca està en equilibri, es compleix:
      <div class="law">Fa · Da = Fc · Dc</div>
      <b>Da</b> és la distància de la A fins a la P i <b>Dc</b> la distància de la C fins a la P. Funciona igual per als tres graus. Arrossega les lletres sobre la barra (cada quadre és 1 m) i mira què passa amb la força que has de fer.</div>
    <svg class="obj" id="lv" viewBox="0 0 600 270" style="max-width:760px">
      ${Array.from({ length: L + 1 }, (_, i) => `<line x1="${X0 + i * k}" y1="150" x2="${X0 + i * k}" y2="162" stroke="#8a5a25" stroke-width="2"/><text x="${X0 + i * k}" y="178" text-anchor="middle" font-size="13" fill="#7a6a50">${i} m</text>`).join('')}
      <rect x="${X0 - 6}" y="136" width="${X1 - X0 + 12}" height="14" rx="6" fill="${W}" stroke="${WD}" stroke-width="2"/>
      <g id="lvdyn"></g>
    </svg>
    <div class="law" id="grade" style="font-size:17px"></div>
    <div class="calc" id="calc"></div>
    <div id="task" class="card"></div>
    <div id="msg"></div>
    <div class="row" id="btns"></div>`;
  const sv = $('lv'), dyn = $('lvdyn');
  const grade = () => { const s = Object.entries(pos).sort((a, b) => a[1] - b[1]); if (s[0][1] === s[1][1] || s[1][1] === s[2][1]) return 0; return { P: 1, C: 2, A: 3 }[s[1][0]]; };
  const fa = () => { const da = Math.abs(pos.A - pos.P), dc = Math.abs(pos.C - pos.P); return da === 0 ? Infinity : FC * dc / da; };
  const f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  function draw() {
    const g = grade(), F = fa(), da = Math.abs(pos.A - pos.P), dc = Math.abs(pos.C - pos.P);
    const x = v => X0 + v * k, up = g !== 1;
    const hF = Math.min(110, isFinite(F) ? F * 1.1 : 110);
    dyn.innerHTML = `
      <polygon points="${x(pos.P) - 16},182 ${x(pos.P) + 16},182 ${x(pos.P)},152" fill="#5f6b75"/>
      <g transform="translate(${x(pos.C)},116)" aria-hidden="true">
        <path d="M-12 -20 q12 -14 24 0" fill="none" stroke="#a0442c" stroke-width="4"/>
        <rect x="-22" y="-20" width="44" height="40" rx="12" fill="#e17055" stroke="#a0442c" stroke-width="2"/>
        <rect x="-22" y="-20" width="44" height="14" rx="7" fill="#d35400"/>
        <rect x="-13" y="4" width="26" height="12" rx="4" fill="#f0a487" stroke="#a0442c" stroke-width="1.5"/>
        <text y="14" text-anchor="middle" font-size="10" fill="#5a1f0e" font-weight="800">60 N</text></g>
      ${up ? `<g stroke="#00a36c" stroke-width="6" fill="#00a36c"><line x1="${x(pos.A)}" y1="${150 + Math.max(30, hF * 0.6)}" x2="${x(pos.A)}" y2="166"/><polygon points="${x(pos.A) - 10},170 ${x(pos.A) + 10},170 ${x(pos.A)},154" stroke="none"/></g>`
           : `<g stroke="#00a36c" stroke-width="6" fill="#00a36c"><line x1="${x(pos.A)}" y1="${136 - Math.max(30, hF * 0.6)}" x2="${x(pos.A)}" y2="120"/><polygon points="${x(pos.A) - 10},118 ${x(pos.A) + 10},118 ${x(pos.A)},134" stroke="none"/></g>`}
      ${['P', 'C', 'A'].map(q => `<g class="tok" data-k="${q}" transform="translate(${x(pos[q])},${q === 'P' ? 214 : q === 'C' ? 70 : (up ? 240 : 40)})"><circle r="17" fill="${{ P: '#d63031', C: '#0984e3', A: '#00a36c' }[q]}" stroke="#fff" stroke-width="3"/><text text-anchor="middle" dy="6" font-size="18" font-weight="800" fill="#fff" font-family="system-ui">${q}</text></g>`).join('')}
`;
    $('grade').textContent = g ? 'Ara és una palanca de ' + (g === 1 ? '1r' : g === 2 ? '2n' : '3r') + ' grau' : 'Separa les lletres';
    $('calc').innerHTML = g && isFinite(F)
      ? `Fa · Da = Fc · Dc → Fa · ${f1(da)} = 60 · ${f1(dc)} → <b>Fa = ${f1(F)} N</b> ${F < FC - 0.01 ? '(menys que Fc)' : F > FC + 0.01 ? '(més que Fc)' : '(igual que Fc)'}`
      : 'Posa cada lletra en un lloc diferent de la barra.';
    dyn.querySelectorAll('.tok').forEach(t => t.addEventListener('pointerdown', e => { e.preventDefault(); drag = t.dataset.k; sv.setPointerCapture(e.pointerId); }));
  }
  let drag = null;
  sv.addEventListener('pointermove', e => {
    if (!drag) return;
    const m = sv.getScreenCTM().inverse(); const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    const v = Math.max(0, Math.min(L, Math.round((q.x - X0) / k * 2) / 2));
    if (v !== pos[drag]) { pos[drag] = v; draw(); }
  });
  sv.addEventListener('pointerup', () => { drag = null; });
  function task() {
    const T = TASKS[ti];
    $('task').innerHTML = T.t; $('msg').innerHTML = '';
    $('btns').innerHTML = '<button id="chk">Comprova</button>';
    $('chk').onclick = () => {
      const g = grade();
      if (!T.ok(g, fa())) { $('msg').innerHTML = `<div class="card bad">${T.bad(g)}</div>`; return; }
      if (!T.q) return done();
      $('msg').innerHTML = `<div class="card theory">${T.q}</div>`;
      $('btns').innerHTML = '<button class="g sec" data-a="1">Sí</button><button class="g sec" data-a="0">No</button>';
      $('btns').querySelectorAll('button').forEach(b => b.onclick = () => {
        if ((b.dataset.a === '1') !== T.ans) { b.disabled = true; $('msg').innerHTML = `<div class="card bad">Torna a provar diverses posicions i fixa't en Fa. ${T.q}</div>`; return; }
        $('msg').innerHTML = `<div class="card ok">✅ ${T.exp}</div>`; done(true);
      });
    };
    function done(keep) {
      if (!keep) $('msg').innerHTML = '<div class="card ok">✅ Aconseguit! Com més a prop de la càrrega poses el punt de suport, menys força has de fer.</div>';
      ti++;
      $('btns').innerHTML = `<button id="nx">${ti < TASKS.length ? 'Següent repte →' : 'Següent: la palanca de la teva màquina →'}</button>`;
      $('nx').onclick = () => { if (ti < TASKS.length) task(); else ownLever(); };
    }
  }
  draw(); task();
}

// ---------- resum final ----------
function summary() {
  S.i = S.order.length + 1; progress(); $('progress').textContent = 'Activitat acabada';
  const d = new Date(), date = today();
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const mins = Math.max(1, Math.round((Date.now() - S.t0) / 60000));
  const nClass = S.order.length - GUIDED.length, err = S.pErr + S.gErr;
  const t1 = Date.now(), c = codePal(S.id, S.ok, S.pErr, S.help, S.attempt, S.t0, t1);
  const svg = cardSvg({
    kicker: 'Palanques (individual)', title: S.name, sub: `Activitat completada el ${date.split('-').reverse().join('/')} a les ${hm}`,
    rows: [['Graus encertats a la primera', `${S.ok} / ${nClass}`], ['Errors en col·locar P, C i A', String(S.pErr)], ['Hora d\'inici i de final', `${hhmm(minsOfDay(S.t0))} – ${hhmm(minsOfDay(t1))} (${mins} min)`], ['Intent en aquest ordinador', `${S.attempt}${S.attempt >= 7 ? ' o més' : ''}`],
      ['Mode', S.help ? 'Amb ajuda (6 palanques) · nota màxima AS' : 'Normal (12 palanques)']],
    note: 'Aquestes dades no s\'han enviat ni guardat enlloc.', codeTxt: c
  });
  stage.innerHTML = `${steps(3)}
    <div id="card">${svg}</div>
    <div class="row" style="justify-content:center"><button id="save">📷 Desa la imatge</button></div>
    <p style="text-align:center;font-size:14px;color:#6b5a40">Desa la imatge i enganxa-la a la diapositiva de la presentació de l'equip. També pots fer una captura de pantalla.</p>
    <div class="row" style="justify-content:center"><a href="maquina.html"><button class="sec">Ves a l'activitat principal: la màquina de Rube Goldberg →</button></a><button class="sec" id="again">Torna a començar</button></div>`;
  $('save').onclick = () => saveCard(svg, `palanques-${fileSafe(S.name)}.png`);
  $('again').onclick = () => location.reload();
}

// ---------- pàgina de verificació per a la docent ----------
// Una línia per alumne o equip: grup de classe, inicials i codi. Exemples:
//   3rE AFM P-ABCD-EFGH-JKLM        (resum individual de Palanques)
//   3rE AFM JPR L-ABCDE-FGHJ-KLMN    (fitxa d'equip de la llei de la palanca)
function checkLine(line) {
  const tk = line.trim().split(/\s+/).filter(Boolean);
  if (tk.length < 3) return null;
  const c = tk[tk.length - 1].toUpperCase(), grup = tk[0], inis = tk.slice(1, -1);
  const f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  if (c.startsWith('P')) {
    if (inis.length !== 1) return { who: tk.slice(0, -1).join(' '), kind: 'Palanques', ok: false, info: 'Un resum de Palanques és individual: escriu només unes inicials.' };
    const r = readPal(idPal(grup, inis[0]), c), who = grup + ' ' + inis[0].toUpperCase();
    if (!r) return { who, kind: 'Palanques', ok: false, info: 'El codi no té el format correcte (P-XXXX-XXXX-XXXX).' };
    if (!r.valid) return { who, kind: 'Palanques', ok: false, info: 'El codi no correspon a aquest alumne (inicials o dades canviades).' };
    return { who, kind: 'Palanques', ok: true, info: `${dayStr(r.day)}, ${hhmm(r.start)}–${hhmm(r.end)} · intent ${r.attempt}${r.attempt >= 7 ? '+' : ''} · graus encertats a la primera: ${r.ok} / ${r.help ? 3 : 9} · errors en col·locar P, C i A: ${r.err} · ${r.help ? 'amb ajuda (màx. AS)' : 'mode normal'}` };
  }
  if (c.startsWith('L')) {
    const t = teamFrom(grup, inis.join(' ')), who = tk.slice(0, -1).join(' ');
    if (t.err) return { who, kind: 'Llei', ok: false, info: t.err };
    const r = readLl(t, c);
    if (!r) return { who, kind: 'Llei', ok: false, info: 'El codi no té el format correcte (L-XXXXX-XXXX-XXXX).' };
    if (!r.valid) return { who, kind: 'Llei', ok: false, info: 'El codi no correspon a aquest equip (inicials o dades canviades).' };
    const o = OWN[r.piece], Fc = fcFor(t, r.piece), da = Math.abs(o.A - o.P), dc = Math.abs(o.C - o.P);
    return { who: t.label, kind: 'Llei', ok: true, info: `${dayStr(r.day)}, ${hhmm(r.start)}–${hhmm(r.end)} · intent ${r.attempt}${r.attempt >= 7 ? '+' : ''} · intents grau ${r.gTries} · intents càlcul ${r.cTries} · ${o.n} (${o.g === 1 ? '1r' : o.g === 2 ? '2n' : '3r'} grau) · Fc = ${Fc} N · Da = ${f1(da)} m · Dc = ${f1(dc)} m → Fa = ${f1(Fc * dc / da)} N` };
  }
  return { who: tk.slice(0, -1).join(' '), kind: '?', ok: false, info: 'El codi ha de començar per P (Palanques) o L (Llei de la palanca).' };
}
function verify() {
  $('cheat').hidden = true; document.querySelector('main').style.gridTemplateColumns = '1fr';
  stage.innerHTML = `<h1>Verificació de resums i fitxes</h1>
    <p class="lead">Escriu una línia per alumne o per equip: <b>grup de classe, inicials i codi</b>, tal com surten a la imatge. Pots enganxar-ne moltes alhora. Tot es calcula en aquest navegador; no s'envia res.</p>
    <div class="card theory" style="font-family:ui-monospace,Consolas,monospace;font-size:14px">3rE AFM P-ABCD-EFGH-JKLM &nbsp;&nbsp;← resum individual de Palanques<br>3rE AFM JPR L-ABCDE-FGHJ-KLMN &nbsp;&nbsp;← fitxa d'equip de la llei de la palanca</div>
    <label for="vl" style="font-weight:700">Línies a comprovar</label>
    <textarea id="vl" rows="8" style="width:100%;font:15px ui-monospace,Consolas,monospace;padding:10px;border-radius:10px;border:2px solid #d9c095"></textarea>
    <div class="row"><button id="vb">Comprova</button><button id="vx" class="sec">Esborra</button></div>
    <div id="vr"></div>
    <p style="font-size:14px;color:#6b5a40">Compara les dades que surten aquí amb les de la imatge. Si una imatge s'ha modificat, el codi no quadra.</p>`;
  $('vb').onclick = () => {
    const res = $('vl').value.split('\n').map(checkLine).filter(Boolean);
    if (!res.length) { $('vr').innerHTML = '<div class="card bad">Escriu almenys una línia amb el grup, les inicials i el codi.</div>'; return; }
    $('vr').innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:15px;background:#fff"><thead><tr style="background:#efe2c8"><th style="text-align:left;padding:6px">Alumne / equip</th><th style="text-align:left;padding:6px">Activitat</th><th style="padding:6px">Codi</th><th style="text-align:left;padding:6px">Dades del codi</th></tr></thead><tbody>${res.map(r => `<tr style="border-bottom:1px solid #eee3cc"><td style="padding:6px">${esc(r.who)}</td><td style="padding:6px">${r.kind}</td><td style="padding:6px;text-align:center">${r.ok ? '✅ vàlid' : '❌ no vàlid'}</td><td style="padding:6px">${esc(r.info)}</td></tr>`).join('')}</tbody></table>`;
  };
  $('vx').onclick = () => { $('vl').value = ''; $('vr').innerHTML = ''; };
}

// ---------- pantalla 3: llei de la palanca i anàlisi de la palanca de la màquina ----------
const OWN = {
  balanci: { n: 'Balancí', g: 1, C: 0, P: 4, A: 8 },
  catapulta: { n: 'Catapulta', g: 1, C: 0, P: 4.8, A: 6.3 },
  tisores: { n: 'Tisores', g: 1, A: 0, P: 1.9, C: 4.6 },
  carreto: { n: 'Carretó', g: 2, P: 0, C: 3.2, A: 6 },
  porta: { n: 'Porta batent', g: 2, P: 0, C: 1.7, A: 3.3 },
  cascanous: { n: 'Trencanous', g: 2, P: 0, C: 1.6, A: 4.4 },
  martell: { n: 'Martell', g: 3, P: 0, A: 2.5, C: 4.9 },
  canya: { n: 'Canya de pescar', g: 3, P: 0, A: 2.5, C: 6 }
};
function lleiIntro() {
  showRules(3);
  $('progress').textContent = '';
  stage.innerHTML = `${steps(0)}
    <h1>La llei de la palanca</h1>
    <p class="lead">Fes aquesta pantalla <b>quan ja tinguis feta la teva màquina de Rube Goldberg</b>. Primer descobriràs la llei de la palanca amb tres reptes i després calcularàs la força d'una de les palanques de la teva màquina.</p>
    <div class="card theory">Recorda: <b class="tk P">P</b> punt de suport · <b class="tk C">C</b> càrrega (Fc) · <b class="tk A">A</b> força aplicada (Fa). La lletra que queda al mig et diu el grau.</div>
    <p class="lead">Aquesta pantalla la feu <b>en equip</b>, perquè analitzareu una palanca de la màquina que heu fet junts. Escriviu el <b>grup de classe</b> i les <b>inicials de tots els membres de l'equip</b> (tres lletres cadascú, separades per espais).</p>
    <div class="row"><label>Grup de classe <input id="tg" type="text" placeholder="3rE" autocomplete="off" style="min-width:90px;width:100px"></label>
      <label>Inicials de l'equip <input id="ti" type="text" placeholder="AFM JPR" autocomplete="off" style="min-width:200px;text-transform:uppercase"></label></div>
    <div id="nmMsg"></div>
    <div class="row"><button id="go">Comença</button></div>`;
  $('go').onclick = () => {
    const t = teamFrom($('tg').value, $('ti').value);
    if (t.err) { $('nmMsg').innerHTML = `<div class="card bad">${t.err}</div>`; return; }
    S.team = t; S.t0 = Date.now(); S.attempt = nextAttempt('llei|' + t.key); $('who').textContent = '👥 ' + t.label; level3();
  };
}
// Equip: grup de classe + inicials (l'ordre de les inicials no importa)
function teamFrom(grup, inis) {
  const g = (grup || '').trim().replace(/\s+/g, '');
  const list = (inis || '').toUpperCase().trim().split(/[\s,;]+/).filter(Boolean);
  if (!/\d/.test(g) || g.length > 6) return { err: 'Escriviu el grup de classe, per exemple: 3rE.' };
  if (!list.length || list.length > 5 || list.some(x => !/^\p{L}\p{L}[\p{L}.]$/u.test(x))) return { err: 'Escriviu les inicials de cada membre (tres lletres: nom i dos cognoms), separades per espais. Per exemple: AFM JPR. Si algú només té un cognom, poseu un punt al final (AF.).' };
  const sorted = list.slice().sort();
  return { grup: g, ini: sorted, key: norm(g) + '|' + sorted.join(' '), label: g + ' ' + sorted.join(' ') };
}
// Cada equip i cada palanca tenen una càrrega diferent (sempre la mateixa per al mateix equip)
const FC_LIST = [10, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60];
const fcFor = (team, piece) => FC_LIST[fnv(`fc|${team.key}|${piece}`) % FC_LIST.length];
// Esquema d'una palanca amb P, C, A i les distàncies Da i Dc (el fan servir la pantalla i la fitxa)
function leverSchema(o, X0, X1, mid) {
  const f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  const span = Math.max(o.P, o.C, o.A), k = (X1 - X0) / span, x = v => X0 + v * k;
  const da = Math.abs(o.A - o.P), dc = Math.abs(o.C - o.P);
  const dim = (a, b, y, c, t) => `<line x1="${x(Math.min(a, b))}" y1="${y}" x2="${x(Math.max(a, b))}" y2="${y}" stroke="${c}" stroke-width="3" marker-start="url(#ar${mid})" marker-end="url(#ar${mid})"/><text x="${(x(a) + x(b)) / 2}" y="${y - 6}" text-anchor="middle" font-size="15" font-weight="700" fill="${c}">${t}</text>`;
  return `<defs><marker id="ar${mid}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#555"/></marker></defs>
    <rect x="${X0 - 6}" y="56" width="${X1 - X0 + 12}" height="14" rx="6" fill="${W}" stroke="${WD}" stroke-width="2"/>
    <polygon points="${x(o.P) - 14},100 ${x(o.P) + 14},100 ${x(o.P)},72" fill="#5f6b75"/>
    ${['P', 'C', 'A'].map(q => `<g transform="translate(${x(o[q])},38)"><circle r="15" fill="${{ P: '#d63031', C: '#0984e3', A: '#00a36c' }[q]}" stroke="#fff" stroke-width="3"/><text text-anchor="middle" dy="6" font-size="16" font-weight="800" fill="#fff" font-family="system-ui, Arial, sans-serif">${q}</text></g>`).join('')}
    ${dim(o.P, o.A, 128, '#00a36c', 'Da = ' + f1(da) + ' m')}${dim(o.P, o.C, 158, '#0984e3', 'Dc = ' + f1(dc) + ' m')}`;
}
function ownLever() {
  showRules(3);
  const keys = Object.keys(OWN);
  stage.innerHTML = `${steps(2)}
    <h2 class="t">La palanca de la teva màquina de Rube Goldberg</h2>
    <p class="lead">Tria una palanca que hagis fet servir a la teva màquina de Rube Goldberg. Les distàncies són les de la peça del simulador (1 quadre = 1 m). La càrrega (Fc) és la que li toca al vostre equip.</p>
    <div class="row"><label>Palanca: <select id="op">${keys.map(k => `<option value="${k}">${OWN[k].n}</option>`).join('')}</select></label>
      </div>
    <svg class="obj" id="ov" viewBox="0 0 600 180" style="max-width:760px" role="img" aria-label="Esquema de la palanca triada amb P, C, A i les distàncies"></svg>
    <div class="card theory" id="odata"></div>
    <div class="row">De quin grau és? <span id="og"></span></div>
    <div class="row"><label>Calcula la força aplicada: Fa = <input id="ofa" type="text" inputmode="decimal" style="min-width:110px"> N</label><button id="ochk">Comprova</button></div>
    <div id="msg"></div>`;
  const f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  let grade = 0, gTries = 0, cTries = 0, gradeOk = false;
  function draw() {
    const o = OWN[$('op').value], Fc = fcFor(S.team, $('op').value);
    const da = Math.abs(o.A - o.P), dc = Math.abs(o.C - o.P);
    $('ov').innerHTML = leverSchema(o, 60, 540, 'scr');
    $('odata').innerHTML = `Fc = <b>${Fc} N</b> · Da = <b>${f1(da)} m</b> · Dc = <b>${f1(dc)} m</b><br>Fórmula: <b>Fa · Da = Fc · Dc</b> → aïlla Fa.`;
    grade = 0; gTries = 0; cTries = 0; gradeOk = false; $('og').innerHTML = [1, 2, 3].map(g => `<button class="g sec" data-g="${g}">${g === 1 ? '1r' : g === 2 ? '2n' : '3r'}</button>`).join(' ');
    $('og').querySelectorAll('button').forEach(b => b.onclick = () => { grade = +b.dataset.g; $('og').querySelectorAll('button').forEach(q => q.classList.toggle('sec', q !== b)); });
    $('msg').innerHTML = ''; $('ofa').value = '';
  }
  $('op').onchange = draw; draw();
  $('ochk').onclick = () => {
    const key = $('op').value, o = OWN[key], Fc = fcFor(S.team, key);
    const da = Math.abs(o.A - o.P), dc = Math.abs(o.C - o.P), fa = Fc * dc / da;
    const v = parseFloat($('ofa').value.replace(',', '.'));
    if (!grade) { $('msg').innerHTML = '<div class="card bad">Tria primer el grau de la palanca.</div>'; return; }
    if (!gradeOk) { gTries++; if (grade === o.g) gradeOk = true; }
    if (grade !== o.g) { $('msg').innerHTML = '<div class="card bad">El grau no és correcte. Mira quina lletra queda al mig.</div>'; return; }
    cTries++;
    if (!isFinite(v) || Math.abs(v - fa) > Math.max(0.3, fa * 0.03)) { $('msg').innerHTML = `<div class="card bad">El valor de Fa no és correcte. Pista: Fa = Fc · Dc / Da = ${Fc} · ${f1(dc)} / ${f1(da)}.</div>`; return; }
    const what = fa < Fc - 0.01 ? 'Cal fer <b>menys força</b> que la càrrega: la palanca ajuda a estalviar força.' : fa > Fc + 0.01 ? 'Cal fer <b>més força</b> que la càrrega, però la càrrega es mou més lluny i més de pressa.' : 'Cal fer la <b>mateixa força</b> que la càrrega.';
    const t1 = Date.now();
    const whatTxt = what.replace(/<[^>]+>/g, '');
    const gTxt = o.g === 1 ? '1r' : o.g === 2 ? '2n' : '3r';
    const svg = cardSvg({
      kicker: 'Llei de la palanca (equip)', title: `${o.n} · palanca de ${gTxt} grau`, sub: `Equip ${S.team.label} · ${today().split('-').reverse().join('/')}`,
      rows: [['Càrrega', `Fc = ${Fc} N`], ['Distància de A a P', `Da = ${f1(da)} m`], ['Distància de C a P', `Dc = ${f1(dc)} m`],
        ['Llei de la palanca', `Fa · ${f1(da)} = ${Fc} · ${f1(dc)}`], ['Força aplicada', `Fa = ${f1(fa)} N`],
        ['Intents fins a encertar el grau', String(gTries)], ['Intents fins a encertar el càlcul', String(cTries)],
        ['Hora d\'inici i de final', `${hhmm(minsOfDay(S.t0))} – ${hhmm(minsOfDay(t1))}`], ['Intent en aquest ordinador', `${S.attempt}${S.attempt >= 7 ? ' o més' : ''}`]],
      extra: `<g transform="translate(60,0)">${leverSchema(o, 0, 600, 'card')}</g><text x="360" y="198" font-size="16" fill="#2b2a28" text-anchor="middle">${esc(whatTxt)}</text>`,
      extraH: 210, note: 'Aquestes dades no s\'han enviat ni guardat enlloc.', codeTxt: codeLl(S.team, key, gTries, cTries, S.attempt, S.t0, t1)
    });
    stage.innerHTML = `${steps(3)}
      <div id="card">${svg}</div>
      <div class="row" style="justify-content:center"><button id="save">📷 Desa la imatge</button></div>
      <p style="text-align:center;font-size:14px;color:#6b5a40">Deseu la imatge i enganxeu-la a la diapositiva de la palanca de la presentació de l'equip.</p>
      <div class="row" style="justify-content:center"><button class="sec" id="again">Calcula una altra palanca</button><a href="maquina.html"><button class="sec">Torna a la màquina</button></a></div>`;
    $('save').onclick = () => saveCard(svg, `llei-palanca-${fileSafe(S.team.label)}-${key}.png`);
    $('again').onclick = ownLever;
  };
}

if (LLEI) {
  document.title = 'Taller de màquines simples · La llei de la palanca';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === 'palanques.html?llei'));
}
if (new URLSearchParams(location.search).has('verifica')) verify(); else if (LLEI) lleiIntro(); else intro();
window.__pal = { S, OBJ };
