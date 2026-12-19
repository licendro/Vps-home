// Vue de l'ecran (DUI). L'etat fait autorite cote Lua (client/main.lua) ; cette page ne fait qu'afficher.
(() => {
  const screen = document.getElementById('screen');
  const dots = document.getElementById('dots');
  const MAMAN = 'salut clement c est maman';

  // ---------- sons : fichiers .ogg, avec synthese WebAudio en secours ----------
  let actx = null;
  const ac = () => (actx ||= new (window.AudioContext || window.webkitAudioContext)());
  function tone(freq, dur, type = 'sine', gain = .25, when = 0) {
    const c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  const synth = {
    beep: () => tone(1046, .09, 'square', .12),
    card_in: () => { for (let i = 0; i < 8; i++) tone(110 + i * 8, .14, 'sawtooth', .05, i * .1); },
    card_out: () => { for (let i = 0; i < 8; i++) tone(170 - i * 8, .14, 'sawtooth', .05, i * .1); },
    error: () => { tone(420, .18, 'square', .14); tone(300, .3, 'square', .14, .2); },
    surprise: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, .22, 'triangle', .2, i * .13)),
  };
  function play(name) {
    const el = document.getElementById('snd-' + name);
    if (el && el.readyState >= 2) {
      try { el.currentTime = 0; const p = el.play(); if (p) p.catch(() => synth[name] && synth[name]()); return; } catch (_) {}
    }
    synth[name] && synth[name]();
  }

  // ---------- helpers ----------
  const STATES = ['welcome', 'card', 'pin', 'checking', 'wrong', 'locked', 'eject', 'surprise', 'takecard'];
  function show(state) {
    STATES.forEach(s => screen.classList.remove('state-' + s));
    screen.classList.add('state-' + state);
    document.body.className = 'state-' + state;
  }
  function labels(map) {
    document.querySelectorAll('[data-slot]').forEach(el => { el.textContent = map[el.dataset.slot] || ''; });
  }
  function renderDots(len, max, pop) {
    dots.innerHTML = '';
    for (let i = 0; i < max; i++) {
      const d = document.createElement('div');
      d.className = 'dot' + (i < len ? ' on' : '') + (pop && i === len - 1 ? ' pop' : '');
      dots.appendChild(d);
    }
  }
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  // horloge
  const clock = document.getElementById('clock');
  const tick = () => { const d = new Date(); clock.textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 10000);

  // ---------- surprise ----------
  let rainTimer = null;
  function startRain() {
    const rain = document.getElementById('rain');
    const emo = ['❤️', '💖', '🎉', '✨', '⭐', '🎊', '😘', '💐'];
    const col = ['#fff', '#facc15', '#22c55e', '#38bdf8', '#f43f5e'];
    rain.innerHTML = '';
    clearInterval(rainTimer);
    rainTimer = setInterval(() => {
      const d = document.createElement('div');
      if (Math.random() < .6) { d.className = 'drop'; d.textContent = emo[Math.random() * emo.length | 0]; }
      else { d.className = 'drop conf'; d.style.background = col[Math.random() * col.length | 0]; }
      d.style.left = (Math.random() * 1000) + 'px';
      d.style.animationDuration = (1.8 + Math.random() * 2) + 's';
      d.style.setProperty('--r', ((Math.random() - .5) * 1440) + 'deg');
      rain.appendChild(d);
      setTimeout(() => d.remove(), 4200);
    }, 70);
  }
  function stopRain() { clearInterval(rainTimer); rainTimer = null; const r = document.getElementById('rain'); if (r) r.innerHTML = ''; }

  function surprise() {
    screen.classList.add('glitching');
    setTimeout(() => screen.classList.remove('glitching'), 340);
    setTimeout(() => {
      show('surprise');
      labels({});
      const h = document.getElementById('maman');
      h.innerHTML = '';
      [...MAMAN].forEach((ch, i) => {
        const s = document.createElement('span');
        s.textContent = ch === ' ' ? '\u00a0' : ch;
        s.style.animationDelay = `${i * 0.045}s, ${0.8 + i * 0.06}s`;
        h.appendChild(s);
      });
      startRain();
      play('surprise');
    }, 300);
  }

  // ---------- actions envoyees par Lua (SendDuiMessage) ----------
  const actions = {
    welcome() { stopRain(); show('welcome'); labels({}); },
    card_inserting() { play('card_in'); show('card'); labels({});
      document.getElementById('cardTitle').textContent = 'Reading your card…';
      document.getElementById('cardSub').textContent = 'Please wait'; },
    card_accepted() { play('beep'); document.getElementById('cardTitle').textContent = 'Card accepted';
      document.getElementById('cardSub').textContent = '✔'; },
    pin(d) { show('pin'); labels({ R4: 'Cancel ›' }); renderDots(d.length || 0, d.max || 4); },
    pin_update(d) { play('beep'); renderDots(d.length, d.max, true); },
    pin_full() { play('error'); shake(dots); },
    pin_short() { play('error'); shake(dots); },
    checking() { play('beep'); show('checking'); labels({}); },
    wrong_pin(d) { play('error'); show('wrong'); shake(screen);
      document.getElementById('attempts').textContent = d.attemptsLeft != null ? `${d.attemptsLeft} attempt(s) remaining` : ''; },
    locked() { play('error'); show('locked'); shake(screen); },
    surprise,
    take_card() { show('takecard'); play('beep'); },
    ejecting(d) { stopRain(); if (d.sound !== false) play('card_out'); show('eject'); labels({}); },
    beep() { play('beep'); },
  };

  window.addEventListener('message', e => {
    let msg = e.data;
    if (typeof msg === 'string') { try { msg = JSON.parse(msg); } catch (_) { return; } }
    if (!msg || !actions[msg.action]) return;
    actions[msg.action](msg.data || {});
  });

  // apercu hors jeu : index.html#surprise, #pin, #wrong ...
  const preview = location.hash.slice(1);
  if (preview === 'surprise') surprise();
  else if (preview === 'pin') { actions.pin({ length: 2, max: 4 }); }
  else if (preview === 'wrong') actions.wrong_pin({ attemptsLeft: 2 });
  else if (preview === 'takecard') { surprise(); setTimeout(actions.take_card, 400); }
  else actions.welcome();
})();
