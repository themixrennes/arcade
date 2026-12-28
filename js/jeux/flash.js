// Commande Flash : la commande s'affiche quelques secondes puis se cache. On recompose le plateau de memoire.
import { S } from '../sons.js';
import { clamp, lerp, ss, rnd, outBack, vib, IM } from '../commun.js';
import { W, $, g, A, B, G, ecran, versA, bulle, ticket, coche, sortTicket, doigt, points, mot, serie, etoiles, pieces, client, mine, majClient, dessineClient, ombre, image, dans, ecrit, boite, broche, fondSalle, fondPoste, comptoir, plan, carte, finAide } from '../moteur.js';

const PLATS = [['shawarma', 'Shawarma', 'fini-shawarma'], ['berliner', 'Berliner', 'fini-berliner'], ['burger', 'Burger', 'burger3'], ['falafels', 'Falafels', 'falafels3'], ['frites', 'Frites', 'frites3'], ['canette', 'Canette', 'canette'], ['soda', 'Soda', 'soda'], ['sauce', 'Aïoli', 'pot']], IMG = Object.fromEntries(PLATS.map(p => [p[0], p[2]])), NOM = Object.fromEntries(PLATS.map(p => [p[0], p[1]]));
const POS = [[-196, 26, 250], [6, 34, 250], [196, 22, 240], [-120, -52, 170], [60, -58, 170], [212, -58, 160]], GENS = ['voile', 'gamin', 'papi', 'sam', 'rousse', 'samp', 'mamie', 'livreur', 'lea'], cx = i => 141 + (i % 4) * 266, cy = i => i < 4 ? 1424 : 1746, BTN = [540, 1585, 860, 210];
let T = 0, R = null; const neuf = () => ({ n: 0, c: null, vieux: [], L: [], pose: [], vols: [], phase: 'attend', t: 0, err: 0, tap: {}, non: {}, vus: 0, rate: 0, parf: 0 });
function commande() {
  const n = R.n++, k = Math.min(6, 2 + (n < 1 ? 0 : 1 + (n - 1) / 2 | 0)), sac = PLATS.map(p => p[0]).sort(() => Math.random() - .5); R.L = sac.slice(0, k); if (n > 3 && Math.random() < .5) R.L[k - 1] = R.L[0]; R.pose = []; R.err = 0; R.phase = 'montre'; R.t = 0; R.duree = 1.5 + k * .62 - Math.min(.8, n * .07) + (G.aide ? 1 : 0); R.c = client(GENS[n % GENS.length], { x: 1330, tx: 800 }); affiche(true); bulle('Retiens bien ma commande !', 2400); S.vole();
}
const groupes = () => { const m = {}; R.L.forEach(k => m[k] = (m[k] || 0) + 1); return m };
const affiche = vu => { const m = groupes(); ticket(vu ? 'Mémorise !' : 'C’était quoi ?', Object.keys(m).map(k => [k, vu ? (m[k] > 1 ? m[k] + ' × ' : '') + NOM[k] : m[k] > 1 ? 'x' + m[k] : '', vu ? IMG[k] : null])) };
const reste = k => R.L.filter(x => x == k).length - R.pose.filter(x => x.k == k).length - R.vols.filter(v => v.k == k).length;
function tape(i) {
  if (R.phase == 'montre') S.tic(); if (R.phase != 'joue') return; /* tant que la commande est visible, on regarde */ const k = PLATS[i][0]; R.tap[i] = 1; S.prend(); vib(8);
  if (reste(k) > 0) { const v = versA({ x: cx(i), y: cy(i) }), n = R.pose.length + R.vols.length; R.vols.push({ k, x: v.x, y: v.y, t: 0, n }); S.vole(); return }
  R.err++; R.non[i] = 1; serie(false); S.non(); vib([20, 30, 20]); mine(R.c, 'triste', .8); const p = versA({ x: cx(i), y: cy(i) - 110 }); mot(R.err >= 3 ? 'Raté…' : 'Pas ça !', p.x, p.y, '#ffb199', 56, .8); if (R.err >= 3) { R.rate++; bulle('Tant pis, je repasserai…', 1500); affiche(true); fin(0) }
}
function cache() { R.phase = 'joue'; R.t = 0; affiche(false); S.tic(); bulle('À toi !', 1100) }
function fin(ok) { R.phase = ok ? 'servi' : 'part'; R.t = 0 }
function sert() { if (R.phase != 'pret') return; const p = R.err == 0, n = R.L.length, v = Math.max(0, 9 - R.dt) * 6 | 0; G.servis++; if (p) { R.parf++; G.parfaits++ } serie(true, 2); points((n * 40 + v + (p ? 80 : 0)) * G.combo, 560, 900); mot(p ? 'SANS FAUTE !' : 'Servi !', 540, 830, p ? '#8df06a' : '#ffe27a', p ? 84 : 68); S.fini(); vib([20, 30, 40]); mine(R.c, 'joie', 1.5); R.c.hop = 1; const q = { x: 540, y: 1080 }; etoiles(q.x, q.y, 14); pieces(q.x, q.y - 60, 8); sortTicket(); bulle(); fin(1); if (G.aide) finAide() }
function maj(dt) {
  T = ecran.T; if (!R) return; R.t += dt; for (const o of [R.tap, R.non]) for (const k in o) o[k] = Math.max(0, o[k] - dt * 4); if (R.c) majClient(R.c, dt); for (let i = R.vieux.length; i--;) { majClient(R.vieux[i], dt); if (R.vieux[i].x < -320) R.vieux.splice(i, 1) } for (const p of R.pose) p.t += dt;
  for (let i = R.vols.length; i--;) { const v = R.vols[i]; v.t += dt; if (v.t > .38) { R.vols.splice(i, 1); R.pose.push({ k: v.k, n: v.n, t: 0 }); S.pose(R.pose.length); serie(true, 6); points(20 * G.combo, 540 + POS[v.n][0], 940); mine(R.c, 'rire', .4); if (!R.L.some(k => reste(k) > 0) && !R.vols.length) { R.phase = 'pret'; R.dt = R.t; R.t = 0; S.bon(6) } if (reste(v.k) <= 0) coche(v.k) } }
  if (G.mode == 'jeu') {
    if (R.phase == 'attend' && R.t > .25) commande(); if (R.phase == 'montre' && R.t > R.duree) cache(); if (R.phase == 'servi' && R.t > .85 || R.phase == 'part' && R.t > 1.3) { if (R.phase == 'part') sortTicket(); R.c.tx = -420; R.vieux.push(R.c); R.c = null; R.phase = 'attend'; R.t = 0; R.pose = []; R.L = [] }
  }
  $('#passer').hidden = !(G.aide && G.mode == 'jeu'); if (G.aide && G.mode == 'jeu') { if (R.phase == 'joue' && !R.vols.length) { const i = PLATS.findIndex(p => reste(p[0]) > 0); doigt(B, cx(i), cy(i), 'tap') } else if (R.phase == 'pret') doigt(B, 760, BTN[1], 'tap'); else doigt() }
}
function scene() { fondSalle(); broche(); if (R) { for (const c of R.vieux) dessineClient(c, 1); if (R.c) dessineClient(R.c, 1) } comptoir(); if (ecran.large) plateau(); else { g.fillStyle = '#17161a'; g.fillRect(0, 1262, W, 40) } }
const taillePose = (k, w) => { const i = IM[IMG[k]], h = w * .92; return Math.min(w / i.width, h / i.height) };
function plateau() { const s = R && R.phase == 'servi' ? ss(.35, .85, R.t) : 0, m = IM.plateau; g.save(); g.translate(540 + s * 240, 1096 - s * 330); g.scale(1 - s * .5, 1 - s * .5); g.globalAlpha = 1 - ss(.7, 1, s); if (!s) ombre(0, 118, 420, 46, .6); g.drawImage(m, -390, -148, 780, 300); if (R) for (const p of [...R.pose].sort((a, b) => (a.n < 3) - (b.n < 3))) { const [x, y, w] = POS[p.n], q = p.t < .3 ? 1 + Math.sin(p.t / .3 * Math.PI) * .14 : 1, z = taillePose(p.k, w * (['canette', 'soda', 'sauce'].includes(p.k) ? .72 : 1)); ombre(x, y + 50, w * .42, 20, .4); image(IMG[p.k], x, y - (['canette', 'soda'].includes(p.k) ? 26 : 0), z, 0, q, 2 - q) } g.restore() }
function poste() {
  fondPoste(); plan(); if (!ecran.large) plateau(); if (!R) return;
  if (R.phase == 'pret' || R.phase == 'servi') { const [x, y, w, h] = BTN, q = 1 + Math.sin(T * 7) * .018; g.save(); g.translate(x, y); g.scale(q, q); if (R.phase == 'servi') g.globalAlpha = 1 - ss(0, .3, R.t); g.shadowColor = '#ffc94a'; g.shadowBlur = 40 * ecran.k; const f = g.createLinearGradient(0, -h / 2, 0, h / 2); f.addColorStop(0, '#6bd257'); f.addColorStop(1, '#2c8a26'); boite(0, 0, w, h, 60, f, '#eaffd8', 9); g.shadowBlur = 0; ecrit('Servir le menu', 0, 4, 92, '#fff', '#14561a', .2); g.restore(); return }
  const cachee = R.phase == 'montre'; PLATS.forEach(([k, nom, im], i) => { const s = 1 - Math.sin((R.tap[i] || 0) * 3.14) * .06, n = R.non[i] || 0; g.save(); g.translate(cx(i) + Math.sin(n * 30) * 9 * n, cy(i)); g.scale(s, s); carte(252, 262, n > 0 ? '#e0402a' : cachee ? '#5a5f6d' : '#c98a3c'); if (cachee) g.globalAlpha = .45; ombre(0, 56, 96, 20, .5); dans(im, 0, -20, 196, 164); ecrit(nom, 0, 98, 36, '#fff3dc', '#14151a', .22, 236); if (n > .1) { g.globalAlpha = n; g.strokeStyle = '#ff4a2a'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, -80); g.lineTo(60, 40); g.moveTo(60, -80); g.lineTo(-60, 40); g.stroke() } g.restore() });
  if (cachee) { const q = clamp(R.t / R.duree); boite(540, 1585, 640, 34, 17, '#0d0e12', '#f0b13c', 5); g.fillStyle = '#ffb030'; g.beginPath(); g.roundRect(540 - 310, 1573, Math.max(24, 620 * (1 - q)), 24, 12); g.fill() } else for (let i = 0; i < 3; i++) { const x = 540 + (i - 1) * 58; boite(x, 1585, 40, 40, 20, i < 3 - R.err ? '#e0402a' : '#0f1014', '#fff3dc', 5) }
}
function dessus() { for (const v of R ? R.vols : []) { const q = clamp(v.t / .38), e = q * q * (3 - 2 * q), [x, y, w] = POS[v.n], c = { x: 540 + x, y: 1096 + y }, px = lerp(v.x, c.x, e), py = lerp(v.y, c.y, e) - Math.sin(q * Math.PI) * 170; image(IMG[v.k], px, py, taillePose(v.k, w) * lerp(.8 * B.u / A.u, 1, e), Math.sin(q * 6.28) * .2) } }
const quel = p => { if (!R || ecran.large && p.scene) return -1; for (let i = 0; i < 8; i++) if (Math.abs(p.bx - cx(i)) < 131 && Math.abs(p.by - cy(i)) < 144) return i; return -1 }, bouton = p => R && R.phase == 'pret' && !(ecran.large && p.scene) && Math.abs(p.bx - BTN[0]) < BTN[2] / 2 + 20 && Math.abs(p.by - BTN[1]) < BTN[3] / 2 + 30;
export default {
  id: 'flash', nom: ['Commande', 'Flash'], regle: 'Mémorise la commande avant qu’elle disparaisse, puis recompose le plateau.', duree: 60, troupe: ['papi', 'chef', 'rousse'], planches: ['cuisine', 'vivres', 'sacs', 'sam', 'samp', 'lea', 'voile', 'livreur', 'chef', 'gamin', 'papi', 'mamie', 'rousse'], seules: { decor: 'assets/jeu/decor.webp', comptoir: 'assets/jeu/comptoir.webp' },
  but: { p: [4, 7], v: () => G.servis, mots: ['menu servi', 'menus servis'] },
  repos() { R = null }, debut() { R = neuf(); R.t = .2 }, scene, poste, dessus, maj, tourne: () => !(G.aide && G.servis == 0), survol: p => bouton(p) || R && R.phase == 'joue' && quel(p) >= 0, sansAide() { doigt() },
  bas(p) { if (bouton(p)) return sert(); if (R.phase == 'pret') return; const i = quel(p); if (i >= 0) tape(i) }, bis(p) { this.bas(p) }, touche(k) { const i = '12345678'.indexOf(k); if (R.phase == 'pret' && (k == ' ' || k == 'Enter')) { sert(); return true } if (i >= 0) { tape(i); return true } },
  fin() { const n = G.servis, e = n >= this.but.p[1] ? 3 : n >= this.but.p[0] ? 2 : n ? 1 : 0; return { etoiles: e, titre: e > 2 ? 'Mémoire d’éléphant !' : e > 1 ? 'Bien retenu !' : 'Service terminé', lignes: [['Menus servis', n], ['Sans faute', R.parf], ['Commandes ratées', R.rate]] } },
  essai: { R: () => R, PLATS, cx, cy, BTN, reste },
};
