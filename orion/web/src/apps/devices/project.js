// Bouton « Projeter sur l'écran visiteur » réutilisable par toutes les apps.
//   <${ProjectButton} kind="tax_summary" refId=${declaration.id} />
// N'apparaît que sur un poste Orion OS (device 'pc'). kind doit être déclaré côté serveur
// par core.mirror.register(kind, resolver) ET figurer dans la liste blanche (ARCHITECTURE.md § 7).
// Le serveur ne projette que la sortie PUBLIQUE du resolver : rien d'autre ne transite.
import { html, Button, rpc, useAction, useSession } from '../../ui/kit.js';

export function ProjectButton({ kind, refId, label = 'Projeter', size = 'sm' }) {
  const session = useSession();
  const [run, busy] = useAction();
  if (!session || session.device !== 'pc' || !kind || !refId) return null;
  return html`<${Button} size=${size} icon="cast" busy=${busy} title="Afficher sur l'écran visiteur"
    onClick=${() => run(() => rpc('devices.mirror.project', { kind, refId: String(refId) }), "Affiché sur l'écran visiteur.")}>${label}</${Button}>`;
}
