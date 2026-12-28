// Mix Rider : le livreur file dans une rue de Rennes. Trois voies, on glisse pour changer de voie, sauter ou se baisser.
import { S } from '../sons.js';
import { clamp, lerp, ss, rnd, outBack, vib, calme, IM, surPeint } from '../commun.js';
import { loc } from '../langue.js';
import { W, $, g, A, G, ecran, bulle, doigt, points, mot, serie, etoiles, eclat, parts, etoile, ecrit, boite, secoue, finAide, termine } from '../moteur.js';

const ZP = 4, MUR = 2.72, LONG = 5, HAUT = 7.6, LOIN = 62, VIES = 3;               // unite : une voie
const TYPES = { auto1: { w: .92, h: .92, b: 1 }, auto2: { w: .94, h: .8, b: 1 }, camion: { w: .98, h: 1.09, b: 1 }, cagettes: { w: .72, h: .84, b: 1 }, poubelle: { w: .52, h: .86, b: 1 }, cone: { w: .46, h: .64, s: 1 }, barriere: { w: .96, h: .7, s: 1 }, portique: { w: 1.06, h: 1.3, d: 1 } };
const GROS = ['auto1', 'auto2', 'camion', 'auto2', 'auto1', 'camion', 'cagettes', 'poubelle'], MAISONS = ['m1', 'm5', 'm2', 'mix', 'm3', 'm7', 'm4', 'm8', 'm6'];
const BORD = { mix: [3, 14], m1: [30, 26], m2: [29, 25], m3: [22, 22], m4: [30, 23], m5: [23, 23], m6: [29, 29], m7: [22, 22], m8: [21, 22] }; // on coupe le debord des toits pour que les maisons se touchent
let PX = 1, T = 0, V = null, P = null, sol = null, ciel = null, deb = null;
const neuf = demo => ({ demo, d: 0, v: 9, l: 0, x: 0, y: 0, vy: 0, bas: 0, pen: 0, turbo: 0, mal: 0, tombe: 0, vies: VIES, obj: [], proch: 26, libre: 0, pieces: 0, sacs: 0, etape: demo ? 9 : 0, frein: 1, chg: 9, prochT: 150, passes: 0, fin: 0 });
const but = () => V.demo ? 9 : lerp(10.5, 16.5, clamp((G.jeuT || 0) / 70));

// ---- la route : des lignes d'obstacles, il reste toujours un passage
function ligne(z) {
  const d = clamp((G.jeuT || 0) / 55), l = V.passes < 2 ? 0 : clamp(V.libre + (Math.random() * 3 | 0) - 1, -1, 1), r = Math.random(), autres = [-1, 0, 1].filter(v => v != l), met = (k, v) => V.obj.push({ k, l: v, z }), gros = () => GROS[Math.random() * GROS.length | 0], pieces = (v, saut) => { for (let i = 0; i < 6; i++) V.obj.push({ k: 'piece', l: v, z: z - 3 + i * 1.15, y: saut ? Math.sin((i + .5) / 6 * Math.PI) * .95 : 0 }) }; V.libre = l; const p = V.passes++;
  if (p < 4) { met(gros(), autres[p % autres.length]); return pieces(l) } if (p < 7) { met(p == 5 ? 'barriere' : 'cone', l); return pieces(l, 1) } // la rue se remplit peu a peu
  if (r < .3 + d * .1) { met(gros(), autres[0]); if (Math.random() < .55 + d * .4) met(gros(), autres[1]); pieces(l) }
  else if (r < .5) { for (const v of [-1, 0, 1]) met(v != l && Math.random() < .45 ? gros() : Math.random() < .75 ? 'barriere' : 'cone', v); pieces(l, 1) }
  else if (r < .68) { for (const v of [-1, 0, 1]) met(v != l && Math.random() < .4 ? gros() : 'portique', v); pieces(l) }
  else if (r < .86) { met(Math.random() < .5 ? 'cone' : 'barriere', l); met(gros(), autres[Math.random() * 2 | 0]); pieces(l, 1) }
  else { met(gros(), autres[Math.random() * 2 | 0]); V.obj.push({ k: 'sac', l, z: z + 1, y: 0 }) }
  if (z > V.prochT) { V.prochT = z + rnd(230, 300); V.obj.push({ k: 'turbo', l, z: z + 4.6 }) }
}
function decor(z) { const c = ['lampadaire', 'arbre', 'lampadaire', 'terrasse', 'lampadaire', 'poubelle']; for (const c0 of [-1, 1]) { const k = c[(Math.round(z / 6.4) + (c0 > 0 ? 3 : 0)) % c.length]; V.obj.push({ k, x: c0 * (k == 'terrasse' ? 2.3 : 2.02), z: z + (c0 > 0 ? 3 : 0), deco: { lampadaire: 2.7, arbre: 2, terrasse: 1.3, poubelle: .62 }[k] }) } if (Math.random() < .35) V.obj.push({ k: 'pigeon', x: rnd(1.75, 2.4) * (Math.random() < .5 ? -1 : 1), z: z + 1, deco: .32, y: 0 }) }
// ---- gestes
function va(s) { if (!V || V.demo || V.tombe > .35) return; const l = clamp(V.l + s, -1, 1); if (l == V.l) { V.pen = s * .4; return } V.l = l; V.chg = 0; S.vole(); vib(6); if (V.etape == 0 && G.aide) valide() }
function saute() { if (!V || V.demo || V.y > .02 || V.tombe > .35) return; V.vy = 5.5; V.y = .03; V.bas = 0; S.saut(); vib(8); if (V.etape == 1 && G.aide) valide() }
function baisse() { if (!V || V.demo || V.tombe > .35) return; if (V.y > .02) V.vy = -9; V.bas = .72; S.roule(.5); vib(8); if (V.etape == 2 && G.aide) valide() }
const LECON = [['Glisse sur le côté pour doubler !', 'cote'], ['Glisse vers le haut pour sauter !', 'monte'], ['Glisse vers le bas pour te baisser !', 'descend']];
function valide() { V.bon = 1; mot(['Bien doublé !', 'Joli saut !', 'Parfait !'][V.etape], 540, V.my, '#8df06a', 76); S.bon(V.etape * 2 + 1); doigt() }
function lecon(e) { const z = V.d + 19; V.etape = e; V.bon = 0; V.dit = 0; if (e == 0) { V.obj.push({ k: 'auto1', l: V.l, z, lec: 1 }) } else for (const v of [-1, 0, 1]) V.obj.push({ k: e == 1 ? 'barriere' : 'portique', l: v, z, lec: 1 }) }
function choc(o) {
  o.vu = 1; if (V.turbo > 0) { eclat(540, P.py - 200, ['#ffb030', '#fff', '#e0402a'], 18, 1.6); o.vole = .01; S.croque(); G.score += 50; return } if (V.mal > 0) return; V.vies--; V.mal = 2.8; V.tombe = .85; V.v *= .35; V.y = 0; V.vy = 0; V.bas = 0; serie(false); secoue(.9); S.non(); vib([60, 40, 90]); eclat(540 + V.x * P.sp, P.py - 120, ['#ffd23c', '#fff', '#c9ccd4'], 16, 1.4);
  if (o.lec) { V.vies = VIES; if (!V.bon) valide() } if (V.vies <= 0) { V.fin = .01; V.tombe = 9; mot('Aïe !', 540, V.my, '#ffb199', 120, 1.3); bulle() } else mot(o.lec ? 'Réessaie !' : V.vies > 1 ? `Encore ${V.vies} vies` : 'Plus qu’une vie !', 540, V.my, '#ffb199', 70)
}
function maj(dt) {
  T = ecran.T; if (!V) V = neuf(1); const jeu = G.mode == 'jeu' && !V.demo; if (!jeu && !V.demo) return; mesure(); if (jeu && !G.aide) G.jeuT = (G.jeuT || 0) + dt; V.turbo = Math.max(0, V.turbo - dt); V.mal = Math.max(0, V.mal - dt); V.tombe = Math.max(0, V.tombe - dt); V.bas = Math.max(0, V.bas - dt); V.chg += dt;
  if (V.fin) { V.fin += dt; V.v *= Math.pow(.03, dt); if (V.fin > 1.5) { termine(); return } }
  let cible = but() * (V.turbo > 0 ? 1.55 : 1); if (G.aide && jeu) { cible = 10; if (V.etape < 3) { if (!V.obj.some(o => o.lec && !o.passe)) V.bon || !V.lance ? lecon(V.lance ? V.etape + 1 < 3 ? V.etape + 1 : 3 : 0) : lecon(V.etape); V.lance = 1; if (V.etape >= 3) { finAide(); mot('En route !', 540, V.my, '#ffe27a', 96); V.proch = V.d + 22 } } const o = V.obj.find(o => o.lec && !o.passe), r = o ? o.z - V.d - ZP : 9; if (o && !V.bon) { if (r < 9.5 && !V.dit) { V.dit = 1; bulle(LECON[V.etape][0], 9e5) } if (r < 5.4) cible = r < 3.4 ? 0 : 3; if (r < 9.5) doigt(A, 700, (P.py + P.hz) / 2 + 160, LECON[V.etape][1]) } else if (V.bon && V.dit) { V.dit = 0; bulle() } if (V.bon && o && r < 6) { if (V.etape == 1 && r < 2.6 && !o.auto && V.y < .1) { o.auto = 1 } } }
  if (!V.fin) V.v = V.v + (cible - V.v) * Math.min(1, dt * (cible < V.v && G.aide ? 9 : 1.9)); V.d += V.v * dt;
  // le livreur
  V.x += (V.l - V.x) * Math.min(1, dt * 12.5); V.pen += ((V.l - V.x) - V.pen) * Math.min(1, dt * 14); if (V.y > 0 || V.vy > 0) { V.vy -= 16.5 * dt; V.y += V.vy * dt; if (V.y <= 0) { V.y = V.vy = 0; S.pose(0); eclat(540 + V.x * P.sp, P.py, '#c9b8a0', 5, .6) } }
  // on pose la suite de la rue
  V.deco ??= 0; while (V.deco < V.d + LOIN) { decor(V.deco); V.deco += 6.4 } if (jeu && !G.aide && !V.fin) { while (V.proch < V.d + LOIN - 4) { ligne(V.proch); V.proch += Math.max(8.4, but() * lerp(.98, .66, clamp(G.jeuT / 60))) } }
  for (let i = V.obj.length; i--;) {
    const o = V.obj[i], r = o.z - V.d - ZP; if (r < -ZP + .35) { V.obj.splice(i, 1); continue } if (o.vole) { o.vole += dt; if (o.vole > .8) { V.obj.splice(i, 1) } continue } if (o.k == 'pigeon') { if (r < 6 && !o.env) o.env = .01; if (o.env) { o.env += dt; o.y = o.env * 2.6; o.x += Math.sign(o.x) * -dt * 1.4 } continue } if (o.deco || o.l == null) continue;
    if (o.k == 'piece' || o.k == 'sac') { const aimant = V.turbo > 0 && r < 5; if (aimant) o.dx = (o.dx || 0) + (V.x - o.l - (o.dx || 0)) * Math.min(1, dt * 9); const x = o.l + (o.dx || 0); if (r < .35 && r > -.6 && Math.abs(x - V.x) < .55 && Math.abs((o.y || 0) - V.y) < (o.k == 'sac' ? 1.2 : .75)) { V.obj.splice(i, 1); const px = 540 + x * P.sp, py = P.py - (o.y || 0) * P.sp - 90; if (o.k == 'piece') { V.pieces++; serie(true, 10); G.score += 10 * G.combo; S.piece(Math.min(9, G.serie % 12)); parts.push({ et: 1, x: px, y: py, vx: 0, vy: -160, g: 0, t: 0, d: .3, r: 40, rot: 0, c: '#ffe27a' }) } else { V.sacs++; G.servis++; serie(true, 10); points(150 * G.combo, px, py - 160, 'Commande ! +' + 150 * G.combo, '#8df06a', 58); etoiles(px, py - 60, 10, .8); if (V.sacs % 2 == 0 && V.vies < VIES) { V.vies++; mot('Une vie regagnée !', 540, V.my, '#ff9a8a', 66, 1.4) } S.fini(); vib([15, 20, 25]) } } continue }
    if (o.k == 'turbo') { if (r < .5 && r > -.8 && Math.abs(o.l - V.x) < .6 && V.y < .25 && !o.pris) { o.pris = 1; V.turbo = 3.2; mot('TURBO !', 540, V.my, '#ffb030', 110, 1.1, 0, 1); S.parfait(); vib([20, 20, 60]); secoue(.4) } continue }
    const t = TYPES[o.k]; if (!o.vu && r < .28 && r > -.42 && Math.abs(o.l - V.x) < .6 && !(t.s && V.y > .3) && !(t.d && V.bas > 0 && V.y < .3)) { choc(o); if (G.mode != 'jeu' && !V) return }
    if (!o.passe && r < -.45) { o.passe = 1; if (!o.vu && !G.aide && jeu) { G.score += 5; if (t.b && Math.abs(o.l - V.x) < 1.15 && V.chg < .3) points(40 * G.combo, 540 + V.x * P.sp, P.py - 420, 'Frôlé ! +' + 40 * G.combo, '#ffe27a', 50) } }
  }
  if (jeu && !G.aide) { V.sc = (V.sc || 0) + V.v * dt * 2; const n = V.sc | 0; G.score += n; V.sc -= n }
  if (V.demo && V.d > 4e3) V = neuf(1); $('#passer').hidden = !(G.aide && G.mode == 'jeu');
}
// ---- la projection
function mesure() { const yt = -A.Y / A.u, h = ecran.H / A.u; P = { yt, h, hz: yt + h * (ecran.large ? .36 : .37), py: yt + h * (ecran.large ? .95 : .87), sp: ecran.large ? 236 : 300, x0: -A.X / A.u, x1: (ecran.L - A.X) / A.u }; PX = 1 / (A.u * ecran.D); P.F = P.sp * ZP; P.hc = (P.py - P.hz) / P.sp; if (V) { V.my = P.hz + (P.py - P.hz) * .28; const b = $('#bulle'); if (G.aide && !b.hidden) { b.style.left = A.X + 540 * A.u - b.offsetWidth / 2 + 'px'; b.style.top = A.Y + (P.hz - 50) * A.u - b.offsetHeight + 'px' } } }
const ech = z => P.F / z, solY = z => P.hz + P.hc * P.F / z;
function route() { // la chaussee vue de haut, repetee tous les 8 pas
  const c = document.createElement('canvas'), k = 112, w = c.width = Math.round(MUR * 2 * k), h = c.height = 8 * k, q = c.getContext('2d'), X = x => (x + MUR) * k; q.fillStyle = '#3d3f48'; q.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { q.fillStyle = Math.random() < .5 ? 'rgba(255,240,220,.055)' : 'rgba(0,0,0,.09)'; q.fillRect(Math.random() * w, Math.random() * h, rnd(1, 4), rnd(1, 4)) }
  q.fillStyle = 'rgba(20,20,28,.35)'; for (const [x, y, a, b] of [[-.9, 1.2, .7, 1.3], [.5, 5, .9, .8]]) { q.beginPath(); q.roundRect(X(x), y * k, a * k, b * k, 10); q.fill() } q.fillStyle = '#2b2c33'; q.beginPath(); q.arc(X(.98), 3 * k, 26, 0, 7); q.fill(); q.strokeStyle = '#55575f'; q.lineWidth = 4; q.stroke();
  q.fillStyle = '#f3ead6'; for (const x of [-.5, .5]) for (let y = 0; y < 8; y += 2) q.fillRect(X(x) - 5, y * k + 10, 10, k * 1.05);
  for (const s of [-1, 1]) { const a = s < 0 ? 0 : X(1.62), b = s < 0 ? X(-1.62) : w; q.fillStyle = '#a3917c'; q.fillRect(a, 0, b - a, h); for (let y = 0; y < 16; y++) for (let i = 0; i < 4; i++) { const u = (b - a) / 3.5, x = a + (i - (y % 2) / 2) * u; q.fillStyle = `rgba(${Math.random() < .5 ? '255,235,205' : '60,40,30'},${rnd(.03, .16)})`; q.fillRect(Math.max(a, x), y * k / 2, Math.min(u, b - Math.max(a, x)), k / 2); q.strokeStyle = 'rgba(52,38,30,.5)'; q.lineWidth = 3; q.strokeRect(x, y * k / 2, u, k / 2) } q.fillStyle = '#d9cbb4'; q.fillRect(s < 0 ? X(-1.62) : X(1.54), 0, .08 * k, h); q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(s < 0 ? X(-1.54) : X(1.48), 0, .06 * k, h) } return c;
}
function fond() { // ciel de fin de journee sur toute la largeur
  if (!P) mesure(); const h = A.Y + P.hz * A.u + 4, L = ecran.L, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2a3358'); q.addColorStop(.45, '#7a5a7c'); q.addColorStop(.78, '#e88a52'); q.addColorStop(1, '#ffd28a'); g.fillStyle = q; g.fillRect(0, 0, L, h + 40); g.fillStyle = '#ffe3b355'; for (let i = 0; i < 7; i++) { const x = ((i * 211 + T * 5) % (L + 300)) - 150, y = h * (.2 + (i * 37 % 50) / 100); g.beginPath(); g.ellipse(x, y, 90 + i * 9, 10 + i % 3 * 5, 0, 0, 7); g.ellipse(x + 40, y - 10, 46, 12, 0, 0, 7); g.fill() }
}
function murs() {
  const F = P.F * MUR; g.fillStyle = '#3b3038'; g.fillRect(P.x0, P.hz, P.x1 - P.x0, P.yt + P.h - P.hz); for (const c of [-1, 1]) { const e = c < 0 ? P.x0 : P.x1, D = Math.abs(e - 540), z1 = F / D, s1 = P.F / z1, s0 = P.F / LOIN, x0 = 540 + c * F / LOIN, q = g.createLinearGradient(x0, 0, e, 0); q.addColorStop(0, '#c98a5c'); q.addColorStop(.25, '#7d5648'); q.addColorStop(1, '#3a2c33'); g.fillStyle = q; g.beginPath(); g.moveTo(x0, P.hz + P.hc * s0); g.lineTo(x0, P.hz - 2.4 * s0); g.lineTo(e, P.hz - 2.4 * s1); g.lineTo(e, P.hz + P.hc * s1); g.fill(); }
  for (const c of [-1, 1]) { const lim = c < 0 ? 540 - P.x0 : P.x1 - 540; for (let dx = F / LOIN; dx < lim;) { const pas = PX * 1.9 + dx * .0055, z = F / (dx + pas / 2), s = P.F / z, w = z + V.d + (c > 0 ? 2.4 : 0), b = Math.floor(w / LONG), u = w / LONG - b, mk = MAISONS[(b * 2 + (c > 0 ? 5 : 0)) % 9], m = IM[mk], mg = BORD[mk][0], ml = m.width - mg - BORD[mk][1], dz = (F / dx - F / (dx + pas)) / LONG, sw = clamp(dz * ml, 1, ml * .5), uu = c < 0 ? u : 1 - u, sx = mg + clamp(uu * ml - sw / 2, 0, ml - sw), y1 = P.hz + P.hc * s, hh = HAUT * (m.height / m.width / 1.62) * s; g.drawImage(m, sx, 0, sw, m.height, 540 + c * dx - (c < 0 ? pas : 0) - .4, y1 - hh * .965, pas + .8, hh); dx += pas } }
}
function chaussee() { sol ||= route(); const k = sol.width / (MUR * 2), y0 = solY(LOIN), y1 = P.yt + P.h; for (let y = y0; y < y1;) { const pas = PX * 1.7 + (y - P.hz) * .0032, z = P.F * P.hc / (y + pas / 2 - P.hz), s = P.F / z, v = 8 - ((z + V.d) % 8), dz = P.F * P.hc * (1 / (y - P.hz) - 1 / (y + pas - P.hz)), sh = clamp(dz * k, 1, 160), sy = clamp(v * k - sh / 2, 0, sol.height - sh); g.drawImage(sol, 0, sy, sol.width, sh, 540 - MUR * s, y, MUR * 2 * s, pas + 1); y += pas } }
function brume() { const y = P.hz, r = g.createRadialGradient(540, y, 10, 540, y, 330); r.addColorStop(0, 'rgba(255,214,150,.98)'); r.addColorStop(.18, 'rgba(255,190,120,.8)'); r.addColorStop(.5, 'rgba(245,150,90,.3)'); r.addColorStop(1, 'rgba(240,130,80,0)'); g.fillStyle = r; g.fillRect(200, y - 340, 680, 680) }
function pose(k, x, z, w, h, y = 0, rot = 0, sx = 1) { const s = ech(z), i = IM[k], X = 540 + x * s, Y = solY(z) - y * s; g.save(); g.translate(X, Y); if (rot) g.rotate(rot); if (sx != 1) g.scale(sx, 1); g.drawImage(i, -w * s / 2, -h * s, w * s, h * s); g.restore() }
const omb = (x, z, w, a = .42) => { const s = ech(z); g.fillStyle = `rgba(10,6,12,${a})`; g.beginPath(); g.ellipse(540 + x * s, solY(z), w * s / 2, w * s * .13, 0, 0, 7); g.fill() };
surPeint.push(() => sol = halo = null);
let halo; function lueur(x, y, r) { if (!halo) { halo = document.createElement('canvas'); halo.width = halo.height = 128; const q = halo.getContext('2d'), d = q.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,90,.95)'); d.addColorStop(.5, 'rgba(255,180,50,.45)'); d.addColorStop(1, 'rgba(255,160,30,0)'); q.fillStyle = d; q.fillRect(0, 0, 128, 128) } g.drawImage(halo, x - r, y - r, r * 2, r * 2) }
function objet(o) {
  const z = o.z - V.d; if (z < .5 || z > LOIN) return; const i = IM[o.k], a = ss(LOIN, LOIN - 14, z) * ss(.6, 1.3, z); if (a <= 0) return; g.globalAlpha = a; const r = i.height / i.width;
  if (o.vole) { const q = o.vole; pose(o.k, o.l + q * 2.2 * (o.l < 0 ? -1 : 1), z + q * 2, TYPES[o.k].w, TYPES[o.k].h, q * 3.4, q * 9) }
  else if (o.deco) { if (o.k != 'pigeon') omb(o.x, z, o.deco / r * .8, .35); const h = o.deco; pose(o.k, o.x, z, h / r, h, o.y || 0, o.env ? Math.sin(o.env * 30) * .3 : 0, o.env ? 1 + Math.sin(o.env * 40) * .25 : 1) }
  else if (o.k == 'turbo') { const s = ech(z), y = solY(z + .5), h = solY(z - .5) - y; g.globalAlpha = a * (.8 + .2 * Math.sin(T * 14)); g.drawImage(i, 540 + (o.l - .47) * s, y, .94 * s, h) }
  else if (o.k == 'piece') { omb(o.l + (o.dx || 0), z, .3, .28); const c = Math.cos(T * 5 + o.z); pose('piece', o.l + (o.dx || 0), z, .42, .42, .16 + (o.y || 0), 0, Math.abs(c) < .12 ? .12 : c) }
  else if (o.k == 'sac') { omb(o.l, z, .6); g.save(); lueur(540 + o.l * ech(z), solY(z) - .5 * ech(z), .75 * ech(z)); pose('sac', o.l + (o.dx || 0), z, .56, .76, .12 + Math.sin(T * 4) * .05, Math.sin(T * 3) * .08); g.restore() }
  else { const t = TYPES[o.k]; if (o.k == 'portique') { omb(o.l - .47, z, .22); omb(o.l + .47, z, .22) } else omb(o.l, z, t.w * 1.04); pose(o.k, o.l, z, t.w, t.h) }
  g.globalAlpha = 1;
}
function livreur() {
  const s = P.sp, tr = V.turbo > 0, tomb = V.tombe > 0, saut = V.y > .05, k = tomb ? 'r-tombe' : saut ? 'r-saut' : V.bas > 0 ? 'r-bas' : V.pen < -.24 ? 'r-gauche' : V.pen > .24 ? 'r-droite' : 'r-droit', i = IM[k], h = 1.27 * (k == 'r-bas' ? .8 : k == 'r-saut' ? 1.02 : 1) * s, w = h * i.width / i.height * (k == 'r-bas' ? 1.12 : 1), X = 540 + V.x * s, Y = P.py - V.y * s; if (V.mal > 0 && !tomb && Math.sin(T * 34) > .2) g.globalAlpha = .35; omb(V.x, ZP, .62 * (1 - V.y * .3), .4);
  if (tr) { g.save(); g.globalCompositeOperation = 'lighter'; for (let n = 0; n < 5; n++) { const f = rnd(.6, 1.2); g.fillStyle = n % 2 ? 'rgba(255,150,30,.5)' : 'rgba(255,220,110,.6)'; g.beginPath(); g.ellipse(X + rnd(-14, 14), Y - 8 + n * 14, 22 - n * 3, 34 * f, 0, 0, 7); g.fill() } g.restore() }
  g.save(); g.translate(X, Y + (saut || tomb ? 0 : Math.sin(T * 26) * 1.6)); const pen = k == 'r-droit' ? V.pen * .5 : 0; g.rotate(pen + (tomb && !V.fin ? Math.sin(V.tombe * 22) * .12 : 0) + (V.fin ? Math.min(1.1, V.fin * 2) : 0)); if (tr) lueur(0, -h * .5, h * .72); g.drawImage(i, -w / 2, -h, w, h); g.restore(); g.globalAlpha = 1;
}
function scene() {
  if (!V) V = neuf(1); mesure(); g.save(); g.beginPath(); g.rect(P.x0, P.yt, P.x1 - P.x0, P.h); g.clip(); murs(); chaussee(); brume(); const L = [...V.obj].sort((a, b) => b.z - a.z); let fait = V.demo; for (const o of L) { if (!fait && o.z - V.d < ZP - (o.k == 'portique' ? -.05 : .02)) { livreur(); fait = 1 } objet(o) } if (!fait) livreur();
  if (V.turbo > 0 && !calme()) { g.globalAlpha = Math.min(1, V.turbo) * .5; g.strokeStyle = '#fff2c8'; g.lineCap = 'round'; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + .1, q = (T * 2.6 + i * .37) % 1, r0 = 220 + q * 700, r1 = r0 + 60 + q * 190; g.lineWidth = 2 + q * 7; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, P.hz + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * r1, P.hz + Math.sin(a) * r1); g.stroke() } g.globalAlpha = 1 } g.restore();
}
function coeur(x, y, r, on) { g.save(); g.translate(x, y); g.scale(r / 30, r / 30); g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-52, -8, -30, -40, 0, -16); g.bezierCurveTo(30, -40, 52, -8, 0, 26); g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = '#1a1210'; g.stroke(); g.fillStyle = on ? '#ef4123' : '#4a4d58'; g.fill(); if (on) { g.fillStyle = '#ffffff88'; g.beginPath(); g.ellipse(-14, -13, 7, 5, -.6, 0, 7); g.fill() } g.restore() }
function dessus() {
  if (!V || V.demo) return; const m = document.getElementById('hud').getBoundingClientRect(), a = document.getElementById('app').getBoundingClientRect(), y = (m.bottom - a.top - A.Y) / A.u + 58; boite(150, y, 226, 72, 36, '#171a22e0', '#f0b13c', 5); for (let i = 0; i < VIES; i++) coeur(82 + i * 68, y - 2, 23, i < V.vies); boite(886, y, 300, 72, 36, '#171a22e0', '#f0b13c', 5); const p = IM.piece; g.drawImage(p, 750, y - 25, 50, 50); ecrit('' + V.pieces, 836, y + 2, 40, '#fff3dc', '#14151a', .2, 80); const s = IM.sac; g.drawImage(s, 896, y - 29, 43, 58); ecrit('' + V.sacs, 978, y + 2, 40, '#fff3dc', '#14151a', .2, 80);
  if (V.turbo > 0) { const q = V.turbo / 3.2; boite(540, y, 240, 34, 17, '#0d0e12', '#f0b13c', 5); g.fillStyle = '#ff8a1c'; g.beginPath(); g.roundRect(540 - 112, y - 9, Math.max(18, 224 * q), 18, 9); g.fill() }
}
const bouge = p => { if (!deb) return; const dx = p.cx - deb.x, dy = p.cy - deb.y, s = 24; if (Math.abs(dx) < s && Math.abs(dy) < s) return; if (Math.abs(dx) > Math.abs(dy)) va(Math.sign(dx)); else dy < 0 ? saute() : baisse(); deb = { x: p.cx, y: p.cy, fait: 1 } };
export default {
  id: 'rider', nom: ['Mix', 'Rider'], regle: 'Glisse à gauche ou à droite pour doubler, vers le haut pour sauter, vers le bas pour te baisser.', duree: 75, plein: true, troupe: ['samp', 'livreur', 'gamin'], planches: ['rider', 'rue', 'livreur', 'samp', 'gamin'], seules: {}, bulle: [240, 640],
  but: { dit: 'finis avec au moins 2 vies' },
  repos() { V = neuf(1); mesure() }, debut() { V = neuf(); G.jeuT = 0; mesure(); if (!G.aide) V.proch = 30 }, taille() { mesure() }, fond, scene, dessus, maj, tourne: () => !G.aide && !V.fin, sansAide() { bulle(); doigt(); if (V) { V.obj = V.obj.filter(o => !o.lec); V.etape = 9; V.vies = VIES; V.proch = V.d + 26 } },
  bas(p) { deb = { x: p.cx, y: p.cy } }, bouge, haut(p) { if (deb && !deb.fait && p) { const x = (p.cx - A.X) / A.u - 540 - V.x * P.sp; if (Math.abs(x) > 150) va(Math.sign(x)) } deb = null }, lache() { deb = null },
  touche(k) { const f = { ArrowLeft: () => va(-1), ArrowRight: () => va(1), ArrowUp: saute, ArrowDown: baisse, ' ': saute, q: () => va(-1), a: () => va(-1), d: () => va(1), z: saute, w: saute, s: baisse }[k.length > 1 ? k : k.toLowerCase()]; if (f) { f(); return true } },
  fin() { const n = V.sacs, m = Math.round(V.d * 1.6), e = V.vies <= 0 ? (m > 1100 ? 2 : m > 250 ? 1 : 0) : V.vies > 1 ? 3 : 2; return { etoiles: e, perso: 'livreur', titre: V.vies <= 0 ? 'Aïe, la chute !' : !n ? 'Belle course !' : e > 2 ? 'Livraison parfaite !' : 'Commande livrée !', lignes: [['Distance', m.toLocaleString(loc()) + ' m'], ['Pièces', V.pieces], ['Commandes ramassées', n]] } },
  essai: { V: () => V, va, saute, baisse, TYPES, ZP },
};
