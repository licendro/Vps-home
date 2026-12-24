# Ajouter une app à la tablette (fw-phone) — mémo réutilisable

C'est la méthode reprise de jdev_irs et appliquée dans orion_irs (`client/main.lua`).

## 1. Côté client Lua : déclarer l'app

```lua
local RES = GetCurrentResourceName()

-- Ajout (à refaire après esx:playerLoaded, esx:setJob et le redémarrage de fw-phone)
local ok, res = pcall(function()
    return exports['fw-phone']:AddCustomApp({
        id     = 'mon_app',                              -- identifiant unique
        label  = 'Mon app',                              -- nom sous l'icône
        device = 'tablet',                               -- 'tablet' = la tablette fw-phone
        color  = '#0B1628',                              -- fond de l'icône
        icon   = 'nui://' .. RES .. '/web/icon.png',     -- image servie par TA ressource
        ui     = 'web/index.html',                       -- chemin RELATIF dans ta ressource
    })
end)
local added = ok and res ~= false

-- Retrait (perte du droit, déconnexion)
pcall(function() exports['fw-phone']:RemoveCustomApp('mon_app') end)

-- Ré-inscription quand fw-phone redémarre
AddEventHandler('onClientResourceStart', function(r)
    if r == 'fw-phone' then SetTimeout(1000, Sync) end
end)
```

## 2. Côté page web : charger le SDK fw-phone

fw-phone ajoute `?fwapp=…` à l'URL. Le SDK gère la saisie clavier, la touche Échap et l'ouverture.

```html
<script>
  if (new URLSearchParams(location.search).has('fwapp')) {
    var s = document.createElement('script');
    s.src = 'https://cfx-nui-fw-phone/custom_app/_sdk/fwapp.js';
    s.onload = function () { document.dispatchEvent(new Event('fwapp:loaded')); };
    document.head.append(s);
  }
</script>
```

La page reste chargée entre deux ouvertures. Pour rafraîchir les données à chaque fois qu'on rouvre l'app :

```js
function hook() { if (window.FwApp) window.FwApp.on('show', () => refresh()); }
if (window.FwApp) hook(); else document.addEventListener('fwapp:loaded', hook, { once: true });
```

Pour fermer d'abord une fenêtre interne avant qu'Échap ne ferme la tablette :

```js
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOuverte()) { e.preventDefault(); e.stopPropagation(); fermerModal(); }
}, true);  // true = capture, AVANT fwapp.js
```

## 3. Appels au serveur depuis la page (NUI)

```js
// Dans l'iframe de la tablette, on prend le nom de la ressource dans l'adresse de la page.
const RES = location.hostname.startsWith('cfx-nui-') ? location.hostname.slice(8)
  : (window.GetParentResourceName ? GetParentResourceName() : 'ma_ressource');
fetch(`https://${RES}/monCallback`, { method: 'POST', body: JSON.stringify(data) });
```

Côté Lua, la réponse vient de `RegisterNUICallback('monCallback', function(data, cb) ... cb(resultat) end)`.

## 4. Repli : lastgate_tablet / lb-tablet (même API)

```lua
local host = GetResourceState('lastgate_tablet') == 'started' and 'lastgate_tablet' or 'lb-tablet'
exports[host]:AddCustomApp({
    identifier = 'mon_app', name = 'Mon app', description = '...', developer = 'JDEV',
    defaultApp = true, size = 2048,
    ui   = 'https://cfx-nui-' .. RES .. '/web/index.html',   -- URL COMPLÈTE ici
    icon = 'https://cfx-nui-' .. RES .. '/web/icon.png',
})
exports[host]:RemoveCustomApp('mon_app')
```

Pour lastgate_tablet, on peut ajouter le défilement tactile dans la page :

```js
if (location.ancestorOrigins[0] === 'https://cfx-nui-lastgate_tablet') {
  const d = document.createElement('script');
  d.src = 'https://cfx-nui-lastgate_tablet/html/scroll.js'; d.dataset.tabletApp = '';
  document.head.append(d);
}
```

## 5. fxmanifest

Les pages et les images doivent être listées dans `files { ... }`, par exemple `'web/index.html'`, `'web/*.png'`, `'web/js/*.js'` et `'web/css/*.css'`.

## Sur jdev-studio : c'est lb-tablet
Le serveur n'a pas fw-phone : la tablette installée est **lb-tablet** (`[jdev]/lb-tablet`). orion_irs y ajoute
3 applis (Citoyen, Entreprise, M.C.C.A) avec `exports['lb-tablet']:AddCustomApp({ identifier, name, description,
developer, defaultApp, size, ui, icon })`, `ui` = `https://cfx-nui-orion_irs/web/dist/index.html?embed=1&group=<groupe>`.
Dans ce mode (`?embed=1`), Orion n'affiche ni heure, ni réseau/batterie, ni bouton « ranger » : c'est lb-tablet
qui s'en charge. Il ne reste qu'un bouton Réglages (sons, dock).
