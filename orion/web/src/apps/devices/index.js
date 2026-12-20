// Apps du domaine « devices » : Affichage externe (2ᵉ écran visiteur), PC Orion OS uniquement.
import { registerApp } from '../../registry.js';
import { html, useEffect, Page, Card, Button, Badge, KV, Async, Empty, useRpc, useAction, rpc, useSession, fmtDateTime, confirmDialog } from '../../ui/kit.js';
import { nui } from '../../api.js';
import { MirrorView, MIRROR_CSS } from '../../shells/mirror.js';

let cssDone = false;
function useMirrorCss() {
  useEffect(() => {
    if (cssDone) return;
    cssDone = true;
    const s = document.createElement('style'); s.textContent = MIRROR_CSS; document.head.appendChild(s);
  }, []);
}

function DisplayApp() {
  useMirrorCss();
  const session = useSession();
  const st = useRpc('devices.screen.state');
  const [run, busy] = useAction();
  const act = (method, params, ok) => run(() => rpc(method, params), ok).then((r) => { st.reload(); return r; });

  const place = async () => {
    if (st.data && st.data.screen && !(await confirmDialog("Déplacer l'écran visiteur ?", "L'écran actuel sera remplacé (masqué par défaut)."))) return;
    // Le client Lua ferme l'interface, lance le placement (gizmo), enregistre puis rouvre Orion OS sur cette app.
    await nui('placeScreen', {});
  };

  return html`<${Page} title="Affichage externe" sub="2ᵉ écran visiteur : seuls des documents publics peuvent y être projetés.">
    <${Async} state=${st}>${(d) => {
      const scr = d.screen;
      return html`<div class="grid c2">
        <${Card} title="Écran visiteur" actions=${scr ? html`<${Badge} tone=${scr.hidden ? '' : 'ok'}>${scr.hidden ? 'Écran noir' : 'Affiché'}</${Badge}>` : null}>
          ${scr ? html`
            <div class="col">
              <${Button} kind=${scr.hidden ? 'primary' : 'danger'} icon=${scr.hidden ? 'eye' : 'power'} busy=${busy}
                onClick=${() => act('devices.screen.hide', { hidden: !scr.hidden }, scr.hidden ? 'Écran affiché.' : 'Écran masqué.')}>
                ${scr.hidden ? "Rallumer l'écran" : 'Masquer / Écran noir'}</${Button}>
              <${KV} items=${[
                ['Poste', d.post.label],
                ['Contenu', scr.content ? scr.content.label : 'Aucun'],
                scr.content && ['Projeté par', `${scr.content.by || '—'} · ${fmtDateTime(scr.content.at)}`],
              ]} />
              <div class="row wrap">
                ${scr.content ? html`<${Button} size="sm" icon="x" busy=${busy} onClick=${() => act('devices.mirror.clear', {}, 'Projection retirée.')}>Retirer le contenu</${Button}>` : null}
                ${session.device === 'pc' ? html`<${Button} size="sm" icon="pin" onClick=${place}>Déplacer l'écran</${Button}>` : null}
                <${Button} size="sm" kind="ghost" icon="trash" busy=${busy} onClick=${async () => { if (await confirmDialog("Retirer l'écran visiteur ?", '', { danger: true, okLabel: 'Retirer' })) act('devices.screen.remove', {}, 'Écran retiré.'); }}>Retirer l'écran</${Button}>
              </div>
            </div>`
          : html`<div class="col">
              <div class="alert info">Aucun écran visiteur n'est posé pour ce poste. Placez-le face au bureau, à moins de quelques mètres.</div>
              <div class="row"><${Button} kind="primary" icon="monitor" onClick=${place}>Poser l'écran visiteur</${Button}></div>
            </div>`}
        </${Card}>
        <${Card} title="Aperçu">
          ${scr && !scr.hidden && scr.content
            ? html`<div class="mirror-preview"><${MirrorView} kind=${scr.content.kind} data=${scr.content.data} /></div>`
            : html`<div class="mirror-preview"></div>`}
          <div class="faint" style="font-size:12px;margin-top:8px">Contenus projetables : ${d.kinds.length ? d.kinds.map((k) => k.label).join(', ') : '—'}.
            Utilisez le bouton « Projeter » dans les applications concernées. Aucune donnée d'enquête, d'analyse ou de note interne ne peut être affichée.</div>
        </${Card}>
      </div>`;
    }}</${Async}>
    ${!st.loading && !st.data && !st.error ? html`<${Empty} />` : null}
  </${Page}>`;
}

registerApp({
  id: 'system.display', title: 'Affichage externe', icon: 'cast', group: 'system', need: 'mcca',
  devices: ['pc'], component: DisplayApp, order: 90, size: [920, 560],
});
