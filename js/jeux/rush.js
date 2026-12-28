// Rush du service : trois clients au comptoir, six postes a surveiller. On lance, on surveille la cuisson, on sert.
import { S } from '../sons.js';
import { clamp, lerp, ss, rnd, outBack, vib, IM } from '../commun.js';
import { W, $, g, A, B, G, ecran, parts, versA, bulle, doigt, points, mot, serie, etoiles, pieces, eclat, fumee, client, mine, majClient, dessineClient, ombre, image, dans, ecrit, boite, broche, fondSalle, fondPoste, secoue, finAide } from '../moteur.js';

// d : temps de preparation ; b : delai avant de bruler ; e : les etats de remplissage, du vide au plein
const POSTES = [
  { id: 'shawarma', c: '#c9470c', nom: 'Shawarma', d: 2.6, e: ['pita0', 'shawarma1', 'shawarma2', 'roule', 'fini-shawarma'], z: 1.1 },
  { id: 'gyros', c: '#23629e', nom: 'Gyros', d: 2.8, e: ['pita0', 'gyros1', 'gyros2', 'roule', 'fini-gyros'], z: 1.1 },
  { id: 'burger', c: '#8a5512', nom: 'Burger', d: 3.2, b: 8, e: ['burger1', 'burger2', 'burger2', 'burger3', 'burger3'], z: .84 },
  { id: 'frites', c: '#a87400', nom: 'Frites', d: 2.8, b: 6, e: ['frites0', 'frites1', 'frites2', 'frites3', 'frites3'], x: 'frites4', z: 1 },
  { id: 'falafels', c: '#3a7a2b', nom: 'Falafels', d: 3, b: 7, e: ['falafels0', 'falafels1', 'falafels2', 'falafels3', 'falafels3'], x: 'falafels4', z: .98 },
  { id: 'boisson', c: '#7b3190', nom: 'Boisson', d: .55, e: ['canette', 'canette', 'canette', 'canette', 'canette'], z: 1 }];
const COUL = Object.fromEntries(POSTES.map(p => [p.id, [p.c, p.nom]])); // une couleur par plat, la meme sur la commande et sur le poste
const ICONE = { shawarma: 'fini-shawarma', gyros: 'fini-gyros', burger: 'burger3', frites: 'frites3', falafels: 'falafels3', boisson: 'canette' };
const PX = [205, 540, 875], case_ = i => ({ x: 190 + (i % 3) * 350, y: i < 3 ? 1424 : 1720, w: 326, h: 276 }), GENS = ['sam', 'lea', 'gamin', 'voile', 'papi', 'rousse', 'livreur', 'mamie', 'samp'];
let R = null, sort = [], vols = [], drag = null, T = 0;
const neuf = () => ({ cl: [null, null, null], att: [1.6, 0, 5], n: 0, perdus: 0, brules: 0, posts: POSTES.map(() => ({ s: 0, t: 0, tap: 0, non: 0 })), t: 0 });
function commande(n) { const N = n < 1 ? 1 : n < 3 ? 2 : Math.random() < .4 ? 3 : 2, plats = ['shawarma', 'gyros', 'burger', 'falafels'], L = [n < 1 ? 'shawarma' : plats[Math.random() * 4 | 0]]; if (N > 1) L.push(Math.random() < .55 ? 'frites' : 'boisson'); if (N > 2) L.push(L[1] == 'frites' ? 'boisson' : 'frites'); return L.map(k => ({ k, ok: 0, q: 0 })) }
function arrive(i) { const n = R.n++, pris = R.cl.filter(Boolean).map(c => c.c.id), libres = GENS.filter(x => !pris.some(p => p.slice(0, 3) == x.slice(0, 3))), id = n ? libres[(n * 5 + (Math.random() * 3 | 0)) % libres.length] : 'sam', c = client(id, { x: i ? 1330 : -240, tx: PX[i] }), d = Math.max(16, 30 - n * .8); R.cl[i] = { c, L: commande(n), p: d, d, t: 0, i }; S.vole() }
const manque = k => R.cl.map((c, i) => c && !c.fini && c.L.some(l => l.k == k && !l.q) ? c : 0).filter(Boolean).sort((a, b) => a.p - b.p);
function tape(i, vers) {
  const s = R.posts[i], p = POSTES[i], z = case_(i); s.tap = 1; if (s.s == 0) { s.s = 1; s.t = 0; S.prend(); vib(8); if (p.b) S.sauce(); return }
  if (s.s == 1) { S.tic(); return } if (s.s == 3) { s.s = 0; s.t = 0; eclat(...xy(z), ['#3a2a20', '#6b4a30'], 8); S.non(); return }
  const L = manque(p.id), c = vers && L.includes(vers) ? vers : vers ? null : L[0]; if (!c) { s.non = 1; S.non(); vib([20, 30, 20]); mot(vers ? 'Pas pour moi !' : 'Personne n’en veut', ...xy(z, -90), '#ffb199', 50, .9); if (vers) mine(vers.c, 'triste', .8); return }
  const l = c.L.find(l => l.k == p.id && !l.q); l.q = 1; s.s = 0; s.t = 0; const o = drag && drag.on ? { x: drag.x, y: drag.y } : versA(z); vols.push({ k: ICONE[p.id], x: o.x, y: o.y, c, l, t: 0, d: .42 }); S.vole(); vib(12);
}
const xy = (z, dy = 0) => { const p = versA({ x: z.x, y: z.y + dy }); return [p.x, p.y] };
function pose(v) { // l'article arrive sur le plateau du client
  v.l.ok = 1; v.l.t = 0; const c = v.c; if (c.parti) return; const x = PX[c.i]; serie(true, 3); points(20 * G.combo, x, 990); S.bon(Math.min(8, G.serie)); eclat(x, 1080, '#ffe08a', 6); mine(c.c, 'rire', .6); c.c.hop = Math.max(c.c.hop, .4);
  if (c.L.every(l => l.ok)) { c.fini = 1; c.t = 0; G.servis++; const q = c.p / c.d, n = 60 + Math.round(q * 60); points(n, x, 760, q > .55 ? 'Super rapide ! +' + n : 'Merci ! +' + n, '#8df06a', 56); mine(c.c, 'joie', 1.6); c.c.hop = 1; S.fini(); pieces(x, 900, 6); etoiles(x, 960, 10, .8); vib([20, 30, 40]); if (G.aide && G.servis > 0) { finAide(); mot('Attention, ça peut brûler !', 540, 640, '#ffe27a', 62, 2.6, -1) } }
}
function maj(dt) {
  T = ecran.T; if (Math.random() < dt * 5) fumee(150, 600); if (!R) return; R.t += dt;
  for (let i = 0; i < 3; i++) { const c = R.cl[i]; if (!c) { if (G.mode != 'jeu') continue; R.att[i] -= dt; if (G.aide && G.servis == 0 && i != 1) R.att[i] = Math.max(R.att[i], .5); if (R.att[i] <= 0) arrive(i); continue }
    majClient(c.c, dt); c.t += dt; for (const l of c.L) if (l.ok) l.t += dt; if (c.fini) { if (c.t > 1.15) part(i, 0); continue }
    if (!c.c.marche && G.mode == 'jeu' && !(G.aide && G.servis == 0)) c.p -= dt; const q = c.p / c.d; c.c.tremble = q < .25 ? 3 : 0; if (q < .5 && !c.w1) { c.w1 = 1; mine(c.c, 'attend', 2) } if (q < .25 && !c.w2) { c.w2 = 1; mine(c.c, 'triste', 1e9); S.tic(); vib(20) } if (c.p <= 0) { R.perdus++; serie(false); mot('Trop long…', PX[i], 760, '#ffb199', 60); S.non(); vib([40, 40, 40]); mine(c.c, 'triste', 1e9); part(i, 1) } }
  for (let i = sort.length; i--;) { majClient(sort[i], dt); if (sort[i].x > 1320 || sort[i].x < -230) sort.splice(i, 1) }
  R.posts.forEach((s, i) => { const p = POSTES[i], z = case_(i); s.tap = Math.max(0, s.tap - dt * 5); s.non = Math.max(0, s.non - dt * 3); if (G.mode != 'jeu') return; if (s.s == 1) { const a = Math.floor(s.t / p.d * 4); s.t += dt; const b = Math.floor(s.t / p.d * 4); if (a != b && b < 4) S.pose(b); if (p.b && Math.random() < dt * 9) { const [x, y] = xy(z, -30); parts.push({ x: x + rnd(-60, 60), y: y + rnd(-10, 30), vx: rnd(-30, 30), vy: rnd(-160, -60), g: 260, t: 0, d: rnd(.3, .6), r: rnd(4, 9), c: '#ffd98a' }) } if (s.t >= p.d) { s.s = 2; s.t = 0; S.parfait(); etoiles(...xy(z), 6, .5) } }
    else if (s.s == 2 && !(G.aide && G.servis == 0)) { s.t += dt; if (p.b && s.t > p.b * .6 && Math.random() < dt * 8) fumee(...xy(z, -60), 1, '#c9b8a8'); if (p.b && s.t > p.b) { s.s = 3; s.t = 0; R.brules++; serie(false); S.non(); vib([30, 30, 60]); mot('Brûlé !', ...xy(z, -100), '#ff9a6a', 58); fumee(...xy(z, -40), 6, '#6b5a50') } } else if (s.s == 3 && Math.random() < dt * 5) fumee(...xy(z, -70), 1, '#6b5a50') });
  for (let i = vols.length; i--;) { const v = vols[i]; v.t += dt; if (v.t >= v.d) { vols.splice(i, 1); pose(v) } }
  aide();
}
function part(i, mal) { const c = R.cl[i]; c.parti = 1; c.c.tremble = 0; c.c.tx = i ? 1400 : -300; sort.push(c.c); R.cl[i] = null; R.att[i] = mal ? 1 : Math.max(.35, 1.1 - R.n * .04) }
function aide() { $('#passer').hidden = !(G.aide && G.mode == 'jeu'); if (!G.aide || G.mode != 'jeu') return; const c = R.cl[1]; if (!c || c.c.marche || c.fini || drag) return doigt(); const l = c.L.find(l => !l.q); if (!l) return doigt(); const i = POSTES.findIndex(p => p.id == l.k), s = R.posts[i], z = case_(i); if (!R.dit) { R.dit = 1; bulle('Un shawarma, s’il vous plaît !', 3e3) } if (s.s == 1) return doigt(); if (s.s == 2 && R.dit < 2) { R.dit = 2; bulle('Ça sent bon ! Touche encore pour me servir.', 3200) } doigt(B, z.x, z.y, 'tap') }

// ---- dessin
function scene() {
  fondSalle(); broche(); if (R) { for (const c of sort) dessineClient(c, .92, 0); for (const c of R.cl) if (c) dessineClient(c.c, .92, 0) }
  g.drawImage(IM.comptoir, 0, 920); g.fillStyle = '#17161a'; g.fillRect(0, 1262, W, 40); if (R) for (const c of R.cl) if (c && !c.c.marche) plateau(c);
}
function plateau(c) { // la commande posee devant le client : silhouettes qui se remplissent
  const n = c.L.length, w = 318, x = PX[c.i], y = 1098, a = outBack(clamp(c.t0 = (c.t0 || 0) + .06)), q = clamp(c.p / c.d), al = q < .25 && !c.fini ? Math.sin(T * 14) * 4 : 0; g.save(); g.translate(x + al, y); g.scale(a, a); ombre(0, 104, 180, 26, .5);
  boite(0, 0, w, 206, 24, '#fdf3dd', c.fini ? '#4cb540' : '#f0b13c', 8); const t = n == 1 ? 150 : n == 2 ? 140 : 100;
  c.L.forEach((l, i) => { const px = (i - (n - 1) / 2) * (t + 2), im = IM[ICONE[l.k]], s = Math.min(t / im.width, 116 / im.height); boite(px, 42, t - 6, 40, 20, COUL[l.k][0]); ecrit(COUL[l.k][1], px, 44, 30, '#fff', '#fff', 0, t - 20); if (!l.ok) { g.globalAlpha = .9; image(ICONE[l.k], px, -38, s); g.globalAlpha = 1 } else { const e = 1 + .28 * Math.sin(clamp(l.t * 4) * Math.PI); image(ICONE[l.k], px, -38, s, 0, e, e); g.save(); g.translate(px + t * .3, -70); g.scale(outBack(clamp(l.t * 4)), outBack(clamp(l.t * 4))); boite(0, 0, 50, 50, 25, '#3faa35', '#fff', 5); g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-11, 1); g.lineTo(-3, 10); g.lineTo(12, -9); g.stroke(); g.restore() } });
  boite(0, 78, w - 44, 22, 11, '#d9c49a'); if (q > .02) { g.save(); g.beginPath(); g.roundRect(-(w - 44) / 2, 67, w - 44, 22, 11); g.clip(); g.fillStyle = q > .5 ? '#4cb540' : q > .25 ? '#f2a21c' : '#e0402a'; g.fillRect(-(w - 44) / 2, 67, (w - 44) * q, 22); g.restore() } g.restore();
}
function poste() {
  fondPoste(); const gr = g.createLinearGradient(0, 1270, 0, 1920); gr.addColorStop(0, '#2b2d35'); gr.addColorStop(1, '#14151a'); g.fillStyle = gr; g.fillRect(-900, 1270, W + 1800, 1000); g.fillStyle = '#f0b13c'; g.fillRect(-900, 1268, W + 1800, 7);
  POSTES.forEach((p, i) => { const z = case_(i), s = R ? R.posts[i] : { s: 0, t: 0, tap: 0, non: 0 }, q = s.s == 1 ? s.t / p.d : s.s == 2 ? 1 : 0, pr = s.s == 2, ch = p.b && pr ? clamp((s.t / p.b - .5) * 2) : 0, sc = 1 - Math.sin(s.tap * 3.14) * .05, dx = s.non > 0 ? Math.sin(s.non * 30) * 8 * s.non : 0, vu = R && G.mode != 'menu' && manque(p.id).length; g.save(); g.translate(z.x + dx, z.y); g.scale(sc, sc);
    if (pr) { g.shadowColor = ch > .4 ? '#ff5a2a' : '#ffc94a'; g.shadowBlur = (24 + 14 * Math.sin(T * 7)) * ecran.k } const f = g.createLinearGradient(0, -144, 0, 144); f.addColorStop(0, pr ? '#5c4a26' : '#474b57'); f.addColorStop(1, pr ? '#33270f' : '#25272f'); boite(0, 0, z.w, z.h, 34, f, pr ? (ch > .4 ? '#ff6a3a' : '#ffc94a') : s.s == 3 ? '#8a3020' : vu && s.s == 0 ? '#f0b13c' : '#5a5f6d', 7); g.shadowBlur = 0;
    g.fillStyle = '#ffffff12'; g.beginPath(); g.roundRect(-z.w / 2 + 14, -z.h / 2 + 12, z.w - 28, 40, 18); g.fill(); ombre(0, 56, 120, 26, .5);
    const n = s.s == 3 ? 4 : Math.min(4, Math.floor(q * 4.001)), k = s.s == 3 ? p.x || p.e[4] : p.e[n], im = IM[k]; if (im) { const H0 = 178 * p.z, m = Math.min(H0 / im.height, 262 / im.width), bo = pr ? Math.abs(Math.sin(T * 5)) * 12 : 0, tr = s.s == 1 && p.b ? Math.sin(T * 40) * 1.6 : 0, pop = s.s == 1 ? 1 + .1 * Math.max(0, 1 - (q * 4 % 1) * 4) * (n > 0) : 1, tombe = p.id == 'boisson' && s.s == 1 ? -90 * (1 - ss(0, 1, q)) : 0; if (p.id == 'boisson' && s.s == 0) g.globalAlpha = .5; if (s.s == 3 && !p.x) g.filter = 'brightness(.32) sepia(.4)'; g.drawImage(im, -im.width * m / 2 * pop + tr, 66 - im.height * m * pop - bo + tombe, im.width * m * pop, im.height * m * pop); g.filter = 'none'; g.globalAlpha = 1 }
    if (s.s == 1 || (pr && p.b)) { const v = s.s == 1 ? q : 1 - clamp(s.t / p.b); boite(0, 84, z.w - 60, 18, 9, '#0f1014'); g.fillStyle = s.s == 1 ? '#ffb030' : v > .5 ? '#4cb540' : v > .25 ? '#f2a21c' : '#e0402a'; g.beginPath(); g.roundRect(-z.w / 2 + 30, 75, Math.max(18, (z.w - 60) * v), 18, 9); g.fill() }
    if (!pr && s.s != 3) boite(0, 117, z.w - 84, 44, 22, p.c); ecrit(s.s == 3 ? 'Brûlé, jette !' : pr ? 'Sers !' : p.nom, 0, 118, pr ? 42 : 36, pr ? '#ffe08a' : s.s == 3 ? '#ffab8a' : '#fff3dc', '#14151a', .22, z.w - 30); if (vu > 0 && s.s == 0) { boite(z.w / 2 - 34, -z.h / 2 + 34, 52, 52, 26, '#f2711c', '#fff', 5); ecrit(String(vu), z.w / 2 - 34, -z.h / 2 + 36, 32, '#fff', '#fff', 0) } g.restore() });
}
function dessus() { for (const v of vols) { const q = clamp(v.t / v.d), e = q * q * (3 - 2 * q), x = lerp(v.x, PX[v.c.i], e), y = lerp(v.y, 1078, e) - Math.sin(q * Math.PI) * 190; for (let j = 1; j < 6; j++) { const r = clamp(q - j * .06); g.globalAlpha = .4 * (1 - j / 6); g.fillStyle = '#ffd766'; g.beginPath(); g.arc(lerp(v.x, PX[v.c.i], r), lerp(v.y, 1078, r) - Math.sin(r * Math.PI) * 190, 16 * (1 - j / 6), 0, 7); g.fill() } g.globalAlpha = 1; dans(v.k, x, y, 170, 170, Math.sin(q * 6.28) * .3) } if (drag && drag.on) dans(ICONE[POSTES[drag.i].id], drag.x, drag.y - 40, 190, 190, .1) }
const quel = p => { if (ecran.large && p.scene) return -1; for (let i = 0; i < 6; i++) { const z = case_(i); if (Math.abs(p.bx - z.x) < z.w / 2 + 10 && Math.abs(p.by - z.y) < z.h / 2 + 10) return i } return -1 };

export default {
  id: 'rush', nom: ['Rush du', 'service'], regle: 'Touche un poste pour préparer, touche encore pour servir. Ne laisse rien brûler !', duree: 75, troupe: ['gamin', 'chef', 'mamie'], planches: ['cuisine', 'vivres', 'sam', 'samp', 'lea', 'voile', 'livreur', 'chef', 'gamin', 'papi', 'mamie', 'rousse'], seules: { decor: 'assets/jeu/decor.webp', comptoir: 'assets/jeu/comptoir.webp' }, bulle: [120, 440],
  but: { p: [7, 14], v: () => G.servis, mots: ['client servi', 'clients servis'] },
  repos() { R = null; sort = []; vols = []; drag = null }, debut() { R = neuf(); sort = []; vols = []; drag = null }, scene, poste, dessus, maj, tourne: () => !(G.aide && G.servis == 0), survol: p => quel(p) >= 0,
  bas(p) { const i = quel(p); if (i < 0) return; const s = R.posts[i]; if (s.s == 2) { drag = { i, x: p.x, y: p.y, x0: p.x, y0: p.y, on: false }; s.tap = 1 } else tape(i) }, bis(p) { const i = quel(p); if (i >= 0) tape(i) }, bouge(p) { if (!drag) return; drag.x = p.x; drag.y = p.y; if (!drag.on && Math.hypot(p.x - drag.x0, p.y - drag.y0) > 34) drag.on = true },
  haut(p) { if (!drag) return; const d = drag; if (!d.on) { drag = null; return tape(d.i) } const c = p.y < 1262 ? R.cl.find(c => c && !c.fini && Math.abs(PX[c.i] - p.x) < 180) : null; if (c && R.posts[d.i].s == 2) tape(d.i, c); drag = null }, lache() { drag = null }, touche(k) { const i = '123456'.indexOf(k); if (i >= 0 && k) { tape(i); return true } }, sansAide() { doigt() },
  fin() { const n = G.servis, e = n >= this.but.p[1] ? 3 : n >= this.but.p[0] ? 2 : n ? 1 : 0; return { etoiles: e, titre: e > 2 ? 'Service de folie !' : e > 1 ? 'Beau service !' : 'Service terminé', lignes: [['Clients servis', n], ['Clients partis', R.perdus], ['Plats brûlés', R.brules]] } },
  essai: { R: () => R, tape, POSTES, manque },
};
