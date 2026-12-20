// Bouton « Projeter sur l'écran visiteur » réutilisable par toutes les apps.
//   <${ProjectButton} kind="tax_summary" refId=${declaration.id} />
// N'apparaît que sur un poste Orion OS (device 'pc'). kind doit être déclaré côté serveur
// par core.mirror.register(kind, resolver). Implémentation : domaine « devices ».
import { html } from '../../ui/kit.js';

export function ProjectButton() { return html``; }
