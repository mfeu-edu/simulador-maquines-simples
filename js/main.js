// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { TASKS, CATALOG, CHALLENGES } from './data.js';
import { buildPiece } from './pieces.js';
import { buildPalette, renderInspector, renderChallenges, renderAnalysis, reqOk } from './ui.js';
import { encodeState, decodeState } from './link.js';

const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const W = 28, HH = 36, SNAP = 0.5, MAXP = 30, MID = W / 2;
const XMIN = -22, XMAX = 50; // zona on es poden col·locar peces: 72 d'ample i 36 d'alt (la vista inicial en mostra la part central)
const VIEWW = 40; // amplada que es veu en centrar la vista
const DEFROT = { rampa: -20, rampaL: -20 };
const DEFM = { carreto: 1, cascanous: 1 }; // neixen voltejats: s'aixeca l'extrem esquerre i bolquen cap a la dreta
// Peces que «s'enganxen» a la superfície de sota quan es col·loquen o s'arrosseguen (mig alt de la peça)
const SETTLE = { bola: 0.4, bolaP: 0.55, caixa: 0.5, domino: 0.8 };
function settle(p, free) {
  const h = SETTLE[p.t]; if (h == null || free || !ctx.world) return;
  const from = new CANNON.Vec3(p.x, p.y + h + 0.3, 0), to = new CANNON.Vec3(p.x, p.y - h - 2.0, 0);
  let best = null;
  ctx.world.raycastAll(from, to, { skipBackfaces: true }, r => {
    const u = r.body.userData; if (u && u.pid === p.id) return;
    if (!best || r.distance < best.distance) best = { distance: r.distance, y: r.hitPointWorld.y };
  });
  if (best) p.y = Math.round((best.y + h + 0.02) * 100) / 100;
}

const state = { analyze: Q.has('analitza'), pieces: [], task: 0, zone: 'all', next: 1, sel: null, sels: new Set(), stamp: 0, tool: null, playing: false, won: false, cinema: false };
const done = new Set();
try { JSON.parse(localStorage.getItem('mq_ch3') || '[]').forEach(i => done.add(i)); } catch (e) { /* res */ }

// ---------- Escena ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
let light = Q.has('lleuger');
try { if (localStorage.getItem('mq_light') === '1') light = true; } catch (e) { /* res */ }
renderer.shadowMap.enabled = !light;
renderer.setPixelRatio(light ? 1 : Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3ecdf);
const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 200);
scene.add(new THREE.HemisphereLight(0xffffff, 0xcdb894, 0.95));
const sun = new THREE.DirectionalLight(0xffffff, 0.9);
sun.position.set(8, 24, 18); sun.castShadow = !light;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 30, bottom: -8, near: 1, far: 80 });
sun.target.position.set(MID, 4, 0);
scene.add(sun, sun.target);

const SHW = 70;
const matCache = {};
// textura de fusta generada per codi (sense imatges externes)
const woodTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(110,70,30,${0.08 + Math.random() * 0.14})`; g.lineWidth = 1 + Math.random() * 2.5;
    const y = Math.random() * 64; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 30 + i) * 3); g.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const WOOD = new Set([0xd9a566, 0xb07a45, 0x8a5a25, 0xc98a4b, 0x8a5a2b, 0xb9770e, 0xc8a06a, 0xd9822b, 0xa0763d, 0xcfa46e]);
const mat = c => matCache[c] || (matCache[c] = WOOD.has(c) ? new THREE.MeshLambertMaterial({ color: c, map: woodTex }) : new THREE.MeshLambertMaterial({ color: c }));

// fons estàtic: terra, paret amb quadrícula, línia de tram
const floor = new THREE.Mesh(new THREE.BoxGeometry(100, 1, 5), mat(0xcfa46e));
floor.position.set(MID, -0.5, 0); floor.receiveShadow = true; scene.add(floor);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(100, 44), mat(0xf6f0e3));
wall.position.set(MID, 17, -2.6); wall.receiveShadow = true; scene.add(wall);
const grid = new THREE.GridHelper(100, 100, 0xd8c7a4, 0xe4d6b8);
grid.rotation.x = Math.PI / 2; grid.position.set(MID, 17, -2.55); scene.add(grid);
const mid = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 44), new THREE.MeshBasicMaterial({ color: 0xb5793a, transparent: true, opacity: 0.45 }));
mid.position.set(MID, 17, -2.5); scene.add(mid);
const shade = new THREE.Mesh(new THREE.PlaneGeometry(SHW, 60), new THREE.MeshBasicMaterial({ color: 0x6b4a1f, transparent: true, opacity: 0.16 }));
shade.position.z = 2.2; shade.visible = false; scene.add(shade);
// marc discontinu que mostra fins on es poden posar peces
{
  const pts = [XMIN - 0.6, 0, XMIN - 0.6, HH + 1.2, XMAX + 0.6, HH + 1.2, XMAX + 0.6, 0];
  const g = new THREE.BufferGeometry().setFromPoints([0, 2, 4, 6].map(i => new THREE.Vector3(pts[i], pts[i + 1], -2.5)));
  const fr = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0x8a5a25, dashSize: 1, gapSize: 0.6 }));
  fr.computeLineDistances(); scene.add(fr);
}
const ghost = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.4, 20), new THREE.MeshBasicMaterial({ color: 0xe17055, depthTest: false }));
ghost.visible = false; ghost.renderOrder = 20; scene.add(ghost);
const selBox = new THREE.Box3Helper(new THREE.Box3(), 0xe17055); selBox.visible = false; scene.add(selBox);
const multiBoxes = []; // requadres quan hi ha diverses peces seleccionades

// ---------- Món físic ----------
const ctx = { scene, world: null, parts: [], extra: [], markers: [], ticks: [], upds: [], info: {}, mat, task: TASKS[0], onSuccess, onMech, showMarks: () => state.analyze };

function clearWorld() {
  ctx.simT = 0;
  for (const p of ctx.parts) { scene.remove(p.mesh); p.mesh.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  for (const e of ctx.extra) { scene.remove(e); e.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  Object.assign(ctx, { parts: [], extra: [], markers: [], ticks: [], upds: [], info: {}, goal: null });
}

// Desament automàtic al mateix ordinador: si l'alumne canvia de pantalla o tanca la pestanya, no perd la màquina
function autosave() {
  if (!booted) return;
  try { localStorage.setItem('mq_autosave', JSON.stringify({ task: state.task, d: state.stamp, pieces: state.pieces.map(({ t, x, y, r, m }) => ({ t, x, y, r, m })) })); } catch (e) { /* res */ }
}
let booted = false, lastSig = null;
// ---------- Enllaç sempre al dia ----------
// L'adreça del navegador (#m=...) s'actualitza a cada canvi, i el botó avisa si cal tornar a copiar l'enllaç per a la presentació.
const stampTxt = d => { if (!d) return ''; const t = new Date(d * 60000), z = n => String(n).padStart(2, '0'); return `${z(t.getDate())}/${z(t.getMonth() + 1)}/${t.getFullYear()} a les ${z(t.getHours())}:${z(t.getMinutes())}`; };
let curCode = '';
const lastCopied = () => { try { return localStorage.getItem('mq_lastlink') || ''; } catch (e) { return ''; } };
function markCopied(code) { try { localStorage.setItem('mq_lastlink', code); } catch (e) { /* res */ } linkBadge(); }
const linkDirty = () => state.pieces.length > 0 && curCode && curCode !== lastCopied();
function linkBadge() {
  const b = $('btnLink'), d = linkDirty();
  b.classList.toggle('warn', !!d);
  b.textContent = d ? '🔗 Copia l\'enllaç nou' : '🔗 Enllaç de la màquina';
  b.title = d ? 'Has fet canvis a la màquina: copia l\'enllaç nou i substitueix l\'antic a la presentació.' : 'Copia l\'enllaç de la màquina per posar-lo a la presentació.';
}
async function syncLink() {
  const sig = lastSig, code = await encodeState(state);
  if (sig !== lastSig) return; // ja hi ha hagut un altre canvi
  curCode = code;
  try { history.replaceState(null, '', state.pieces.length ? '#m=' + code : location.pathname + location.search); } catch (e) { /* res */ }
  linkBadge();
}
addEventListener('beforeunload', e => { if (linkDirty()) { e.preventDefault(); e.returnValue = ''; } });
function rebuild() {
  try { cam.goal = null; cam.follow = null; } catch (e) { /* encara no existeix */ }
  const sig = JSON.stringify([state.task, state.pieces.map(({ t, x, y, r, m }) => [t, x, y, r, m])]);
  if (booted && sig !== lastSig) { if (lastSig !== null) state.stamp = Math.round(Date.now() / 60000); lastSig = sig; syncLink(); }
  autosave();
  clearWorld();
  const w = ctx.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
  w.defaultContactMaterial.friction = 0.18; w.defaultContactMaterial.restitution = 0.12;
  w.solver.iterations = 14; w.allowSleep = false;
  ctx.domMat = new CANNON.Material('domino');
  w.addContactMaterial(new CANNON.ContactMaterial(ctx.domMat, ctx.domMat, { friction: 0.02, restitution: 0 }));
  // Dòmino contra bola: sense fregament, així el dòmino llisca sobre la bola i l'empeny en lloc de quedar-s'hi recolzat
  ctx.ballMat = new CANNON.Material('bola');
  w.addContactMaterial(new CANNON.ContactMaterial(ctx.domMat, ctx.ballMat, { friction: 0, restitution: 0.15 }));
  const fb = new CANNON.Body({ mass: 0 }); fb.addShape(new CANNON.Box(new CANNON.Vec3(50, 0.5, 2.5))); fb.position.set(MID, -0.5, 0); w.addBody(fb);
  ctx.task = TASKS[state.task];
  for (const p of state.pieces) buildPiece(ctx, p);
  state.won = false; state.playing = false; setPlayUi();
  $('banner').hidden = true;
  shade.visible = state.zone !== 'all'; mid.visible = state.zone !== 'all';
  if (state.zone === 'A') shade.position.x = MID + SHW / 2; else shade.position.x = MID - SHW / 2;
  shade.position.y = 10;
  updateSel(); updateCount(); sync();
}

function sync() { for (const p of ctx.parts) { p.mesh.position.copy(p.body.position); p.mesh.quaternion.copy(p.body.quaternion); } ctx.upds.forEach(f => f()); }

// ---------- Èxit i confeti ----------
let conf = null;
// Reptes que es completen quan una peça es posa en marxa (sense haver d'arribar a l'objectiu)
function onMech(ev) {
  let nou = false;
  CHALLENGES.forEach((c, i) => { if (c.ev === ev && !done.has(i) && reqOk(c, state.pieces)) { done.add(i); nou = true; } });
  if (!nou) return;
  try { localStorage.setItem('mq_ch3', JSON.stringify([...done])); } catch (e) { /* res */ }
  renderChallenges($('chList'), done); toast('✅ Repte superat!');
}
function onSuccess() {
  const goalP = state.pieces.find(q => q.t === 'diana'); // la càmera cinema acaba centrada a l'objectiu
  if (goalP) cam.goal = { position: { x: goalP.x, y: goalP.y }, world: ctx.world };
  if (state.won || !state.playing) return;
  state.won = true;
  const t = TASKS[state.task];
  $('banner').textContent = '🎉 ' + t.ok; $('banner').hidden = false;
  if (ctx.goal) ctx.goal.win();
  const d = state.pieces.find(p => p.t === 'diana');
  const n = 160, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos.set([d.x, d.y + 1, 0.8], i * 3); vel.push([(Math.random() - 0.5) * 9, Math.random() * 9 + 3, (Math.random() - 0.5) * 3]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.28, color: 0xffd25e, depthTest: false }));
  pts.renderOrder = 30; scene.add(pts); conf = { pts, vel, t: 0 };
  CHALLENGES.forEach((c, i) => { if (!c.ev && reqOk(c, state.pieces)) done.add(i); });
  try { localStorage.setItem('mq_ch3', JSON.stringify([...done])); } catch (e) { /* res */ }
  renderChallenges($('chList'), done);
}

// ---------- Selecció i inspector ----------
function updateSel() {
  for (const id of [...state.sels]) if (!state.pieces.some(q => q.id === id)) state.sels.delete(id);
  if (state.sel && !state.sels.has(state.sel)) state.sels.add(state.sel);
  multiBoxes.forEach(b => { b.visible = false; });
  if (state.sels.size > 1) {
    scene.updateMatrixWorld(true); selBox.visible = false;
    [...state.sels].forEach((id, i) => {
      if (!multiBoxes[i]) { multiBoxes[i] = new THREE.Box3Helper(new THREE.Box3(), 0xe17055); scene.add(multiBoxes[i]); }
      const box = multiBoxes[i].box.makeEmpty();
      scene.traverse(o => { if (o.userData.pid === id && o.isMesh) box.expandByObject(o); });
      multiBoxes[i].visible = !box.isEmpty();
    });
    $('insBody').innerHTML = `<p><b>Has seleccionat ${state.sels.size} peces.</b></p><p>Arrossega'n una i es mouran totes juntes. També les pots duplicar o eliminar totes alhora. Per treure'n una de la selecció, torna-hi a fer clic amb la tecla <b>Ctrl</b> premuda (o amb el botó <b>☑ Diverses</b> actiu).</p>`;
    return;
  }
  const p = state.pieces.find(q => q.id === state.sel);
  if (!p) { selBox.visible = false; $('insBody').textContent = 'Prem el botó Cursor i fes clic en una peça del tauler per saber què fa i com s\'utilitza.'; return; }
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3();
  scene.traverse(o => { if (o.userData.pid === p.id && o.isMesh) box.expandByObject(o); });
  if (!box.isEmpty()) { selBox.box.copy(box); selBox.visible = true; }
  renderInspector($('insBody'), p, ctx.info[p.id], state.analyze);
}
function updateCount() {
  $('count').textContent = `Peces: ${state.pieces.length} / ${MAXP}`;
  if (state.analyze) renderAnalysis($('anaBody'), state.pieces);
}

// ---------- Interacció ----------
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), ndc = new THREE.Vector2();
function worldPt(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const v = new THREE.Vector3(); ray.ray.intersectPlane(plane, v);
  return v;
}
const snap = (v, fine) => { const s = fine ? 0.1 : SNAP; return Math.round(v / s) * s; };
function clampPt(p, t, fine) {
  let x = Math.min(XMAX, Math.max(XMIN, snap(p.x, fine))), y = Math.min(HH, Math.max(0.5, snap(p.y, fine)));
  if (state.zone === 'A') x = Math.min(x, MID - 0.5);
  if (state.zone === 'B') x = Math.max(x, MID + 0.5);
  if (t === 'politja' || t === 'polispast') y = Math.max(y, 7.5);
  return { x, y };
}
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  for (const h of ray.intersectObjects(scene.children, true)) if (h.object.userData.pid) return h.object.userData.pid;
  return null;
}
let drag = null, orbit = null;
const cam = { az: -0.25, el: 0.12, dist: 36, tx: MID, ty: 7.5, v3d: true, px: 0, py: 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptrs = new Map(); let pinch = null, panning = null;
function panBy(dx, dy) {
  const r = canvas.getBoundingClientRect();
  const k = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (cam.cur ?? cam.dist) / r.height;
  cam.px = clamp(cam.px - dx * k, XMIN - MID - 4, XMAX - MID + 4); cam.py = clamp(cam.py + dy * k, -12, HH - 4);
}
function centerView() { cam.px = 0; cam.py = 0; cam.dist = cam.fit; cam.az = -0.25; cam.el = 0.12; }

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { // dos dits: zoom i desplaçament de la vista
    drag = null; orbit = null; panning = null;
    const [a, b] = [...ptrs.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, dist: cam.dist, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; return;
  }
  if (ptrs.size > 2) return;
  if (e.button === 1 || (e.button === 2 && e.shiftKey)) { panning = { x: e.clientX, y: e.clientY }; return; }
  if (e.button === 2) { orbit = { x: e.clientX, y: e.clientY, az: cam.az, el: cam.el }; return; }
  if (state.playing) { if (state.tool || pick(e)) toast('Per afegir, moure o girar peces, primer prem ⟲ Reinicia: la simulació ha d\'estar aturada.'); return; }
  const pt = worldPt(e);
  if (state.tool) {
    if (state.pieces.length >= MAXP) { say('Has arribat al màxim de peces (30).'); return; }
    const c = clampPt(pt, state.tool, e.shiftKey), t = state.tool;
    const np = { id: state.next++, t, x: c.x, y: c.y, r: DEFROT[t] ?? 0, m: DEFM[t] ?? 0 };
    settle(np, e.shiftKey);
    mutate(() => { state.pieces.push(np); state.sel = np.id; });
    pickTool(null); // després de posar una peça, torna al mode Cursor
    toast('Peça col·locada. Ara la pots moure, girar o voltejar. Per posar-ne una altra, tria-la a l\'esquerra.'); return;
  }
  const id = pick(e), add = e.ctrlKey || e.metaKey || multiMode;
  if (add) { // Ctrl+clic (o botó «Diverses»): afegeix o treu peces de la selecció
    if (!id) { rect = { x: e.clientX, y: e.clientY, keep: new Set(state.sels) }; showRect(e); return; } // arrossegar el fons dibuixa un requadre
    if (state.sels.has(id) && state.sels.size > 1 && !e.altKey) { state.sels.delete(id); state.sel = [...state.sels].pop() ?? null; updateSel(); return; }
    state.sels.add(id); state.sel = id;
  } else if (!(id && state.sels.has(id) && state.sels.size > 1)) { state.sels.clear(); state.sel = id; if (id) state.sels.add(id); }
  else state.sel = id;
  updateSel();
  if (!id) panning = { x: e.clientX, y: e.clientY }; // arrossegar el fons mou la vista
  if (id) drag = { ids: [...state.sels], pt, orig: new Map(state.pieces.filter(q => state.sels.has(q.id)).map(q => [q.id, { x: q.x, y: q.y }])), id, moved: false, snap: JSON.stringify(state.pieces) };
});
canvas.addEventListener('pointermove', e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    cam.dist = clamp(pinch.dist * pinch.d / d, 8, 120); panBy(mx - pinch.mx, my - pinch.my); pinch.mx = mx; pinch.my = my; return;
  }
  if (panning) { panBy(e.clientX - panning.x, e.clientY - panning.y); panning.x = e.clientX; panning.y = e.clientY; return; }
  if (orbit) {
    cam.az = Math.max(-1.1, Math.min(1.1, orbit.az - (e.clientX - orbit.x) * 0.006));
    cam.el = Math.max(-0.1, Math.min(0.8, orbit.el + (e.clientY - orbit.y) * 0.006)); return;
  }
  const pt = worldPt(e);
  if (state.tool && !state.playing) { const c = clampPt(pt, state.tool, e.shiftKey); ghost.position.set(c.x, c.y, 1); ghost.visible = true; } else ghost.visible = false;
  if (rect) { showRect(e); return; }
  if (drag && !state.playing) {
    const o = drag.orig.get(drag.id);
    if (drag.ids.length === 1) {
      const p = state.pieces.find(q => q.id === drag.id), c = clampPt({ x: o.x + pt.x - drag.pt.x, y: o.y + pt.y - drag.pt.y }, p.t, e.shiftKey);
      const tmp = { ...p, x: c.x, y: c.y }; settle(tmp, e.shiftKey); c.y = tmp.y;
      if (c.x !== p.x || c.y !== p.y) { if (!drag.moved) { pushHist(drag.snap); } p.x = c.x; p.y = c.y; drag.moved = true; dirty = true; }
    } else { // totes les peces seleccionades es mouen igual i mantenen les distàncies entre elles
      const s = e.shiftKey ? 0.1 : SNAP, rnd = v => Math.round(v / s) * s;
      let dx = rnd(pt.x - drag.pt.x), dy = rnd(pt.y - drag.pt.y), lx = -1e9, hx = 1e9, ly = -1e9, hy = 1e9;
      for (const p of state.pieces) {
        const q = drag.orig.get(p.id); if (!q) continue;
        lx = Math.max(lx, XMIN - q.x, state.zone === 'B' ? MID + 0.5 - q.x : -1e9); hx = Math.min(hx, XMAX - q.x, state.zone === 'A' ? MID - 0.5 - q.x : 1e9);
        ly = Math.max(ly, 0.5 - q.y, (p.t === 'politja' || p.t === 'polispast') ? 7.5 - q.y : -1e9); hy = Math.min(hy, HH - q.y);
      }
      dx = Math.min(hx, Math.max(lx, dx)); dy = Math.min(hy, Math.max(ly, dy));
      const p0 = state.pieces.find(q => q.id === drag.id);
      if (Math.abs(p0.x - (o.x + dx)) > 1e-6 || Math.abs(p0.y - (o.y + dy)) > 1e-6) {
        if (!drag.moved) pushHist(drag.snap);
        for (const p of state.pieces) { const q = drag.orig.get(p.id); if (q) { p.x = +(q.x + dx).toFixed(2); p.y = +(q.y + dy).toFixed(2); } }
        drag.moved = true; dirty = true;
      }
    }
  }
});
// Requadre de selecció (Ctrl + arrossegar el fons, o amb el botó «Diverses» actiu)
let rect = null, multiMode = false;
function showRect(e) {
  const el = $('selRect'), st = $('stage').getBoundingClientRect();
  const x0 = Math.min(rect.x, e.clientX), y0 = Math.min(rect.y, e.clientY), x1 = Math.max(rect.x, e.clientX), y1 = Math.max(rect.y, e.clientY);
  Object.assign(el.style, { left: x0 - st.left + 'px', top: y0 - st.top + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px' }); el.hidden = false;
  state.sels = new Set(rect.keep);
  for (const p of state.pieces) { const [sx, sy] = window.__sim.toScreen(p.x, p.y); if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) state.sels.add(p.id); }
  state.sel = [...state.sels].pop() ?? null; updateSel();
}
const endPtr = e => { if (rect) { rect = null; $('selRect').hidden = true; } ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { orbit = null; drag = null; panning = null; } };
canvas.addEventListener('pointerup', endPtr);
canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('pointerleave', () => { ghost.visible = false; });
canvas.addEventListener('wheel', e => { e.preventDefault(); cam.dist = clamp(cam.dist * (e.deltaY > 0 ? 1.08 : 0.92), 8, 120); }, { passive: false });
let dirty = false;

// ---------- Historial (desfés / refés) i avisos ----------
const hist = { u: [], r: [] };
function pushHist(snap) { hist.u.push(snap); if (hist.u.length > 100) hist.u.shift(); hist.r.length = 0; histUi(); }
function mutate(fn) { if (state.playing) return; pushHist(JSON.stringify(state.pieces)); fn(); rebuild(); }
function histUi() { $('btnUndo').disabled = !hist.u.length; $('btnRedo').disabled = !hist.r.length; }
function undo() {
  if (!hist.u.length) return;
  hist.r.push(JSON.stringify(state.pieces)); state.pieces = JSON.parse(hist.u.pop());
  if (!state.pieces.some(q => q.id === state.sel)) state.sel = null;
  rebuild(); histUi(); toast('Acció desfeta.');
}
function redo() {
  if (!hist.r.length) return;
  hist.u.push(JSON.stringify(state.pieces)); state.pieces = JSON.parse(hist.r.pop());
  if (!state.pieces.some(q => q.id === state.sel)) state.sel = null;
  rebuild(); histUi(); toast('Acció refeta.');
}
function toast(s) { const t = $('toast'); t.textContent = s; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 4500); }

function onlyOne() { if (state.sels.size > 1) { say('Per girar o voltejar, selecciona només una peça.'); return true; } return false; }
function rotateSel(d) {
  if (onlyOne()) return;
  const p = state.pieces.find(q => q.id === state.sel); if (!p || state.playing) return;
  if (p.t === 'prestatge') { say('El prestatge sempre és horitzontal. Si vols inclinar-lo, fes servir una rampa.'); return; }
  let r = ((p.r ?? 0) + d + 360) % 360;
  if ((p.t === 'rampa' || p.t === 'rampaL') && r % 180 === 0) r = (r + d + 360) % 360; // una rampa mai és horitzontal
  mutate(() => { p.r = r; });
}
const NOFLIP = new Set(['prestatge', 'cargol', 'diana', 'bola', 'bolaP', 'roda', 'caixa', 'noria']);
function flipSel(dir) {
  if (onlyOne()) return;
  const p = state.pieces.find(q => q.id === state.sel); if (!p || state.playing) return;
  if (NOFLIP.has(p.t)) { say('Aquesta peça és igual pels dos costats: no cal voltejar-la.'); return; }
  if (dir === 'v' && (p.t === 'politja' || p.t === 'polispast')) { say('Aquesta peça només es pot voltejar horitzontalment (⇋).'); return; }
  mutate(() => { p.m = p.m ? 0 : 1; p.r = (((dir === 'h' ? -(p.r ?? 0) : 180 - (p.r ?? 0)) % 360) + 360) % 360; });
}
function delSel() {
  if (state.playing) return;
  if (!state.sel && !state.sels.size) return;
  const del = new Set(state.sels); if (state.sel) del.add(state.sel);
  mutate(() => { state.pieces = state.pieces.filter(q => !del.has(q.id)); state.sel = null; state.sels.clear(); });
  if (del.size > 1) toast(`He eliminat ${del.size} peces. Si t'has equivocat, prem ↩ Desfés.`);
}
addEventListener('keydown', e => {
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); redo(); return; }
  if (e.key === 'q' || e.key === 'Q') rotateSel(15);
  else if (e.key === 'e' || e.key === 'E') rotateSel(-15);
  else if (e.key === 'Delete' || e.key === 'Backspace') delSel();
  else if (e.key === 'h' || e.key === 'H') flipSel('h');
  else if (e.key === 'v' || e.key === 'V') flipSel('v');
  else if (e.key === 'Escape') { if (!state.tool && state.sels.size) { state.sels.clear(); state.sel = null; updateSel(); } pickTool(null); }
  else if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) { e.preventDefault(); state.sels = new Set(state.pieces.map(q => q.id)); state.sel = [...state.sels].pop() ?? null; updateSel(); }
  else if (e.key.startsWith('Arrow')) { e.preventDefault(); const k = 40; panBy(e.key === 'ArrowLeft' ? k : e.key === 'ArrowRight' ? -k : 0, e.key === 'ArrowUp' ? k : e.key === 'ArrowDown' ? -k : 0); }
  else if (e.key === '0' || e.key === 'Home') centerView();
});

// ---------- Interfície ----------
const pal = buildPalette($('pieceList'), pickTool);
function pickTool(t) {
  state.tool = (t && state.tool !== t) ? t : null;
  pal.setActive(state.tool); ghost.visible = false;
  for (const id of ['btnCursor', 'btnCursorP']) $(id).classList.toggle('on', !state.tool);
  const def = state.tool && CATALOG.find(c => c.t === state.tool);
  $('hint').textContent = def ? `Col·locant: ${def.n} · Per seleccionar peces del tauler, prem 🖱️ Cursor (o Esc)` : '';
}
function say(s) { toast(s); }
function setPlayUi() {
  $('btnPlay').textContent = state.playing ? '⏸ Pausa' : '▶ Engega';
  for (const id of ['btnRotL', 'btnRotR', 'btnFlipH', 'btnFlipV', 'btnDup', 'btnDel', 'btnClear', 'btnMulti']) $(id).disabled = state.playing;
}
TASKS.forEach((t, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${t.e} ${t.n}`; $('taskSel').appendChild(o); });
$('taskSel').onchange = e => { state.task = +e.target.value; rebuild(); };
$('zoneSel').onchange = e => { state.zone = e.target.value; rebuild(); };
$('btnPlay').onclick = () => { state.playing = !state.playing; if (state.playing) pickTool(null); setPlayUi(); };
$('btnReset').onclick = () => { cam.follow = null; cam.goal = null; rebuild(); };
$('btnRotL').onclick = () => rotateSel(15);
$('btnRotR').onclick = () => rotateSel(-15);
$('btnCenter').onclick = centerView;
$('btnUndo').onclick = undo;
$('btnRedo').onclick = redo;
$('btnFlipH').onclick = () => flipSel('h');
$('btnFlipV').onclick = () => flipSel('v');
$('btnCursor').onclick = () => pickTool(null);
$('btnMulti').onclick = () => {
  multiMode = !multiMode; $('btnMulti').classList.toggle('on', multiMode); $('btnMulti').setAttribute('aria-pressed', multiMode);
  if (multiMode) { pickTool(null); toast('Selecció de diverses peces: fes clic a cada peça, o arrossega pel fons per fer un requadre. Després arrossega\'n una per moure-les totes.'); }
};
$('btnCursorP').onclick = () => pickTool(null);
pickTool(null);
$('btnDel').onclick = delSel;
$('btnDup').onclick = () => {
  const src = state.pieces.filter(q => state.sels.has(q.id) || q.id === state.sel); if (!src.length) return;
  if (state.pieces.length + src.length > MAXP) { say(`No hi caben: el màxim és de ${MAXP} peces.`); return; }
  mutate(() => {
    const nw = src.map(p => { const c = clampPt({ x: p.x + 1, y: p.y + 1 }, p.t); return { ...p, id: state.next++, x: c.x, y: c.y }; });
    state.pieces.push(...nw); state.sels = new Set(nw.map(n => n.id)); state.sel = nw[nw.length - 1].id;
  });
};
$('btnClear').onclick = () => { if (!state.pieces.length || confirm('Vols buidar tot el tauler? (Pots recuperar-lo amb ↩ Desfés.)')) mutate(() => { state.pieces = []; state.sel = null; }); };
$('btnView').onclick = () => { cam.v3d = !cam.v3d; cam.az = cam.v3d ? -0.25 : 0; cam.el = cam.v3d ? 0.12 : 0; };
$('btnCinema').onclick = () => { state.cinema = !state.cinema; $('btnCinema').classList.toggle('primary', state.cinema); };
$('btnShot').onclick = () => {
  renderer.render(scene, camera);
  canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'la-meva-maquina.png'; a.click(); }, 'image/png');
};

// Enllaç de la màquina
const dlg = $('dialog');
const closeDlg = () => { dlg.hidden = true; };
$('dlgCancel').onclick = closeDlg;
async function openLink(mode) {
  const share = mode === 'share';
  $('dlgTitle').textContent = share ? 'Enllaç de la màquina' : 'Carrega una màquina';
  if (share && !state.stamp) state.stamp = Math.round(Date.now() / 60000);
  const code = share ? await encodeState(state) : '';
  $('dlgText').textContent = share
    ? `Aquest enllaç guarda la màquina tal com està ara (${stampTxt(state.stamp)}). Copia'l i posa'l a la teva presentació. Si després hi fas canvis, l'enllaç antic NO els guarda: torna a copiar l'enllaç i substitueix l'antic a la presentació.`
    : 'Enganxa aquí l\'enllaç de la teva màquina (el que vas guardar a la sessió 1) i prem «Carrega».';
  $('dlgArea').readOnly = false; $('dlgArea').value = share ? location.origin + location.pathname + '#m=' + code : '';
  $('dlgArea').dataset.code = code;
  $('dlgOk').hidden = !share; $('dlgImport').hidden = false; dlg.hidden = false;
  $('dlgArea').focus(); if (share) $('dlgArea').select();
}
$('btnLink').onclick = () => openLink('share');
$('dlgArea').addEventListener('copy', () => { const c = $('dlgArea').dataset.code; if (c && $('dlgArea').value.includes(c)) markCopied(c); });
$('btnLoad').onclick = () => openLink('load');
$('dlgOk').onclick = async () => {
  $('dlgArea').select();
  try {
    await navigator.clipboard.writeText($('dlgArea').value);
    if ($('dlgArea').dataset.code) markCopied($('dlgArea').dataset.code);
    closeDlg(); say('Enllaç copiat. Enganxa\'l a la teva presentació.');
  } catch (e) { say('Prem Ctrl+C per copiar el text seleccionat.'); }
};
$('dlgLoad').onclick = async () => {
  try {
    const s = await decodeState($('dlgArea').value);
    const merge = document.querySelector('input[name=imode]:checked').value === 'merge';
    let list = s.pieces.filter(p => CATALOG.some(c => c.t === p.t));
    pushHist(JSON.stringify(state.pieces));
    if (merge) {
      if (state.zone === 'A') list = list.filter(p => p.x >= MID); else if (state.zone === 'B') list = list.filter(p => p.x < MID);
      state.pieces = state.pieces.concat(list.map(p => ({ ...p, id: state.next++ })));
    } else { state.pieces = list.map(p => ({ ...p, id: state.next++ })); state.task = Math.max(0, Math.min(TASKS.length - 1, s.task)); $('taskSel').value = state.task; state.stamp = s.stamp; lastSig = null; }
    state.pieces = state.pieces.slice(0, MAXP); state.sel = null; state.sels.clear(); $('dlgArea').dataset.code = ''; closeDlg(); rebuild(); say('Màquina carregada.');
  } catch (e) { say('Aquest enllaç no és vàlid. Comprova que està sencer.'); }
};

// Mode anàlisi i versió lleugera
function setAnalyze(on) {
  state.analyze = on;
  $('btnAnalyze').classList.toggle('active', on);
  $('btnAnalyze').textContent = on ? '🔍 Tanca l\'anàlisi' : '🔍 Analitza';
  $('analysis').hidden = !on; $('legend').hidden = !on;
  ctx.markers.forEach(m => { m.visible = on; });
  updateSel(); updateCount();
  if (on) toast('Anàlisi activada: mira P, C i A a les peces i la llista de màquines simples a la dreta.');
}
function setLight(on, auto) {
  light = on; renderer.shadowMap.enabled = !on; sun.castShadow = !on;
  renderer.setPixelRatio(on ? 1 : Math.min(devicePixelRatio, 1.5)); resize();
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  $('btnLight').classList.toggle('active', on);
  $('btnLight').textContent = on ? '🐢 Lleugera: ACTIVADA' : '🐢 Lleugera';
  try { localStorage.setItem('mq_light', on ? '1' : '0'); } catch (e) { /* res */ }
  toast(on ? (auto ? 'He activat la versió lleugera perquè anava lent.' : 'Versió lleugera activada.') : 'Versió normal activada.');
}
$('btnAnalyze').onclick = () => setAnalyze(!state.analyze);
// Panell lateral plegable (es recorda en aquest navegador)
function setSide(off) {
  document.querySelector('main').classList.toggle('sideOff', off);
  $('sideTab').hidden = !off;
  try { localStorage.setItem('mq_sideoff', off ? '1' : '0'); } catch (e) { /* res */ }
  setTimeout(resize, 50);
}
$('sideHide').onclick = () => setSide(true);
$('sideTab').onclick = () => setSide(false);
try { if (localStorage.getItem('mq_sideoff') === '1') setSide(true); } catch (e) { /* res */ }
$('btnLight').onclick = () => setLight(!light, false);

// ---------- Bucle ----------
function resize() {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return;
  renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  cam.fit = Math.max(VIEWW / (2 * t * camera.aspect), 20 / (2 * t)) * 1.1;
  if (!cam.set) { cam.dist = cam.fit; cam.set = true; }
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
resize();
let last = performance.now(), acc = 0, slow = 0, frames = 0;
const tgt = new THREE.Vector3(cam.tx, cam.ty, 0);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (dirty) { dirty = false; rebuild(); }
  if (state.playing) {
    acc += dt;
    while (acc >= 1 / 60) { ctx.ticks.forEach(f => f(1 / 60)); ctx.world.step(1 / 60); ctx.simT = (ctx.simT || 0) + 1 / 60; acc -= 1 / 60; }
    sync();
  }
  // càmera
  let want = new THREE.Vector3(MID + cam.px, 6.9 + cam.py, 0), dist = cam.dist;
  if (state.cinema && state.playing) {
    // Càmera cinema: comença per la primera bola que es mou i després segueix les MÀQUINES per ordre d'activació.
    // Cada peça només compta la PRIMERA vegada que es posa en marxa, així la càmera no torna enrere quan una peça antiga es torna a moure.
    let best = null, firstBall = null;
    for (const b of ctx.world.bodies) {
      const u = b.userData; if (!u || (b.mass === 0 && b.type !== CANNON.Body.KINEMATIC)) continue;
      const isBall = u.ball && u.kind2 !== 'dom' && !u.mech && !u.kernel && !u.fish; // el fruit del trencanous i el peix de la canya són la sortida d'una màquina
      if (ctx.simT < 1.2) continue; // ignora el moviment inicial de les peces quan s'assenten
      const sp = b.velocity.length() + Math.abs(b.angularVelocity.z) * (isBall ? 0.1 : 1.5);
      if (b._t == null && sp > (isBall ? 1.0 : 1.5)) b._t = ctx.simT;
      if (b._t == null) continue;
      if (isBall) { if (!firstBall || b._t < firstBall._t) firstBall = b; continue; }
      if (b.position.y > -1 && (!best || b._t > best._t)) best = b;
    }
    if (cam.goal) cam.follow = cam.goal; else if (best) cam.follow = best; else if (!cam.follow && firstBall) cam.follow = firstBall;
    if (cam.follow && cam.follow.world === ctx.world) { want.set(cam.follow.position.x, Math.max(3, cam.follow.position.y + (cam.follow === cam.goal ? 1.5 : 0)), 0); dist = cam.fit * (cam.follow === cam.goal ? 0.72 : 0.62); }
  }
  tgt.lerp(want, 0.06); cam.cur = (cam.cur ?? dist) + (dist - (cam.cur ?? dist)) * 0.06;
  camera.position.set(tgt.x + Math.sin(cam.az) * Math.cos(cam.el) * cam.cur, tgt.y + Math.sin(cam.el) * cam.cur, Math.cos(cam.az) * Math.cos(cam.el) * cam.cur);
  camera.lookAt(tgt);
  if (conf) {
    conf.t += dt; const a = conf.pts.geometry.attributes.position;
    conf.vel.forEach((v, i) => { v[1] -= 12 * dt; a.array[i * 3] += v[0] * dt; a.array[i * 3 + 1] += v[1] * dt; a.array[i * 3 + 2] += v[2] * dt; });
    a.needsUpdate = true;
    if (conf.t > 2.5) { scene.remove(conf.pts); conf.pts.geometry.dispose(); conf = null; }
  }
  renderer.render(scene, camera);
  // mode lleuger automàtic
  if (!light && ++frames > 90) { slow = slow * 0.9 + dt * 1000 * 0.1; if (frames > 200 && slow > 40) setLight(true, true); }
  else if (frames <= 90) slow = dt * 1000;
}

renderChallenges($('chList'), done); histUi();
// Avís: l'enllaç obert és més antic que la màquina desada en aquest ordinador
function askNewer(a) {
  $('rcText').textContent = `Aquest enllaç és del ${stampTxt(state.stamp) || 'dia que el vas copiar'}, però en aquest ordinador hi ha una màquina desada més tard (${stampTxt(a.d)}). Potser has obert l'enllaç antic de la presentació. Quina vols obrir?`;
  $('recover').hidden = false; $('rcNew').focus();
  $('rcNew').onclick = () => {
    $('recover').hidden = true; pushHist(JSON.stringify(state.pieces));
    state.pieces = a.pieces.filter(p => CATALOG.some(c => c.t === p.t)).slice(0, MAXP).map(p => ({ ...p, id: state.next++ }));
    state.task = Math.max(0, Math.min(TASKS.length - 1, a.task | 0)); $('taskSel').value = state.task; state.stamp = a.d; lastSig = null; rebuild();
    toast('He obert la versió més nova. Recorda: copia l\'enllaç nou i substitueix l\'antic a la presentació.');
  };
  $('rcOld').onclick = () => { $('recover').hidden = true; };
}
(async () => {
  const m = location.hash.match(/#m=(.+)/);
  let restored = false;
  let newer = null, fromLink = false;
  if (m) {
    try {
      const s = await decodeState(m[1]); fromLink = true;
      state.pieces = s.pieces.filter(p => CATALOG.some(c => c.t === p.t)).map(p => ({ ...p, id: state.next++ })); state.task = s.task; $('taskSel').value = s.task; state.stamp = s.stamp;
      // Hi ha en aquest ordinador una versió desada DESPRÉS que aquest enllaç? (p. ex. s'ha obert l'enllaç antic de la presentació)
      const a = JSON.parse(localStorage.getItem('mq_autosave') || 'null');
      const sigOf = (k, ps) => JSON.stringify([k, ps.map(({ t, x, y, r, m }) => [t, x, y, r, m ? 1 : 0])]);
      if (a && a.pieces && a.pieces.length && (a.d | 0) > (s.stamp | 0) && sigOf(a.task | 0, a.pieces) !== sigOf(state.task, state.pieces)) newer = a;
    } catch (e) { say('L\'enllaç de la màquina no és vàlid.'); }
  }
  else {
    try {
      const a = JSON.parse(localStorage.getItem('mq_autosave') || 'null');
      if (a && a.pieces && a.pieces.length) {
        state.pieces = a.pieces.filter(p => CATALOG.some(c => c.t === p.t)).slice(0, MAXP).map(p => ({ ...p, id: state.next++ }));
        state.task = Math.max(0, Math.min(TASKS.length - 1, a.task | 0)); $('taskSel').value = state.task; restored = true;
      }
    } catch (e) { /* res */ }
  }
  lastSig = JSON.stringify([state.task, state.pieces.map(({ t, x, y, r, m }) => [t, x, y, r, m])]);
  booted = true;
  rebuild();
  curCode = state.pieces.length ? await encodeState(state) : '';
  if (fromLink) markCopied(curCode); else linkBadge(); // l'enllaç obert ja és a la presentació
  if (fromLink && state.stamp) toast(`Màquina de l'enllaç (desada el ${stampTxt(state.stamp)}).`);
  if (newer) askNewer(newer);
  if (restored) toast('He recuperat la màquina que hi havia en aquest ordinador. Si no és la teva, prem «Buida».');
  if (light) setLight(true, false); else $('btnLight').textContent = '🐢 Lleugera';
  if (state.analyze) setAnalyze(true);
  requestAnimationFrame(frame);
})();
window.__sim = { toScreen: (x, y) => { const v = new THREE.Vector3(x, y, 0).project(camera); const r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, state, rebuild, ctx, cam, TASKS, selBox, shot: () => { renderer.render(scene, camera); return canvas.toDataURL('image/png'); } };
