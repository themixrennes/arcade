// Points, serie, badges : gardes dans le telephone. Points de demonstration, sans valeur : le vrai calcul se fera sur le serveur (voir docs/SERVEUR.md).
import { garde } from './commun.js';
export const RESTO = { nom: 'The Mix', rue: '28 rue Saint-Hélier', ville: '35000 Rennes', tel: '02 99 59 48 51', lat: 48.1072003, lon: -1.6716108, rayon: 60, commande: 'https://commande-en-ligne.laddition.com/commande-en-ligne/the-mix', site: 'https://themixrennes.fr/' };
export const HEURES = [['Lundi', '11h30 – 14h45'], ['Mardi au vendredi', '11h30 – 14h45 et 18h – 22h45'], ['Samedi et dimanche', '11h30 – 22h45']];
const PLAGES = { 0: [[690, 1365]], 1: [[690, 885]], 6: [[690, 1365]] }, SEM = [[690, 885], [1080, 1365]];
export const ouvert = (d = new Date) => { const m = d.getHours() * 60 + d.getMinutes(); return (PLAGES[d.getDay()] || SEM).some(([a, b]) => m >= a && m <= b) };
export const BAREME = { partie: 10, libre: 30, surPlace: 5, session: 200, minutes: 30 };
export const CADEAUX = [['boisson', 'Boisson 33 cl', 600, 'c-boisson', '2,50 €'], ['frites', 'Frites', 800, 'c-frites', '3,20 €'], ['falafels', '4 falafels', 1500, 'c-falafels', '5,90 €'], ['shawarma', 'Shawarma poulet', 2000, 'c-shawarma', '7,90 €'], ['formule', 'Formule Sandwich', 3000, 'formule', '11,90 €']];
const avant = n => { const d = new Date; d.setDate(d.getDate() - n); return d };
export const jour = (d = new Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const sauve = () => garde.set('mix-etat', JSON.stringify(E));
export const efface = () => { E = vide(); try { for (const k of Object.keys(localStorage)) if (k.startsWith('mix-')) localStorage.removeItem(k) } catch { } sauve() };
export const ilya = n => jour(avant(n)), serieVue = () => [jour(), ilya(1)].includes(E.dernier) ? E.serie : 0; // la serie tombe des qu'un jour est saute
export const resteBoost = () => Math.max(0, E.place + BAREME.minutes * 60e3 - Date.now());
export const activeBoost = () => { E.place = Date.now(); E.placeJour = jour(); E.gagnePlace = 0; sauve() };
export const distance = (la, lo) => { const r = Math.PI / 180, a = (la - RESTO.lat) * r, b = (lo - RESTO.lon) * r * Math.cos(RESTO.lat * r); return Math.hypot(a, b) * 6371e3 };
export const NOMS = { roule: 'Roule ton Shawarma', rush: 'Rush du service', sauce: 'Sauce Boss', broche: 'Broche infernale', flash: 'Commande Flash', emballe: 'Emballé, c’est pesé !', rider: 'Mix Rider' };
export const BADGES = [
  ['premier', 'Première partie', 'Finis une partie', p => 1], ['trois', 'Trois étoiles', 'Décroche 3 étoiles', p => p.etoiles >= 3], ['combo', 'En feu', 'Atteins un combo x5', p => p.combo >= 5], ['service', 'Gros service', 'Sers 8 clients dans une partie', p => p.servis >= 8 && p.jeu != 'rider'],
  ['tour', 'Tour de carte', 'Joue aux 7 jeux', () => Object.keys(E.stats).length >= 7], ['serie', 'Habitué', 'Joue 3 jours de suite', () => E.serie >= 3], ['record', 'Toujours plus', 'Bats ton record', p => p.neuf && E.stats[p.jeu].n > 1], ['maitre', 'Maître du Mix', '3 étoiles dans 5 jeux', () => Object.values(E.stats).filter(s => s.e >= 3).length >= 5]];
export const AVATARS = ['chef', 'lea', 'samp', 'voile', 'livreur', 'gamin', 'papi', 'mamie'];
const vide = () => ({ v: 1, pts: 0, jour: '', gagneLibre: 0, place: 0, placeJour: '', gagnePlace: 0, serie: 0, dernier: '', jours: [], parties: [], stats: {}, badges: {}, pseudo: 'Joueur', avatar: 'chef', roue: '', double: 0, son: 1, vib: 1, doux: 0, coupes: [], vus: 0, scans: 0, table: '' });
export function propre(o) { // une sauvegarde abimee ou bricolee ne doit jamais bloquer l'app : on ne garde que ce qui a la bonne forme
  const v = vide(), n = (x, max = 1e9) => Number.isFinite(+x) ? Math.min(max, Math.max(0, Math.floor(+x))) : 0, j = x => /^\d{4}-\d\d-\d\d$/.test(x) ? x : '', L = x => Array.isArray(x) ? x : [], O = x => x && typeof x == 'object' ? x : {}; o = O(o);
  for (const k of ['pts', 'gagneLibre', 'place', 'gagnePlace', 'serie', 'vus', 'scans']) v[k] = n(o[k], k == 'place' ? Date.now() : 1e9); for (const k of ['jour', 'placeJour', 'dernier', 'roue']) v[k] = j(o[k]); for (const k of ['son', 'vib', 'doux', 'double']) if (k in o) v[k] = o[k] ? 1 : 0;
  v.jours = L(o.jours).filter(j).slice(-30); v.coupes = L(o.coupes).filter(x => NOMS[x]); v.parties = L(o.parties).filter(q => q && NOMS[q.j]).slice(0, 60).map(q => ({ j: q.j, s: n(q.s), e: n(q.e, 3), p: n(q.p), d: n(q.d, 9e12) })); const S = O(o.stats), B = O(o.badges); for (const id in NOMS) if (S[id]) v.stats[id] = { n: n(S[id].n), r: n(S[id].r), e: n(S[id].e, 3), x: n(S[id].x, 9) }; for (const [id] of BADGES) if (B[id]) v.badges[id] = j(B[id]) || jour();
  v.pseudo = String(o.pseudo || 'Joueur').trim().slice(0, 14) || 'Joueur'; v.avatar = AVATARS.includes(o.avatar) ? o.avatar : 'chef'; v.table = String(o.table || '').replace(/\D/g, '').slice(0, 3); return v;
}
export let E = vide(); try { E = propre(JSON.parse(garde.get('mix-etat') || '{}')) } catch { }
export function finPartie(p) { // renvoie le detail des points gagnes
  const j = jour(), hier = ilya(1); if (E.jour != j) { E.jour = j; E.gagneLibre = 0 } if (E.dernier != j) { E.serie = E.dernier == hier ? E.serie + 1 : 1; E.dernier = j; E.jours = [...E.jours, j].slice(-30) }
  const s = E.stats[p.jeu] ||= { n: 0, r: 0, e: 0, x: 1 }; s.n++; s.r = Math.max(s.r, p.score); s.e = Math.max(s.e, p.etoiles); s.x = Math.max(s.x, p.combo);
  let g = 0, raison = ''; const place = resteBoost() > 0, L = [];
  if (!p.score) { raison = 'Marque au moins un point pour gagner'; L.push(['Partie sans score', '0']) }
  else {
    let b = BAREME.partie * (place ? BAREME.surPlace : 1); const max = Math.max(0, place ? BAREME.session - E.gagnePlace : BAREME.libre - E.gagneLibre); L.push(['Partie terminée', '+' + BAREME.partie]); if (place) L.push(['Sur place', 'x' + BAREME.surPlace]);
    if (E.double && max > b) { b *= 2; E.double = 0; L.push(['Bonus de la roue', 'x2']) } g = Math.min(b, max); if (place) E.gagnePlace += g; else E.gagneLibre += g; // le bonus attend s'il ne sert a rien
    if (g < b) { raison = place ? 'Plafond de la visite atteint' : 'Plafond du jour atteint'; L.push([`Plafond : ${place ? BAREME.session + ' par visite' : BAREME.libre + ' par jour'}`, '']) }
  }
  E.pts += g; E.parties = [{ j: p.jeu, s: p.score, e: p.etoiles, p: g, d: Date.now() }, ...E.parties].slice(0, 60); const neufs = BADGES.filter(([id, , , f]) => !E.badges[id] && p.score && f(p)); for (const [id] of neufs) E.badges[id] = j; sauve(); return { gagne: g, raison, lignes: L, badges: neufs, place };
}
