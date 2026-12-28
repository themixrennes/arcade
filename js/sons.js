// Petits sons fabriques dans le navigateur (aucun fichier, aucun service).
let c, m, muet = false;
export const reveille = () => { if (!c) { try { c = new (window.AudioContext || window.webkitAudioContext)(); m = c.createGain(); m.gain.value = .5; m.connect(c.destination) } catch { } } if (c && c.state != 'running' && c.resume) c.resume().catch(() => 0) };
export const couper = v => { muet = v; if (m) m.gain.value = v ? 0 : .5 };
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) };
const note = (f, d = .15, type = 'sine', v = .3, dt = 0, f2) => { if (!c || muet) return; const t = c.currentTime + dt, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, .008, d, v); o.connect(g).connect(m); o.start(t); o.stop(t + d + .05) };
let nb; const bruit = (d = .12, f = 1200, q = 1, v = .3, dt = 0, f2, type = 'bandpass') => { if (!c || muet) return; if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 } const t = c.currentTime + dt, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, .006, d, v); s.connect(b).connect(g).connect(m); s.start(t, Math.random()); s.stop(t + d + .05) };
const G = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
export const S = {
  prend: () => { note(420, .07, 'triangle', .22, 0, 620) }, vole: () => bruit(.2, 700, .8, .12, 0, 2200),
  pain: () => { note(120, .16, 'sine', .5, 0, 70); bruit(.12, 380, .7, .3) },
  pose: (i = 0, mou) => { note(mou ? 190 : 240 + i * 14, .06, 'sine', .22, 0, 120); bruit(.05, mou ? 700 : 1900, 1, .13) },
  croque: () => { bruit(.05, 3200, 1.2, .2); bruit(.05, 2600, 1.2, .16, .06) },
  bon: n => note(G[Math.min(n, 8)], .2, 'triangle', .24), non: () => { note(210, .13, 'square', .09); note(160, .2, 'square', .09, .1) },
  sauce: () => bruit(.12, 420 + Math.random() * 160, 3, .16), parfait: () => { [659, 880, 1175].forEach((f, i) => note(f, .22, 'triangle', .22, i * .06)) },
  roule: p => { bruit(.1, 500 + p * 900, .9, .22); note(200 + p * 260, .07, 'sine', .14) }, ferme: () => { note(150, .2, 'sine', .5, 0, 80); bruit(.12, 500, .8, .25) },
  saut: () => { note(300, .32, 'sine', .22, 0, 900); bruit(.4, 600, .7, .14, 0, 2600) },
  fini: () => { [523, 659, 784, 1047].forEach((f, i) => { note(f, .34, 'triangle', .24, i * .075); note(f * 2, .3, 'sine', .08, i * .075) }) },
  piece: i => { note(1320 + i * 60, .09, 'square', .05, i * .06); note(1980 + i * 60, .16, 'square', .045, i * .06 + .05) },
  tic: () => note(980, .05, 'square', .06), clic: () => note(520, .06, 'triangle', .2, 0, 700),
  fin: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, .42, 'triangle', .24, i * .1)) },
};
