// Moteur commun : ecran, score, temps, combo, personnages, effets, pause, fin de partie. Chaque jeu n'apporte que ses regles et son dessin.
import { S, reveille } from './sons.js';
import { T, traduis, loc } from './langue.js';
import { clamp, lerp, ss, rnd, outBack, vib, garde, calme, IM, images, src, surPeint } from './commun.js';
export const W = 1080, H = 1920, $ = s => document.querySelector(s), app = $('#app'), cv = $('#cv'), g = cv.getContext('2d');
export const A = { x: 0, w: 390, u: 1, X: 0, Y: 0 }, B = { x: 0, w: 390, u: 1, X: 0, Y: 0 };          // A : la scene ; B : le poste de travail
export const ecran = { k: 1, D: 1, L: 390, H: 780, large: false, T: 0, libre: true, q: 0 };
export const G = { mode: 'hall', t: 45, score: 0, vu: 0, serie: 0, combo: 1, max: 1, servis: 0, parfaits: 0, options: {} }; // etat commun ; chaque jeu y ajoute le sien
export const parts = [], textes = []; export let META, PM; let jeu = null, secousse = 0;
export const secoue = v => secousse = Math.max(secousse, v), jeuActif = () => jeu;
const LARG = () => jeu && jeu.plein;

// ---- ecran : debout une seule vue ; couche, tablette large, ordinateur : la scene a gauche, le poste a droite
export const versA = p => ({ x: (p.x * B.u + B.X - A.X) / A.u, y: (p.y * B.u + B.Y - A.Y) / A.u }), ecranA = (x, y) => ({ x: (x - A.X) / A.u, y: (y - A.Y) / A.u });
export const place = (e, v, x, y) => { e.style.setProperty('--u', v.u + 'px'); if (x != null) e.style.left = v.X + x * v.u + 'px'; e.style.top = v.Y + y * v.u + 'px' };
export function taille() {
  const w0 = innerWidth, h = innerHeight; ecran.H = h; const large = ecran.large = w0 / h > 1.12, plein = LARG(); app.classList.toggle('paysage', large); app.classList.toggle('plein', !!plein); let w; const hud = $('#hud'), tk = $('#ticket'), ge = $('#geste');
  if (large && plein) { w = w0; B.u = Math.min(h / 1064, w0 / 1500); B.w = W * B.u; B.x = B.X = (w - B.w) / 2; B.Y = h - 1888 * B.u; A.w = w; A.u = B.u; A.X = B.X; A.Y = B.Y }
  else if (large) { B.u = Math.min(w0 * .46 / W, h / 1064); B.w = W * B.u; A.w = Math.min(w0 - B.w, W * h / 850); w = A.w + B.w; A.u = Math.min(h / 850, A.w / 1000); A.X = (A.w - W * A.u) / 2; A.Y = h - 1258 * A.u; B.x = B.X = A.w; B.Y = h - 1888 * B.u }
  else { w = plein ? w0 : Math.min(w0, Math.round(h * .58)); const c = Math.min(w, Math.round(h * .58)); A.w = B.w = c; A.u = B.u = c / W; A.X = B.X = (w - c) / 2; B.x = 0; A.Y = B.Y = h - H * A.u; if (plein) A.w = B.w = w }
  ecran.L = w; app.style.width = w + 'px'; app.style.height = h + 'px'; app.style.setProperty('--u', B.u + 'px'); app.style.setProperty('--wa', (large && plein ? w * .5 : A.w) + 'px');
  ecran.D = Math.min(devicePixelRatio || 1, [2, 1.5, 1.1][ecran.q], Math.sqrt([2.3e6, 1.3e6, 7e5][ecran.q] / (w * h))); const cw = Math.round(w * ecran.D), ch = Math.round(h * ecran.D); if (cv.width != cw || cv.height != ch) { cv.width = cw; cv.height = ch }
  hud.style.left = B.X + 34 * B.u + 'px'; hud.style.right = w - (B.X + (W - 34) * B.u) + 'px'; tk.style.left = B.X + (large ? 50 : w < 350 ? 36 : 90) * B.u + 'px'; tk.style.right = w - (B.X + (W - (large ? 50 : w < 350 ? 36 : 90)) * B.u) + 'px'; ge.style.left = B.X + 56 * B.u + 'px'; ge.style.top = large ? h - 188 * B.u + 'px' : B.Y + 1738 * B.u + 'px';
  const oy = B.Y / B.u, bas = hud.offsetHeight ? hud.offsetTop + hud.offsetHeight : 14 + 124 * B.u; tk.classList.toggle('court', large ? h / B.u < 1130 : oy < 60);
  if (large && !plein) { const c = B.Y + 1262 * B.u; tk.style.top = Math.max(bas + 44 * B.u, (bas + c - tk.offsetHeight + 30 * B.u) / 2) + 'px' } else tk.style.top = Math.max(bas + 46 * B.u, plein ? 0 : (oy + 215) * B.u) + 'px';
  place($('#passer'), A, ...(!large && jeu && jeu.passer || [large ? 52 : 16, 1096])); const bu = $('#bulle'), bx = jeu && jeu.bulle || [236, 520]; place(bu, A, ...bx); bu.classList.toggle('gauche', !!(jeu && jeu.bulleG)); if (!large && !tk.hidden) bu.style.top = Math.max(parseFloat(bu.style.top), tk.offsetTop + tk.offsetHeight + 24 * B.u) + 'px'; calle();
  jeu && jeu.taille && jeu.taille();
}
// ---- textes de l'interface
const NB = x => x.replace(/ ([!?:»])/g, '\u00a0$1');
// la bulle reste toujours entiere a l'ecran, meme couche sur un petit telephone
function calle() { const b = $('#bulle'); if (b.hidden) return; const m = innerHeight - b.offsetHeight - 10; if (b.offsetTop > m) b.style.top = Math.max(8, m) + 'px' }
let bT; export function bulle(x, d = 2600) { const b = $('#bulle'); clearTimeout(bT); if (!x) { b.hidden = true; return } b.textContent = NB(T(x)); b.hidden = true; b.offsetWidth; b.hidden = false; calle(); bT = setTimeout(() => b.hidden = true, d) }
export function ticket(titre, L) { const t = $('#ticket'); if (!titre) { t.hidden = true; return } t.hidden = false; t.className = L.length > 6 ? 'long' : ''; t.style.animation = 'none'; t.offsetWidth; t.style.animation = ''; $('#ticket h2').textContent = T(titre); $('#ticket ul').innerHTML = L.map(([i, nom, im]) => `<li data-i="${i}">${im ? `<img src="${src(im)}" alt="">` : '<b class="quoi">?</b>'}${nom}</li>`).join(''); traduis($('#ticket ul')); taille() }
export const coche = i => { const l = $(`#ticket li[data-i="${i}"]:not(.ok)`); l && l.classList.add('ok') };
export function sortTicket() { const t = $('#ticket'); t.classList.add('sort'); setTimeout(() => { if (t.classList.contains('sort')) t.hidden = true }, 340) }
export function gros(txt, cls = '') { const b = $('#geste'); if (txt == null) { b.hidden = true; return } b.hidden = false; b.className = cls; b.firstChild.textContent = NB(T(txt)) }
export function doigt(v, x, y, m) { const e = $('#main'); if (!v) { e.hidden = true; return } e.hidden = false; e.className = m; place(e, v, x, y) }
export function points(n, x, y, txt, col, z) { G.score += n; textes.push({ x, y, t: 0, d: 1, s: T(txt || '+' + n), c: col || '#ffe27a', z: z || (txt ? 62 : 54) }) }
export const mot = (s, x, y, c = '#fff3d6', z = 74, d = 1.1, t = 0, arc) => textes.push({ x, y, t, d, s: T(s), c, z, arc });
export function serie(ok, pas = 4) { if (ok) { G.serie++; const c = Math.min(9, 1 + (G.serie / pas | 0)); if (c != G.combo) { G.combo = c; G.max = Math.max(G.max, c); const e = $('#combo'); e.classList.remove('pop'); e.offsetWidth; e.classList.add('pop') } } else { G.serie = 0; G.combo = 1 } $('#combo b').textContent = 'x' + G.combo }
export const etoiles = (x, y, n = 16, f = 1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28; parts.push({ et: 1, x, y, vx: Math.cos(a) * rnd(260, 520) * f, vy: Math.sin(a) * rnd(200, 420) * f - 120, g: 520, t: 0, d: rnd(.7, 1.2), r: rnd(18, 34) * f, rot: rnd(0, 6), c: i % 3 ? '#ffd23c' : '#fff3b0' }) } };
export const pieces = (x, y, n = 9) => { const r = $('#score').getBoundingClientRect(), a = app.getBoundingClientRect(), v = ecranA(r.left - a.left, 40); for (let i = 0; i < n; i++) parts.push({ piece: 1, x0: x, y0: y, x, y, vx: rnd(-260, 260), vy: rnd(-520, -260), t: -i * .05, d: .95, rot: rnd(0, 6), vers: v, g: 0, r: 1 }), S.piece(i) };
export const eclat = (x, y, c, n = 8, f = 1) => { for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-20, 20), y: y + rnd(-10, 10), vx: rnd(-240, 240) * f, vy: rnd(-380, -90) * f, g: 900, t: 0, d: rnd(.35, .7), r: rnd(4, 9), c: Array.isArray(c) ? c[i % c.length] : c }) };
export const fumee = (x, y, n = 1, a) => { for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-40, 40), y, vx: rnd(-20, 26), vy: rnd(-95, -60), g: 0, t: 0, d: rnd(1.2, 2.2), r: rnd(12, 26), c: a || '#fff', fume: 1 }) };

// ---- personnages : une image par emotion, dessinee en bandes pour qu'elle respire, se balance et rebondisse
const MINE = { rire: { sam: 'rire', x: 'calme' }, joie: { sam: 'bras', x: 'joie' }, pouce: { sam: 'pouce', x: 'joie' }, surpris: { sam: 'surpris', x: 'triste' }, triste: { sam: 'triste', x: 'triste' }, attend: { sam: 'attend', x: 'triste' }, recoit: { sam: 'recoit', x: 'recoit' }, croque: { sam: 'croque', x: 'recoit' }, coucou: { sam: 'coucou', x: 'calme' }, calme: { sam: 'calme', x: 'calme' } };
const TIENT = { sam: [.255, .575], samp: [.20, .335], lea: [.19, .32], voile: [.20, .32] };
export const client = (id, o) => ({ id, bust: PM[id].bust || id == 'sam', x: 1290, e: 'calme', av: null, fx: 0, tx: 760, hop: 0, sq: 0, t: rnd(0, 6), humeur: 0, eT: 0, cl: rnd(1.5, 3), mine: 'calme', parle: 0, dos: 0, ...o });
export function mine(c, m, d = .8) { if (!c) return; let e = MINE[m][c.id == 'sam' ? 'sam' : 'x']; if (!PM[c.id][e]) e = e == 'recoit' ? 'joie' : 'calme'; c.eT = d; c.mine = m; if (e != c.e) { c.av = c.e; c.fx = 1; c.e = e; c.sq = 1 } else c.sq = Math.max(c.sq, .6) }
export function majClient(c, dt) {
  c.t += dt; c.fx = Math.max(0, c.fx - dt * 9); c.sq = Math.max(0, c.sq - dt * 2.6); c.hop = Math.max(0, c.hop - dt * 1.7); c.parle = Math.max(0, c.parle - dt); const d = c.tx - c.x; c.x += clamp(d, -760 * dt, 760 * dt); c.marche = Math.abs(d) > 6; c.eT -= dt; if (c.eT < 0 && c.mine != 'calme') mine(c, 'calme', 1e9);
  if (c.id == 'sam' && c.e == 'calme') { c.cl -= dt; if (c.cl < -.12) c.cl = rnd(1.6, 3.6) }
}
export function dessineClient(c, sc = 1, pied = 0) {
  let e = c.e; if (c.id == 'sam' && e == 'calme') e = c.cl < 0 ? 'clin' : c.parle > 0 && (c.parle * 7 | 0) % 2 ? 'parle' : 'calme';
  const un = (n, al) => {
    const im = IM[c.id + '.' + n], [w, h, ax] = PM[c.id][n], s = (c.bust ? .90 : .95) * (PM[c.id].s || 1) * sc, sq = Math.sin(c.sq * 7) * c.sq * .05, br = Math.sin(c.t * 2.3) * .006 + sq, pas = c.marche ? Math.abs(Math.sin(c.t * 9)) : 0, y0 = (c.bust ? 946 : 1292) - pied, sw = Math.sin(c.t * 1.55) * 7 * sc + (c.marche ? Math.sin(c.t * 9) * 12 : 0) + (c.tremble ? Math.sin(c.t * 38) * c.tremble : 0), hw = w * s * (1 - br * .8), hh = h * s * (1 + br), yb = y0 - pas * 16 - Math.sin(clamp(c.hop) * Math.PI) * 58 * sc, N = 26; g.globalAlpha = al;
    for (let i = 0; i < N; i++) { const a = i / N, q = (1 - a) ** 1.7; g.drawImage(im, 0, a * h, w, h / N + .9, c.x + sw * q - hw * ax, yb - hh + a * hh, hw, hh / N + 1.4) }
    const m = c.tient && n == 'recoit' && TIENT[c.id]; if (m) { const b = IM[c.tient], bw = 176 * sc, bh = bw * b.height / b.width; g.drawImage(b, c.x + sw * (1 - m[1]) ** 1.7 + (m[0] - ax) * hw - bw / 2, yb - hh + m[1] * hh - bh * .56, bw, bh) } g.globalAlpha = 1;
  };
  if (c.fx > .02 && c.av) un(c.av, 1); un(e, c.av && c.fx > 0 ? 1 - c.fx : 1);
}
// ---- petits outils de dessin
export const ombre = (x, y, rx, ry, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, rx * .3, 0, 0, rx); q.addColorStop(0, `rgba(10,5,2,${a})`); q.addColorStop(1, 'rgba(10,5,2,0)'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore() };
export const image = (n, x, y, s = 1, r = 0, sx = 1, sy = 1, a = 1) => { const i = IM[n]; if (!i) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(r); g.scale(s * sx, s * sy); g.drawImage(i, -i.width / 2, -i.height / 2); g.restore() };
export const dans = (n, x, y, w, h, r = 0, a = 1) => { const i = IM[n]; if (i) image(n, x, y, Math.min(w / i.width, h / i.height), r, 1, 1, a) };           // tient dans une boite
const _n = {}; export const NOIR = (k, c = '#2b1206') => _n[k + c] ||= (() => { const i = IM[k], e = document.createElement('canvas'); e.width = i.width; e.height = i.height; const q = e.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, e.width, e.height); return e })();
export function etoile(x, y, r, a = 0, c = '#ffd23c') { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .46 : r, t = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(t) * q, Math.sin(t) * q) } g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * .34; g.strokeStyle = '#a8590a'; g.stroke(); g.fillStyle = c; g.fill(); g.restore() }
export function ecrit(s, x, y, z, c = '#fff8ea', o = '#1c1b1c', w = .24, max) { s = T(s); g.font = `400 ${z}px Lilita`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (w) { g.lineWidth = z * w; g.strokeStyle = o; g.strokeText(s, x, y, max) } g.fillStyle = c; g.fillText(s, x, y, max) }
export const boite = (x, y, w, h, r, fond, trait, ep = 6) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); if (fond) { g.fillStyle = fond; g.fill() } if (trait) { g.strokeStyle = trait; g.lineWidth = ep; g.stroke() } };
let viande; const VX = 66, VY = 598, VW = 166, VH = 302; export function broche() { // la broche du fond tourne vraiment
  if (!viande) { const m = document.createElement('canvas'); m.width = VW; m.height = VH; const q = m.getContext('2d'); q.beginPath(); [[42, 6], [120, 6], [152, 30], [160, 60], [158, 120], [152, 180], [146, 230], [136, 280], [122, 297], [44, 297], [30, 280], [18, 222], [12, 160], [8, 100], [9, 44], [20, 20]].forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.filter = 'blur(2px)'; q.fill(); const c = document.createElement('canvas'); c.width = VW; c.height = VH; viande = { m, c, q: c.getContext('2d') } }
  const T = ecran.T, { m, c, q } = viande; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, VW, VH); const f = T * .75; for (let i = 0; i < 56; i++) { const x = (i + .5) / 56 * 2 - 1, th = Math.asin(x) + f, v = 1 - Math.abs((th / Math.PI % 2 + 2) % 2 - 1); q.drawImage(IM.decor, VX + 14 + v * (VW - 32), VY, 3, VH, i / 56 * VW, 0, VW / 56 + .9, VH) } const s = q.createLinearGradient(0, 0, VW, 0); s.addColorStop(0, 'rgba(255,120,20,.34)'); s.addColorStop(.25, 'rgba(255,170,70,.08)'); s.addColorStop(.7, 'rgba(60,20,0,.04)'); s.addColorStop(1, 'rgba(50,16,0,.42)'); q.fillStyle = s; q.fillRect(0, 0, VW, VH); q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0); g.drawImage(c, VX, VY);
  g.globalCompositeOperation = 'lighter'; const a = .16 + .07 * Math.sin(T * 7) + .04 * Math.sin(T * 17), r = g.createRadialGradient(72, 780, 10, 72, 780, 210); r.addColorStop(0, `rgba(255,120,20,${a})`); r.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = r; g.fillRect(-140, 560, 440, 440); g.globalCompositeOperation = 'source-over';
}
surPeint.push(() => { viande = null; for (const k in _n) delete _n[k] });
export const fondHaut = k => { const oy = A.Y / A.u; if (oy > 0) { g.drawImage(IM[k], 0, 0, W, 130, 0, -oy, W, 130 + oy); g.drawImage(IM[k], 0, 130, W, H - 130, 0, 130, W, H - 130) } else g.drawImage(IM[k], 0, 0) }, fondSalle = () => fondHaut('decor');
export const fondPoste = () => { if (!ecran.large) return; const h = B.Y / B.u; g.drawImage(IM.decor, 0, 0, W, 420, 0, -h, W, h + 1256); g.fillStyle = 'rgba(18,12,8,.5)'; g.fillRect(0, -h, W, h + 1256); if (IM.devant) g.drawImage(IM.devant, 0, 320, W, 680, 0, 1240, W, 680); g.fillStyle = '#1c1b1c'; g.fillRect(0, 1918, W, 400) };

export const comptoir = () => g.drawImage(IM.comptoir, 0, 920);
export const plan = () => { const q = g.createLinearGradient(0, 1270, 0, 1920); q.addColorStop(0, '#2b2d35'); q.addColorStop(1, '#14151a'); g.fillStyle = q; g.fillRect(-900, 1270, W + 1800, 1000); g.fillStyle = '#f0b13c'; g.fillRect(-900, 1268, W + 1800, 7) };
export function carte(w, h, trait = '#5a5f6d', chaud) { const f = g.createLinearGradient(0, -h / 2, 0, h / 2); f.addColorStop(0, chaud ? '#5c4a26' : '#474b57'); f.addColorStop(1, chaud ? '#33270f' : '#25272f'); boite(0, 0, w, h, 34, f, trait, 7); g.shadowBlur = 0; g.fillStyle = '#ffffff12'; g.beginPath(); g.roundRect(-w / 2 + 14, -h / 2 + 12, w - 28, 40, 18); g.fill() }

// ---- dessin d'une image
const vue = (v, f) => { const { D, H: h } = ecran; g.save(); g.setTransform(D, 0, 0, D, 0, 0); g.beginPath(); g.rect(v.x, 0, v.w, h); g.clip(); g.translate(v.X, v.Y); g.scale(v.u, v.u); ecran.k = ecran.q ? 0 : D * v.u; f(); g.restore() };
export function dessine() {
  if (!jeu) return; const { D, large, H: h, L } = ecran; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = ecran.q || LARG() ? 'low' : 'medium'; if (jeu.fond) { g.setTransform(D, 0, 0, D, 0, 0); jeu.fond() }
  vue(LARG() ? { ...A, x: 0, w: L } : A, () => { if (secousse > 0 && !calme()) g.translate(rnd(-1, 1) * secousse * 12, 0); jeu.scene() }); if (jeu.poste) vue(LARG() ? { ...B, x: 0, w: L } : B, () => jeu.poste());
  if (large && !LARG()) { g.setTransform(D, 0, 0, D, 0, 0); const q = g.createLinearGradient(A.w - 26, 0, A.w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = q; g.fillRect(A.w - 26, 0, 26, h); g.fillStyle = '#f0b13c'; g.fillRect(A.w - 2, 0, 4, h) }
  vue({ ...A, x: 0, w: L }, effets);
}
function effets() {
  jeu.dessus && jeu.dessus();
  for (const p of parts) { if (p.t < 0) continue; const a = 1 - p.t / p.d; g.globalAlpha = p.fume ? a * .22 : Math.min(1, a * 2); if (p.et) etoile(p.x, p.y, p.r * (.4 + a * .6), p.rot, p.c); else if (p.piece) { g.save(); g.translate(p.x, p.y); g.scale(Math.abs(Math.cos(p.t * 9 + p.rot)) * .9 + .1, 1); g.fillStyle = '#b8690c'; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.fill(); g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(-1, -2, 18, 0, 7); g.fill(); g.fillStyle = '#fff1a8'; g.beginPath(); g.arc(-5, -7, 6, 0, 7); g.fill(); g.restore() } else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.fume ? p.r * (1 + p.t) : p.r, 0, 7); g.fill() } g.globalAlpha = 1 }
  for (const t of textes) { if (t.t < 0) continue; const q = clamp(t.t / .2), a = 1 - clamp((t.t - t.d * .65) / (t.d * .35)), g0 = -A.X / A.u, g1 = (ecran.L - A.X) / A.u; if (!t.w) { g.font = `400 ${t.z}px Lilita`; t.w = g.measureText(t.s).width + t.z * .3 } const f = Math.min(1, (g1 - g0 - 30) / t.w), s = outBack(q) * f, m = t.w * f / 2 + 12, x = clamp(t.x, g0 + m, g1 - m); g.save(); g.globalAlpha = a; g.translate(x, t.y - t.t * 60); g.scale(s, s); if (t.arc) g.rotate(-.05); g.font = `400 ${t.z}px Lilita`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#5a2408'; g.lineWidth = t.z * .26; g.strokeText(t.s, 0, t.z * .05); g.fillStyle = t.c; if (t.arc) { const q = g.createLinearGradient(0, -t.z / 2, 0, t.z / 2); q.addColorStop(0, '#fff3b0'); q.addColorStop(.5, '#ffd23c'); q.addColorStop(1, '#ff9d1c'); g.fillStyle = q } g.fillText(t.s, 0, 0); g.restore() }
}
// ---- temps
export function maj(dt) {
  if (!jeu) return; ecran.T += dt; secousse = Math.max(0, secousse - dt * 4);
  for (let i = parts.length; i--;) { const p = parts[i]; p.t += dt; if (p.t < 0) continue; if (p.piece && p.vers) { const q = ss(.25, p.d, p.t); p.x = lerp(p.x0 + p.vx * p.t, p.vers.x, q); p.y = lerp(p.y0 + p.vy * p.t + 700 * p.t * p.t, p.vers.y, q) } else { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + dt * 4 } if (p.t > p.d) parts.splice(i, 1) } if (parts.length > 170) parts.splice(0, parts.length - 170);
  for (let i = textes.length; i--;) { textes[i].t += dt; if (textes[i].t > textes[i].d) textes.splice(i, 1) }
  if (G.vu != G.score) { G.vu += Math.sign(G.score - G.vu) * Math.max(1, Math.ceil(Math.abs(G.score - G.vu) * dt * 9)); if (Math.abs(G.vu - G.score) < 2) G.vu = G.score; $('#score').textContent = G.vu.toLocaleString(loc()) }
  jeu.maj(dt);
  if (G.mode == 'jeu' && jeu.tourne()) { const a = Math.ceil(G.t); G.t -= dt; const b = Math.ceil(G.t); if (a != b) { chrono(b); if (b <= 8 && b > 0) S.tic() } $('#jauge').style.transform = `scaleX(${clamp(G.t / jeu.duree)})`; $('#hud').classList.toggle('presse', G.t < 9); if (G.t <= 0) termine() }
}
const chrono = b => $('#temps').textContent = Math.max(0, b) / 60 | 0 ? '1:' + String(b % 60).padStart(2, '0') : '0:' + String(Math.max(0, b)).padStart(2, '0');

// ---- ecrans de partie
const montreE = id => { for (const s of ['menu', 'fin', 'arret', 'sortie']) $('#' + s).hidden = s != id; $('#hud').hidden = !['jeu', 'pause', 'compte'].includes(G.mode); taille() };
const vide = () => { parts.length = textes.length = 0; bulle(); ticket(); gros(); doigt(); $('#passer').hidden = $('#compte').hidden = true };
export const record = id => +garde.get('mix-record' + (id == 'roule' ? '' : '-' + id)) || 0;
const cleRecord = id => 'mix-record' + (id == 'roule' ? '' : '-' + id); export const poseRecord = (id, v) => { if (v > record(id)) garde.set(cleRecord(id), v) };
let nOuvre = 0, tR;
export async function ouvre(j, choix) { // charge un jeu puis montre sa fiche
  const moi = ++nOuvre; clearTimeout(tR); $('#charge .lien').hidden = true; tR = setTimeout(() => $('#charge .lien').hidden = false, 2500); $('#charge').classList.remove('ok'); const b = $('#charge b'); b.style.width = '4%';
  try { if (!META) [META, PM] = await Promise.all([fetch('assets/jeu/meta.json').then(r => r.json()), fetch('assets/perso2/meta.json').then(r => r.json()), document.fonts.load('40px Lilita').catch(() => 0)]); await images([...new Set([...j.planches, ...j.troupe.map(t => t)])], j.seules || {}, q => { if (moi == nOuvre) b.style.width = 4 + q * 96 + '%' }); }
  catch (e) { console.error(e); if (moi != nOuvre) return; $('#charge').classList.add('ok'); $('#panne').hidden = false; $('#panne').dataset.j = j.id; return }
  if (moi != nOuvre) return; clearTimeout(tR); jeu = j; app.hidden = false; app.setAttribute('aria-label', T(j.nom.join(' '))); if (!j.pret) { j.pret = 1; j.monte && j.monte() } menu(choix); dessine(); setTimeout(() => $('#charge').classList.add('ok'), 60);
}
export function menu(choix) { if (!jeu) return;
  G.mode = 'menu'; vide(); jeu.repos && jeu.repos(); const [n1, n2] = T(jeu.nom.join('|')).split('|'); $('#menu h1').innerHTML = `<span>${n1}</span>${n2}`; $('#menu .regle').textContent = NB(T(jeu.regle)); $('#jouer em').textContent = T(jeu.duree + ' s'); document.querySelectorAll('#menu .troupe img').forEach((i, n) => { i.dataset.p = jeu.troupe[n]; i.className = PM[jeu.troupe[n]].bust || jeu.troupe[n] == 'sam' ? 'buste' : ''; i.src = src(jeu.troupe[n] + '.calme') });
  const o = jeu.choix; $('.choix').hidden = !o; $('#menu .bas p.co').hidden = !o; if (o) { $('#menu .bas p.co').textContent = T(o.titre); $('.choix').style.setProperty('--n', o.liste.length); $('.choix').innerHTML = o.liste.map(([id, nom, im]) => `<button role="radio" data-r="${id}">${im ? `<img src="${src(im)}" alt="">` : ''}${nom}</button>`).join(''); traduis($('.choix')); choisis(choix || o.liste[0][0]) }
  const r = record(jeu.id); const v = jeu.but; $('#record').textContent = NB(T('3 étoiles : ' + (v.dit || v.p[1] + ' ' + v.mots[1])) + (r ? ' · ' + T('Record : ' + r.toLocaleString(loc())) : '')); montreE('menu');
}
const choisis = r => { G.choix = r; for (const b of document.querySelectorAll('.choix button')) b.setAttribute('aria-checked', b.dataset.r == r) };
export function joue() { if (!jeu) return; doigtId = null; reveille(); S.clic(); vide(); Object.assign(G, { mode: 'jeu', t: jeu.duree, score: 0, vu: 0, serie: 0, combo: 1, max: 1, servis: 0, parfaits: 0, aide: !garde.get('mix-aide-' + jeu.id) && !(jeu.id == 'roule' && garde.get('mix-aide')) }); $('#score').textContent = '0'; chrono(jeu.duree); $('#combo b').textContent = 'x1'; $('#jauge').style.transform = ''; $('#hud').classList.remove('presse'); montreE(null); try { if (!history.state?.partie) history.pushState({ partie: 1 }, '') } catch { } jeu.debut() }
export const finAide = () => { G.aide = false; garde.set('mix-aide-' + jeu.id, '1'); $('#passer').hidden = true; doigt(); jeu.sansAide && jeu.sansAide() };
export function pause() { if (!['jeu', 'compte'].includes(G.mode)) return; jeu.lache && jeu.lache(); G.mode = 'pause'; montreE('arret'); doigt(); $('#passer').hidden = $('#compte').hidden = true; $('#reprendre').focus({ preventScroll: true }) }
let tC; function reprend() { // 3, 2, 1 : on a le temps de reposer le pouce
  clearTimeout(tC); G.mode = 'compte'; montreE(null); S.clic(); let n = 3; const e = $('#compte'); (function pas() { if (G.mode != 'compte') return; e.hidden = true; if (!n) { G.mode = 'jeu'; montreE(null); jeu.reprend && jeu.reprend(); return } e.textContent = n--; e.offsetWidth; e.hidden = false; S.tic(); tC = setTimeout(pas, 500) })();
}
export const surFin = []; // l'application s'abonne a la fin de partie (points, badges...)
let nFin = 0;
export function termine() {
  if (G.mode != 'jeu') return; G.mode = 'fin'; const moi = ++nFin; vide(); S.fin(); vib([60, 60, 120]); const r = record(jeu.id), neuf = G.score > r, f = jeu.fin(); if (neuf) garde.set(cleRecord(jeu.id), G.score); const e = f.etoiles;
  $('#fin .t').textContent = NB(T(f.titre)); const p = $('#fin .troupe img'); p.className = PM[f.perso || 'chef'].bust || f.perso == 'sam' ? 'buste' : ''; p.src = src((f.perso || 'chef') + (e ? '.joie' : '.calme')); $('#fin .carte ul').innerHTML = [...f.lignes, [neuf ? 'Nouveau record !' : 'Ton record', Math.max(r, G.score).toLocaleString(loc())]].map(([a, b]) => `<li><span>${T(a)}</span><b>${b}</b></li>`).join(''); const v = jeu.but; $('#vise').textContent = e > 2 ? '' : NB(T(!e && v.p ? 'Termine une commande pour ta première étoile !' : v.p ? `Encore ${v.p[e - 1] - v.v()} ${v.mots[v.p[e - 1] - v.v() > 1 ? 1 : 0]} pour ${e + 1} étoiles !` : '3 étoiles : ' + v.dit)); $('#gain').innerHTML = ''; for (const s of surFin) s({ jeu: jeu.id, score: G.score, etoiles: e, servis: G.servis, combo: G.max, neuf }); montreE('fin');
  const t0 = performance.now(), n = $('#total'); (function a() { const q = clamp((performance.now() - t0) / 900); n.textContent = Math.round(G.score * (1 - (1 - q) ** 3)).toLocaleString(loc()); if (q < 1 && G.mode == 'fin' && moi == nFin) setTimeout(a, 30) })(); document.querySelectorAll('#fin .etoiles i').forEach((s, i) => { s.className = ''; if (i < e) setTimeout(() => { if (G.mode != 'fin' || moi != nFin) return; s.className = 'on'; S.bon(i * 3) }, 350 + i * 260) });
}
export function ferme() { nOuvre++; clearTimeout(tR); G.mode = 'hall'; vide(); jeu = null; app.hidden = true }

// ---- gestes : converties en coordonnees de scene (x, y) et de poste (bx, by)
const monde = e => { const r = app.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return { ...ecranA(x, y), bx: (x - B.X) / B.u, by: (y - B.Y) / B.u, scene: LARG() || (ecran.large ? x < A.w : (y - A.Y) / A.u < 1270), cx: x, cy: y } }; let doigtId = null;
app.addEventListener('pointerdown', e => { reveille(); if (G.mode != 'jeu' || !jeu || e.target.closest('#pause,#passer')) return; if (doigtId != null && e.pointerId != doigtId) { if (jeu.bis) jeu.bis(monde(e)); return } try { app.setPointerCapture(e.pointerId) } catch { } doigtId = e.pointerId; jeu.bas && jeu.bas(monde(e), e) });
app.addEventListener('pointermove', e => { if (!jeu || G.mode != 'jeu') return; if (doigtId == null) { if (e.pointerType == 'mouse') app.style.cursor = jeu.survol && jeu.survol(monde(e)) ? 'grab' : ''; return } if (e.pointerId == doigtId) jeu.bouge && jeu.bouge(monde(e), e) });
const leve = e => { if (e.pointerId != doigtId) return; doigtId = null; if (jeu && G.mode == 'jeu') jeu.haut && jeu.haut(monde(e), e) }; app.addEventListener('pointerup', leve); app.addEventListener('pointercancel', leve); app.addEventListener('contextmenu', e => e.preventDefault());
const touche = e => /^Digit\d$/.test(e.code) ? e.code.slice(-1) : e.key; // les chiffres du haut marchent aussi sur un clavier francais
addEventListener('keydown', e => { if (!jeu || e.repeat) return; if (e.key == 'Escape') return ['jeu', 'compte'].includes(G.mode) ? pause() : G.mode == 'pause' ? reprend() : 0; if (G.mode == 'jeu' && !e.target.closest?.('button') && jeu.touche && jeu.touche(touche(e))) e.preventDefault() }); addEventListener('keyup', e => { if (jeu && G.mode == 'jeu') jeu.relache && jeu.relache(touche(e)) });
$('.choix').onclick = e => { const b = e.target.closest('button'); if (b) { reveille(); S.clic(); choisis(b.dataset.r) } };
$('#jouer').onclick = $('#rejouer').onclick = $('#recommencer').onclick = joue; $('#retour').onclick = () => menu(G.choix); $('#pause').onclick = pause; $('#reprendre').onclick = $('#rester').onclick = reprend; $('#quitter').onclick = () => montreE('sortie'); $('#partir').onclick = () => menu(G.choix); $('#passer').onclick = finAide;
document.addEventListener('visibilitychange', () => document.hidden && pause()); addEventListener('resize', () => { if (jeu) { taille(); jeu.reprend && G.mode == 'jeu' && jeu.reprend() } });
setInterval(() => { if (G.mode == 'menu') document.querySelectorAll('#menu .troupe img').forEach(i => { const p = i.dataset.p, u = src(p + (Math.random() < .4 ? '.joie' : '.calme')), n = new Image; if (i.src == u) return; n.src = u; n.decode().then(() => { if (i.dataset.p == p) i.src = u }).catch(() => 0) }) }, 1500);
// ---- boucle
// si l'appareil peine, l'image s'allege (moins de points, plus d'ombres floues) ; si cela n'aide pas, on revient a la belle image
let av = 0, moy = 17, vu = 0, avant = 0; function allege(ms) { if (ms > 400 || document.hidden || avant < 0) { vu = 0; return } moy += (ms - moy) * .04; vu += ms; if (vu < 2500) return; vu = 0; if (avant && moy > avant * .92) { ecran.q = 0; avant = -1; return taille() } if (moy > 21.5 && ecran.q < 2) { avant = moy; ecran.q++; taille() } else avant = 0 }
const boucle = n => { requestAnimationFrame(boucle); const ms = n - av, dt = Math.min(.05, ms / 1000 || 0); av = n; if (!ecran.libre || !jeu) return; if (!['pause', 'fin', 'compte'].includes(G.mode)) maj(dt); else ecran.T += dt; dessine(); if (G.mode == 'jeu') allege(ms) }; requestAnimationFrame(boucle);
