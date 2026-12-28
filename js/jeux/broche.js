// Broche infernale : un anneau dore s'allume sur la broche qui tourne. On glisse le couteau a sa hauteur, on relache pour couper.
import { S } from '../sons.js';
import { clamp, lerp, ss, rnd, outBack, vib, IM, surPeint } from '../commun.js';
import { W, $, g, A, B, G, ecran, parts, versA, bulle, doigt, points, mot, serie, etoiles, pieces, eclat, fumee, client, mine, majClient, dessineClient, ombre, image, ecrit, boite, secoue, finAide, fondHaut } from '../moteur.js';

const X = 540, Y0 = 468, K = 1.17, VW = 306, VH = 698, HAUT = 590, BAS = 1145, PAR = 5;       // la broche ; tranches par barquette
const GENS = ['gamin', 'sam', 'mamie', 'lea', 'papi', 'voile', 'rousse', 'livreur', 'samp'];
let T = 0, Z = null, cv0, q0;
const neuf = () => ({ y: 870, vise: false, an: null, att: .8, coupe: 0, cy: 870, bat: 0, tr: [], prog: 0, cuit: 0, barq: 0, sort: 0, n: 0, parf: 0, brule: 0, perdu: 0, marques: [], c: null, i: 0, kx: 0 });
const larg = y => { const v = (y - HAUT) / (BAS - HAUT); return lerp(166, 118, clamp(v)) * (v < .06 ? .92 : 1) * (1 - .26 * (Z ? Z.prog : 0)) };
const difficile = () => clamp((G.jeuT || 0) / 40);
function anneau() { const d = difficile(); let y, n = 0; do y = rnd(HAUT + 50, BAS - 50); while (Math.abs(y - Z.y) < 110 && n++ < 20); if (G.aide && !Z.n) y = 760; Z.an = { y, t: 0, dore: lerp(2.7, 1.45, d), chaud: lerp(1.3, .8, d) }; S.tic() }
const etat = a => a.t < .45 ? 0 : a.t < .45 + a.dore ? 1 : a.t < .45 + a.dore + a.chaud ? 2 : 3;   // arrive, dore, trop chaud, brule
function coupe() {
  if (!Z || Z.coupe > 0 || Z.cuit < 1 || G.mode != 'jeu') return; Z.vise = false; Z.coupe = 1; Z.cy = Z.y; const a = Z.an, y = Z.y;
  if (!a) { mot('Attends l’anneau', X, y - 90, '#fff3d6', 46, .8); return }
  const e = Math.abs(a.y - y), s = etat(a); if (e > 74) { serie(false); mot('À côté !', X + 60, y - 80, '#ffb199', 58, .9); S.non(); vib([20, 30, 20]); return }
  const p = s == 1 && e < 24, chaud = s == 2, tot = s == 0; Z.an = null; Z.n++; Z.bat = 1; const n = p ? 100 : chaud || tot ? 30 : 60; if (p) { Z.parf++; G.parfaits++ } if (!tot) serie(p || !chaud, 3);
  Z.marques.push({ y: a.y, t: 0, c: chaud ? 'v-brule' : 'v-parfait' }); points(n * G.combo, X - 190, y - 70); mot(p ? 'PARFAIT !' : chaud ? 'Un peu tard' : tot ? 'Un peu tôt' : 'Bien !', X, y - 130, p ? '#8df06a' : '#ffe27a', p ? 84 : 60, 1); if (p) { S.parfait(); etoiles(X + 60, y, 12, .8); secoue(.25); vib([15, 20, 30]) } else { S.bon(2); vib(15) }
  for (let i = 0; i < (p ? 2 : 1); i++) Z.tr.push({ x: X + rnd(-30, 40), y: a.y + i * 20, vx: rnd(-90, 90), vy: rnd(-260, -140), r: rnd(-1, 1), vr: rnd(-5, 5), t: -i * .08, brule: chaud, compte: i == 0 }); eclat(X + 70, y, ['#ffd98a', '#d98a3a'], 8, .8); Z.prog = Math.min(1, Z.prog + .055); Z.att = lerp(.5, .16, difficile());
}
function tombe(t) { // une tranche arrive dans la barquette
  S.pose(Z.barq); eclat(X + rnd(-60, 60), 1360, '#ffcf8a', 4, .6); if (!t.compte || Z.sort) return; Z.barq++; Z.saut = 1; if (Z.barq >= PAR) { G.servis++; Z.sort = .01; points(150, X, 1180, 'Barquette pleine ! +150', '#ffe27a', 56); S.fini(); pieces(X, 1300, 8); if (Z.c) { mine(Z.c, 'joie', 1.6); Z.c.hop = 1 } if (G.aide) finAide() } else if (Z.c) mine(Z.c, 'rire', .5);
}
function arrive() { const id = GENS[Z.i++ % GENS.length]; Z.c = client(id, { x: -330, tx: 165 }); }
function maj(dt) {
  T = ecran.T; if (Math.random() < dt * 5) fumee(X + rnd(-90, 90), 520); if (Math.random() < dt * 9) parts.push({ x: rnd(330, 760), y: rnd(900, 1240), vx: rnd(-40, 40), vy: rnd(-260, -120), g: -60, t: 0, d: rnd(.6, 1.3), r: rnd(2, 4.5), c: '#ffb347' }); if (!Z) return;
  G.jeuT = (G.jeuT || 0) + (G.aide ? 0 : dt); Z.cuit = Math.min(1, Z.cuit + dt / 1.5); Z.coupe = Math.max(0, Z.coupe - dt * 3.4); Z.bat = Math.max(0, Z.bat - dt * 3); Z.saut = Math.max(0, (Z.saut || 0) - dt * 3); for (const m of Z.marques) m.t += dt; Z.marques = Z.marques.filter(m => m.t < 2.4);
  if (G.mode == 'jeu') {
    if (Z.touche) Z.y = clamp(Z.y + Z.touche * 560 * dt, HAUT + 10, BAS - 10);
    if (Z.an) { const a = Z.an, av = etat(a); if (!(G.aide && av == 1 && a.t > .6)) a.t += dt; const s = etat(a); if (s != av) { if (s == 1) S.bon(0); if (s == 2) S.tic() } if (s == 3) { Z.brule++; Z.marques.push({ y: a.y, t: 0, c: 'v-brule' }); Z.an = null; Z.att = .5; serie(false); mot('Brûlé !', X, a.y - 70, '#ff9a6a', 70); fumee(X, a.y, 8, '#4a3a34'); S.non(); vib([30, 30, 60]); if (Z.c) mine(Z.c, 'triste', 1) } }
    else if (Z.cuit >= 1 && !Z.coupe && (Z.att -= dt) <= 0) anneau();
    if (!Z.c) arrive();
  }
  if (Z.prog >= 1 && !Z.an && !Z.tr.length) { Z.prog = 0; Z.cuit = 0; mot('Nouvelle broche !', X, 780, '#ffe27a', 66); S.vole() }
  for (let i = Z.tr.length; i--;) { const t = Z.tr[i]; t.t += dt; if (t.t < 0) continue; t.vy += 1900 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.r += t.vr * dt; if (t.y > 1350) { Z.tr.splice(i, 1); tombe(t) } }
  if (Z.sort) { Z.sort += dt * 1.5; if (Z.sort > 1) { Z.sort = 0; Z.barq = 0; Z.entre = 0; if (Z.c) Z.c.tx = -380 } } Z.entre = Math.min(1, (Z.entre ?? 1) + dt * 3);
  if (Z.c) { majClient(Z.c, dt); if (Z.c.tx < -300 && Z.c.x < -330) arrive() }
  $('#passer').hidden = !(G.aide && G.mode == 'jeu'); if (G.aide && G.mode == 'jeu') { if (Z.an && !Z.vise) { if (!Z.dit) { Z.dit = 1; bulle('Vise l’anneau doré, puis relâche !', 4e3) } doigt(A, 850, Z.an.y, 'glisse') } else doigt() }
}
// ---- dessin
const TW = 280, SW = 214, tex = {}; function deroule(nom) { // la viande mise a plat, ligne par ligne, pour l'enrouler ensuite autour de la broche
  if (tex[nom]) return tex[nom]; const i = IM[nom], c = document.createElement('canvas'); c.width = TW; c.height = VH; const q = c.getContext('2d'), t = document.createElement('canvas'); t.width = VW; t.height = VH; const r = t.getContext('2d', { willReadFrequently: true }); r.drawImage(i, 0, 0); const d = r.getImageData(0, 0, VW, VH).data;
  for (let y = 74; y < 600; y += 2) { let l = 0, m = VW - 1; while (l < VW / 2 && d[(y * VW + l) * 4 + 3] < 200) l++; while (m > VW / 2 && d[(y * VW + m) * 4 + 3] < 200) m--; if (m - l < 60) continue; q.drawImage(i, l + 9, y, m - l - 18, 2, 0, y, TW, 2.4) } // raccord invisible : la fin se fond dans le debut, la viande tourne sans motif en miroir
  const n = document.createElement('canvas'); n.width = SW + 14; n.height = VH; const z = n.getContext('2d'); z.drawImage(c, 0, 0, SW, VH, 0, 0, SW, VH); q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(SW, 0, TW, 0); m.addColorStop(0, '#000'); m.addColorStop(1, 'transparent'); q.fillStyle = m; q.fillRect(0, 0, TW, VH); z.drawImage(c, SW, 0, TW - SW, VH, 0, 0, TW - SW, VH); z.drawImage(n, 0, 0, 14, VH, SW, 0, 14, VH); return tex[nom] = n;
}
surPeint.push(() => { for (const k in tex) delete tex[k] });
function meule(nom, bande) {
  const t = deroule(nom), q = q0, f = T * .7, y0 = bande ? clamp(bande[0], 74, 596) : 74, y1 = bande ? clamp(bande[1], 74, 596) : 596, N = 72; if (y1 - y0 < 1) return; const u = x => { const v = Math.asin(clamp(x, -1, 1)) / Math.PI + f / Math.PI; return v - Math.floor(v) };
  for (let i = 0; i < N; i++) { const a = u(i / N * 2 - 1); let b = u((i + 1) / N * 2 - 1); if (b < a) b += 1; const w = Math.max(1, (b - a) * SW), x = Math.min(a * SW, SW + 14 - w); q.drawImage(t, x, y0, w, y1 - y0, i / N * VW, y0, VW / N + .8, y1 - y0) }
}
function broche() {
  if (!cv0) { cv0 = document.createElement('canvas'); cv0.width = VW; cv0.height = VH; q0 = cv0.getContext('2d') } const c = Z ? Z.cuit : 1, pr = Z ? Z.prog : .2, q = q0, sy = v => (v - Y0) / K; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, VW, VH);
  if (c < 1) { meule('v-cru'); q.globalAlpha = ss(.2, 1, c); meule('v-dore'); q.globalAlpha = 1 } else meule('v-dore');
  if (Z) { for (const m of Z.marques) { q.globalAlpha = clamp((2.4 - m.t) * 1.4); meule(m.c, [sy(m.y) - 24, sy(m.y) + 24]) } q.globalAlpha = 1; if (Z.an) { const a = Z.an, s = etat(a); q.globalAlpha = clamp(a.t * 2.2); meule('v-parfait', [sy(a.y) - 32, sy(a.y) + 32]); if (s >= 2) { q.globalAlpha = clamp((a.t - .45 - a.dore) / a.chaud); meule('v-brule', [sy(a.y) - 32, sy(a.y) + 32]) } q.globalAlpha = 1 } }
  const l = q.createLinearGradient(0, 0, VW, 0); l.addColorStop(0, 'rgba(255,120,30,.42)'); l.addColorStop(.2, 'rgba(255,180,80,.1)'); l.addColorStop(.5, 'rgba(255,240,200,.1)'); l.addColorStop(.8, 'rgba(40,14,0,.05)'); l.addColorStop(1, 'rgba(255,110,20,.4)'); q.fillStyle = l; q.fillRect(0, 60, VW, 545); q.globalCompositeOperation = 'destination-in'; q.drawImage(IM['v-parfait'], 0, 0); q.globalCompositeOperation = 'destination-out'; q.fillRect(0, 0, VW, 74); q.fillRect(0, 596, VW, 110);
  ombre(X, 1290, 190, 30, .6); g.save(); g.translate(X, Y0); g.scale(K, K); g.drawImage(IM['v-parfait'], -VW / 2, 0); const e = 1 - .26 * pr; if (e < .97) { g.drawImage(IM.grill, 330, 540, 420, 640, -180, 74, 360, 522); g.fillStyle = '#8b8f98'; g.fillRect(-7, 60, 14, 550) } const b = Z ? 1 - Math.sin(Z.bat * 3.14) * .03 : 1; g.scale(e * b, 1); g.drawImage(cv0, -VW / 2, 0); g.restore();
}
function scene() {
  fondHaut('grill'); const f = .22 + .08 * Math.sin(T * 8) + .05 * Math.sin(T * 19); g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(X, 980, 40, X, 980, 420); r.addColorStop(0, `rgba(255,120,20,${f})`); r.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = r; g.fillRect(100, 500, 880, 900); g.globalCompositeOperation = 'source-over'; broche(); if (!Z) return;
  if (Z.an) { const a = Z.an, s = etat(a), w = larg(a.y) + 12, c = s == 2 ? '#ff7a1c' : s == 0 ? '#fff0b8' : '#ffd23c', p = 1 + .03 * Math.sin(T * 10); g.save(); g.translate(X, a.y); g.lineCap = 'round'; g.shadowColor = c; g.shadowBlur = 26 * ecran.k; g.strokeStyle = c; g.lineWidth = 9; g.globalAlpha = clamp(a.t * 3); for (const d of [-32, 32]) { g.beginPath(); g.ellipse(0, d - 12, w * p, 26, 0, .12, Math.PI - .12); g.stroke() } g.shadowBlur = 0; g.globalAlpha *= .9; g.lineWidth = 5; g.strokeStyle = '#fff6d0'; g.setLineDash([26, 22]); g.lineDashOffset = -T * 90; g.beginPath(); g.ellipse(0, -12, w * p, 26, 0, .12, Math.PI - .12); g.stroke(); g.restore() }
  jauge(); couteau(); for (const t of Z.tr) if (t.t >= 0) { if (t.brule) g.filter = 'brightness(.5)'; image('tranche', t.x, t.y, .6, t.r); g.filter = 'none' }
}
function couteau() {
  const ok = Z.an && Math.abs(Z.an.y - Z.y) < 24, w = larg(Z.y), c = Z.coupe > 0 ? Math.sin(Z.coupe * Math.PI) : 0, y = Z.coupe > .2 ? Z.cy : Z.y, tx = X + w + 26 - c * (w * 1.5 + 40) + Math.sin(T * 3) * 4;
  if (!c) { g.save(); g.strokeStyle = ok ? '#8df06a' : '#fff6d8'; g.globalAlpha = Z.vise || ok ? .95 : .55; g.lineWidth = ok ? 8 : 5; g.setLineDash([18, 14]); g.lineDashOffset = T * 60; g.beginPath(); g.moveTo(X - w - 30, y); g.lineTo(X + w + 20, y); g.stroke(); g.restore() }
  g.save(); g.translate(tx, y); g.rotate(-.04 + c * .1); g.shadowColor = '#0009'; g.shadowBlur = 14 * ecran.k; g.shadowOffsetY = 10 * ecran.k; const i = IM.couteau; g.drawImage(i, 0, -i.height * .5, i.width * .98, i.height * .98); g.restore(); if (c > .3) { g.save(); g.globalAlpha = c * .8; g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, y); g.lineTo(X + w + 60, y - 6); g.stroke(); g.restore() }
}
function jauge() { // ou est la cible, ou est le couteau
  const x = Math.min(1016, (A.w - A.X) / A.u - 52), y0 = HAUT, y1 = BAS; boite(x, (y0 + y1) / 2, 46, y1 - y0 + 44, 23, '#14161de0', '#f0b13c', 5); const a = Z.an; if (a) { const s = etat(a), c = s == 2 ? '#ff7a1c' : '#4cc542'; boite(x, a.y, 34, 120, 14, c + '66'); boite(x, a.y, 34, 48, 12, c) } g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 30, Z.y - 18); g.lineTo(x + 4, Z.y); g.lineTo(x - 30, Z.y + 18); g.closePath(); g.strokeStyle = '#14161d'; g.lineWidth = 6; g.stroke(); g.fill();
}
function poste() {
  if (ecran.large) { const h = B.Y / B.u; g.drawImage(IM.grill, 0, 1210, W, 90, 0, -h, W, h + 1300); g.fillStyle = 'rgba(12,8,6,.62)'; g.fillRect(0, -h, W, h + 1300); g.drawImage(IM.grill, 0, 1296, W, 624, 0, 1296, W, 624) } if (!Z) return;
  if (Z.c) { g.save(); g.beginPath(); g.rect(-900, -900, W + 1800, 2400 + 6); g.clip(); dessineClient(Z.c, .84, 946 - 1512); g.restore() }
  const d = Z.sort ? ss(0, 1, Z.sort) * -760 : (1 - outBack(Z.entre ?? 1)) * 760, s = 1 + Math.sin(Z.saut * 3.14) * .05, x = X + 60 + d, y = 1590; ombre(x, y + 104, 330, 40, .5); g.save(); g.translate(x, y); g.scale(s, 2 - s); const b = IM.bac, bw = 560, bh = bw * b.height / b.width; g.drawImage(b, -bw / 2, -bh / 2, bw, bh); const n = Z.barq;
  if (n == 1) image('tranche', -40, -20, .82, .2); if (n == 2) { image('tranche', -70, -16, .82, .2); image('tranche', 60, -20, .82, -.35) } if (n == 3 || n == 4) image('tas1', 0, -30, 1.05); if (n == 4) image('tranche', 30, -80, .7, -.2); if (n >= 5) image('tas2', 0, -72, 1.16); g.restore();
  g.save(); g.translate(d, 0); for (let i = 0; i < PAR; i++) { const px = X + 60 + (i - 2) * 74; boite(px, 1752, 54, 54, 27, i < n ? '#ffc93c' : '#0f1014cc', i < n ? '#fff1a8' : '#f0b13c88', 5); if (i < n) { g.strokeStyle = '#7a3d0c'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(px - 12, 1752); g.lineTo(px - 3, 1762); g.lineTo(px + 14, 1741); g.stroke() } } g.restore();
}
const versY = p => ecran.large && !p.scene ? lerp(HAUT, BAS, clamp((p.by - 940) / 800)) : p.y;
export default {
  id: 'broche', nom: ['Broche', 'infernale'], regle: 'Glisse le couteau sur l’anneau doré, puis relâche pour couper. Trop tard, ça brûle !', duree: 45, troupe: ['mamie', 'chef', 'gamin'], planches: ['broche', 'sam', 'samp', 'lea', 'voile', 'livreur', 'chef', 'gamin', 'papi', 'mamie', 'rousse'], seules: { grill: 'assets/jeu/grill.webp' }, bulle: [300, 1165], bulleG: true, passer: [16, 1570],
  but: { p: [3, 5], v: () => G.servis, mots: ['barquette servie', 'barquettes servies'] },
  repos() { Z = null }, debut() { Z = neuf(); Z.cuit = 1; G.jeuT = 0 }, scene, poste, maj, tourne: () => !(G.aide && G.servis == 0 && Z.n < 2), survol: () => true, sansAide() { doigt() },
  bas(p) { Z.vise = true; Z.y = clamp(versY(p), HAUT + 10, BAS - 10); S.prend(); vib(6) }, bouge(p) { if (Z.vise) { const v = clamp(versY(p), HAUT + 10, BAS - 10), a = Z.an && Math.abs(Z.an.y - Z.y) < 24; Z.y = v; if (!a && Z.an && Math.abs(Z.an.y - v) < 24) vib(5) } }, haut() { if (Z.vise) coupe() }, lache() { if (Z) { Z.vise = false; Z.touche = 0 } },
  touche(k) { if (k == 'ArrowUp' || k == 'ArrowDown') { Z.touche = k == 'ArrowUp' ? -1 : 1; return true } if (k == ' ' || k == 'Enter') { coupe(); return true } }, relache(k) { if (k.startsWith('Arrow')) Z.touche = 0 },
  fin() { const n = G.servis, e = n >= this.but.p[1] ? 3 : n >= this.but.p[0] ? 2 : Z.n ? 1 : 0; return { etoiles: e, titre: e > 2 ? 'Roi de la broche !' : e > 1 ? 'Belle lame !' : 'Broche rangée', lignes: [['Barquettes servies', n], ['Coupes parfaites', Z.parf], ['Zones brûlées', Z.brule]] } },
  essai: { Z: () => Z, etat, coupe },
};
