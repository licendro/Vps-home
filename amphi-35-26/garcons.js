// Page /garcons : classement, souhaits de changement et prise de place selon le rang.
// Les places sont celles du site principal (postes.json) ; ici on ne garde que le rang et le souhait.
const fs = require('fs');
const path = require('path');

const RANG_MAX = 200;

module.exports = function garcons({ app, io, loadData, saveData, publicPoste, nouvelId, texte, dataFile, adminPin }) {
  const FICHIER = path.join(path.dirname(dataFile), 'garcons.json');
  const lire = () => (fs.existsSync(FICHIER) ? JSON.parse(fs.readFileSync(FICHIER, 'utf8')) : []);
  function ecrire(personnes) {
    fs.writeFileSync(FICHIER + '.tmp', JSON.stringify(personnes, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(FICHIER + '.tmp', FICHIER);
  }

  const nomPlace = p => `${p.dept} — ${p.unite}`;
  const memeNom = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

  // Place actuelle d'une personne : { poste, inscrit } ou null si elle n'en a pas (ou plus)
  function placeDe(personne, hommes) {
    for (const poste of hommes) {
      const inscrit = poste.inscrits.find(i => i.id === personne.inscrit);
      if (inscrit) return { poste, inscrit };
    }
    for (const poste of hommes) {
      const inscrit = poste.inscrits.find(i => i.cle && i.cle === personne.cle && memeNom(i.nom, personne.nom));
      if (inscrit) return { poste, inscrit };
    }
    return null;
  }

  function contexte() {
    const data = loadData();
    const hommes = data.filter(p => p.sexe === 'M');
    const personnes = lire();
    const parInscrit = new Map(); // id d'inscrit -> personne classée
    const places = new Map(); // id de personne -> place
    for (const p of personnes) {
      const place = placeDe(p, hommes);
      if (!place) continue;
      places.set(p.id, place);
      parInscrit.set(place.inscrit.id, p);
    }
    return { data, hommes, personnes, parInscrit, places };
  }

  function etat(cle) {
    const c = contexte();
    const moi = cle && c.personnes.find(p => p.cle === cle);
    return {
      postes: c.hommes.map(p => ({
        id: p.id, region: p.region, dept: p.dept, unite: p.unite,
        inscrits: p.inscrits.map(i => ({ id: i.id, nom: i.nom, rang: (c.parInscrit.get(i.id) || {}).rang || null, code: !!i.pin }))
      })),
      personnes: c.personnes.map(p => {
        const place = c.places.get(p.id);
        return { id: p.id, nom: place ? place.inscrit.nom : p.nom, rang: p.rang, poste: place ? place.poste.id : null, souhait: p.souhait || null };
      }).sort((a, b) => a.rang - b.rang),
      moi: moi ? { id: moi.id, avis: moi.avis || null, corrige: !!moi.corrige, inscrit: c.places.has(moi.id) ? c.places.get(moi.id).inscrit.id : null } : null,
      // Réservations déjà faites avec ce téléphone sur le site principal
      mesInscrits: !cle || moi ? [] : c.hommes.flatMap(p => p.inscrits.filter(i => i.cle === cle && !c.parInscrit.has(i.id))
        .map(i => ({ id: i.id, nom: i.nom, poste: p.id })))
    };
  }

  class Refus extends Error {
    constructor(code, message) { super(message); this.code = code; }
  }

  // Chaque action reçoit le corps de la requête, renvoie les postes modifiés, puis on répond avec l'état à jour
  function action(url, faire) {
    app.post(url, (req, res) => {
      const corps = req.body || {};
      const cle = texte(corps.cle).slice(0, 64);
      try {
        const modifies = faire(corps, cle) || [];
        for (const p of modifies) io.emit('poste_updated', publicPoste(p));
        if (url !== '/api/garcons/etat') io.emit('garcons_change');
        res.json(etat(cle));
      } catch (err) {
        if (err instanceof Refus) return res.status(err.code).json({ error: err.message, etat: etat(cle) });
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur.' });
      }
    });
  }

  function trouverMoi(c, cle) {
    const moi = cle && c.personnes.find(p => p.cle === cle);
    if (!moi) throw new Refus(403, 'Donne d’abord ta place dans le classement.');
    return moi;
  }
  function trouverPoste(c, id) {
    const poste = c.hommes.find(p => p.id === id);
    if (!poste) throw new Refus(404, 'Place introuvable.');
    return poste;
  }
  function lireRang(v) {
    const rang = Number(v);
    if (!Number.isInteger(rang) || rang < 1 || rang > RANG_MAX) throw new Refus(400, `Ta place dans le classement doit être un nombre entre 1 et ${RANG_MAX}.`);
    return rang;
  }
  function rangLibre(c, rang, sauf) {
    const autre = c.personnes.find(p => p.rang === rang && p !== sauf);
    if (autre) throw new Refus(409, `La place ${rang} du classement est déjà donnée par ${autre.nom}. Vérifie ton numéro ou préviens l’organisateur.`);
  }

  // Relie la personne à un nom déjà inscrit sur le site (autre navigateur, ancienne réservation…)
  function rattacher(c, id, code, cle, personne) {
    const poste = c.hommes.find(p => p.inscrits.some(i => i.id === id));
    if (!poste) throw new Refus(404, 'Cette réservation n’existe plus, choisis ta place dans la liste.');
    const autre = c.parInscrit.get(id);
    if (autre && autre !== personne) throw new Refus(409, `Ce nom a déjà un classement (${autre.rang}ᵉ). Si ce n’est pas toi, préviens l’organisateur.`);
    const inscrit = poste.inscrits.find(i => i.id === id);
    if (inscrit.pin && inscrit.cle !== cle) {
      if (code !== inscrit.pin && code !== adminPin) throw new Refus(403, code ? 'Code incorrect.' : 'Cette réservation a un code : écris-le pour prouver que c’est toi.');
      if (code === inscrit.pin) inscrit.cle = cle;
    }
    if (poste.inscrits.some(i => i !== inscrit && memeNom(i.nom, personne.nom))) throw new Refus(409, 'Ce nom est déjà inscrit sur cette place.');
    inscrit.nom = personne.nom;
    personne.inscrit = inscrit.id;
    return poste;
  }

  action('/api/garcons/etat', () => {});

  // Corriger ses infos : nom, rang (une seule fois) et place d'origine
  action('/api/garcons/corriger', (corps, cle) => {
    const c = contexte();
    const moi = trouverMoi(c, cle);
    const nom = texte(corps.nom).slice(0, 80);
    if (!nom) throw new Refus(400, 'Écris ton nom et ton prénom.');
    const rang = lireRang(corps.rang);
    if (rang !== moi.rang) {
      if (moi.corrige) throw new Refus(403, 'Tu as déjà corrigé ton classement une fois : demande à l’organisateur.');
      rangLibre(c, rang, moi);
      moi.rang = rang;
      moi.corrige = true;
    }
    moi.nom = nom;
    const avant = c.places.get(moi.id);
    const id = texte(corps.inscrit);
    const modifies = [];
    if (avant && id !== avant.inscrit.id) {
      avant.poste.inscrits = avant.poste.inscrits.filter(i => i !== avant.inscrit);
      moi.inscrit = null;
      modifies.push(avant.poste);
    }
    if (id) {
      const poste = rattacher(c, id, texte(corps.code), cle, moi);
      if (moi.souhait === poste.id) moi.souhait = null;
      moi.avis = null;
      if (!modifies.includes(poste)) modifies.push(poste);
    }
    if (modifies.length) saveData(c.data);
    ecrire(c.personnes);
    return modifies;
  });

  // Premier accès de l'appareil : nom, rang (une seule fois) et place d'origine
  action('/api/garcons/profil', (corps, cle) => {
    if (cle.length < 16) throw new Refus(400, 'Ton navigateur bloque la mémoire du site : quitte la navigation privée.');
    const c = contexte();
    if (c.personnes.some(p => p.cle === cle)) throw new Refus(409, 'Ce téléphone a déjà donné sa place dans le classement.');
    const rang = lireRang(corps.rang);
    let nom = texte(corps.nom).slice(0, 80);
    if (!nom) throw new Refus(400, 'Écris ton nom et ton prénom.');
    rangLibre(c, rang);

    const personne = { id: nouvelId(), cle, nom, rang, souhait: null, inscrit: null };
    const modifies = [];
    const inscritId = texte(corps.inscrit);
    if (inscritId) {
      modifies.push(rattacher(c, inscritId, texte(corps.code), cle, personne));
    } else if (texte(corps.origine)) {
      const poste = trouverPoste(c, texte(corps.origine));
      if (poste.inscrits.some(i => memeNom(i.nom, nom))) {
        throw new Refus(409, 'Ton nom est déjà sur cette place : choisis-le dans « Déjà inscrit ? Choisis ton nom », en haut de la liste.');
      }
      if (poste.inscrits.length >= 20) throw new Refus(400, 'Trop de personnes sur cette place.');
      const inscrit = { id: nouvelId(), nom, pin: '', cle };
      poste.inscrits.push(inscrit);
      personne.inscrit = inscrit.id;
      modifies.push(poste);
    }
    c.personnes.push(personne);
    if (modifies.length) saveData(c.data);
    ecrire(c.personnes);
    return modifies;
  });

  // Dire où on veut aller (poste vide = ne plus vouloir changer)
  action('/api/garcons/souhait', (corps, cle) => {
    const c = contexte();
    const moi = trouverMoi(c, cle);
    const id = texte(corps.poste);
    if (id) {
      const poste = trouverPoste(c, id);
      const place = c.places.get(moi.id);
      if (place && place.poste === poste) throw new Refus(400, 'Tu es déjà sur cette place.');
    }
    moi.souhait = id || null;
    ecrire(c.personnes);
  });

  // Prendre une place : libre, ou occupée seulement par des personnes classées derrière
  action('/api/garcons/prendre', (corps, cle) => {
    const c = contexte();
    const moi = trouverMoi(c, cle);
    const cible = trouverPoste(c, texte(corps.poste));
    const avant = c.places.get(moi.id);
    if (avant && avant.poste === cible) throw new Refus(400, 'Tu es déjà sur cette place.');

    const vus = Array.isArray(corps.vus) ? corps.vus : [];
    if (cible.inscrits.some(i => !vus.includes(i.id))) throw new Refus(409, 'La place vient de changer : regarde qui est dessus puis recommence.');
    for (const i of cible.inscrits) {
      const lui = c.parInscrit.get(i.id);
      if (!lui) throw new Refus(403, `${i.nom} n’a pas encore donné son classement : impossible de savoir qui est devant.`);
      if (lui.rang < moi.rang) throw new Refus(403, `${i.nom} (${lui.rang}ᵉ) est devant toi au classement.`);
    }

    const perdants = cible.inscrits.map(i => ({ inscrit: i, personne: c.parInscrit.get(i.id) }));
    const inscrit = avant ? avant.inscrit : { id: nouvelId(), nom: moi.nom, pin: '', cle };
    if (avant) avant.poste.inscrits = avant.poste.inscrits.filter(i => i !== inscrit);
    cible.inscrits = [inscrit];
    moi.nom = inscrit.nom;
    moi.inscrit = inscrit.id;
    moi.souhait = null;
    moi.avis = null;

    for (const { inscrit: sien, personne: lui } of perdants) {
      lui.nom = sien.nom;
      const avis = { perdu: nomPlace(cible), par: moi.nom, rang: moi.rang, echange: null };
      // Il voulait justement ma place et elle est vide : c'est un échange
      if (avant && lui.souhait === avant.poste.id && !avant.poste.inscrits.length) {
        avant.poste.inscrits = [sien];
        lui.inscrit = sien.id;
        lui.souhait = null;
        avis.echange = nomPlace(avant.poste);
      } else {
        lui.inscrit = null;
      }
      if (lui.souhait === cible.id) lui.souhait = null;
      lui.avis = avis;
    }
    saveData(c.data);
    ecrire(c.personnes);
    return avant ? [cible, avant.poste] : [cible];
  });

  // « J'ai compris » sur le message de place perdue
  action('/api/garcons/avis-vu', (corps, cle) => {
    const c = contexte();
    trouverMoi(c, cle).avis = null;
    ecrire(c.personnes);
  });

  // Organisateur : corriger un rang, ou effacer un profil pour que le téléphone puisse le ressaisir
  action('/api/garcons/admin', corps => {
    if (texte(corps.code) !== adminPin) throw new Refus(403, 'Code admin incorrect.');
    const c = contexte();
    const personne = c.personnes.find(p => p.id === texte(corps.id));
    if (!personne) throw new Refus(404, 'Personne introuvable.');
    if (corps.effacer === true) c.personnes.splice(c.personnes.indexOf(personne), 1);
    else {
      const rang = lireRang(corps.rang);
      rangLibre(c, rang, personne);
      personne.rang = rang;
    }
    ecrire(c.personnes);
  });

  app.get('/garcons', (req, res) => res.sendFile(path.join(__dirname, 'public', 'garcons.html')));
};
