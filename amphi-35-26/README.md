# Amphi 35/26 Chaumont — Site mobile temps réel

Application web Node.js + Express + Socket.io pour choisir et verrouiller ses affectations GAV APJA (Stage 35/26 — 29 décembre 2026) sur téléphone et ordinateur.

## Installation sur le VPS (remplace Kahootique)
```bash
bash install.sh            # reprend le port et le domaine de Kahootique ; à relancer après un git pull
bash install.sh --retour   # remet Kahootique en ligne
```
Le script génère `.env` (port, code admin). Les inscriptions sont dans `data/postes.json`, hors de git.

## Variables
- `PORT` (défaut : `3000`), `HOST` (défaut : `0.0.0.0`)
- `ADMIN_PIN` : débloque n'importe quelle case en cas d’oubli. À définir : le défaut `3526` est public.
- `DATA_FILE` (défaut : `data/postes.json`)

## Page `/garcons`
Tableau des garçons trié par classement. Au premier accès, chaque appareil donne une seule fois son nom, son rang et sa place d'origine (celle du site principal). On peut afficher la place voulue, ou prendre une place libre ou occupée par quelqu'un classé derrière : il la perd et est prévenu (échange automatique s'il voulait la place quittée). L'organisateur entre `ADMIN_PIN` une fois sur son téléphone (`data/admins.json`) puis remplit le classement de tout le monde. Données : `data/garcons.json`.
