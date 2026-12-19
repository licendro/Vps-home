// Panneaux NUI des modules (digicode, crochetage, distributeur, armurerie). Un seul ouvert a la fois.
(() => {
  const RES = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'cfx_atm_test';
  const post = (name, body) => fetch(`https://${RES}/${name}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(body || {})
  }).catch(() => {});
  const act = (action, data) => post('app_action', { action, data });
  const close = () => post('app_close');

  const host = document.createElement('div');
  host.id = 'apps';
  document.body.appendChild(host);
  let current = null;           // { name, onUpdate, onKey }
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- sons courts (WebAudio) ----------
  let ac;
  function beep(f = 1250, d = .07, type = 'square', g = .08) {
    try {
      ac ||= new AudioContext();
      const o = ac.createOscillator(), v = ac.createGain();
      o.type = type; o.frequency.value = f; v.gain.setValueAtTime(g, ac.currentTime);
      v.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d);
      o.connect(v).connect(ac.destination); o.start(); o.stop(ac.currentTime + d + .02);
    } catch (_) {}
  }
  const okSound = () => { beep(880, .09); setTimeout(() => beep(1320, .14), 110); };
  const badSound = () => { beep(220, .25, 'sawtooth', .1); };

  // ================= DIGICODE / COFFRE =================
  function keypad(d) {
    const worn = new Set((d.worn || '').split(''));
    let code = '', step = d.mode === 'change' ? 'new' : 'enter', first = '';
    host.innerHTML = `
      <div class="kp ${d.mode === 'change' ? 'kp-change' : ''}">
        <div class="kp-screw tl"></div><div class="kp-screw tr"></div><div class="kp-screw bl"></div><div class="kp-screw br"></div>
        <div class="kp-title">${esc(d.title)}</div>
        <div class="kp-lcd"><span id="kp-msg"></span><span id="kp-code"></span></div>
        <div class="kp-leds"><i id="led-r" class="led r on"></i><i id="led-g" class="led g"></i></div>
        <div class="kp-grid">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(k =>
          `<button class="kp-key ${worn.has(k) ? 'worn' : ''}" data-k="${k}">${k}<small>${{ '*': 'EFF.', '#': 'VALID.' }[k] || ''}</small></button>`).join('')}
        </div>
        ${d.worn ? '<div class="kp-uv">Lumière UV : traces d\'usure visibles</div>' : ''}
        <div class="kp-help"># valider · * effacer · Échap quitter</div>
      </div>`;
    const msg = host.querySelector('#kp-msg'), out = host.querySelector('#kp-code');
    const lr = host.querySelector('#led-r'), lg = host.querySelector('#led-g');
    const label = () => ({ enter: 'ENTER CODE', new: 'NEW CODE', confirm: 'CONFIRM' }[step]);
    const render = (m) => { msg.textContent = m || label(); out.textContent = '•'.repeat(code.length) + (code.length < d.max ? '_' : ''); };
    let locked = 0, lockTimer = null;
    const lock = (s) => {
      locked = s; clearInterval(lockTimer);
      lockTimer = setInterval(() => { locked--; render(`LOCKED ${locked}s`); if (locked <= 0) { clearInterval(lockTimer); code = ''; render(); } }, 1000);
      render(`LOCKED ${locked}s`);
    };
    const press = (k) => {
      const b = host.querySelector(`[data-k="${k}"]`); if (b) { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 110); }
      if (locked > 0) return badSound();
      beep();
      if (k === '*') { code = code.slice(0, -1); return render(); }
      if (k === '#') {
        if (code.length < d.min) { badSound(); return render('TOO SHORT'); }
        if (step === 'new') { first = code; code = ''; step = 'confirm'; return render(); }
        if (step === 'confirm' && code !== first) { badSound(); step = 'new'; code = ''; return render('MISMATCH'); }
        render('…'); act('submit', { code }); code = ''; return;
      }
      if (code.length < d.max) code += k;
      render();
    };
    host.querySelectorAll('.kp-key').forEach(b => b.addEventListener('mousedown', e => { e.preventDefault(); press(b.dataset.k); }));
    if (d.lockedFor > 0) lock(d.lockedFor); else render();
    return {
      onKey(e) { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Enter') press('#'); else if (e.key === 'Backspace') press('*'); },
      onUpdate(u) {
        if (u.result === 'open' || u.result === 'changed') { okSound(); lr.classList.remove('on'); lg.classList.add('on'); render(u.result === 'open' ? 'OPEN' : 'CODE SAVED'); }
        else if (u.result === 'locked') { badSound(); lock(u.seconds); }
        else { badSound(); host.querySelector('.kp').classList.add('shake'); setTimeout(() => host.querySelector('.kp')?.classList.remove('shake'), 450);
          if (d.mode === 'change') step = 'new';
          render(u.left != null ? `DENIED · ${u.left} LEFT` : 'DENIED'); setTimeout(() => render(), 1500); }
      },
    };
  }

  // ================= CROCHETAGE =================
  function crack(d) {
    let code = '';
    host.innerHTML = `
      <div class="kp crack">
        <div class="kp-title">Crochetage</div>
        <div class="kp-lcd big"><span id="ck-seq">${esc(d.seq.split('').join(' '))}</span></div>
        <div class="ck-bar"><i id="ck-fill"></i></div>
        <div class="kp-help">Mémorise la séquence puis retape-la (clavier ou clic)</div>
        <div class="kp-grid">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(k => `<button class="kp-key" data-k="${k}">${k}</button>`).join('')}</div>
      </div>`;
    const seq = host.querySelector('#ck-seq'), fill = host.querySelector('#ck-fill');
    let open = false, done = false;
    setTimeout(() => { seq.textContent = '_ '.repeat(d.seq.length).trim(); open = true;
      fill.style.transition = `width ${d.time}ms linear`; requestAnimationFrame(() => fill.style.width = '0%'); }, d.show);
    const timer = setTimeout(() => finish(), d.show + d.time);
    const finish = () => { if (done) return; done = true; clearTimeout(timer); act('submit', { code }); };
    const press = (k) => {
      if (!open || done) return;
      beep(900 + Math.random() * 500, .05, 'triangle');
      if (k === '*') code = code.slice(0, -1); else if (/\d/.test(k)) code += k;
      seq.textContent = (code + '_'.repeat(Math.max(0, d.seq.length - code.length))).split('').join(' ');
      if (code.length >= d.seq.length || k === '#') finish();
    };
    host.querySelectorAll('.kp-key').forEach(b => b.addEventListener('mousedown', e => { e.preventDefault(); press(b.dataset.k); }));
    return {
      onKey(e) { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('*'); else if (e.key === 'Enter') press('#'); },
      onUpdate(u) { (u.result === 'open' ? okSound : badSound)(); seq.textContent = u.result === 'open' ? 'OPEN' : (u.broke ? 'OUTIL CASSÉ' : 'ÉCHEC'); },
    };
  }

  // ================= DISTRIBUTEUR =================
  function vending(d) {
    let code = '', view = d;
    host.innerHTML = `
      <div class="vm">
        <div class="vm-glass"><div class="vm-shelves" id="vm-shelves"></div><div class="vm-reflect"></div></div>
        <div class="vm-side">
          <div class="vm-brand">Sprunk<br><small>ICE COLD</small></div>
          <div class="vm-lcd"><span id="vm-l1">SELECT</span><span id="vm-l2"></span></div>
          <div class="vm-pad">${['A','B','C','1','2','3','4','CLR','OK'].map(k => `<button data-k="${k}" class="${k.length > 1 ? 'fn' : ''}">${k}</button>`).join('')}</div>
          <div class="vm-coin"><i></i><span>CASH</span></div>
          <div class="vm-manage" id="vm-manage"></div>
        </div>
        <div class="vm-tray" id="vm-tray">PUSH</div>
      </div>`;
    const l1 = host.querySelector('#vm-l1'), l2 = host.querySelector('#vm-l2');
    const lcd = (a, b = '') => { l1.textContent = a; l2.textContent = b; };
    const render = () => {
      host.querySelector('#vm-shelves').innerHTML = view.products.map(p => `
        <div class="vm-item ${p.stock <= 0 ? 'out' : ''}" data-code="${p.code}">
          <div class="vm-can"><b>${esc(p.label)}</b></div>
          <div class="vm-tag"><span>${p.code}</span><em>$${p.price}</em></div>
          <div class="vm-stock">${p.stock > 0 ? p.stock + ' en stock' : 'ÉPUISÉ'}</div>
        </div>`).join('');
      host.querySelectorAll('.vm-item').forEach(el => el.addEventListener('mousedown', () => { code = el.dataset.code; show(); }));
      host.querySelector('#vm-manage').innerHTML = view.canManage ? `
        <div class="vm-cash">Caisse : <b>$${view.cash ?? 0}</b></div>
        <button id="vm-restock">Recharger le stock</button><button id="vm-collect">Vider la caisse</button>` : '';
      if (view.canManage) {
        host.querySelector('#vm-restock').onclick = () => { lcd('SERVICE', '…'); act('restock'); };
        host.querySelector('#vm-collect').onclick = () => { lcd('SERVICE', '…'); act('collect'); };
      }
    };
    const show = () => {
      const p = view.products.find(x => x.code === code);
      if (p) lcd(`${p.code}  $${p.price}`, p.stock > 0 ? p.label.toUpperCase() : 'OUT OF STOCK');
      else lcd(code || 'SELECT', `ARGENT $${view.money ?? 0}`);
    };
    const press = (k) => {
      beep(1500, .04);
      if (k === 'CLR') code = '';
      else if (k === 'OK') { if (code) { lcd('VENDING…'); act('buy', { code }); } return; }
      else if (/[A-C]/.test(k)) code = k;
      else if (code.length === 1) code += k;
      show();
    };
    host.querySelectorAll('.vm-pad button').forEach(b => b.addEventListener('mousedown', e => { e.preventDefault(); press(b.dataset.k); }));
    render(); show();
    return {
      onKey(e) { const k = e.key.toUpperCase(); if (/^[A-C1-4]$/.test(k)) press(k); else if (e.key === 'Enter') press('OK'); else if (e.key === 'Backspace') press('CLR'); },
      onUpdate(u) {
        if (!u) return;
        if (u.error) { badSound(); lcd(u.error); return; }
        view = u; render();
        if (u.bought) {
          okSound(); lcd('ENJOY!', u.bought.toUpperCase());
          const t = host.querySelector('#vm-tray'); t.classList.remove('drop'); void t.offsetWidth; t.classList.add('drop');
          code = '';
        } else if (u.info) lcd('SERVICE', u.info.toUpperCase());
      },
    };
  }

  // ================= ARMURERIE =================
  function armory(d) {
    let view = d, scan = null, err = '';
    const render = () => {
      host.innerHTML = `
        <div class="ar">
          <div class="ar-head"><span>${esc(view.label)}</span><span class="ar-lock">● DÉVERROUILLÉ</span></div>
          <div class="ar-rack">${view.slots.map(s => s.weapon ? `
            <div class="ar-slot full">
              <div class="ar-n">${s.slot}</div><div class="ar-gun"></div>
              <b>${esc(s.label)}</b><code>${esc(s.serial)}</code><small>${s.ammo || 0} munitions</small>
              <button data-w="${s.slot}">Prendre</button>
            </div>` : `
            <div class="ar-slot">
              <div class="ar-n">${s.slot}</div><div class="ar-empty">LIBRE</div>
              <button data-d="${s.slot}">Déposer l'arme en main</button>
            </div>`).join('')}</div>
          <div class="ar-bottom">
            <div class="ar-lcd">${err ? `<p class="err">${esc(err)}</p>` : ''}${(view.log || []).map(l =>
              `<p><span>${esc(l.at)}</span> ${l.action === 'depot' ? '▲' : '▼'} ${esc(l.label)} <code>${esc(l.serial || 'LIMÉ')}</code> — ${esc(l.name)}</p>`).join('') || '<p>Aucun mouvement</p>'}</div>
            <div class="ar-bench">
              <div class="ar-bench-t">Banc de vérification</div>
              <button id="ar-scan">Scanner l'arme en main</button>
              <div class="ar-scan">${scan ? scanHtml(scan) : 'En attente…'}</div>
            </div>
          </div>
        </div>`;
      host.querySelectorAll('[data-w]').forEach(b => b.onclick = () => act('withdraw', { slot: +b.dataset.w }));
      host.querySelectorAll('[data-d]').forEach(b => b.onclick = () => act('deposit', { slot: +b.dataset.d }));
      host.querySelector('#ar-scan').onclick = () => { scan = { status: 'busy' }; render(); act('scan'); };
    };
    const scanHtml = (s) => ({
      busy: '<span class="busy">Analyse…</span>',
      none: '<span class="bad">Aucune arme en main</span>',
      filed: `<b>${esc(s.label)}</b><span class="bad">NUMÉRO LIMÉ</span>`,
      unknown: `<b>${esc(s.label)}</b><code>${esc(s.serial)}</code><span class="warn">NON DÉCLARÉE</span>`,
      declared: `<b>${esc(s.label)}</b><code>${esc(s.serial)}</code><span class="ok">DÉCLARÉE</span>${s.last ? `<small>dernier mouvement ${esc(s.last.at)} · ${esc(s.last.name)}</small>` : ''}`,
    }[s.status] || '');
    render();
    return {
      onKey() {},
      onUpdate(u) {
        if (!u) return;
        if (u.scan !== undefined) { scan = u.scan || { status: 'none' }; beep(1600, .05); return render(); }
        err = u.error || ''; if (u.error) badSound(); else okSound();
        view = u; render();
      },
    };
  }

  const root = document.getElementById('root');
  const setRoot = (v) => { if (root) root.style.visibility = v ? '' : 'hidden'; };
  const APPS = { keypad, crack, vending, armory };

  window.addEventListener('message', e => {
    const m = e.data || {};
    if (!m.app) return;
    if (m.action === 'open') { current = APPS[m.app](m.data || {}); host.className = 'open app-' + m.app; setRoot(false); }
    else if (m.action === 'update' && current) current.onUpdate(m.data);
    else if (m.action === 'close') { current = null; host.className = ''; host.innerHTML = ''; setRoot(true); }
  });
  window.addEventListener('keydown', e => {
    if (!current) return;
    if (e.key === 'Escape') return close();
    if (!e.repeat) current.onKey(e);
  });
})();
