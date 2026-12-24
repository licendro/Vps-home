const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// data.json = liste de départ (dans git) ; les inscriptions vivent dans data/, jamais touché par git
const SEED_FILE = path.join(__dirname, 'data.json');
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'postes.json');
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.copyFileSync(SEED_FILE, DATA_FILE);
const ADMIN_PIN = process.env.ADMIN_PIN || '3526'; // Code admin pour modifier/libérer n'importe quelle case

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function loadData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveData(data) {
  // Écriture atomique : une coupure pendant l'écriture n'abîme pas les inscriptions
  fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
}

const MAX_PAR_PLACE = 20;
const texte = v => (typeof v === 'string' ? v.trim() : '');
const nouvelId = () => crypto.randomBytes(6).toString('hex');

// Le code et la clé du téléphone de chaque inscrit ne sont jamais envoyés aux visiteurs
function publicPoste({ inscrits, ...rest }) {
  return { ...rest, nom: inscrits.map(i => i.nom).join(', '), inscrits: inscrits.map(({ id, nom }) => ({ id, nom })) };
}

// Ancien format (une seule personne par place : nom/pin/cle) -> liste d'inscrits
function inscritsDe(p) {
  if (Array.isArray(p.inscrits)) return p.inscrits;
  return p.nom && p.nom.trim() ? [{ id: nouvelId(), nom: p.nom, pin: p.pin || '', cle: p.cle || '' }] : [];
}

// Au démarrage : reprend la liste corrigée de data.json en gardant les noms et PIN déjà inscrits
function syncSeed() {
  const actuel = loadData();
  if (actuel.some(p => !Array.isArray(p.inscrits))) fs.copyFileSync(DATA_FILE, DATA_FILE + '.ancien-format');
  const avant = new Map(actuel.map(p => [p.id, inscritsDe(p)]));
  const propre = ({ nom, pin, cle, ...p }, inscrits) => ({ ...p, inscrits });
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  const ids = new Set(seed.map(p => p.id));
  const data = seed.map(p => propre(p, avant.get(p.id) || []));
  // Un poste retiré de la liste mais déjà réservé n'est pas effacé
  for (const p of actuel) if (!ids.has(p.id) && avant.get(p.id).length) data.push(propre(p, avant.get(p.id)));
  saveData(data);
}
syncSeed();

// Récupérer tous les postes (sans jamais exposer les PIN)
app.get('/api/postes', (req, res) => {
  try {
    const data = loadData();
    const safe = data.map(publicPoste);
    res.json(safe);
  } catch (err) {
    res.status(500).json({ error: 'Erreur lecture données' });
  }
});

// Sans « inscrit » : ajoute une personne sur la place (plusieurs possibles).
// Avec « inscrit » : modifie cette personne, ou la retire si le nom est vide.
app.post('/api/postes/:id', (req, res) => {
  try {
    const id = req.params.id;
    const nom = texte(req.body.nom).slice(0, 80);
    const pin = texte(req.body.pin).slice(0, 12); // facultatif
    const cle = texte(req.body.cle).slice(0, 64); // identifie le téléphone qui réserve

    const inscritId = texte(req.body.inscrit);
    const vus = Array.isArray(req.body.vus) ? req.body.vus : []; // inscrits que la personne a vus avant de valider

    if (pin && pin.length < 4) {
      return res.status(400).json({ error: 'Le code doit faire 4 caractères minimum (ou laisse-le vide).' });
    }

    const data = loadData();
    const poste = data.find(p => p.id === id);
    let nouveau;
    if (!poste) {
      return res.status(404).json({ error: 'Poste introuvable.' });
    }

    if (inscritId) {
      const inscrit = poste.inscrits.find(i => i.id === inscritId);
      if (!inscrit) return res.status(404).json({ error: "Cette personne n'est plus sur la place." });
      // Seul le même téléphone, le bon code ou le code admin peut modifier
      const memeTelephone = !!cle && cle === inscrit.cle;
      const bonCode = !!pin && (pin === inscrit.pin || pin === ADMIN_PIN);
      if (!memeTelephone && !bonCode) {
        return res.status(403).json({
          error: inscrit.pin
            ? 'Il faut le code de cette personne pour modifier.'
            : 'Seul le téléphone qui a réservé peut modifier ce nom.'
        });
      }
      if (!nom) poste.inscrits = poste.inscrits.filter(i => i !== inscrit);
      else {
        inscrit.nom = nom;
        if (memeTelephone && pin && pin !== ADMIN_PIN) inscrit.pin = pin;
        // Ancienne réservation sans téléphone connu : le bon code la rattache à celui-ci
        if (!inscrit.cle && inscrit.pin && pin === inscrit.pin) inscrit.cle = cle;
      }
    } else {
      if (!nom) return res.status(400).json({ error: 'Écris ton nom et ton prénom.' });
      if (poste.inscrits.some(i => i.nom.toLowerCase() === nom.toLowerCase())) {
        return res.status(400).json({ error: 'Ce nom est déjà inscrit sur cette place.' });
      }
      if (poste.inscrits.length >= MAX_PAR_PLACE) {
        return res.status(400).json({ error: 'Trop de personnes sur cette place.' });
      }
      // Quelqu'un est déjà là et la personne ne l'a pas encore vu : on la prévient d'abord
      if (poste.inscrits.some(i => !vus.includes(i.id))) {
        return res.status(409).json({ error: "Quelqu'un est déjà sur cette place : regarde le message puis valide à nouveau.", poste: publicPoste(poste) });
      }
      const inscrit = { id: nouvelId(), nom, pin, cle };
      poste.inscrits.push(inscrit);
      nouveau = inscrit.id;
    }
    saveData(data);

    const safePoste = publicPoste(poste);
    io.emit('poste_updated', safePoste);
    res.json({ ...safePoste, nouveau });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur lors de la sauvegarde.' });
  }
});

require('./garcons')({ app, io, loadData, saveData, publicPoste, nouvelId, texte, dataFile: DATA_FILE, adminPin: ADMIN_PIN });

io.on('connection', (socket) => {
  console.log('Client connecté :', socket.id);
});

server.listen(PORT, HOST, () => {
  console.log(`Amphi 35/26 Chaumont en ligne sur http://localhost:${PORT}`);
});
