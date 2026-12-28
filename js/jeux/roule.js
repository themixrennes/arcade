// Roule ton Shawarma : on prend le pain, on pose les ingredients du ticket, on dose la sauce, on glisse pour rouler.
import { NOM, SAUCE, BACS, REC, PLACE, SPRITES, Z } from '../recettes.js';
import { S } from '../sons.js';
import { clamp, lerp, ss, rnd, vib, IM, calme } from '../commun.js';
import { T as tr } from '../langue.js';
import { W, $, g, A, B, G, ecran, parts, textes, versA, ecranA, place, bulle, ticket as billet, coche, sortTicket, gros, doigt, points, serie, client, mine, majClient, dessineClient, ombre, image, NOIR, broche, fondSalle, fondPoste, secoue, pieces, finAide, META } from '../moteur.js';
// ---- etat
const BX = [[168, 352, 540, 728, 913], [128, 332, 540, 747, 952]], CX = 540, CY = 1052;
const bac = i => i < 5 ? { x: BX[0][i], y: 1366, w: 190, h: 124 } : { x: BX[1][i - 5], y: 1534, w: 206, h: 128 };
Object.assign(G, { cmd: null, bacs: 'a', bacsA: 0 }); let drag = null, versee = null; const file = [];
const CLIENTS = ['sam', 'voile', 'livreur', 'lea'], ORDRE = ['shawarma', 'berliner', 'gyros', 'falafel'];
// ---- la commande
function nouvelle(id) {
  const r = REC[id], c = file.shift() || client('sam'); c.tx = 760; file.push(client(CLIENTS[(CLIENTS.indexOf(c.id) + 1) % CLIENTS.length])); file[0].tx = 420;
  G.cmd = { id, r, c, fait: new Set, items: [], sauces: [], pain: null, n: 0, bend: 0, bendT: 0, p: 0, pv: 0, auto: 0, phase: 'entree', t: 0, faute: 0, qualite: 0, dernier: 0, taps: 0, attente: 0 };
  if (r.bacs != G.bacs) { G.bacs = r.bacs; G.bacsA = 1 }
  setTimeout(() => { const K = G.cmd; if (!K || K.c != c || G.mode != 'jeu' || K.phase != 'entree') return; ticket(K); bulle(r.dit); c.parle = 1.5; mine(c, c.bust ? 'calme' : 'calme', 1e9); K.phase = 'pain'; geste() }, G.rapide ? 0 : 720);
}
const ICO = { aioli: 's-aioli', houmous: 's-houmous', tzatziki: 's-tzatziki' }, ticket = K => billet(K.r.nom, K.r.items.map(i => [i, NOM[i], 'i-' + (ICO[i] || i)]));
const reste = K => K.r.items.filter(i => !K.fait.has(i) && !K.items.some(q => q.kind == i));
const suivant = K => K.pain ? reste(K)[0] : K.r.items[0];
function geste() {
  const K = G.cmd, la = i => { for (const l of document.querySelectorAll('#ticket li')) l.classList.toggle('la', l.dataset.i == i) }; if (!K || G.mode != 'jeu' || !['pain', 'garnit', 'roule'].includes(K.phase)) { gros(); doigt(); $('#passer').hidden = true; la(); return }
  const go = K.phase == 'roule', ber = K.r.pain == 'painrond', n = go ? null : suivant(K); la(n);
  gros(go ? (ber ? 'Glisse pour fermer' : 'Glisse pour rouler') : !K.pain ? `Prends le ${ber ? 'pain rond' : 'pain pita'}` : SAUCE[n] ? `Reste appuyé sur ${NOM[n] == 'Aïoli' ? 'l’aïoli' : 'le ' + NOM[n].toLowerCase()}` : 'Ajoute les ingrédients du ticket', go ? 'go' + (ber ? ' bas' : '') : '');
  $('#passer').hidden = !G.aide; if (!G.aide || versee || drag) return doigt(); if (go) return doigt(A, CX, ber ? 1040 : 1130, ber ? 'descend' : 'monte'); const z = bac(Math.max(0, bacs().indexOf(n))); doigt(B, z.x, z.y, SAUCE[n] ? 'tient' : 'tap');
}
const bacs = () => { const b = [...BACS[G.bacs]]; if (G.cmd && G.cmd.r.pain == 'painrond') b[0] = 'painrond'; return b };
function prend(i, de, dirX) { // poser un ingredient (ou le pain)
  const K = G.cmd; if (!K || G.mode != 'jeu' || !['pain', 'garnit'].includes(K.phase)) return false; const kind = bacs()[i], z = bac(i); de ||= versA({ x: z.x, y: z.y - 10 }); K.attente = 0;
  if (!K.pain) { if (kind != K.r.items[0]) return faux(i, kind); K.pain = { t: 0, de, pose: 0 }; S.vole(); vib(8); K.phase = 'garnit'; return true }
  if (!reste(K).includes(kind)) return faux(i, kind); if (SAUCE[kind]) return true;
  const L = PLACE[K.id][kind]; L.forEach((q, n) => { const spr = kind + (q[4] ?? (SPRITES[kind] ? n % SPRITES[kind] : 0)); K.items.push({ kind, spr, x: q[0], y: q[1], s: q[2], r: q[3] * Math.PI / 180, z: Z[kind], t: -n * .055, d: rnd(.36, .44), de: { x: de.x + rnd(-34, 34), y: de.y + rnd(-20, 16) }, r0: rnd(-3, 3), haut: rnd(150, 230), pose: 0, n, der: n == L.length - 1, sq: 0 }) });
  S.vole(); vib(8); geste(); return true;
}
function faux(i, kind) { const z = bac(i); z.non = 1; NONS.push({ i, t: 0 }); S.non(); vib([25, 40, 25]); serie(false); const K = G.cmd; K.faute++; mine(K.c, 'surpris', .9); const o = versA({ x: clamp(z.x, 150, 930), y: z.y - 6 }); textes.push({ x: o.x, y: o.y, t: 0, d: .9, s: K.fait.has(kind) || K.items.some(q => q.kind == kind) ? 'Déjà mis !' : 'Pas ça !', c: '#ffb199', z: 58 }); return false }
const NONS = [], TAPS = [];
function pose(K, it) { // un morceau touche le pain
  it.pose = 1; it.sq = 1; S.pose(it.n, it.kind == 'salade' || it.kind == 'chou'); if (it.n % 2 == 0) vib(6); const P = pt(K, it.x, it.y); for (let i = 0; i < 2; i++) parts.push({ x: P.x + rnd(-20, 20), y: P.y + 8, vx: rnd(-120, 120), vy: rnd(-190, -60), g: 900, t: 0, d: rnd(.3, .5), r: rnd(3, 6), c: MIETTE[it.kind] || '#e8b877' }); K.wob = 1; for (const o of K.items) if (o.pose && o != it) { const d = Math.hypot(o.x - it.x, o.y - it.y); if (d < 90) o.sq = Math.max(o.sq, (1 - d / 90) * .6) }
  if (K.items.every(q => q.kind != it.kind || q.pose)) fini(K, it.kind, P);
}
let T = 0; const MIETTE = { salade: '#8cc63f', poulet: '#d9823b', tomate: '#e8432e', oignon: '#c06ab0', cornichon: '#9aa52c', navet: '#e0559a', concombre: '#a6d47a', feta: '#fff6e2', chou: '#8b3f8f', falafel: '#a8651f' };
function fini(K, kind, P) { K.fait.add(kind); K.n++; K.bendT = clamp(K.n / (K.r.items.length - 1)); coche(kind); serie(true); points(10 * G.combo, CX + (K.n % 3 - 1) * 120, CY - 150 - (K.n % 2) * 34); S.bon(K.n); mine(K.c, 'rire', .7); K.c.hop = Math.max(K.c.hop, .45); if (['salade', 'oignon', 'concombre', 'chou', 'cornichon'].includes(kind)) S.croque(); if (!reste(K).length && !K.sauceEnCours) pret(K); geste() }
function pret(K) { if (K.phase != 'garnit' || K.items.some(i => !i.pose)) return; K.phase = 'roule'; K.t = 0; K.p = 0; textes.push({ x: CX, y: CY - 190, t: -.75, d: 1.1, s: K.r.pain == 'pita' ? 'Roule !' : 'Ferme !', c: '#fff3d6', z: 74 }); mine(K.c, 'joie', .8); S.parfait(); geste() }
// sauce : on maintient, la bouteille zigzague
const ZONE = [.58, .84];
function verse(i) { const K = G.cmd, kind = bacs()[i]; if (!K || K.phase != 'garnit' || !reste(K).includes(kind)) return false; let s = K.sauces.find(q => q.kind == kind); if (!s) { const zs = Math.max(3.9, ...K.items.map(q => q.z + .5)); s = { kind, niv: 0, z: zs, ok: 0 }; K.sauces.push(s) } versee = s; K.sauceEnCours = true; vib(10); geste(); return true }
function arrete(force) {
  const s = versee, K = G.cmd; versee = null; if (!s || !K) return; K.sauceEnCours = false; if (s.niv < .3 && !force) { bulle('Encore un peu !', 1300); geste(); return } const bon = s.niv >= ZONE[0] && s.niv <= ZONE[1]; if (s.niv < ZONE[0]) { bulle('Encore un peu !', 1300); geste(); return }
  s.ok = bon ? 1 : .4; K.fait.add(s.kind); K.n++; K.bendT = clamp(K.n / (K.r.items.length - 1)); coche(s.kind); serie(true); if (bon) { G.parfaits++; points(40 * G.combo, CX, CY - 160, 'Parfait ! +' + 40 * G.combo, '#8df06a'); S.parfait(); mine(K.c, 'pouce', .8) } else { points(15, CX, CY - 160, 'Un peu trop… +15', '#ffc07a'); S.bon(2) } vib(18); if (!reste(K).length) pret(K); geste();
}
// ---- geometrie du pain : creux quand il se remplit, bords qui remontent
const RX = 271, RY = 138, creux = (K, x) => K.r.pain == 'pita' ? -K.bend * 40 * Math.abs(x / RX) ** 2.1 : 0;
const pt = (K, x, y) => K.r.pain == 'pita' ? { x: CX + x * (1 - .06 * K.bend), y: CY - 6 + y * .92 + creux(K, x) } : { x: CX - 4 + x * .98, y: CY - 2 + y * .80 };
function pita(K, sy = 1, a = 1) { // la galette, dessinee en tranches pour la courber
  const im = IM.pita, w = im.width, h = im.height, N = 54, wo = K.wob > 0 ? Math.sin(K.wob * 22) * K.wob * 7 : 0; g.globalAlpha = a; for (let i = 0; i < N; i++) { const t = (i + .5) / N * 2 - 1, x = t * RX * (1 - .06 * K.bend), sh = RY * 2 * sy; g.drawImage(im, i / N * w, 0, w / N + .8, h, CX + x - RX / N - .7, CY - RY + creux(K, x) + wo * Math.cos(t * 3) + (1 - sy) * 4, RX * 2 / N + 1.6, sh) } g.globalAlpha = 1;
}
function levre(K, sy = 1) { // le bord avant passe devant la garniture
  const b = K.bend; if (b < .02) return; const im = IM.pita, w = im.width, h = im.height, N = 54, top = []; for (let i = 1; i < N - 1; i++) { const t = (i + .5) / N * 2 - 1, e = Math.sqrt(1 - t * t), x = t * RX * (1 - .06 * b), L = 44 * e ** .7, yb = CY + RY * e * sy + creux(K, x) + 1, hh = L * (1 + b * .55), sb = h / 2 + h / 2 * e * .985, sl = L / (RY * 2) * h; g.drawImage(im, i / N * w, sb - sl, w / N + .8, sl, CX + x - RX / N - .7, yb - hh, RX * 2 / N + 1.6, hh); top.push([CX + x, yb - hh]) }
  g.lineCap = 'round'; for (const [c, l, d] of [['rgba(74,34,10,.26)', 15, -6], ['#9a5f28', 5, 0], ['#fff0cb', 5, 5]]) { g.strokeStyle = c; g.lineCap = d < 0 ? 'butt' : 'round'; for (let i = 3; i < top.length - 4; i++) { const f = Math.sin((i - 2) / (top.length - 5) * Math.PI) ** .6; g.lineWidth = l * f; g.beginPath(); g.moveTo(top[i][0], top[i][1] + d * f); g.lineTo(top[i + 1][0], top[i + 1][1] + d * f); g.stroke() } }
}
function trace(K, s) { // le filet de sauce
  const n = Math.min(1, s.niv / .72), W2 = (s.kind == 'houmous' ? 11 : 6.5) + Math.max(0, s.niv - .72) * 24, L = K.r.pain == 'pita' ? 172 : 126, pts = []; for (let i = 0; i <= 110 * n; i++) { const q = i / 110, x = lerp(-L, L, q), p = pt(K, x, -2 + Math.sin(q * Math.PI * 9) * (K.r.pain == 'pita' ? 40 : 40)); pts.push(p) } return { pts, W2 }
}
function sauce(K, s) { const { pts, W2 } = trace(K, s), [c, o, l] = SAUCE[s.kind]; if (pts.length < 2) return; g.lineCap = g.lineJoin = 'round'; for (const [col, w, dy] of [[o, W2 * 2 + 5, 4], [c, W2 * 2, 0], [l, W2 * .6, -W2 * .42]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y + dy) : g.moveTo(p.x, p.y + dy)); g.stroke() } if (s.kind == 'tzatziki') { g.fillStyle = '#6f9a3e'; pts.forEach((p, i) => { if (i % 7 == 2) { g.beginPath(); g.ellipse(p.x + (i % 3 - 1) * 3, p.y + (i % 2 ? 2 : -2), 2.8, 1.8, i, 0, 7); g.fill() } }) } }
function morceau(K, it) {
  const im = IM[it.spr], u0 = clamp(it.t / it.d), B = pt(K, it.x, it.y); let x = B.x, y = B.y, r = it.r, sx = 1, sy = 1; if (it.t < 0) return;
  if (!it.pose) { x = lerp(it.de.x, B.x, u0); y = lerp(it.de.y, B.y, u0) - Math.sin(u0 * Math.PI) * it.haut; r = it.r + it.r0 * (1 - u0); sx = sy = lerp(.8, 1.16, Math.sin(u0 * 1.9)) } else if (it.sq > 0) { const q = Math.sin(it.sq * 9) * it.sq; sy = 1 - q * .16; sx = 1 + q * .10; y -= Math.abs(Math.sin(it.sq * 6)) * it.sq * 9 }
  const s = it.s * (K.r.pain == 'pita' ? 1 : .98); g.save(); g.translate(x, y); g.rotate(r); if (it.pose) { g.globalAlpha = .26; g.drawImage(NOIR(it.spr), -im.width * s / 2 + 3, -im.height * s / 2 + 9, im.width * s, im.height * s); g.globalAlpha = 1 } g.scale(sx, sy); g.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); g.restore();
}
function garniture(K) { const L = [...K.items.filter(i => i.pose).map(i => [i.z + i.n * .001, 0, i]), ...K.sauces.map(s => [s.z, 1, s])].sort((a, b) => a[0] - b[0]); for (const [, t, o] of L) t ? sauce(K, o) : morceau(K, o) }
function dessinePain(K) {
  if (!K.pain || K.phase == 'sert' && K.t > .02 || K.phase == 'montre') return; const a = K.pain, q = clamp(a.t / .42), pi = K.r.pain == 'pita', p = K.p;
  if (q < 1) { const x = lerp(a.de.x, CX, q), y = lerp(a.de.y, CY, q) - Math.sin(q * Math.PI) * 210; ombre(lerp(a.de.x, CX, q), CY + 40, 250, 90, .4 * q); image(pi ? 'pita' : 'berl-chapeau', x, y, lerp(.34, pi ? 1 : .96, q), (1 - q) * -1.6, 1, pi ? RY * 2 / IM.pita.height : .9); return }
  ombre(CX, CY + (pi ? 62 : 104), 320, 110, .55);
  if (pi) {
    const b = ss(.42, .80, p), sy = 1 - .46 * b; g.save(); if (b > 0) { g.translate(0, -b * 16) } if (p < .87) { pita(K, sy, 1); g.save(); g.translate(0, CY * (b * .30)); g.scale(1, 1 - b * .30); if (b < .85) { g.globalAlpha = 1; garniture(K) } g.restore(); if (p < .03) levre(K, sy) } g.restore();
    if (p > 0) { // 1) le bord avant se releve et couvre  2) il s'enroule  3) rouleau ferme
      const h = clamp(p / .42), c = ss(.42, .46, p), d = ss(.80, .84, p); if (d < 1) { if (c < 1) { const i = IM.pli, e = .16 + .84 * ss(0, 1, h); g.save(); g.translate(CX + 50 - 22 * h, CY + RY + 6 - 26 * h); g.scale(1.14 - .06 * h, e * 1.02); g.drawImage(i, -i.width / 2, -i.height); g.restore(); } if (c > 0) image('rouleau', CX + 2, lerp(CY + 34, CY - 4, ss(.45, .8, p)), 1, lerp(.02, -.05, p), 1, 1, c) } if (d > 0) image('roule', CX, CY - 6, 1, lerp(-.42, 0, ss(.80, 1, p)), 1, 1 + .06 * Math.sin(ss(.8, 1, p) * 3.14), d)
    }
  } else {
    const sB = .92, bw = IM['berl-bas'].width * sB, bh = IM['berl-bas'].height * sB, y0 = CY - bh / 2 + 34, wo = K.wob > 0 ? Math.sin(K.wob * 22) * K.wob * .02 : 0, m = META['berl-haut'], o = 1 - p, dos = () => { const i = IM['berl-haut'], f = ss(0, .46, p); g.save(); g.translate(CX + m.dx * sB, y0 + m.hinge * sB); g.scale(sB, sB * Math.max(.02, 1 - f)); g.drawImage(i, -i.width / 2, -i.height); g.restore() };
    if (p < .46) dos(); g.drawImage(IM['berl-bas'], CX - bw / 2 * (1 + wo), y0, bw * (1 + wo), bh); garniture(K); bordBerliner(K, y0, bw, bh); if (p >= .42) { const e = ss(.42, 1, p), a = ss(.42, .75, p); image('berl-chapeau', lerp(CX + 34, CX, e), lerp(CY - 74, CY - 128, Math.sin(clamp(e * 1.5) * 1.5708)) + 66 * ss(.6, 1, e), lerp(.92, 1, a), lerp(-.10, 0, e), 1, lerp(.10, .92, a)) }
  }
}
function bordBerliner(K, y0, bw, bh) { const n = K.items.length; if (!n) return; const i = IM['berl-bas'], N = 46, H0 = .235; for (let j = 2; j < N - 2; j++) { const t = (j + .5) / N * 2 - 1, e = Math.sqrt(1 - t * t), sb = i.height * (.44 + .555 * e), sl = i.height * H0 * e; g.drawImage(i, j / N * i.width, sb - sl, i.width / N + .8, sl, CX - bw / 2 + j / N * bw - .5, y0 + (sb - sl) / i.height * bh, bw / N + 1.3, sl / i.height * bh) } }

function bouteille(K, s) { const { pts } = trace(K, s), p = pts.at(-1) || pt(K, -150, 4), [c, o, l] = SAUCE[s.kind], x = p.x, y = p.y - 128; g.strokeStyle = o; g.lineCap = 'round'; g.lineWidth = 17; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + Math.sin(T * 30) * 1.5, p.y); g.stroke(); g.strokeStyle = c; g.lineWidth = 12; g.stroke(); g.save(); g.translate(x, y); g.rotate(.10 + Math.sin(T * 24) * .02); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#3a1c0a'; g.fillStyle = '#ece6da'; g.beginPath(); g.moveTo(-9, 8); g.lineTo(9, 8); g.lineTo(22, -30); g.lineTo(-22, -30); g.closePath(); g.fill(); g.stroke(); const gr = g.createLinearGradient(-48, 0, 48, 0); gr.addColorStop(0, l); gr.addColorStop(.4, c); gr.addColorStop(1, o); g.fillStyle = gr; g.beginPath(); g.roundRect(-46, -196, 92, 168, 24); g.fill(); g.stroke(); g.fillStyle = '#17181d'; g.beginPath(); g.rect(-43, -146, 86, 66); g.fill(); g.font = '400 27px Lilita'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(0, -112); g.fillStyle = '#ffb030'; g.fillText(tr(NOM[s.kind]), 0, 1, 80); g.restore(); g.fillStyle = '#ffffff66'; g.beginPath(); g.roundRect(-34, -184, 12, 142, 6); g.fill(); g.restore() }
function jaugeSauce(s) { const x = 942, y = 972, w = 46, h = 262; g.save(); g.lineWidth = 8; g.strokeStyle = '#f0b13c'; g.fillStyle = '#14161d'; g.beginPath(); g.roundRect(x, y, w, h, 23); g.fill(); g.stroke(); g.clip(); const Y = v => y + h * (1 - v); g.fillStyle = '#6b3d16'; g.fillRect(x, y, w, h); g.fillStyle = '#48b63a'; g.fillRect(x, Y(ZONE[1]), w, h * (ZONE[1] - ZONE[0])); g.fillStyle = '#d63f22'; g.fillRect(x, y, w, h * (1 - ZONE[1]) * .72); g.fillStyle = SAUCE[s.kind][0]; g.globalAlpha = .9; g.fillRect(x + 11, Y(s.niv), w - 22, h * s.niv); g.restore(); g.fillStyle = '#fff'; g.strokeStyle = '#3a1c0a'; g.lineWidth = 4; const yy = Y(s.niv); g.beginPath(); g.moveTo(x - 6, yy); g.lineTo(x - 34, yy - 18); g.lineTo(x - 34, yy + 18); g.closePath(); g.fill(); g.stroke() }

// ---- dessin d'une image
function rrect(z, m = 0) { g.beginPath(); g.roundRect(z.x - z.w / 2 - m, z.y - z.h / 2 - m, z.w + m * 2, z.h + m * 2, 26) }
function scene() {
  fondSalle();
  broche(); const K = G.cmd; if (G.mode != 'menu') { for (const c of file) dessineClient(c, .71, 84) } if (K) dessineClient(K.c); if (G.part) dessineClient(G.part);
  g.drawImage(IM.devant, 0, 920);
  if (K) { if (!K.pain || K.pain.pose) dessinePain(K); if (K.phase == 'montre' || K.phase == 'sert') revele(K); if (versee) { bouteille(K, versee); jaugeSauce(versee) } else { const s = K.sauces.find(q => !q.ok); if (s && K.phase == 'garnit') jaugeSauce(s) } }
}
function poste() {
  const K = G.cmd, { k, T } = ecran; fondPoste();
  if (G.bacs == 'b' || G.bacsA > 0) { g.globalAlpha = G.bacs == 'b' ? 1 - G.bacsA : G.bacsA; g.drawImage(IM['bacs-gyros'], 0, 1284); g.globalAlpha = 1 }
  if (K && K.r.pain == 'painrond' && G.bacsA < .5) { g.fillStyle = '#3f3e40'; g.beginPath(); g.roundRect(103, 1322, 132, 82, 8); g.fill(); g.drawImage(IM['i-painrond'], 92, 1296, 156, 122) }
  if (G.mode != 'menu') {
    const L = bacs(), n = K && ['pain', 'garnit'].includes(K.phase) ? suivant(K) : null; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; L.forEach((b, i) => {
      const z = bac(i), t = TAPS.find(q => q.i == i), f = K && (K.fait.has(b) || K.items.some(q => q.kind == b)); if (t) { const q = Math.sin(t.t / .22 * Math.PI) * .07; g.save(); rrect(z, 6); g.clip(); g.translate(z.x, z.y); g.scale(1 + q, 1 + q); g.translate(-z.x, -z.y); g.drawImage(G.bacs == 'b' ? IM['bacs-gyros'] : IM.decor, z.x - 110, z.y - 90 - (G.bacs == 'b' ? 1284 : 0), 220, 180, z.x - 110, z.y - 90, 220, 180); g.restore() }
      if (b == n) { const a = .55 + .45 * Math.sin(T * 5.5); g.save(); g.shadowColor = '#ffb030'; g.shadowBlur = 30 * k; g.strokeStyle = `rgba(255,190,70,${.35 + a * .65})`; g.lineWidth = 8; rrect(z, 3); g.stroke(); g.restore() } const no = NONS.find(q => q.i == i); if (no) { g.strokeStyle = `rgba(255,70,40,${1 - no.t / .5})`; g.lineWidth = 10; rrect(z, 3); g.stroke() }
      const y = i < 5 ? 1452 : 1623; g.font = '400 37px Lilita'; g.lineWidth = 9; g.strokeStyle = '#1c1b1c'; g.strokeText(tr(NOM[b]), z.x, y, 184); g.fillStyle = f ? '#a6e889' : '#fff8ea'; g.fillText(tr(NOM[b]), z.x, y, 184)
    })
  }
}
function dessus() {
  const K = G.cmd; if (K) { if (K.pain && !K.pain.pose) dessinePain(K); for (const i of K.items) if (!i.pose && i.t >= 0) { trainee(K, i); morceau(K, i) } }
  if (drag && drag.on) { const s = drag.kind; if (s == 'pita' || s == 'painrond') image(s == 'pita' ? 'pita' : 'berl-chapeau', drag.x, drag.y - 40, .55); else for (let i = 0; i < 3; i++) { const q = IM[s + (SPRITES[s] ? i % SPRITES[s] : 0)]; g.save(); g.translate(drag.x + (i - 1) * 42, drag.y - 50 + (i % 2) * 20); g.rotate((i - 1) * .3); g.drawImage(q, -q.width * .3, -q.height * .3, q.width * .6, q.height * .6); g.restore() } }
}
function trainee(K, i) { const n = 7; for (let j = 1; j < n; j++) { const q = clamp((i.t - j * .022) / i.d); if (q <= 0) break; const B = pt(K, i.x, i.y); g.globalAlpha = (1 - j / n) * .5; g.fillStyle = '#ffd766'; g.beginPath(); g.arc(lerp(i.de.x, B.x, q), lerp(i.de.y, B.y, q) - Math.sin(q * Math.PI) * i.haut, 11 * (1 - j / n), 0, 7); g.fill() } g.globalAlpha = 1 }
function revele(K) {
  const t = K.phase == 'sert' ? 9 : K.t, ber = K.r.pain == 'painrond', y0 = CY - 6; if (K.phase == 'montre') {
    const r = ss(.15, .5, t) * (1 - ss(1.25, 1.5, t)); if (r > 0) { g.save(); g.translate(CX, y0 - 60); g.globalAlpha = r * .75; for (let i = 0; i < 14; i++) { g.rotate(Math.PI * 2 / 14); g.save(); g.rotate(T * .35); const q = g.createLinearGradient(0, 0, 0, -430); q.addColorStop(0, 'rgba(255,214,90,.75)'); q.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-46, -430); g.lineTo(46, -430); g.lineTo(10, 0); g.fill(); g.restore() } g.restore() }
    ombre(CX, CY + 80, 300, 100, .5); const j = clamp(t / .62), h = Math.sin(j * Math.PI) * 230, sw = t > .30, sq = t > .62 ? Math.sin((t - .62) * 16) * Math.exp(-(t - .62) * 6) * .16 : 0, n = sw ? K.r.fin : ber ? 'fini-berliner' : 'roule', s = (ber ? .98 : sw ? 1.14 : 1) * lerp(1, 1.06, j); image(n, CX, y0 - h - (ber ? 28 : 0), s, ber ? 0 : ss(0, .62, t) * Math.PI * 2, 1 + sq, 1 - sq); if (Math.abs(t - .32) < .09) { g.globalAlpha = 1 - Math.abs(t - .32) / .09; const q = g.createRadialGradient(CX, y0 - h, 20, CX, y0 - h, 330); q.addColorStop(0, '#fffbe8'); q.addColorStop(.45, 'rgba(255,236,170,.85)'); q.addColorStop(1, 'rgba(255,210,90,0)'); g.fillStyle = q; g.fillRect(CX - 330, y0 - h - 330, 660, 660); g.globalAlpha = 1 }
  } else { const q = clamp(K.t / .5), e = q * q * (3 - 2 * q), c = K.c; if (q < 1) image(K.r.fin, lerp(CX, c.x - 110, e), lerp(y0, 800, e) - Math.sin(q * Math.PI) * 120, lerp(1.1, .30, e), -e * 1.1) }
}

// ---- temps
function maj(dt) {
  T = ecran.T;  G.bacsA = Math.max(0, G.bacsA - dt * 4); for (const L of [NONS, TAPS]) for (let i = L.length; i--;) { L[i].t += dt; if (L[i].t > (L == NONS ? .5 : .22)) L.splice(i, 1) }
  if (Math.random() < dt * 5) parts.push({ x: rnd(110, 190), y: 600, vx: rnd(-8, 26), vy: rnd(-95, -60), g: 0, t: 0, d: rnd(1.4, 2.2), r: rnd(12, 24), c: '#fff', fume: 1 });
  for (const c of file) majClient(c, dt); if (G.part) { majClient(G.part, dt); if (G.part.x > 1330) G.part = null }
  const K = G.cmd; if (!K) return; majClient(K.c, dt); K.t += dt; K.wob = Math.max(0, (K.wob || 0) - dt * 2.8); K.bend += (K.bendT * (1 - ss(0, .5, K.p) * .4) - K.bend) * Math.min(1, dt * 9);
  if (K.pain && !K.pain.pose) { K.pain.t += dt; if (K.pain.t >= .42) { K.pain.pose = 1; K.fait.add(K.r.items[0]); K.wob = 1; S.pain(); vib(20); coche(K.r.items[0]); serie(true); points(10, CX, CY - 150); for (let i = 0; i < 12; i++) parts.push({ x: CX + rnd(-240, 240), y: CY + rnd(30, 100), vx: rnd(-160, 160), vy: rnd(-220, -60), g: 700, t: 0, d: rnd(.35, .6), r: rnd(3, 7), c: '#f3dcae' }); geste() } }
  if (K.pain && K.pain.pose) for (const i of K.items) { if (!i.pose) { i.t += dt; if (i.t >= i.d) pose(K, i) } else i.sq = Math.max(0, i.sq - dt * 2.7) }
  if (K.phase == 'garnit' && K.pain.pose && !K.sauceEnCours && !reste(K).length) pret(K);
  if (versee) { versee.niv += dt / 1.55; if ((K.sT = (K.sT || 0) + dt) > .11) { K.sT = 0; S.sauce(); vib(5) } if (versee.niv >= 1) { versee.niv = 1; arrete(true) } }
  if (K.phase == 'roule') { if (K.auto > 0) { const d = Math.min(K.auto, dt * 1.5); K.auto -= d; K.p += d } else if (!drag) { K.p += K.pv * dt; K.pv *= Math.exp(-dt * 3.2) } K.p = clamp(K.p); const c = K.p * 6 | 0; if (c > K.dernier) { K.dernier = c; S.roule(K.p); vib(12) } if (K.p >= 1) montre(K) }
  if (K.phase == 'montre' && K.t > 1.65) { K.phase = 'sert'; K.t = 0; S.vole() }
  if (K.phase == 'sert') { if (!K.recu && K.t > .5) { K.recu = 1; if (K.r.pain == 'painrond') K.c.tient = K.r.fin; mine(K.c, 'recoit', 1e9); bulle('Merci, à bientôt !', 1300); K.c.hop = 1; S.bon(6); pieces(K.c.x - 90, 720) } if (K.t > .95 && !K.croc && K.c.bust && !K.c.tient) { K.croc = 1; mine(K.c, 'croque', 1e9); S.croque() } if (K.t > 1.5) suite(K) }
  if (G.mode == 'jeu') { K.attente += dt; if (K.attente > 7 && !versee && tourne()) { K.attente = 0; mine(K.c, 'attend', 1.8) } }
}
function montre(K) { K.phase = 'montre'; K.t = 0; K.p = 1; G.servis++; bulle(); S.ferme(); setTimeout(() => S.saut(), 60); setTimeout(() => { S.fini(); vib([30, 40, 60]) }, 330); const net = !K.faute, sOK = K.sauces.every(s => s.ok == 1), n = net && sOK ? 'Parfait !' : net || sOK ? 'Super !' : 'Bien !', pts = 150 + (net ? 30 : 0) + (sOK ? 20 : 0); G.score += pts; textes.push({ x: CX, y: CY - 270, t: -.34, d: 1.35, s: n, c: '#ffd23c', z: 124, arc: 1 }, { x: CX, y: CY + 196, t: -.6, d: 1.0, s: '+' + pts, c: '#fff3d6', z: 74 }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; parts.push({ et: 1, x: CX, y: CY - 110, vx: Math.cos(a) * rnd(260, 520), vy: Math.sin(a) * rnd(200, 420) - 120, g: 520, t: -.3, d: rnd(.8, 1.3), r: rnd(20, 38), rot: rnd(0, 6), c: i % 3 ? '#ffd23c' : '#fff3b0' }) } secoue(.6); mine(K.c, 'joie', 1.6); K.c.hop = 1; sortTicket(); geste(); if (G.aide) finAide() }
function suite(K) { K.c.tx = 1360; K.c.dos = 0; G.part = K.c; G.i = (G.i + 1) % ORDRE.length; nouvelle(ORDRE[G.i]) }

// ---- gestes
const quel = p => { if (ecran.large && p.scene) return -1; for (let i = 0; i < 10; i++) { const z = bac(i); if (Math.abs(p.bx - z.x) < z.w / 2 + 6 && p.by > z.y - (i < 5 ? 80 : 76) && p.by < z.y + (i < 5 ? 88 : 108)) return i } return -1 };
function bas(p) {
  const K = G.cmd; if (!K) return; if (K.phase == 'roule') { drag = { roule: 1, y: p.y, y0: p.y, x0: p.x, v: 0, t: performance.now() }; K.pv = 0; K.attente = 0; doigt(); return }
  const i = quel(p); if (i < 0 || !['pain', 'garnit'].includes(K.phase)) return; TAPS.push({ i, t: 0 }); S.prend(); const kind = bacs()[i]; if (SAUCE[kind] && K.pain && reste(K).includes(kind)) { if (verse(i)) drag = { sauce: 1 }; return } drag = { i, kind, x: p.x, y: p.y, x0: p.x, y0: p.y, on: false };
}
function bouge(p) { if (!drag) return; const K = G.cmd; if (drag.roule) { const s = K.r.pain == 'pita' ? -1 : 1, d = (p.y - drag.y) * s, n = performance.now(), dt = Math.max(8, n - drag.t) / 1000; drag.y = p.y; drag.t = n; if (K.phase == 'roule') { K.p = clamp(K.p + d / 430); drag.v = lerp(drag.v, d / 430 / dt, .5) } } else if (!drag.sauce) { drag.x = p.x; drag.y = p.y; drag.scene = p.scene; if (!drag.on && Math.hypot(p.x - drag.x0, p.y - drag.y0) > 34 && !SAUCE[drag.kind]) { drag.on = true; geste() } } }
function haut() { if (!drag) return; const d = drag, K = G.cmd; drag = null; if (d.sauce) return arrete(); if (d.roule) { if (K && K.phase == 'roule') { if (Math.abs(d.y - d.y0) < 16) K.auto = .36; else K.pv = performance.now() - d.t > 90 ? 0 : clamp(d.v, -.3, 1.7) } return geste() } if (d.on) { if (d.scene) prend(d.i, { x: d.x, y: d.y - 40 }); else S.pose(0, 1); geste() } else prend(d.i) }
function touche(k) { const K = G.cmd; if (!K) return; if (K.phase == 'roule' && [' ', 'Enter', 'ArrowUp', 'ArrowDown'].includes(k)) { K.auto = .36; return true } const i = '1234567890'.indexOf(k); if (i >= 0) { if (SAUCE[bacs()[i]] && K.pain) { if (verse(i)) drag = { sauce: 1, k: 1 } } else prend(i); return true } }
const tourne = () => G.cmd && ['pain', 'garnit', 'roule'].includes(G.cmd.phase) && !(G.aide && G.servis == 0);
function repos() { G.cmd = null; G.part = null; file.length = 0; versee = drag = null }

export default {
  id: 'roule', nom: ['Roule ton', 'Shawarma'], regle: 'Pose les ingrédients du ticket, dose la sauce, puis glisse pour rouler.', duree: 45, troupe: ['lea', 'chef', 'samp'], planches: ['cuisine', 'sam', 'samp', 'lea', 'voile', 'livreur', 'chef'], seules: { decor: 'assets/jeu/decor.webp', devant: 'assets/jeu/devant.webp', 'bacs-gyros': 'assets/jeu/bacs-gyros.webp' },
  but: { p: [2, 4], v: () => G.servis, mots: ['sandwich servi', 'sandwichs servis'] },
  choix: { titre: 'Commence par…', liste: ORDRE.map(r => [r, REC[r].court, REC[r].fin]) }, repos, scene, poste, dessus, maj, tourne, bas, bouge, haut, touche, survol: p => G.cmd && (G.cmd.phase == 'roule' || quel(p) >= 0), relache: () => { if (drag && drag.k) { drag = null; arrete() } },
  debut() { repos(); G.i = ORDRE.indexOf(G.choix); if (G.i < 0) G.i = 0; file.push(client('sam')); nouvelle(ORDRE[G.i]) }, sansAide: geste, lache() { if (versee) arrete(); drag = null },
  reprend() { const K = G.cmd; if (K && K.phase == 'entree') { ticket(K); K.phase = 'pain' } geste() },
  fin() { const [b, c] = this.but.p, e = G.servis >= c ? 3 : G.servis >= b ? 2 : G.servis ? 1 : 0, r = { etoiles: e, titre: e > 2 ? 'Chef du shawarma !' : e > 1 ? 'Beau service !' : 'Terminé !', lignes: [['Sandwichs servis', G.servis], ['Sauces parfaites', G.parfaits], ['Meilleur combo', 'x' + G.max]] }; versee = drag = null; return r },
  essai: { REC, PLACE, prend, verse, arrete, bacs },
};
