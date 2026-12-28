// hors ligne : la page et les ecrans sont gardes d'avance, chaque jeu l'est des qu'on l'ouvre
const V = 'mix-b9424b8149', BASE = ["./", "css/app.css", "css/jeu.css", "assets/jeu/meta.json", "assets/perso2/meta.json", "assets/hall/facade.webp", "assets/tex/logo-mix-light.webp", "js/app.js", "js/commun.js", "js/etat.js", "js/langue.js", "js/moteur.js", "js/qr.js", "js/recettes.js", "js/sons.js", "js/jeux/broche.js", "js/jeux/emballe.js", "js/jeux/flash.js", "js/jeux/rider.js", "js/jeux/roule.js", "js/jeux/rush.js", "js/jeux/sauce.js", "assets/pack/hall.webp", "assets/pack/index.json", "assets/fonts/bricolage-latin-ext.woff2", "assets/fonts/bricolage-latin.woff2", "assets/fonts/lilita.woff2", "assets/langues/en.json", "assets/langues/es.json", "assets/langues/tr.json"];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mix-') && n != V).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method != 'GET' || u.origin != location.origin) return;
  if (q.mode == 'navigate') return e.respondWith(fetch(q).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put('./', c)) } return r }).catch(() => caches.match('./')));
  e.respondWith(caches.open(V).then(c => c.match(q, { ignoreSearch: true }).then(r => r || fetch(q).then(n => { if (n.ok) c.put(q, n.clone()); return n }))));
});
