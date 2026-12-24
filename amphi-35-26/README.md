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
- `ADMIN_PIN` : débloque n'importe quelle case en cas d'oubli de PIN. À définir : le défaut `3526` est public.
- `DATA_FILE` (défaut : `data/postes.json`)
