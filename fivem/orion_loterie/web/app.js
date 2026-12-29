const RES = window.GetParentResourceName ? GetParentResourceName() : null
const $ = (s, e = document) => e.querySelector(s), vue = $('#vue')
const ech = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
const nb = n => Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' '), eur = n => nb(n) + ' $'
const img = (j, c) => `img/ticket_${ech(j)}${c ? '_couvert' : ''}.png`
async function appel(nom, d = {}) {
  try { return await (await fetch(`https://${RES}/${nom}`, { method: 'POST', body: JSON.stringify(d) })).json() } catch { return { erreur: 'Pas de réponse du jeu.' } }
}
let S = null
const quitter = () => { if (S) { fermer(); appel('fermer') } }
const fermer = () => { S = null; vue.hidden = true; vue.innerHTML = '' }
addEventListener('keydown', e => e.key === 'Escape' && quitter())
addEventListener('message', ({ data: m }) => {
  if (m.action === 'son') return son(m.nom, m.volume)
  if (m.action === 'fermer') return fermer()
  if (m.action !== 'ouvrir') return
  S = { vue: m.vue, ...m.d }; vue.hidden = false; vue.className = ''
  ;({ pupitre: ouvrirPupitre, ticket: ouvrirTicket, lecteur: ouvrirLecteur, comptoir: ouvrirComptoir })[m.vue]()
})

/* ------------------------------------------------------------ Pupitre */
function ouvrirPupitre() { S.onglet = S.tirage ? 'lots' : 'imprimer'; S.ligne = (S.lignes.find(l => !l.marche) || S.lignes[0] || {}).id; choisir(S.jeux[0].id) }
const ligne = () => S.lignes.find(l => l.id === S.ligne) || {}
function choisir(id) {
  const j = S.jeux.find(x => x.id === id), c = S.c
  S.c = { jeu: id, rouleaux: c?.rouleaux ?? S.defaut.rouleaux, parRouleau: c?.parRouleau ?? S.defaut.parRouleau, prix: j.prix, max: j.max, gros: S.defaut.grosLots, petits: null }
  proportionner(); dessinerPupitre()
}
const total = () => S.c.rouleaux * S.c.parRouleau
/* petits gains : proportionnels au tirage tant que l'agent n'y a pas touché */
function proportionner() {
  if (S.c.touche) return
  S.c.petits = S.jeux.find(x => x.id === S.c.jeu).petits.map(([m, n]) => ({ montant: m, nombre: Math.round(n * total() / 1000) }))
}
function dessinerPupitre() {
  const c = S.c
  vue.className = 'console'
  vue.innerHTML = `<div class="haut"><h1>${S.tirage ? 'Tirages' : "Imprimerie d'État"}</h1>${S.tirage ? '' : `<nav><button data-o="imprimer" ${S.onglet === 'imprimer' ? 'aria-current="page"' : ''}>Imprimer</button><button data-o="lots" ${S.onglet === 'lots' ? 'aria-current="page"' : ''}>Lots et tirages</button></nav>`}<button data-q>Fermer</button></div><div class="corps">${S.onglet === 'lots' ? lots() : `
  <div class="imp"><div class="jeux">${S.jeux.map(j => `<button data-j="${ech(j.id)}" aria-pressed="${j.id === c.jeu}"><img src="${img(j.id, 1)}" alt=""><span>${ech(j.nom)}<small>${j.type === 'grattage' ? 'À gratter' : 'Tirage'}</small></span></button>`).join('')}</div>
  <div><div class="lignes" role="group" aria-label="Ligne d'impression">${S.lignes.map(l => `<button data-l="${l.id}" aria-pressed="${l.id === S.ligne}"><b>${ech(l.nom)}</b><small>${l.marche ? 'Imprime' : l.sortie ? `Libre, ${l.sortie} carnet${l.sortie > 1 ? 's' : ''} à retirer` : 'Libre'}</small></button>`).join('')}</div><div class="regle">${pas('rouleaux', 'Rouleaux à imprimer', c.rouleaux)}<div class="champ"><b>Tickets par rouleau</b><div class="choix">${S.limites.parRouleau.map(n => `<button data-par="${n}" aria-pressed="${n === c.parRouleau}">${n}</button>`).join('')}</div></div>${pas('prix', 'Prix du ticket ($)', c.prix)}</div>
  <div class="gl"><h2>Gros lot</h2>${pas('max', 'Gain maximum par ticket ($)', c.max)}${pas('gros', 'Tickets avec ce gain', c.gros)}<p id="chance"></p></div>
  <h2>Autres gains</h2><table><thead><tr><th>Gain ($)</th><th>Nombre de tickets</th><th></th></tr></thead><tbody id="petits"></tbody></table><button class="ajout" data-plus>Ajouter un gain</button></div>
  <div class="bilan" id="bilan"></div></div>`}</div>`
  if (S.onglet === 'imprimer') { petits(); bilan() }
}
const pas = (k, t, v) => `<div class="champ"><label for="f-${k}">${t}</label><div class="pas"><button data-m="${k}" aria-label="Moins">−</button><input id="f-${k}" data-k="${k}" inputmode="numeric" value="${v}"><button data-p="${k}" aria-label="Plus">+</button></div></div>`
const petits = () => { $('#petits').innerHTML = S.c.petits.map((g, i) => `<tr><td><input data-g="${i}" data-c="montant" aria-label="Gain" value="${g.montant}"></td><td><input data-g="${i}" data-c="nombre" aria-label="Nombre de tickets" value="${g.nombre}"></td><td><button data-x="${i}" aria-label="Retirer ce gain">×</button></td></tr>`).join('') }
const commande = () => ({ ligne: S.ligne, jeu: S.c.jeu, rouleaux: S.c.rouleaux, parRouleau: S.c.parRouleau, prix: S.c.prix, gains: [{ montant: S.c.max, nombre: S.c.gros }, ...S.c.petits].filter(g => g.montant || g.nombre) })
function erreurs(d) {
  const L = S.limites, t = total(), v = d.gains.map(g => g.montant)
  if (d.rouleaux < 1 || d.rouleaux > L.rouleaux) return `Entre 1 et ${L.rouleaux} rouleaux.`
  if (d.prix < 1 || d.prix > L.prix) return `Le prix doit être entre 1 et ${eur(L.prix)}.`
  if (v.some(m => m < 1 || m > L.gain)) return `Un gain doit être entre 1 et ${eur(L.gain)}.`
  if (new Set(v).size < v.length) return 'Le même gain est présent deux fois.'
  if (S.c.petits.some(g => g.montant > S.c.max)) return 'Un autre gain dépasse le gain maximum.'
  if (d.gains.length > L.lignes) return `${L.lignes} gains différents au maximum.`
  const n = d.gains.reduce((a, g) => a + g.nombre, 0)
  if (!n) return 'Il faut au moins un ticket gagnant.'
  if (n > t) return 'Il y a plus de gagnants que de tickets.'
}
function bilan() {
  const d = commande(), t = total(), somme = d.gains.reduce((a, g) => a + g.montant * g.nombre, 0), n = d.gains.reduce((a, g) => a + g.nombre, 0), v = t * d.prix, p = v ? somme / v * 100 : 0, e = erreurs(d), s = d.rouleaux * S.duree
  $('#chance').textContent = S.c.gros > 0 ? `1 chance sur ${nb(t / S.c.gros)}` : 'Aucun gros lot dans cette impression'
  $('#bilan').innerHTML = `<div><div class="gros">${nb(t)}</div>tickets, chacun avec son numéro</div>
  <dl><dt>Tickets gagnants</dt><dd>${nb(n)}</dd><dt>Ventes si tout part</dt><dd>${eur(v)}</dd><dt>Gains à payer</dt><dd>${eur(somme)}</dd><dt>Reste pour l'État</dt><dd>${eur(v - somme)}</dd><dt>Impression</dt><dd>${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}</dd></dl>
  <div><div class="jauge ${p > 100 ? 'trop' : ''}"><i style="width:${Math.min(100, p)}%"></i></div><p class="msg" style="margin-top:.4rem">${Math.round(p)} % des ventes rendus aux joueurs</p></div>
  ${p > 100 && !e ? '<p class="msg err">Cette impression coûte plus qu\'elle ne rapporte.</p>' : ''}<p class="msg err" id="err" role="alert">${ech(e || S.err || '')}</p>
  <button class="fort" data-go ${e || !S.ligne || ligne().marche ? 'disabled' : ''}>${!S.ligne ? 'Aucune ligne posée' : ligne().marche ? `${ech(ligne().nom)} : impression en cours` : `Imprimer ${d.rouleaux} rouleau${d.rouleaux > 1 ? 'x' : ''}`}</button>`
}
const ETATS = { impression: 'En impression', pret: 'Prêt', tire: 'Tirage effectué' }
const lots = () => S.lots.length ? `<div class="lots"><b>Compte du gouvernement : ${S.solde == null ? 'introuvable' : eur(S.solde)}</b>${S.lots.map(l => `<div class="lot ${l.bloque ? 'bl' : ''}"><img src="${img(l.jeu, 1)}" alt=""><div><b>${ech(l.nom)}</b><small>Lot ${l.id}, par ${ech(l.auteur)}</small></div><div><b>${l.bloque ? 'Bloqué' : ETATS[l.etat]}</b><small>${l.faits} / ${l.rouleaux} rouleaux</small></div><div><b>${nb(l.sortis)} / ${nb(l.total)}</b><small>tickets sortis</small></div><div><b>${eur(l.verse)}</b><small>payés, ${nb(l.payes)} ticket${l.payes > 1 ? 's' : ''}</small></div><div>${l.type === 'tirage' && l.etat === 'pret' && !l.bloque ? `<button class="fort" data-t="${l.id}">${S.sur === l.id ? 'Confirmer' : 'Lancer le tirage'}</button>` : ''}<button data-b="${l.id}" data-oui="${l.bloque ? 0 : 1}">${l.bloque ? 'Débloquer' : 'Bloquer (volé)'}</button></div></div>`).join('')}</div>` : '<p class="vide">Aucun lot pour le moment.<br>Lancez une première impression.</p>'
async function rafraichir() { const r = await appel('lots'); if (S && !r.erreur) { Object.assign(S, { lots: r.lots, solde: r.solde, lignes: r.lignes }); dessinerPupitre() } }

vue.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.disabled || !S) return
  const D = b.dataset
  if ('q' in D) return quitter()
  if (S.vue === 'pupitre') {
    S.err = ''
    if (D.o) { S.onglet = D.o; S.sur = null; dessinerPupitre(); if (D.o === 'lots') rafraichir() }
    else if (D.j) choisir(D.j)
    else if (D.l) { S.ligne = +D.l; dessinerPupitre() }
    else if (D.par) { S.c.parRouleau = +D.par; proportionner(); dessinerPupitre() }
    else if (D.m || D.p) {
      const k = D.m || D.p, v = S.c[k], u = k === 'prix' ? (v >= 100 ? 10 : 5) : k === 'max' ? (v >= 10000 ? 1000 : 100) : 1
      regler(k, Math.max(k === 'gros' ? 0 : 1, v + (D.p ? u : -u))); $(`#f-${k}`).value = S.c[k]
    }
    else if ('plus' in D) { S.c.touche = true; S.c.petits.push({ montant: 0, nombre: 1 }); petits(); bilan() }
    else if (D.x) { S.c.touche = true; S.c.petits.splice(+D.x, 1); petits(); bilan() }
    else if ('go' in D) {
      b.disabled = true
      const r = await appel('imprimer', commande()); if (!S) return
      if (r.erreur) { S.err = r.erreur; bilan() } else quitter()
    }
    else if (D.t) { if (S.sur !== +D.t) { S.sur = +D.t; return dessinerPupitre() } b.disabled = true; const r = await appel('tirage', { id: +D.t }); if (!S) return; if (r.erreur) { b.disabled = false; b.textContent = r.erreur } else quitter() }
    else if (D.b) { await appel('bloquer', { id: +D.b, oui: D.oui === '1' }); rafraichir() }
  }
  if (S?.vue === 'lecteur') actionLecteur(D, b)
  if (S?.vue === 'comptoir') actionComptoir(D, b)
})
function regler(k, v) { S.c[k] = Math.min(v, k === 'rouleaux' ? S.limites.rouleaux : k === 'prix' ? S.limites.prix : k === 'max' ? S.limites.gain : total()); if (k === 'rouleaux') { proportionner(); petits() } bilan() }
vue.addEventListener('input', e => {
  const D = e.target.dataset, v = parseInt(e.target.value.replace(/\D/g, '')) || 0
  if (S?.vue !== 'pupitre') { if (S?.vue === 'lecteur') majLecteur(); return }
  S.err = ''
  if (D.k) { regler(D.k, v); if (String(S.c[D.k]) !== e.target.value && e.target.value !== '') e.target.value = S.c[D.k] }
  if (D.g) { S.c.touche = true; S.c.petits[+D.g][D.c] = v; bilan() }
})

/* ------------------------------------------------------------ Ticket */
/* cotes des tickets dessinés en 1050 × 600 (blender/ticket.js) : six cases de 180 × 160 */
const CASE = i => ({ x: 452 + 192 * (i % 3), y: 176 + 170 * (i / 3 | 0) }), Z = { x: 452, y: 176, l: 564, h: 330 }
const pc = (v, t) => (v / t * 100).toFixed(3) + '%'
const boite = (x, y, l, h) => `left:${pc(x, 1050)};top:${pc(y, 600)};width:${pc(l, 1050)};height:${pc(h, 600)}`
const ENCRE = { coffre: '#7a0014', vespucci: '#fff', lingot: '#120d02', grand: '#3a1290' }
const CASE_VUE = [0, 1, 2, 3, 4, 5].map(CASE)
function ouvrirTicket() {
  const g = S.type === 'grattage'
  vue.innerHTML = `<div class="tk" style="background-image:url(${img(S.jeu)})">${S.max ? `<div class="jusqua" style="color:${ENCRE[S.jeu] || '#000'}">${eur(S.max)}</div>` : ''}${g ? `<div class="grille"></div><canvas style="${boite(Z.x, Z.y, Z.l, Z.h)}"></canvas>` : `<div class="num2" style="${boite(452, 250, 564, 218)}">${ech(S.numero)}<small>${S.tire ? 'Tirage effectué : faites contrôler ce ticket' : 'Gagnants tirés au sort en public'}</small></div>`}${g ? `<div class="num">N° ${ech(S.numero)}</div>` : ''}</div><div class="sous"><span id="info">${g && !S.grille ? 'Grattez les six cases avec la souris' : g ? 'Ticket gratté' : ''}</span><button data-q>Ranger</button></div>`
  if (!g) return
  if (S.grille) { $('canvas').remove(); montrer(); return }
  const c = $('canvas'), z = c.getBoundingClientRect(), x = c.getContext('2d'); c.width = z.width; c.height = z.height
  const moi = S, im = new Image()
  im.onload = () => { const k = im.naturalWidth / 1050; x.drawImage(im, Z.x * k, Z.y * k, Z.l * k, Z.h * k, 0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-out'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = c.height / 6 }
  im.src = img(S.jeu, 1)
  let last = null, demande = false, pret = false
  const p = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  c.onpointerdown = async e => {
    c.setPointerCapture(e.pointerId); last = p(e)
    if (demande) return
    demande = true
    const r = await appel('gratter')            // le résultat n'existe qu'à partir d'ici
    if (S !== moi) return
    if (r.erreur) { demande = false; $('#info').textContent = r.erreur; return }
    S.grille = r.grille; montrer(); pret = true
  }
  const fait = CASE_VUE.map(() => new Set())      // chaque case : 5 × 4 petits carrés à frotter
  c.onpointermove = e => {
    if (!last || !pret || !e.buttons) { if (pret) last = e.buttons ? p(e) : null; return }
    const q = p(e); x.beginPath(); x.moveTo(...last); x.lineTo(...q); x.stroke(); son('gratte', .25)
    for (let i = 0; i <= 6; i++) {
      const u = (last[0] + (q[0] - last[0]) * i / 6) / c.width * Z.l, v = (last[1] + (q[1] - last[1]) * i / 6) / c.height * Z.h
      for (const [du, dv] of [[0, 0], [-20, 0], [20, 0], [0, -20], [0, 20]]) CASE_VUE.forEach((k, n) => { const a = u + du - k.x + Z.x, b = v + dv - k.y + Z.y; if (a >= 0 && a < 180 && b >= 0 && b < 160) fait[n].add((a / 36 | 0) + 5 * (b / 40 | 0)) })
    }
    last = q
    if (fait.every(f => f.size >= 10)) { c.remove(); resultat() }
  }
  c.onpointerup = () => { last = null }
}
const gagne = () => { const n = {}; S.grille.forEach(m => n[m] = (n[m] || 0) + 1); return +(Object.entries(n).find(([, k]) => k >= 3) || [0])[0] }
function montrer() { $('.grille').innerHTML = S.grille.map((m, i) => `<span data-m="${m}" style="${boite(CASE(i).x, CASE(i).y, 180, 160)}">${eur(m)}</span>`).join(''); if (!$('canvas')) resultat() }
function resultat() {
  const g = gagne(); vue.querySelectorAll('.grille span').forEach(s => s.classList.toggle('ok', !!g && +s.dataset.m === g))
  $('#info').textContent = g ? `Gagné : ${eur(g)}. Faites contrôler ce ticket pour être payé.` : 'Perdu cette fois.'
  if (g) son('gagne', .3)
}

/* ------------------------------------------------------------ Comptoir de vente */
function ouvrirComptoir(msg = '', ko) {
  S.n ||= {}
  vue.className = 'console vente'
  vue.innerHTML = `<div class="haut"><h1>Loterie d'État</h1><span>Sur vous : ${eur(S.especes)}</span><span>En banque : ${eur(S.banque)}</span><button data-q>Fermer</button></div><div class="corps"><p class="msg ${ko ? 'err' : ''}" role="status">${ech(msg) || 'Choisissez vos tickets.'}</p><div class="rayon">${S.rayon.map(t => { const n = S.n[t.lot] ||= 1; return `<section><img src="${img(t.jeu, 1)}" alt=""><h2>${ech(t.nom)}</h2><p>${t.type === 'tirage' ? 'Tirage au sort' : 'À gratter'}, jusqu'à ${eur(t.max)}. ${t.reste < 20 ? `Il en reste ${t.reste}.` : ''}</p><div class="pas"><button data-moins="${t.lot}" aria-label="Moins">−</button><output>${n}</output><button data-plus1="${t.lot}" aria-label="Plus">+</button></div><b class="prix">${eur(t.prix * n)}</b><div class="payer"><button class="fort" data-achat="${t.lot}" data-c="money" ${S.especes < t.prix * n ? 'disabled' : ''}>Espèces</button><button class="fort" data-achat="${t.lot}" data-c="bank" ${S.banque < t.prix * n ? 'disabled' : ''}>Carte</button></div></section>` }).join('')}</div></div>`
}
async function actionComptoir(D, b) {
  const id = D.moins || D.plus1
  if (id) { const t = S.rayon.find(x => x.lot === +id); S.n[id] = Math.max(1, Math.min(S.max, t.reste, S.n[id] + (D.plus1 ? 1 : -1))); return ouvrirComptoir() }
  if (!D.achat) return
  vue.querySelectorAll('.payer button').forEach(x => x.disabled = true)
  const r = await appel('acheter', { lot: +D.achat, combien: S.n[D.achat], compte: D.c }); if (S?.vue !== 'comptoir') return
  if (r.rayon) Object.assign(S, { rayon: r.rayon, especes: r.especes, banque: r.banque }), S.n = {}
  ouvrirComptoir(r.erreur || `${r.faits} ticket${r.faits > 1 ? 's' : ''} dans votre inventaire, ${eur(r.total)} payés. Bonne chance !`, !!r.erreur)
}

/* ------------------------------------------------------------ Lecteur */
const V = { gagnant: '', perdant: 'Perdant', couvert: 'Pas encore gratté', attente: 'Tirage à venir', paye: 'Déjà payé', bloque: 'Lot bloqué', faux: 'Faux ticket' }
function ouvrirLecteur() {
  const r = S.resultats
  vue.className = 'console lec'
  vue.innerHTML = `<div class="haut"><h1>Contrôle des tickets</h1><button data-q>Fermer</button></div><div class="corps">${(r || S.tickets).map((t, i) => `<label class="li ${r ? t.verdict : ''}">${r ? '<span></span>' : `<input type="checkbox" id="t${i}" value="${t.slot}" ${i < S.max ? 'checked' : ''}>`}<img src="${img(t.jeu, 1)}" alt=""><span><b>${ech(t.nom)}</b>N° ${ech(t.numero)}</span><span class="v">${r ? (t.verdict === 'gagnant' ? eur(t.gain) : V[t.verdict]) : ''}</span></label>`).join('')}<div class="bas" id="bas"></div></div>`
  r ? bas() : majLecteur()
}
const coches = () => [...vue.querySelectorAll('.li input:checked')].map(i => +i.value)
const majLecteur = () => { const n = coches().length; $('#bas').innerHTML = `<p>${n > S.max ? `${S.max} tickets maximum à la fois` : ''}</p><button class="fort" data-scan ${n && n <= S.max ? '' : 'disabled'}>Passer ${n} ticket${n > 1 ? 's' : ''} dans la machine</button>` }
const lot = v => S.resultats.filter(t => t.verdict === v)
async function bas(msg = '') {
  const g = lot('gagnant'), p = lot('perdant'), somme = g.reduce((a, t) => a + t.gain, 0), moi = S
  const pr = g.length ? await appel('proches') : []
  if (S !== moi) return
  $('#bas').innerHTML = `<p>${ech(msg) || (g.length ? (pr.length ? `Payer ${eur(somme)} à :` : `${eur(somme)} à payer. Le gagnant doit être à côté de vous.`) : 'Aucun gain à payer.')}</p>${(pr.length ? pr : []).map(x => `<button class="fort" data-pay="${x.id}">${ech(x.nom)}</button>`).join('')}${g.length && !pr.length ? '<button data-re>Actualiser</button>' : ''}${p.length ? `<button data-det>Détruire ${p.length} perdant${p.length > 1 ? 's' : ''}</button>` : ''}`
}
async function actionLecteur(D, b) {
  if ('scan' in D) { b.disabled = true; const r = await appel('controler', { slots: coches() }); if (r.erreur && S) $('#bas p').textContent = r.erreur }
  if ('re' in D) bas()
  if (D.pay) { b.disabled = true; const r = await appel('payer', { numeros: lot('gagnant').map(t => t.numero), cible: +D.pay }); if (!S) return; if (!r.erreur) { S.resultats = S.resultats.filter(t => t.verdict !== 'gagnant'); ouvrirLecteur() } bas(r.erreur || `${eur(r.total)} versés.`) }
  if ('det' in D) { b.disabled = true; const r = await appel('detruire', { numeros: lot('perdant').map(t => t.numero) }); if (!S) return; if (!r.erreur) { S.resultats = S.resultats.filter(t => t.verdict !== 'perdant'); ouvrirLecteur() } bas(r.erreur || 'Tickets détruits.') }
}

/* ------------------------------------------------------------ Sons fabriqués, aucun fichier */
let A
function son(nom, v = .3) {
  if (!(v > .002)) return
  A ||= new AudioContext(); const t = A.currentTime, s = A.createGain(); s.connect(A.destination)
  const note = (f, d, dur, type = 'sine', k = 1) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v * k, t + d); g.gain.exponentialRampToValueAtTime(.0001, t + d + dur); o.connect(g).connect(s); o.start(t + d); o.stop(t + d + dur) }
  const bruit = (d, dur, f, k = 1) => { const b = A.createBuffer(1, A.sampleRate * dur, A.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length); const n = A.createBufferSource(), q = A.createBiquadFilter(), g = A.createGain(); q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v * k; n.buffer = b; n.connect(q).connect(g).connect(s); n.start(t + d) }
  ;({ presse: () => { bruit(0, .2, 420, 1.4); bruit(.24, .16, 900, .9); note(74, 0, .46, 'triangle', .5) }, lame: () => { bruit(0, .06, 3400, 2); note(130, 0, .12, 'square', .4) }, lecture: () => { note(520, 0, .3, 'sawtooth', .12); bruit(0, .3, 2200, .3) },
    bip: () => note(300, 0, .35, 'square', .3), gagne: () => [660, 880, 1100, 1320].forEach((f, i) => note(f, i * .11, .3, 'triangle')), gratte: () => bruit(0, .05, 4200), boules: () => { for (let i = 0; i < 5; i++) note(900 + Math.random() * 900, i * .045 + Math.random() * .03, .05, 'triangle', .35) } })[nom]?.()
}
