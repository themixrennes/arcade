// Socle commun a tous les jeux Mix Arcade : images, calculs, memoire locale.
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) }, rnd = (a, b) => a + Math.random() * (b - a), outBack = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const reglages = { vib: true, calme: false }, doux = matchMedia('(prefers-reduced-motion: reduce)');
export const vib = n => { try { reglages.vib && navigator.vibrate && navigator.vibrate(n) } catch { } }, calme = () => doux.matches || reglages.calme;
export const garde = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch { } } };
export const IM = {};
const image = u => new Promise((ok, no) => { const i = new Image; let essai = 0; i.onload = () => ok(i); i.onerror = () => { if (essai++ < 3) setTimeout(() => i.src = u + '?r' + essai, 500 * essai); else no(Error('image ' + u)) }; i.src = u });
// planches : ['cuisine', 'sam'...] ; seules : { cle: chemin }
let IX; const deja = {}, toiles = []; let temoin; export const surPeint = [];
const peint = t => { t.c.width = t.w; t.c.getContext('2d').drawImage(t.im, t.x, t.y, t.w, t.h, 0, 0, t.w, t.h) }, marque = () => { temoin ||= document.createElement('canvas'); temoin.width = temoin.height = 300; const q = temoin.getContext('2d'); q.fillRect(0, 0, 300, 300) };
let tP; export const repeint = () => { clearTimeout(tP); tP = setTimeout(() => { marque(); toiles.forEach(peint); surPeint.forEach(f => f()) }, 30) };
document.addEventListener('visibilitychange', () => { if (!document.hidden && temoin && !temoin.getContext('2d').getImageData(150, 150, 1, 1).data[3]) repeint() });
export async function images(planches, seules, avance) {
  planches = planches.filter(p => !deja[p]); seules = Object.fromEntries(Object.entries(seules).filter(([k]) => !IM[k])); const ix = IX ||= await fetch('assets/pack/index.json').then(r => r.json()); let n = 0; if (!planches.length && !Object.keys(seules).length) return avance && avance(1); const N = planches.length + Object.keys(seules).length, pas = () => avance && avance(++n / N);
  await Promise.all([...planches.map(async p => { const im = await image(`assets/pack/${p}.webp`); for (const k in ix) if (ix[k][0] == p) { const [, x, y, w, h] = ix[k], c = document.createElement('canvas'); c.height = h; const t = { c, im, x, y, w, h }; peint(t); toiles.push(t); c.addEventListener('contextrestored', repeint); IM[k] = c } if (!temoin) marque(); deja[p] = 1; pas() }), ...Object.entries(seules).map(async ([k, u]) => { IM[k] = await image(u); pas() })]);
}
// adresse utilisable dans une balise <img>
const _src = {}; export const src = k => _src[k] ||= IM[k] ? IM[k].toDataURL ? IM[k].toDataURL() : IM[k].src : '';
