// SPDX-License-Identifier: AGPL-3.0-only
// Constructors de peces: cada peça crea malles (Three.js) i cossos (cannon-es) dins del pla z=0
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { buildMech } from './mech.js';

const V = (x, y, z = 0) => new CANNON.Vec3(x, y, z);
const rad = d => d * Math.PI / 180;
const DOMK = 0.9;

export function newBody(mass, x, y, angDeg, type) {
  const b = new CANNON.Body({ mass, type: type ?? (mass > 0 ? CANNON.Body.DYNAMIC : CANNON.Body.STATIC) });
  b.position.set(x, y, 0);
  b.quaternion.setFromAxisAngle(V(0, 0, 1), rad(angDeg));
  b.linearFactor.set(1, 1, 0);
  b.angularFactor.set(0, 0, 1);
  b.linearDamping = 0.01;
  b.angularDamping = 0.05;
  return b;
}

// Cos compost per capses; shapes: [{w,h,d,ox,oy,c}]
export function compound(ctx, shapes, mass, x, y, ang, type) {
  const body = newBody(mass, x, y, ang, type);
  const root = new THREE.Object3D();
  for (const s of shapes) {
    const d = s.d ?? 1;
    body.addShape(new CANNON.Box(V(s.w / 2, s.h / 2, d / 2)), V(s.ox ?? 0, s.oy ?? 0, 0));
    const m = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, d), ctx.mat(s.c ?? 0xcccccc));
    m.position.set(s.ox ?? 0, s.oy ?? 0, 0);
    m.castShadow = true; m.receiveShadow = true;
    root.add(m);
  }
  return { root, body };
}

export function reg(ctx, p, root, body, extra = {}) {
  root.userData.pid = p.id;
  root.traverse(o => { o.userData.pid = p.id; });
  body.userData = { kind: p.t, pid: p.id, ...extra };
  root.position.copy(body.position);
  root.quaternion.copy(body.quaternion);
  ctx.scene.add(root);
  ctx.world.addBody(body);
  ctx.parts.push({ mesh: root, body });
}

export function marker(ctx, root, letter, x, y, color) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  g.fillStyle = color; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 38px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(letter, 32, 34);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false }));
  sp.scale.set(0.8, 0.8, 1); sp.position.set(x, y, 0.9); sp.renderOrder = 10;
  sp.visible = ctx.showMarks();
  root.add(sp); ctx.markers.push(sp);
}

function ball(ctx, p, r, mass, color) {
  const body = newBody(mass, p.x, p.y, 0);
  body.addShape(new CANNON.Sphere(r));
  if (ctx.ballMat) body.material = ctx.ballMat; // només canvia el contacte amb els dòminos
  const root = new THREE.Object3D();
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), ctx.mat(color));
  m.castShadow = true; root.add(m);
  const st = new THREE.Mesh(new THREE.BoxGeometry(r * 1.2, r * 0.25, r * 2.05), ctx.mat(0xffffff));
  root.add(st);
  reg(ctx, p, root, body, { ball: true, mass });
}

function wheel(ctx, p) {
  const r = 0.9, body = newBody(2, p.x, p.y, 0);
  body.addShape(new CANNON.Sphere(r));
  const root = new THREE.Object3D();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.6, 24), ctx.mat(0x2d9cdb));
  cyl.rotation.x = Math.PI / 2; cyl.castShadow = true; root.add(cyl);
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 2, 0.16, 0.7), ctx.mat(0xeaf4ff));
    sp.rotation.z = i * Math.PI / 3; root.add(sp);
  }
  reg(ctx, p, root, body, { ball: true, mass: 2 });
}

function noria(ctx, p) {
  const shapes = [0, 60, 120].map(a => ({ w: 4.6, h: 0.28, d: 1, c: 0x9b51e0, rot: a }));
  const body = newBody(3, p.x, p.y, p.r ?? 0), root = new THREE.Object3D();
  shapes.forEach(s => {
    const q = new CANNON.Quaternion(); q.setFromAxisAngle(V(0, 0, 1), rad(s.rot));
    body.addShape(new CANNON.Box(V(s.w / 2, s.h / 2, 0.5)), V(0, 0), q);
    const m = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, 1), ctx.mat(s.c));
    m.rotation.z = rad(s.rot); m.castShadow = true; root.add(m);
  });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.3, 16), ctx.mat(0x5b2d8a));
  hub.rotation.x = Math.PI / 2; root.add(hub);
  body.angularDamping = 0.25;
  reg(ctx, p, root, body);
  const anchor = newBody(0, p.x, p.y, 0);
  ctx.world.addBody(anchor);
  ctx.world.addConstraint(new CANNON.HingeConstraint(anchor, body, {
    pivotA: V(0, 0, 0), axisA: V(0, 0, 1), pivotB: V(0, 0, 0), axisB: V(0, 0, 1)
  }));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 8), ctx.mat(0x444444));
  post.rotation.x = Math.PI / 2; post.position.set(p.x, p.y, 0.7); ctx.scene.add(post); post.userData.pid = p.id;
  ctx.extra.push(post);
}

// Palanca genèrica: el fulcre és a (p.x,p.y); L=llarg, f=posició del fulcre (0..1), a0=angle de repòs
// p.m = 1: peça voltejada (mirall respecte de l'eix de la peça)
function lever(ctx, p, c) {
  const mm = p.m ? -1 : 1;
  const ang = (p.r ?? 0) + mm * c.a0, L = c.L, fx = mm * (c.f * L - L / 2);
  const R = a => ({ c: Math.cos(rad(a)), s: Math.sin(rad(a)) });
  const rr = R(ang);
  const cx = p.x - (rr.c * fx), cy = p.y - (rr.s * fx);
  const shapes = [{ w: L, h: c.th, c: c.color }, ...(c.extra || []).map(e => ({ ...e, ox: mm * (e.ox ?? 0) }))];
  const { root, body } = compound(ctx, shapes, c.mass, cx, cy, ang);
  for (const v of (c.vis || [])) { // peces només visuals (no xoquen): [w,h,color,ox,oy] o rodes {wheel:r}
    let m;
    if (v.wheel) { m = new THREE.Mesh(new THREE.CylinderGeometry(v.wheel, v.wheel, 0.7, 24), ctx.mat(v.c)); m.rotation.x = Math.PI / 2; }
    else m = new THREE.Mesh(new THREE.BoxGeometry(v.w, v.h, v.d ?? 0.8), ctx.mat(v.c));
    m.position.set(mm * (v.ox ?? 0), v.oy ?? 0, v.z ?? 0); if (v.rot) m.rotation.z = mm * rad(v.rot); m.castShadow = true; root.add(m);
  }
  body.angularDamping = c.damp ?? 0.35;
  reg(ctx, p, root, body, { lever: true });
  const anchor = newBody(0, p.x, p.y, 0);
  ctx.world.addBody(anchor);
  ctx.world.addConstraint(new CANNON.HingeConstraint(anchor, body, {
    pivotA: V(0, 0, 0), axisA: V(0, 0, 1), pivotB: V(fx, 0, 0), axisB: V(0, 0, 1)
  }));
  if (c.rest) { // topalls «virtuals»: la palanca no baixa per sota de l'angle de repòs ni puja més de c.max graus
    const th0 = rad(ang), nrm = a => Math.atan2(Math.sin(a), Math.cos(a)), up = rad(c.max ?? 90);
    const put = th => { body.quaternion.setFromAxisAngle(V(0, 0, 1), th); body.position.set(p.x - fx * Math.cos(th), p.y - fx * Math.sin(th), 0); body.velocity.set(0, 0, 0); };
    ctx.ticks.push(() => {
      const q = body.quaternion, d = nrm(2 * Math.atan2(q.z, q.w) - th0) * mm;
      if (d < 0 && d > -Math.PI / 2) { put(th0); if (body.angularVelocity.z * mm < 0) body.angularVelocity.z = 0; }
      else if (d > up || d <= -Math.PI / 2) { put(th0 + mm * up); if (body.angularVelocity.z * mm > 0) body.angularVelocity.z *= -0.2; }
    });
  }
  // cap palanca pot girar sense parar: límit de velocitat de seguretat
  { const wl = c.wmax ?? 9; ctx.ticks.push(() => { const w = body.angularVelocity.z; if (Math.abs(w) > wl) body.angularVelocity.z = Math.sign(w) * wl; }); }
  const tri = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.55, 1.0, 3), ctx.mat(0x444b57));
  tri.rotation.x = Math.PI / 2; tri.position.set(p.x, p.y - 0.4, -0.1); tri.castShadow = true;
  ctx.scene.add(tri); tri.userData.pid = p.id; ctx.extra.push(tri);
  for (const st of (c.stops || [])) {
    const side = mm * (Array.isArray(st) ? st[0] : st), dr = Array.isArray(st) ? st[1] : (c.drop || 0), ins = Array.isArray(st) ? (st[2] || 0) : 0;
    const ex = side * (L / 2 - ins), wx = cx + rr.c * ex, wy = cy + rr.s * ex;
    const sb = newBody(0, wx, wy - c.th / 2 - 0.2 - dr, 0);
    sb.addShape(new CANNON.Box(V(0.35, 0.2, 0.5)));
    ctx.world.addBody(sb);
    const sm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 1), ctx.mat(0x444b57));
    sm.position.copy(sb.position); sm.position.z = 0; ctx.scene.add(sm); sm.userData.pid = p.id; ctx.extra.push(sm);
  }
  // topalls fixos (parets petites) respecte de la frontissa: [dx, dy, amplada, alçada]
  const rp = R(p.r ?? 0);
  for (const w of (c.walls || [])) {
    const dx = mm * w[0], dy = w[1];
    const wx = p.x + rp.c * dx - rp.s * dy, wy = p.y + rp.s * dx + rp.c * dy;
    const wb = newBody(0, wx, wy, p.r ?? 0);
    wb.addShape(new CANNON.Box(V(w[2] / 2, w[3] / 2, 0.5)));
    ctx.world.addBody(wb);
    const wm = new THREE.Mesh(new THREE.BoxGeometry(w[2], w[3], 1), ctx.mat(0x444b57));
    wm.position.copy(wb.position); wm.quaternion.copy(wb.quaternion); ctx.scene.add(wm); wm.userData.pid = p.id; ctx.extra.push(wm);
  }
  for (const m of (c.marks || [])) marker(ctx, root, m[0], mm * m[1], m[2] ?? 0.5, m[0] === 'P' ? '#d63031' : m[0] === 'C' ? '#0984e3' : '#00a36c');
  const mk = {}; for (const m of (c.marks || [])) mk[m[0]] = m[1];
  if (mk.P !== undefined && mk.A !== undefined && mk.C !== undefined) ctx.info[p.id] = { arms: { ba: Math.abs(mk.A - mk.P), bc: Math.abs(mk.C - mk.P) } };
  return { body, root, cx, cy, fx, rr, mm };
}

// Tisores: palanca de 1a classe que talla la corda d'un pes penjat
function scissors(ctx, p) {
  const c = LEV.tisores, mm = p.m ? -1 : 1;
  const lv = lever(ctx, p, c);
  const ax = p.x - mm * 2.0, ay = p.y + 1.7, len = 3.3;
  // fulla superior fixa (decorativa) i anella del mànec
  const up = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.5), ctx.mat(0x95a5c6));
  up.position.set(p.x - mm * 2.15, p.y + 0.55, 0.15); up.rotation.z = mm * -0.12; ctx.scene.add(up); up.userData.pid = p.id; ctx.extra.push(up);
  const anc = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8), ctx.mat(0x444b57));
  anc.rotation.x = Math.PI / 2; anc.position.set(ax, ay, 0.2); ctx.scene.add(anc); anc.userData.pid = p.id; ctx.extra.push(anc);
  // pes penjat
  const wb = newBody(2, ax, ay - len, 0); wb.addShape(new CANNON.Sphere(0.5));
  const wr = new THREE.Object3D();
  const wm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), ctx.mat(0x4b4b4b)); wm.castShadow = true; wr.add(wm);
  reg(ctx, p, wr, wb, { ball: true, mass: 2, hang: true });
  const anchorB = newBody(0, ax, ay, 0); ctx.world.addBody(anchorB);
  let con = new CANNON.DistanceConstraint(anchorB, wb, len); ctx.world.addConstraint(con);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  const rope = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xf5e6c8 })); rope.frustumCulled = false; rope.position.z = 0.55;
  ctx.scene.add(rope); ctx.extra.push(rope);
  let cut = false, ct = 0;
  const upd = () => {
    const a = rope.geometry.attributes.position.array;
    if (!cut) { a.set([ax, ay, 0, wb.position.x, wb.position.y + 0.5, 0]); }
    else { ct += 1 / 60; const k = Math.max(0, 1 - ct * 2); a.set([ax, ay, 0, ax, ay - len * 0.25 * k, 0]); rope.visible = ct < 0.5; }
    rope.geometry.attributes.position.needsUpdate = true;
  };
  ctx.upds.push(upd);
  ctx.ticks.push(() => {
    if (cut) return;
    const tip = lv.body.pointToWorldFrame(V(mm * -c.L / 2, 0, 0));
    if (tip.y > p.y + 0.3) { cut = true; ctx.world.removeConstraint(con); wb.wakeUp && wb.wakeUp(); }
  });
}

// Canya de pescar: palanca de 3r grau. P a l'extrem esquerre (la mà que aguanta), A al mig, C el peix de la punta.
// Si s'empeny el mig cap amunt (per exemple amb un balancí), la punta puja de pressa i el peix surt disparat.
function fishing(ctx, p) {
  const c = LEV.canya, mm = p.m ? -1 : 1;
  const lv = lever(ctx, p, c);
  const tipL = V(mm * c.L / 2, 0, 0), len = 1.4;
  const tip = lv.body.pointToWorldFrame(tipL);
  const fb = newBody(0.25, tip.x, tip.y - len, 0); fb.addShape(new CANNON.Sphere(0.32));
  const fr = new THREE.Object3D();
  const fm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), ctx.mat(0x0984e3)); fm.scale.set(1.4, 0.8, 0.8); fm.castShadow = true; fr.add(fm);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.35, 3), ctx.mat(0x0984e3)); tail.rotation.z = mm * Math.PI / 2; tail.position.x = -mm * 0.5; fr.add(tail);
  reg(ctx, p, fr, fb, { ball: true, mass: 0.25, fish: true });
  let con = new CANNON.PointToPointConstraint(lv.body, tipL, fb, V(0, len, 0)); ctx.world.addConstraint(con);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x636e72 })); line.frustumCulled = false;
  ctx.scene.add(line); ctx.extra.push(line);
  const th0 = rad((p.r ?? 0) + mm * c.a0); let free = false;
  ctx.upds.push(() => {
    const t = lv.body.pointToWorldFrame(tipL), a = line.geometry.attributes.position.array;
    a.set([t.x, t.y, 0.1, fb.position.x, fb.position.y + 0.3, 0.1]); line.geometry.attributes.position.needsUpdate = true; line.visible = !free;
  });
  ctx.ticks.push(() => {
    if (free) return;
    const q = lv.body.quaternion, th = 2 * Math.atan2(q.z, q.w);
    if (Math.atan2(Math.sin(th - th0), Math.cos(th - th0)) * mm > rad(10)) { free = true; ctx.world.removeConstraint(con); }
  });
}

// Trencanous: palanca de 2n grau. P a l'articulació (esquerra), C la nou al mig, A l'extrem dels mànecs.
// Quan una bola cau sobre els mànecs, la nou es trenca i el fruit cau pel forat del braç de sota.
function nutcracker(ctx, p) {
  const mm = p.m ? -1 : 1, L = 5, nx = 1.6, a0 = 20, a1 = 7;
  const root = new THREE.Object3D(); root.position.set(p.x, p.y, 0); ctx.scene.add(root); root.userData.pid = p.id; ctx.extra.push(root);
  const metal = 0x9aa4ad, dark = 0x5f6b75;
  // braç de sota (fix) en dos trossos, amb un forat sota la nou
  for (const [x0, x1] of [[0, nx - 0.45], [nx + 0.45, L]]) {
    const w = x1 - x0, cx = mm * (x0 + w / 2);
    const b = newBody(0, p.x + cx, p.y, 0); b.addShape(new CANNON.Box(V(w / 2, 0.12, 0.5))); ctx.world.addBody(b);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.9), ctx.mat(metal)); m.position.set(cx, 0, 0); m.castShadow = true; root.add(m);
  }
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 16), ctx.mat(dark)); hinge.rotation.x = Math.PI / 2; root.add(hinge);
  // la nou (fixa fins que es trenca)
  const nutB = newBody(0, p.x + mm * nx, p.y + 0.42, 0); nutB.addShape(new CANNON.Sphere(0.3)); ctx.world.addBody(nutB);
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), ctx.mat(0xa0522d)); nut.position.set(mm * nx, 0.42, 0); root.add(nut);
  // braç de dalt: es mou com una palanca al voltant de l'articulació
  const arm = newBody(0, p.x, p.y, 0); const hl = L / 2;
  arm.addShape(new CANNON.Box(V(hl, 0.12, 0.5)), V(mm * hl, 0, 0));
  arm.addShape(new CANNON.Box(V(0.12, 0.35, 0.5)), V(mm * (L - 0.12), 0.35, 0));
  ctx.world.addBody(arm);
  const armR = new THREE.Object3D(); root.add(armR);
  const am = new THREE.Mesh(new THREE.BoxGeometry(L, 0.24, 0.9), ctx.mat(metal)); am.position.set(mm * hl, 0, 0); am.castShadow = true; armR.add(am);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 0.95), ctx.mat(0xd35400)); grip.position.set(mm * (L - 0.8), 0.02, 0); armR.add(grip);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.7, 0.9), ctx.mat(0xd35400)); lip.position.set(mm * (L - 0.12), 0.35, 0); armR.add(lip);
  const setA = deg => { const a = rad(mm * deg); arm.quaternion.setFromAxisAngle(V(0, 0, 1), a); armR.rotation.z = a; };
  setA(a0);
  marker(ctx, root, 'P', 0, 0.6, '#d63031'); marker(ctx, root, 'C', mm * nx, 1.15, '#0984e3'); marker(ctx, root, 'A', mm * (L - 0.6), 2.5, '#00a36c');
  root.traverse(o => { o.userData.pid = p.id; });
  for (const b of ctx.world.bodies) if (!b.userData && Math.abs(b.position.x - p.x) < L + 1 && Math.abs(b.position.y - p.y) < 2) b.userData = { pid: p.id, kind: 'cascanous-fix' };
  let cracked = false, t = 0;
  ctx.ticks.push(dt => {
    if (cracked) { if (t < 1) { t = Math.min(1, t + (dt || 1 / 60) * 5); setA(a0 + (a1 - a0) * t); } return; }
    for (const b of ctx.world.bodies) {
      const u = b.userData; if (!u || !u.ball || u.kernel || b === nutB) continue;
      const l = arm.pointToLocalFrame(b.position), lx = l.x * mm;
      if (lx > L * 0.45 && lx < L + 0.3 && l.y > 0 && l.y < 1.1) {
        cracked = true; ctx.world.removeBody(nutB); nut.visible = false;
        const kb = newBody(0.6, p.x + mm * nx, p.y + 0.3, 0); kb.addShape(new CANNON.Sphere(0.22));
        const kr = new THREE.Object3D(); const km = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), ctx.mat(0xe1b382)); km.castShadow = true; kr.add(km);
        reg(ctx, p, kr, kb, { ball: true, mass: 0.6, kernel: true });
        for (const s of [-1, 1]) { // closca trencada (només decorativa)
          const sh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8, 0, Math.PI), ctx.mat(0x8b4513)); sh.position.set(mm * nx + s * 0.35, 0.5, 0.3); sh.rotation.y = s * 1.2; root.add(sh);
        }
        break;
      }
    }
  });
}

const cup = (x) => [
  { w: 1.8, h: 0.2, c: 0xd9822b, ox: x, oy: 0.35 },
  { w: 0.2, h: 1.1, c: 0xd9822b, ox: x + 0.8, oy: 0.85 }
];

const LEV = {
  balanci: { L: 8, th: 0.3, f: 0.5, mass: 2, a0: 0, color: 0xc98a4b, stops: [-1, 1], drop: 1.5,
    extra: [{ w: 0.18, h: 0.55, c: 0x8a5a25, ox: -3.91, oy: 0.28 }, { w: 0.18, h: 0.55, c: 0x8a5a25, ox: 3.91, oy: 0.28 }],
    marks: [['P', 0], ['C', -4], ['A', 4]] },
  catapulta: {
    L: 7, th: 0.3, f: 0.75, mass: 0.8, damp: 0.05, wmax: 3.2, a0: 14, color: 0xe55039, stops: [[-1, 0], [1, 1.0]],
    extra: [{ w: 1.3, h: 0.2, c: 0xc0392b, ox: -3.0, oy: 0.25 }, { w: 0.2, h: 0.9, c: 0xc0392b, ox: -3.6, oy: 0.6 }],
    marks: [['P', 1.75], ['C', -3.0], ['A', 3.3]]
  },
  tisores: {
    L: 5, th: 0.22, f: 0.56, mass: 1.2, a0: 0, color: 0xc9d3e3, stops: [-1, 1], drop: 0.6,
    extra: [{ w: 1.4, h: 0.12, c: 0xe84393, ox: 1.7, oy: 0.17 }, { w: 0.2, h: 0.7, c: 0xe84393, ox: 2.4, oy: 0.4 }],
    marks: [['P', 0.3], ['C', -2.4], ['A', 2.2]]
  },
  carreto: {
    L: 6, th: 0.3, f: 0, mass: 1.0, a0: -3, color: 0x16a085, rest: true, max: 60,
    extra: cup(0.2),
    vis: [
      { w: 2.3, h: 0.45, c: 0x1abc9c, ox: 0.15, oy: 0.1, rot: 0 },
      { w: 0.9, h: 0.4, c: 0x1abc9c, ox: -1.2, oy: 0.28, rot: 25 },
      { wheel: 0.62, c: 0x2d3436, ox: -2.6, oy: -0.15, z: 0 },
      { wheel: 0.22, c: 0xdfe6e9, ox: -2.6, oy: -0.15, z: 0.1 },
      { w: 0.7, h: 0.3, c: 0x2d3436, ox: 2.75, oy: 0.1 },
      { w: 0.22, h: 1.0, c: 0x636e72, ox: 1.9, oy: -0.6, rot: 8 }
    ],
    marks: [['P', -3], ['C', 0.2], ['A', 3]]
  },
  porta: {
    L: 3.4, th: 0.25, f: 0, mass: 0.6, damp: 0.5, a0: -90, color: 0x8a5a2b,
    walls: [[-0.27, -0.7, 0.3, 1.0]],
    extra: [{ w: 0.5, h: 0.12, c: 0x5a3a1a, ox: -1.55, oy: 0.18 }, { w: 0.2, h: 0.2, c: 0xf6b93b, ox: 1.2, oy: 0.2 }],
    marks: [['P', -1.7], ['C', 0], ['A', 1.6]]
  },
  martell: {
    L: 5, th: 0.3, f: 0, mass: 3.5, a0: -90, color: 0xb9770e,
    extra: [{ w: 1.3, h: 1.4, c: 0x566573, ox: 2.4, oy: 0 }], marks: [['P', -2.5], ['C', 2.4], ['A', 0]]
  },
  canya: {
    L: 6, th: 0.16, f: 0, mass: 0.25, a0: 6, color: 0x2d3436, rest: true, max: 75, damp: 0.1,
    vis: [{ w: 1.0, h: 0.3, c: 0xc8a06a, ox: -2.4, oy: 0 }, { w: 0.3, h: 0.3, c: 0xb2bec3, ox: -1.6, oy: 0.25 }],
    marks: [['P', -3], ['A', -0.5], ['C', 3, 0.6]]
  }
};

export function buildPiece(ctx, p) {
  switch (p.t) {
    case 'bola': return ball(ctx, p, 0.4, 1, 0xff5e57);
    case 'bolaP': return ball(ctx, p, 0.55, 4.4, 0x2d3436);
    case 'caixa': {
      const { root, body } = compound(ctx, [{ w: 1, h: 1, c: 0x7f8c8d }], 3, p.x, p.y, p.r ?? 0);
      return reg(ctx, p, root, body, { ball: true, mass: 3 });
    }
    case 'domino': {
      const { root, body } = compound(ctx, [{ w: 0.25, h: 1.6, d: 0.8, c: 0xfdfdfd }], 0.35, p.x, p.y, p.r ?? 0);
      body.material = ctx.domMat;
      reg(ctx, p, root, body, { ball: true, mass: 0.35, kind2: 'dom' });
      // Una mica més d'empenta: un cop el dòmino s'ha començat a inclinar, continua caient fins a tocar el següent
      ctx.ticks.push(() => {
        const th = 2 * Math.atan2(body.quaternion.z, body.quaternion.w);
        const a = Math.abs(((th + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
        if (a > 0.1 && a < 1.45) body.torque.z += Math.sign(((th + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * DOMK;
      });
      return;
    }
    case 'rampa': case 'rampaL': {
      const L = p.t === 'rampa' ? 6 : 9;
      const { root, body } = compound(ctx, [{ w: L, h: 0.3, c: 0xd9a566 }], 0, p.x, p.y, p.r ?? 0);
      return reg(ctx, p, root, body);
    }
    case 'prestatge': {
      const { root, body } = compound(ctx, [{ w: 4, h: 0.3, c: 0xb07a45 }, { w: 0.25, h: 0.7, c: 0x8a5a25, ox: -1.6, oy: -0.5 }, { w: 0.25, h: 0.7, c: 0x8a5a25, ox: 1.6, oy: -0.5 }], 0, p.x, p.y, 0);
      return reg(ctx, p, root, body);
    }
    case 'roda': return wheel(ctx, p);
    case 'noria': return noria(ctx, p);
    default:
      if (p.t === 'tisores') return scissors(ctx, p);
      if (p.t === 'canya') return fishing(ctx, p);
      if (p.t === 'cascanous') return nutcracker(ctx, p);
      if (LEV[p.t]) { lever(ctx, p, LEV[p.t]); return; }
      return buildMech(ctx, p, { newBody, compound, reg, marker });
  }
}
