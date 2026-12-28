// Sauce Boss : on appuie sur la bonne bouteille, la sauce coule tant qu'on tient, on relache dans la zone verte.
import { S } from '../sons.js';
import { clamp, lerp, ss, rnd, outBack, vib, IM } from '../commun.js';
import { T as tr } from '../langue.js';
import { W, $, g, A, B, G, ecran, versA, bulle, ticket, coche, sortTicket, doigt, points, mot, serie, etoiles, pieces, eclat, client, mine, majClient, dessineClient, ombre, image, ecrit, boite, broche, fondSalle, fondPoste, comptoir, plan, secoue, finAide } from '../moteur.js';

const SAUCES = { mix: ['The Mix', '#e2541a', '#a83208', '#ff9a5a', 'Sauce The Mix'], aioli: ['Aïoli', '#f6e7ae', '#c4a94e', '#fffbe4', 'Aïoli'], tzatziki: ['Tzatziki', '#f3f7e6', '#aebf92', '#ffffff', 'Tzatziki'], cocktail: ['Cocktail', '#f79a5e', '#bd5c24', '#ffd3b0', 'Sauce cocktail'], tahini: ['Tahini', '#dcbb80', '#9b7838', '#f8e6bd', 'Tahini'] };
const DE = { mix: 'de sauce The Mix', aioli: 'd’aïoli', tzatziki: 'de tzatziki', cocktail: 'de sauce cocktail', tahini: 'de tahini' }, DU = { mix: 'de la sauce The Mix', aioli: 'de l’aïoli', tzatziki: 'du tzatziki', cocktail: 'de la sauce cocktail', tahini: 'du tahini' };
const DOSES = [['légère', .36, 'Un peu '], ['normale', .61, 'Une dose '], ['généreuse', .85, 'Plein ']], PAINS = ['shawarma', 'gyros', 'falafel'], GENS = ['lea', 'papi', 'sam', 'rousse', 'gamin', 'voile', 'mamie', 'samp', 'livreur'];
const CX = 540, CY = 1086, BY = 1822; let T = 0, R = null;
const liste = n => n < 3 ? ['aioli', 'mix', 'tzatziki'] : n < 6 ? ['aioli', 'mix', 'tzatziki', 'cocktail'] : ['aioli', 'mix', 'tzatziki', 'cocktail', 'tahini'];
const bx = i => { const n = R.b.length, e = n < 4 ? 270 : n < 5 ? 235 : 204; return CX + (i - (n - 1) / 2) * e };
const neuf = () => ({ n: 0, c: null, vieux: [], b: liste(0), o: null, prise: -1, x: 0, y: 0, phase: 'attend', t: 0, non: {}, parf: 0, deb: 0, entre: 0 });
const melange = a => { for (let i = a.length; --i;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
function commande() {
  const n = R.n++, L = liste(n); if (L.length != R.b.length) R.b = L; else if (n > 7 && n % 2 == 0) R.b = melange([...R.b]); const deux = n > 3 && Math.random() < .45, s = melange([...L]).slice(0, deux ? 2 : 1); if (n == 0) s[0] = 'mix';
  const larg = lerp(.1, .062, clamp(n / 12)); R.o = { pain: PAINS[n % 3], S: s.map((id, i) => { const d = n == 0 ? 1 : Math.random() * 3 | 0; return { id, d, c: DOSES[d][1], l: larg, p: 0, fini: 0, coup: 0 } }), i: 0, note: 0 }; R.entre = 0; R.phase = 'sert';
  const id = GENS[n % GENS.length]; R.c = client(id, { x: 1330, tx: 770 }); ticket('Sauce Boss', R.o.S.map((q, i) => [i, `${SAUCES[q.id][4]}<br>dose ${DOSES[q.d][0]}`, 'f-' + q.id])); const q = R.o.S[0]; bulle(tr(DOSES[q.d][2] + '{}' + (R.o.S[1] ? ' et {}' : '') + ' !', tr(DE[q.id]), R.o.S[1] ? tr(DU[R.o.S[1].id]) : ''), 3e3); S.vole();
}
const cible = () => R && R.o && R.phase == 'sert' ? R.o.S[R.o.i] : null, vitesse = () => lerp(.42, .72, clamp(R.n / 14));
function presse(i) {
  const q = cible(), id = R.b[i]; if (!q || R.c.marche && R.c.x > 1000) return; if (id != q.id) { R.non[id] = 1; serie(false); S.non(); vib([20, 30, 20]); mot('Mauvaise sauce !', CX, 1000, '#ffb199', 62, .9); mine(R.c, 'triste', .8); return }
  R.prise = i; q.coup++; S.prend(); vib(8);
}
function relache() {
  if (!R || R.prise < 0) return; R.prise = -1; const q = cible(); if (!q || q.p < .02) return; const e = q.p - q.c; if (e < -q.l) { mot('Encore un peu !', CX, 990, '#fff3d6', 56, .8); return } juge(q, e);
}
function juge(q, e) {
  q.fini = 1; const p = Math.abs(e) < q.l * .5 && q.coup == 1, ok = Math.abs(e) <= q.l; coche(R.o.i); if (ok) { serie(true, 2); if (p) { R.parf++; G.parfaits++ } points((p ? 150 : 90) * G.combo, CX + 210, 960); mot(p ? 'DOSE PARFAITE !' : 'Bien dosé !', CX, 960, p ? '#8df06a' : '#ffe27a', p ? 74 : 60, 1.1); p ? S.parfait() : S.bon(3); etoiles(CX, CY, p ? 14 : 6, .8); mine(R.c, 'rire', .7); R.o.note += p ? 2 : 1; vib(p ? [15, 20, 30] : 14) }
  else { serie(false); R.deb++; points(20, CX + 210, 960); mot('Trop de sauce !', CX, 960, '#ffb199', 64); S.non(); eclat(CX, CY + 60, [SAUCES[q.id][1], SAUCES[q.id][2]], 14); mine(R.c, 'triste', 1); vib([30, 40, 30]) }
  if (++R.o.i >= R.o.S.length) { R.phase = 'roule'; R.t = 0; sortTicket(); S.roule(.6) }
}
function maj(dt) {
  T = ecran.T; if (!R) return; for (const k in R.non) R.non[k] = Math.max(0, R.non[k] - dt * 3); R.entre = Math.min(1, R.entre + dt * 2.6); R.t += dt; if (R.c) majClient(R.c, dt); for (let i = R.vieux.length; i--;) { majClient(R.vieux[i], dt); if (R.vieux[i].x < -320) R.vieux.splice(i, 1) }
  if (G.mode == 'jeu') {
    if (R.phase == 'attend' && R.t > .25) commande(); const q = cible();
    if (q && R.prise >= 0) { q.p += vitesse() * dt; R.son = (R.son || 0) - dt; if (R.son < 0) { S.sauce(); R.son = .09; vib(4) } if (Math.random() < dt * 14) { const [x, y] = trace(q.p), v = { x: x * 1.1 + CX, y: y + CY }; eclat(v.x, v.y, [SAUCES[q.id][1]], 1, .5) } if (q.p >= 1.04) { R.prise = -1; juge(q, 1) } }
    if (R.phase == 'roule' && R.t > .75 && !R.donne) { R.donne = 1; S.fini(); mine(R.c, R.o.note ? 'joie' : 'calme', 1.4); R.c.hop = 1 } if (R.phase == 'roule' && R.t > 1.35) { G.servis++; const v = { x: CX, y: CY }; if (R.o.note) { points(50, R.c.x, 700, 'Merci ! +50', '#ffe27a', 54); pieces(v.x, v.y - 60, 6) } R.c.tx = -420; R.vieux.push(R.c); R.phase = 'attend'; R.t = 0; R.donne = 0; R.o = null; if (G.aide) finAide() }
  }
  $('#passer').hidden = !(G.aide && G.mode == 'jeu'); const q = cible(); if (G.aide && G.mode == 'jeu' && q && !R.c.marche) { if (R.prise < 0) doigt(B, bx(R.b.indexOf(q.id)), BY - 170, 'tient'); else doigt(); if (R.prise >= 0 && !R.dit) { R.dit = 1; bulle('Relâche dans le vert !', 2600) } } else if (G.aide) doigt();
}
// ---- dessin
const trace = p => { p = clamp(p); const r = p > .5, q = r ? (1 - p) * 2 : p * 2; return [-186 + 372 * q, -10 + Math.sin(q * Math.PI * 7 + (r ? Math.PI : 0)) * 46 * (1 - .35 * Math.abs(q * 2 - 1))] };
function coulis(q, dy) { if (q.p < .01) return; const [, c, s, h] = SAUCES[q.id]; g.lineCap = g.lineJoin = 'round'; const n = Math.max(2, Math.round(q.p * 150)), f = (col, w, o) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = trace(q.p * i / n); i ? g.lineTo(x, y + o + dy) : g.moveTo(x, y + o + dy) } g.stroke() }; f('rgba(50,20,4,.28)', 26, 9); f(s, 25, 3); f(c, 20, 0); f(h, 5, -5) }
function sandwich() {
  const o = R.o, e = outBack(clamp(R.entre)), a = Math.sin(T * 1.1) * .045; g.save(); g.translate(CX, CY + (1 - e) * -260); g.scale(lerp(.6, 1, e), lerp(.6, 1, e)); g.globalAlpha = clamp(e * 1.5);
  if (R.phase == 'roule') { const t = R.t, k = 'fini-' + o.pain; if (t < .3) { const q = t / .3; g.rotate(a); g.scale(1.1, 1.1 * (1 - q * .55)); pain(o) } else if (t < .62) { const q = (t - .3) / .32; image('roule', 0, 0, 1.02, -.5 * (1 - q) + a, 1, lerp(.7, 1, q)) } else { const q = outBack(clamp((t - .62) / .25)), v = ss(.95, 1.35, t); g.globalAlpha = 1 - ss(1.2, 1.35, t); image(k, v * 210, -v * 330, (.86 + .12 * q) * (1 - v * .35), -.04) } }
  else { g.rotate(a); g.scale(1.1, 1.1); pain(o) } g.restore();
}
function pain(o) { const i = IM['garni-' + o.pain]; g.drawImage(i, -i.width / 2, -i.height / 2); o.S.forEach((q, n) => coulis(q, n * 14)) }
function scene() { fondSalle(); broche(); if (R) { for (const c of R.vieux) dessineClient(c, 1); if (R.c && !R.vieux.includes(R.c)) dessineClient(R.c, 1) } comptoir(); if (ecran.large) assiette(); else { g.fillStyle = '#17161a'; g.fillRect(0, 1262, W, 40) } }
function assiette() { // la planche, le sandwich et la bouteille qui coule ; en paysage, sur le comptoir de gauche
  const p = IM.planche; ombre(CX, CY + 130, 400, 60, .55); g.save(); g.translate(CX, CY + 22); g.rotate(.03); g.drawImage(p, -372, -262, 860 * .95, 540); g.restore(); if (!R) return; if (R.o) sandwich(); const q = cible(); if (!q || R.prise < 0) return;
  const [x, y] = trace(q.p), m = IM['f-' + q.id], c = SAUCES[q.id], sx = CX + x * 1.1, sy = CY + y * 1.1; g.strokeStyle = c[2]; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx + 6, sy - 66); g.lineTo(sx, sy); g.stroke(); g.strokeStyle = c[1]; g.lineWidth = 11; g.stroke(); g.save(); g.translate(sx + 6, sy - 60); g.rotate(Math.PI - .3 + Math.sin(T * 24) * .015); g.scale(1 + Math.sin(T * 20) * .02, 1); g.shadowColor = '#0008'; g.shadowBlur = 20 * ecran.k; g.drawImage(m, -m.width / 2, 0); g.restore();
}
function poste() {
  fondPoste(); plan(); if (!R) { if (!ecran.large) assiette(); return }
  R.b.forEach((id, i) => { const m = IM['f-' + id], q = cible(), vu = q && q.id == id, x = bx(i) + (R.non[id] ? Math.sin(R.non[id] * 30) * 10 * R.non[id] : 0), s = R.b.length > 4 ? .9 : 1; ombre(x, BY - 4, 84, 20, .7); if (R.prise == i) return; g.save(); if (vu && G.aide) { g.shadowColor = '#ffc94a'; g.shadowBlur = 34 * ecran.k } const bo = Math.sin(T * 2 + i) * 3; g.drawImage(m, x - m.width * s / 2, BY - m.height * s + bo, m.width * s, m.height * s - bo); g.restore() }); if (!ecran.large) assiette(); jauge();
}
function jauge() {
  const y = 1336, w = 900, x0 = CX - w / 2, q = R.o && (cible() || R.o.S[R.o.S.length - 1]); boite(CX, y, w + 20, 62, 31, '#0d0e12', '#f0b13c', 6); if (!q) return; g.save(); g.beginPath(); g.roundRect(x0, y - 21, w, 42, 21); g.clip(); g.fillStyle = '#3a3020'; g.fillRect(x0, y - 21, w, 42); g.fillStyle = '#8a2a16'; g.fillRect(x0 + (q.c + q.l) * w, y - 21, w, 42); g.fillStyle = '#3f9d34'; g.fillRect(x0 + (q.c - q.l) * w, y - 21, q.l * 2 * w, 42); g.fillStyle = '#8df06a'; g.fillRect(x0 + (q.c - q.l * .5) * w, y - 21, q.l * w, 42); const v = clamp(q.p); g.fillStyle = SAUCES[q.id][1]; g.globalAlpha = .92; g.fillRect(x0, y - 21, v * w, 42); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x0 + (q.c - q.l) * w, y - 24, q.l * 2 * w, 48); g.restore(); g.fillStyle = '#fff'; g.fillRect(x0 + v * w - 4, y - 34, 8, 68); ecrit('Dose ' + DOSES[q.d][0], CX, 1392, 38, '#ffe08a', '#14151a', .22);
}
const quel = p => { if (!R || ecran.large && p.scene) return -1; for (let i = 0; i < R.b.length; i++) if (Math.abs(p.bx - bx(i)) < 100 && p.by > BY - 440 && p.by < BY + 70) return i; return -1 };
export default {
  id: 'sauce', nom: ['Sauce', 'Boss'], regle: 'Garde le doigt sur la bonne sauce, relâche quand la jauge est dans le vert.', duree: 45, troupe: ['rousse', 'chef', 'papi'], planches: ['cuisine', 'sauces', 'sam', 'samp', 'lea', 'voile', 'livreur', 'chef', 'gamin', 'papi', 'mamie', 'rousse'], seules: { decor: 'assets/jeu/decor.webp', comptoir: 'assets/jeu/comptoir.webp' },
  but: { p: [4, 9], v: () => R.parf, mots: ['dose parfaite', 'doses parfaites'] },
  repos() { R = null }, debut() { R = neuf(); R.t = .2 }, scene, poste, maj, tourne: () => !(G.aide && G.servis == 0), survol: p => quel(p) >= 0, sansAide() { doigt() },
  bas(p) { const i = quel(p); if (i >= 0) presse(i) }, haut: relache, lache: relache, touche(k) { const i = '12345'.indexOf(k); if (k && i >= 0 && i < R.b.length) { presse(i); return true } }, relache(k) { if ('12345'.includes(k)) relache() },
  fin() { const n = G.servis, e = R.parf >= this.but.p[1] ? 3 : R.parf >= this.but.p[0] ? 2 : n ? 1 : 0; return { etoiles: e, titre: e > 2 ? 'Sauce Boss !' : e > 1 ? 'Bien saucé !' : 'Service terminé', lignes: [['Sandwichs saucés', n], ['Doses parfaites', R.parf], ['Débordements', R.deb]] } },
  essai: { R: () => R, bx, BY, cible, vitesse },
};
