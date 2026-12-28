// Langues : le francais est la langue de base. Chaque texte affiche passe par T(), qui cherche sa traduction dans assets/langues/xx.json (fabrique par tools/langues.py).
// Dans les cles, # remplace un nombre et {} un mot. Un texte sans traduction reste en francais.
import { garde } from './commun.js';
export const LANGUES = { fr: 'Français', en: 'English', es: 'Español', tr: 'Türkçe' };
const LOC = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', tr: 'tr-TR', ar: 'ar-u-nu-latn' }, NUM = /\d+(?:[\u202f\u00a0.,]\d+)*/g, RTL = ['ar'];
export let LG = 'fr'; let D = null, C = {}, tour = 0;
if (/[?&]essai/.test(location.search)) window.__manque = new Set; // pour les essais : les textes sans traduction
export const loc = () => LOC[LG];
const isole = s => RTL.includes(LG) ? s.replace(/\+\d[\d.,\u202f]*/g, '\u2066$&\u2069') : s; // « +50 » garde son signe devant dans un texte qui se lit de droite a gauche
export function T(s, ...v) {
  s = String(s); if (!v.length) { if (!D) return s; if (C[s] != null) return C[s] }
  let r = s; if (D && /\p{L}/u.test(s)) {
    const n = s.match(NUM) || [], k = s.replace(NUM, '#').replace(/\s+/g, ' ').trim(); let d = D[k], i = 0;
    if (d == null) { const m = /^(# × )(.+)$/.exec(k); if (m && D[m[2]]) d = m[1] + D[m[2]] }
    if (d != null) r = d.replace(/#/g, () => n[i++] ?? ''); else if (!/^[x×]#$/.test(k)) window.__manque?.add(k);
  }
  r = isole(r.replace(/\{\}/g, () => v.shift() ?? '')); if (D && !arguments[1]) C[s] = r; return r;
}
// traduit les textes deja poses dans la page ; garde l'original pour pouvoir changer de langue. translate="no" : on n'y touche pas (pseudos, codes)
const vus = new WeakMap, ATT = ['aria-label', 'alt', 'title', 'placeholder'];
const passe = (vu, val, met) => { const fr = vu && vu[1] == val ? vu[0] : val, [, a, x, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(fr), t = x ? a + T(x) + b : fr; if (t != val) met(t); return [fr, t] };
export function traduis(racine = document.body) {
  if (racine.closest('[translate=no]')) return; const w = document.createTreeWalker(racine, 5, n => n.nodeType == 1 && (n.getAttribute('translate') == 'no' || /^(script|style|svg)$/i.test(n.tagName)) ? 2 : 1);
  for (let n = racine; n; n = w.nextNode()) if (n.nodeType == 3) vus.set(n, passe(vus.get(n), n.data, t => n.data = t)); else { let m; for (const a of ATT) if (n.hasAttribute(a)) { m ||= vus.get(n) || {}; m[a] = passe(m[a], n.getAttribute(a), t => n.setAttribute(a, t)) } if (m) vus.set(n, m) }
}
// au premier passage : la langue du navigateur ; une langue que l'app n'a pas donne l'anglais. Ensuite, le choix du client
export const langueVoulue = () => { const c = garde.get('mix-langue'); if (LANGUES[c]) return c; for (const l of navigator.languages?.length ? navigator.languages : [navigator.language || 'fr']) { const k = l.slice(0, 2).toLowerCase(); if (LANGUES[k]) return k } return 'en' };
export async function langue(l) {
  const moi = ++tour; let d = null; if (l != 'fr') try { const r = await fetch(`assets/langues/${l}.json`); if (!r.ok) throw Error('langue ' + l); d = await r.json(); if (RTL.includes(l)) await Promise.all(['40px Lilita', '700 16px Brico'].map(p => document.fonts.load(p, 'شاورما').catch(() => 0))) } catch (e) { console.error(e); if (moi != tour) return; l = 'fr'; d = null }
  if (moi != tour) return; D = d; C = {}; LG = l; document.documentElement.lang = l; const s = RTL.includes(l) ? 'rtl' : 'ltr'; for (const i of ['hall', 'menu', 'fin', 'arret', 'sortie', 'ticket', 'bulle', 'geste', 'passer', 'gain', 'panne', 'hors', 'toast', 'charge', 'cv']) document.getElementById(i).dir = s; return l;
}
