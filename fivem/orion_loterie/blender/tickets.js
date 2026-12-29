// Dessine les tickets (PNG) : node tickets.js <dossier de sortie>. Demande Playwright.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs')
const out = process.argv[2], fonts = path.join(__dirname, '../web/fonts')
const b64 = f => fs.readFileSync(path.join(fonts, f)).toString('base64')
const css = `@font-face{font-family:A;src:url(data:font/woff2;base64,${b64('anybody.woff2')});font-weight:100 900;font-stretch:50% 150%}@font-face{font-family:F;src:url(data:font/woff2;base64,${b64('figtree.woff2')});font-weight:300 900}
*{box-sizing:border-box;margin:0}body{width:1050px;height:600px;position:relative;overflow:hidden;font-family:F}
svg.f{position:absolute;inset:0}h1{position:absolute;left:44px;top:34px;font:800 74px/.95 A;font-stretch:112%;width:960px;letter-spacing:-1px}
.z{position:absolute;left:462px;top:180px;width:546px;height:300px;background:#fff}
.p{position:absolute;left:44px;bottom:30px;font:700 27px F}.d{position:absolute;right:42px;bottom:30px;font:700 27px F}
.c{position:absolute;left:462px;top:180px;width:546px;height:300px;display:grid;place-items:center;font:800 46px A;font-stretch:112%;color:#4a4356;background:repeating-linear-gradient(120deg,#c9c5d2 0 26px,#b3aebf 26px 52px,#d9d6e0 52px 60px)}`
const vault = `<g transform="translate(236 330)"><circle r="150" fill="#8a1226"/><circle r="138" fill="#cfc4dd"/><circle r="138" fill="none" stroke="#8f80a8" stroke-width="12"/>${[...Array(12)].map((_, i) => `<circle cx="${118 * Math.cos(i * Math.PI / 6)}" cy="${118 * Math.sin(i * Math.PI / 6)}" r="8" fill="#6a5a86"/>`).join('')}<circle r="84" fill="#8f80a8"/><circle r="74" fill="#b9accc"/>${[0, 60, 120].map(a => `<rect x="-96" y="-9" width="192" height="18" rx="9" fill="#2a1247" transform="rotate(${a})"/>`).join('')}<circle r="26" fill="#ffcb1f"/><circle r="12" fill="#2a1247"/></g>`
const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#4b1238"><path d="M-7 0C2-60-2-120 14-176l12 4C14-116 18-56 13 0z"/>${[-168, -140, -100, -60, -25, 8, 36].map(a => `<path d="M20-174q50-34 104 6q-54-12-104-6z" transform="rotate(${a} 20 -174)"/>`).join('')}</g>`
const ingot = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0h150l-22-52H22z" fill="#e9b52a"/><path d="M22-52h106l22-26H48z" fill="#ffe38a"/><path d="M150 0l24-28-22-50-24 26z" fill="#a8760f"/><rect x="50" y="-36" width="50" height="20" fill="none" stroke="#a8760f" stroke-width="4"/></g>`
const ball = (x, y, r, c, n) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}"/><circle r="${r * .56}" fill="#fff"/><text y="${r * .2}" text-anchor="middle" font-family="A" font-weight="800" font-size="${r * .58}" fill="#2a1247">${n}</text><ellipse cx="${-r * .4}" cy="${-r * .62}" rx="${r * .26}" ry="${r * .14}" fill="#fff" opacity=".7" transform="rotate(-30)"/></g>`
const G = {
  coffre: { t: "Le Coffre d'État", c: '#ffcb1f', p: '50 $', b: `<rect width="1050" height="600" fill="#e3223f"/>${[...Array(18)].map((_, i) => `<path d="M236 330L${236 + 1200 * Math.cos(i * Math.PI / 9)} ${330 + 1200 * Math.sin(i * Math.PI / 9)}L${236 + 1200 * Math.cos(i * Math.PI / 9 + .17)} ${330 + 1200 * Math.sin(i * Math.PI / 9 + .17)}z" fill="#c9152f"/>`).join('')}${vault}` },
  vespucci: { t: 'Soleil de Vespucci', c: '#fff', p: '20 $', b: `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#f2407a"/><stop offset=".62" stop-color="#ff9d3c"/></linearGradient></defs><rect width="1050" height="600" fill="url(#s)"/><circle cx="246" cy="372" r="140" fill="#ffe25c"/><path d="M0 420h1050v180H0z" fill="#0f8f94"/><path d="M130 440h232M160 466h172M196 492h100" stroke="#ffe25c" stroke-width="10" stroke-linecap="round"/><path d="M0 520q260-60 560 0t490-10v90H0z" fill="#ffd9a0"/>${palm(90, 560, 1.7)}${palm(388, 556, 1.25)}` },
  lingot: { t: 'Lingot Noir', c: '#ffd75e', p: '200 $', b: `<rect width="1050" height="600" fill="#17131c"/><path d="M0 0h420L120 600H0z" fill="#241d2d"/><path d="M620 0h120L440 600H320z" fill="#241d2d"/>${ingot(48, 488)}${ingot(230, 488)}${ingot(139, 408)}` },
  grand: { t: 'Grand Tirage', c: '#fff', p: '100 $', b: `<rect width="1050" height="600" fill="#5a2aa6"/><circle cx="236" cy="350" r="190" fill="#6f3cc2"/>${ball(150, 300, 72, '#e3223f', 7)}${ball(300, 268, 62, '#ffcb1f', 21)}${ball(210, 428, 80, '#1aa79c', 3)}${ball(356, 396, 58, '#ff7a3c', 16)}`, tir: 1 },
}
;(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1050, height: 600 } })
  for (const [id, g] of Object.entries(G)) for (const couvert of g.tir ? [0] : [0, 1]) {
    const zone = g.tir ? `<div class="z" style="display:grid;place-content:center;text-align:center;color:#2a1247"><b style="font:800 40px A">Numéro au dos</b><span style="font:600 27px F;margin-top:10px">Gagnants tirés au sort<br>en public</span></div>` : '<div class="z"></div>' + (couvert ? '<div class="c">Grattez ici</div>' : '')
    await p.setContent(`<style>${css}</style><svg class="f" viewBox="0 0 1050 600">${g.b}</svg><h1 style="color:${g.c}">${g.t}</h1>${zone}<div class="p" style="color:${id === 'vespucci' ? '#4b1238' : '#fff'}">${g.tir ? 'Un numéro, une chance' : ''}</div><div class="d" style="color:${id === 'vespucci' ? '#4b1238' : '#fff'}">${g.tir ? 'Loterie du M.C.C.A.' : '3 montants identiques : gagné'}</div>`)
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150)
    await p.screenshot({ path: `${out}/ticket_${id}${couvert ? '_couvert' : ''}.png` })
  }
  await b.close()
})()
