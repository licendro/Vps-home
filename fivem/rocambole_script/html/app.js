const $ = i => document.getElementById(i);
const envoyer = (nom, d = {}) => fetch(`https://${window.GetParentResourceName ? GetParentResourceName() : 'rocambole_script'}/${nom}`, { method: 'POST', body: JSON.stringify(d) }).catch(() => {});
let armes = [], actuelle = null, cat = 'Toutes', ajustement = null, minuterie;

const actions = {
  son: d => Sons.jouer(d.nom, d.vol, d.ton),
  hud(d) {
    $('hud').hidden = !!d.off;
    if (d.off) return;
    $('h-nom').textContent = d.nom;
    const m = $('h-mun');
    m.textContent = d.infini || d.mun == null ? '' : d.recharge > 0 ? '…' : d.mun;
    if (d.mun != null && !d.infini) { const s = document.createElement('small'); s.textContent = ` / ${d.max}`; m.append(s); }
    // une seule barre : ce qui compte à l'instant
    const v = d.recharge > 0 ? d.recharge : d.charge > 0 ? d.charge : d.jauge ? d.valeur / 100 : null;
    const b = $('h-barre');
    b.hidden = v == null;
    b.classList.toggle('chaud', d.recharge <= 0 && d.jauge === 'chaleur' && (d.bloque || d.valeur > 75));
    b.firstElementChild.style.width = `${Math.round((v || 0) * 100)}%`;
    $('h-aide').textContent = d.recharge > 0 ? 'Rechargement' : d.aide;
    $('h-touches').textContent = (d.special ? `${d.touches.special} : ${d.special} · ` : '') + `${d.touches.ranger} : ranger`;
  },
  message(d) {
    $('message').textContent = d.txt;
    $('message').classList.add('on');
    clearTimeout(minuterie);
    minuterie = setTimeout(() => $('message').classList.remove('on'), 2600);
  },
  ecran(d) {
    const e = $('ecran');
    e.querySelectorAll('.' + d.nom).forEach(x => d.nom === 'pasteque' || x.remove());
    if (e.childElementCount > 5) return;
    const x = document.createElement('div');
    x.className = d.nom;
    x.style.setProperty('--ms', d.ms + 'ms');
    if (d.nom === 'pasteque') for (let i = 0; i < 9; i++) {
      const t = document.createElement('i'), s = 6 + Math.random() * 22;
      t.style.cssText = `left:${Math.random() * 95}%;top:${Math.random() * 90}%;width:${s}vh;height:${s * (.7 + Math.random() * .5)}vh;transform:rotate(${Math.random() * 360}deg)`;
      x.append(t);
    }
    e.append(x);
    setTimeout(() => x.remove(), d.ms);
  },
  menu(d) {
    armes = d.armes; actuelle = d.actuelle; cat = 'Toutes';
    $('cherche').value = '';
    $('menu').hidden = false;
    dessiner();
    $('cherche').focus();
  },
  ajuster(d) {
    ajustement = d.v.slice();
    $('a-nom').textContent = d.nom;
    const champs = [['Avant', .5], ['Côté', .5], ['Haut', .5], ['Tangage', 180], ['Roulis', 180], ['Lacet', 180]];
    $('a-champs').replaceChildren(...champs.map(([n, max], i) => {
      const l = document.createElement('label'), r = document.createElement('input'), o = document.createElement('output');
      Object.assign(r, { type: 'range', min: -max, max, step: max > 1 ? 1 : .005 });
      r.value = ajustement[i];
      const lire = () => { o.textContent = max > 1 ? `${r.value}°` : `${Math.round(r.value * 100)} cm`; };
      lire();
      r.oninput = () => { ajustement[i] = +r.value; lire(); envoyer('ajuster', { v: ajustement }); };
      l.append(n, r, o);
      return l;
    }));
    $('ajuste').hidden = false;
  },
};

function dessiner() {
  const q = $('cherche').value.trim().toLowerCase();
  const noms = ['Toutes', ...new Set(armes.map(a => a.cat))];
  $('cats').replaceChildren(...noms.map(n => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = n;
    b.setAttribute('aria-pressed', n === cat);
    b.onclick = () => { cat = n; dessiner(); };
    return b;
  }));
  const vues = armes.filter(a => (cat === 'Toutes' || a.cat === cat) && (!q || `${a.id} ${a.nom} ${a.aide}`.toLowerCase().includes(q)));
  $('vide').hidden = vues.length > 0;
  $('liste').replaceChildren(...vues.map(a => {
    const li = document.createElement('li'), b = document.createElement('button'), img = new Image(), t = document.createElement('div');
    const n = document.createElement('b'), s = document.createElement('span');
    b.type = 'button';
    if (a.id === actuelle) b.className = 'prise';
    img.src = `img/${a.img}.jpg`; img.alt = ''; img.loading = 'lazy';
    n.textContent = a.nom; s.textContent = a.aide; t.className = 't';
    t.append(n, s); b.append(img, t); li.append(b);
    b.onclick = () => { $('menu').hidden = true; envoyer('prendre', { id: a.id }); };
    return li;
  }));
}

function fermer() {
  if ($('menu').hidden && $('ajuste').hidden) return;
  $('menu').hidden = $('ajuste').hidden = true;
  envoyer('fermer');
}

window.addEventListener('message', e => { const f = actions[e.data && e.data.a]; if (f) f(e.data); });
window.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
$('fermer').onclick = fermer;
$('cherche').oninput = dessiner;
$('ajuste').onsubmit = e => { e.preventDefault(); $('ajuste').hidden = true; envoyer('enregistrer', { v: ajustement }); };
