// Captures des ecrans DUI des appareils -> textures par defaut des modeles (tools/previews/dev_*.png)
const { chromium } = require('playwright'); const path = require('path');
const root = path.resolve(__dirname, '..');
const dev = JSON.parse(require('fs').readFileSync(path.join(root, 'shared/devices.json')));
const demos = {
  safe: null, keypad: null, rack: null,
  vend: { title: 'Boissons fraiches', big: 'CHOISIR', sub: 'Lettre + chiffre puis OK',
          list: [{ k: 'A1', v: 'Eau', tag: '$4' }, { k: 'A2', v: 'Sprunk', tag: '$6' }, { k: 'B1', v: 'Burger', tag: '$12' }, { k: 'B2', v: 'Mustard', tag: '$5' }] },
};
(async () => {
  const b = await chromium.launch();
  for (const t of Object.keys(demos)) {
    const [w, h] = dev[t].screen.px;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const q = demos[t] ? '&demo=' + encodeURIComponent(JSON.stringify(demos[t])) : '';
    await p.goto('file://' + path.join(root, 'web/device.html') + '?t=' + t + q);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(root, 'tools/previews', `dev_${t}.png`) });
  }
  await b.close();
})();
