// Tous les sons sont synthétisés : aucun fichier audio à télécharger ni droit d'auteur.
const Sons = (() => {
  let ctx, sortie, bruitBuf, actifs = 0;
  const dernier = {};

  function init() {
    ctx = new AudioContext();
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = -14; c.ratio.value = 8;
    c.connect(ctx.destination);
    sortie = c;
    bruitBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = bruitBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // Enveloppe : attaque rapide puis extinction exponentielle
  function env(S, t, a, d, v) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
    g.connect(S.out);
    return g;
  }
  function note(S, type, f0, f1, d, v, o = {}) {
    const t = ctx.currentTime + (o.quand || 0), n = ctx.createOscillator(), g = env(S, t, o.a || .005, d, v);
    n.type = type;
    n.frequency.setValueAtTime(f0 * S.ton, t);
    n.frequency.exponentialRampToValueAtTime(Math.max(1, f1 * S.ton), t + d);
    if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(n.frequency); l.start(t); l.stop(t + d + .1); }
    let x = n;
    if (o.filtre) { const f = ctx.createBiquadFilter(); f.type = o.filtre[0]; f.frequency.setValueAtTime(o.filtre[1], t); if (o.filtre[3]) f.frequency.exponentialRampToValueAtTime(o.filtre[3], t + d); f.Q.value = o.filtre[2] || 1; x.connect(f); x = f; }
    if (o.sature) { const w = ctx.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * o.sature); w.curve = c; x.connect(w); x = w; }
    x.connect(g);
    n.start(t); n.stop(t + d + (o.a || 0) + .1);
  }
  function bruit(S, type, f0, f1, d, v, o = {}) {
    const t = ctx.currentTime + (o.quand || 0), n = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    n.buffer = bruitBuf; n.loop = true;
    f.type = type; f.Q.value = o.q || .8;
    f.frequency.setValueAtTime(f0 * S.ton, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * S.ton), t + d);
    n.connect(f).connect(env(S, t, o.a || .004, d, v));
    n.start(t, Math.random()); n.stop(t + d + (o.a || 0) + .1);
  }

  const L = {
    tir: S => { bruit(S, 'lowpass', 5000, 400, .16, .7); note(S, 'square', 180, 50, .08, .3); },
    canon: S => { bruit(S, 'lowpass', 2500, 80, .9, 1); note(S, 'sine', 120, 28, .7, 1); },
    mortier: S => { note(S, 'sine', 240, 50, .3, .9); bruit(S, 'lowpass', 1200, 150, .35, .5); },
    roquette: S => { bruit(S, 'bandpass', 700, 2600, .7, .6, { a: .04 }); },
    rail: S => { note(S, 'sawtooth', 2400, 60, .5, .5, { filtre: ['lowpass', 6000, 1] }); bruit(S, 'highpass', 3000, 600, .6, .5); note(S, 'sine', 90, 25, .9, .9); },
    charge: S => { note(S, 'sawtooth', 60, 900, 3.9, .22, { a: .5, filtre: ['lowpass', 300, 6, 5000] }); note(S, 'sine', 120, 1800, 3.9, .16, { a: .8 }); },
    meche: S => { for (let i = 0; i < 30; i++) bruit(S, 'highpass', 4000, 7000, .09, .14 + Math.random() * .1, { quand: i * .1 }); },
    vapeur: S => bruit(S, 'highpass', 2200, 5200, 1.2, .5, { a: .05 }),
    manivelle: S => { for (let i = 0; i < 3; i++) note(S, 'square', 900, 500, .025, .1, { quand: i * .09 }); },
    ressort: S => note(S, 'triangle', 220, 90, .7, .6, { vib: [22, 60] }),
    chute: S => note(S, 'sine', 1700, 320, 1.5, .25, { a: .08 }),
    enclume: S => { [523, 1187, 1893, 2711].forEach((f, i) => note(S, 'sine', f, f * .995, 1.6 - i * .3, .35 / (i + 1))); bruit(S, 'lowpass', 900, 70, .5, .9); },
    clic: S => note(S, 'square', 1300, 700, .035, .25),
    deploie: S => { for (let i = 0; i < 6; i++) { note(S, 'square', 700 + i * 90, 300, .04, .2, { quand: i * .17 }); bruit(S, 'bandpass', 1800, 900, .1, .25, { quand: i * .17 }); } },
    glace: S => { bruit(S, 'highpass', 5000, 8000, .22, .22, { a: .03 }); note(S, 'sine', 2600 + Math.random() * 1200, 3600, .12, .06); },
    lave: S => { for (let i = 0; i < 6; i++) note(S, 'sine', 70 + Math.random() * 60, 150, .16, .5, { quand: i * .13 }); bruit(S, 'lowpass', 500, 180, .9, .4); },
    vent: S => bruit(S, 'bandpass', 260, 620, 2.2, .7, { a: .7, q: 2.5 }),
    eau: S => bruit(S, 'bandpass', 1400, 900, .24, .28, { a: .05, q: .6 }),
    acide: S => { bruit(S, 'highpass', 3200, 5600, .25, .2); note(S, 'sine', 300 + Math.random() * 300, 700, .1, .15); },
    seisme: S => { note(S, 'sine', 62, 22, 1.8, 1); bruit(S, 'lowpass', 420, 60, 1.6, .9); },
    foudre: S => { bruit(S, 'highpass', 1800, 300, .25, 1); bruit(S, 'lowpass', 900, 50, 2.6, .9, { quand: .05 }); },
    corde: S => note(S, 'sawtooth', 90, 210, .55, .12, { a: .2, filtre: ['lowpass', 900, 3] }),
    fleche: S => bruit(S, 'bandpass', 3200, 900, .25, .5, { q: 3 }),
    cot: S => { for (const [q, d] of [[0, .07], [.13, .07], [.27, .28]]) note(S, 'sawtooth', 620, d > .1 ? 980 : 520, d, .35, { quand: q, filtre: ['bandpass', 1500, 4] }); },
    bouchon: S => { note(S, 'sine', 260, 760, .09, .8); bruit(S, 'lowpass', 1500, 300, .15, .4); },
    splash: S => { bruit(S, 'lowpass', 2600, 300, .4, .9); note(S, 'sine', 180, 60, .2, .5); },
    tronco: S => { note(S, 'sawtooth', 95, 118, .42, .3, { vib: [38, 22], sature: 4, filtre: ['lowpass', 2600, 1] }); bruit(S, 'bandpass', 2400, 2900, .4, .16); },
    fete: S => { bruit(S, 'highpass', 1500, 4000, .25, .6); [523, 659, 784, 1047].forEach((f, i) => note(S, 'square', f, f, .22, .13, { quand: .08 + i * .09 })); },
    meuh: S => { note(S, 'sawtooth', 125, 92, 1.5, .6, { a: .22, vib: [5, 4], filtre: ['bandpass', 420, 2.4, 260] }); note(S, 'sawtooth', 250, 184, 1.4, .22, { a: .25, filtre: ['lowpass', 900, 1] }); },
    bourdon: S => { for (const f of [212, 231, 252]) note(S, 'sawtooth', f, f * 1.08, .62, .12, { a: .08, vib: [17, 16], filtre: ['lowpass', 1500, 1] }); },
    piano: S => [130.8, 138.6, 185, 196, 277.2, 293.7, 415.3, 440, 622.3].forEach((f, i) => { note(S, 'triangle', f, f * .998, 2.6, .24, { quand: i * .008 }); note(S, 'sine', f * 2.01, f * 2, 1.2, .08, { quand: i * .008 }); }),
    bulle: S => { for (let i = 0; i < 4; i++) note(S, 'sine', 420 + i * 160, 900 + i * 200, .11, .3, { quand: i * .07 }); },
    pop: S => { note(S, 'sine', 900, 160, .07, .8); bruit(S, 'highpass', 2000, 800, .05, .6); },
    baguette: S => { note(S, 'triangle', 330, 150, .06, .5); bruit(S, 'bandpass', 1900, 1100, .07, .4); },
    klaxon: S => { for (const [q, f] of [[0, 370], [.24, 294]]) { note(S, 'sawtooth', f, f * .92, .2, .5, { quand: q, filtre: ['bandpass', 1100, 1.6] }); note(S, 'square', f * 1.01, f * .93, .2, .2, { quand: q }); } },
    choc: S => { note(S, 'sine', 170, 38, .35, 1); bruit(S, 'lowpass', 3000, 200, .2, .8); },
    reacteur: S => { bruit(S, 'bandpass', 400, 1900, .8, .8, { a: .12 }); note(S, 'sawtooth', 70, 160, .8, .25, { a: .1, filtre: ['lowpass', 700, 1] }); },
    fouet: S => { bruit(S, 'bandpass', 900, 5200, .2, .4, { a: .14 }); bruit(S, 'highpass', 2600, 1200, .09, 1, { quand: .24 }); note(S, 'sawtooth', 110, 90, .45, .22, { quand: .26, vib: [60, 70] }); },
    guitare: S => { for (const k of [1, 1.5, 2]) note(S, 'sawtooth', 82.4 * k, 82 * k, .62, .22, { sature: 14, filtre: ['lowpass', 3400, 1] }); },
    grappin: S => { bruit(S, 'bandpass', 2600, 900, .3, .6); note(S, 'square', 420, 900, .6, .07, { vib: [30, 60] }); },
    colle: S => { note(S, 'sine', 240, 70, .3, .7); bruit(S, 'lowpass', 700, 200, .3, .5); },
    disque: S => { note(S, 'triangle', 1700, 2500, .4, .3); bruit(S, 'bandpass', 3400, 5000, .3, .3, { q: 4 }); },
    ricochet: S => { note(S, 'sine', 3100, 1300, .32, .35); note(S, 'triangle', 4700, 2500, .2, .15); },
    drone: S => note(S, 'sawtooth', 310, 380, .55, .13, { a: .08, vib: [44, 26], filtre: ['lowpass', 1800, 1] }),
    ballon: S => note(S, 'sawtooth', 520, 1150, .5, .2, { vib: [31, 70], filtre: ['bandpass', 1800, 5] }),
    echange: S => { note(S, 'sine', 260, 1500, .28, .4); note(S, 'sine', 1500, 260, .3, .4, { quand: .22 }); },
    recharge: S => { note(S, 'square', 520, 260, .05, .2); note(S, 'square', 760, 420, .05, .2, { quand: .3 }); },
    parapluie: S => { bruit(S, 'lowpass', 900, 260, .22, .8); note(S, 'square', 880, 500, .03, .18); },
  };

  return {
    liste: L,
    jouer(nom, vol = .7, ton = 1) {
      if (!L[nom]) return;
      if (!ctx) init();
      if (ctx.state === 'suspended') ctx.resume();
      const t = performance.now();
      if (t - (dernier[nom] || 0) < 45 || actifs > 28) return;   // évite l'empilement des tirs rapides
      dernier[nom] = t;
      const out = ctx.createGain();
      out.gain.value = Math.min(1, vol) * .8;
      out.connect(sortie);
      actifs++;
      setTimeout(() => { actifs--; out.disconnect(); }, 4600);
      L[nom]({ out, ton });
    },
  };
})();
