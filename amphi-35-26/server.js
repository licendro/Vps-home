const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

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

// Jamais envoyés aux visiteurs : le code et la clé du téléphone qui a réservé
function publicPoste({ pin, cle, ...rest }) {
  return rest;
}

// Au démarrage : reprend la liste corrigée de data.json en gardant les noms et PIN déjà inscrits
function syncSeed() {
  const inscrits = new Map(loadData().map(p => [p.id, p]));
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  const ids = new Set(seed.map(p => p.id));
  const data = seed.map(p => {
    const old = inscrits.get(p.id);
    return old ? { ...p, nom: old.nom, pin: old.pin, cle: old.cle } : p;
  });
  // Un poste retiré de la liste mais déjà réservé n'est pas effacé
  for (const p of inscrits.values()) if (!ids.has(p.id) && p.nom) data.push(p);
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

// Réserver, modifier ou libérer un poste avec protection par PIN
app.post('/api/postes/:id', (req, res) => {
  try {
    const id = req.params.id;
    const texte = v => (typeof v === 'string' ? v.trim() : '');
    const nom = texte(req.body.nom).slice(0, 80);
    const pin = texte(req.body.pin).slice(0, 12); // facultatif
    const cle = texte(req.body.cle).slice(0, 64); // identifie le téléphone qui réserve

    if (pin && pin.length < 4) {
      return res.status(400).json({ error: 'Le code doit faire 4 caractères minimum (ou laisse-le vide).' });
    }

    const data = loadData();
    const poste = data.find(p => p.id === id);
    if (!poste) {
      return res.status(404).json({ error: 'Poste introuvable.' });
    }

    if (poste.nom && poste.nom.trim() !== '') {
      // Déjà pris : seul le même téléphone, le bon code ou le code admin peut modifier
      const memeTelephone = !!cle && cle === poste.cle;
      const bonCode = !!pin && (pin === poste.pin || pin === ADMIN_PIN);
      if (!memeTelephone && !bonCode) {
        return res.status(403).json({
          error: poste.pin
            ? 'Place déjà prise : il faut le code de la personne inscrite.'
            : 'Place déjà prise : seul le téléphone qui a réservé peut la modifier.'
        });
      }
      poste.nom = nom;
      if (!nom) { poste.pin = ''; poste.cle = ''; }
      else if (memeTelephone && pin && pin !== ADMIN_PIN) poste.pin = pin;
    } else {
      if (!nom) return res.status(400).json({ error: 'Écris ton nom et ton prénom.' });
      poste.nom = nom;
      poste.pin = pin;
      poste.cle = cle;
    }
    saveData(data);

    const safePoste = publicPoste(poste);
    io.emit('poste_updated', safePoste);
    res.json(safePoste);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur lors de la sauvegarde.' });
  }
});

io.on('connection', (socket) => {
  console.log('Client connecté :', socket.id);
});

server.listen(PORT, HOST, () => {
  console.log(`Amphi 35/26 Chaumont en ligne sur http://localhost:${PORT}`);
});
