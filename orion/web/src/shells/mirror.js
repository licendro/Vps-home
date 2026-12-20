// Domaine « devices » : écran DUI du poste (veille / session en cours) et 2ᵉ écran visiteur (?mode=mirror).
// Propriétaire : agent « jeu / devices ». Contrat : voir ARCHITECTURE.md § DUI.
import { html } from '../ui/kit.js';

/** Écran du prop PC vu par les autres joueurs (?mode=screen). Reçoit des messages via SendDuiMessage. */
export function PcScreen() { return html`<div></div>`; }

/** 2ᵉ écran visiteur (?mode=mirror) : n'affiche QUE des contenus de la liste blanche. */
export function MirrorScreen() { return html`<div></div>`; }
