// Capture les etats de l'ecran DUI (1024x512). Usage : node tools/screenshot_screens.js
// -> tools/previews/screen_*.png ; screen_welcome.png sert de texture d'ecran par defaut du modele.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 512 } });
  for (const [name, wait] of [['welcome', 300], ['pin', 300], ['wrong', 300], ['surprise', 2600], ['takecard', 2600]]) {
    await page.goto('file://' + path.join(root, 'web/index.html') + '#' + name);
    await page.reload();
    await page.waitForTimeout(wait);
    await page.screenshot({ path: path.join(root, `tools/previews/screen_${name}.png`) });
  }
  await browser.close();
})();
