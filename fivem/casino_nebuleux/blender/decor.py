# Decor riche Orion (exec dans furnish.py) : vrais bars, hall d'accueil habille, moquette casino, lustres, colonnes,
# ecrans jackpot, distributeurs, kiosques caisse. Toujours AUCUN outil de jeu.
from PIL import ImageDraw as _D, ImageFont as _F
_FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def _save(a, n): _Im.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).save(os.path.join(TEX, n + '.png'))
# moquette de casino : fond bordeaux/bleu nuit, motif etoiles et losanges or (tuile 3 m)
def _moquette(n, base, accent, alt):
    N = 512; im = _Im.new('RGB', (N, N), base); d = _D.Draw(im)
    for i in range(0, N, 128):
        for j in range(0, N, 128):
            d.polygon([(i + 64, j + 8), (i + 120, j + 64), (i + 64, j + 120), (i + 8, j + 64)], outline=accent, width=5)
            d.polygon([(i + 64, j + 30), (i + 98, j + 64), (i + 64, j + 98), (i + 30, j + 64)], fill=alt)
            for a in range(4):
                t = a * math.pi / 2; cx, cy = i + 64 + 52 * math.cos(t + math.pi / 4) * 1.2, j + 64 + 52 * math.sin(t + math.pi / 4) * 1.2
                d.polygon([(cx, cy - 9), (cx + 3, cy - 3), (cx + 9, cy), (cx + 3, cy + 3), (cx, cy + 9), (cx - 3, cy + 3), (cx - 9, cy), (cx - 3, cy - 3)], fill=accent)
            d.ellipse((i + 58, j + 58, i + 70, j + 70), fill=accent)
    a = np.asarray(im).astype(float) / 255 * (1 + .08 * (np.random.default_rng(5).random((N, N, 1)) - .5)); _save(a, n)
_moquette('moquette', (92, 14, 26), (205, 160, 70), (22, 30, 70))
_moquette('moquette_vip', (18, 22, 52), (215, 172, 82), (70, 10, 24))
# bouteilles : 3 rangees par metre, verres colores sur fond miroir sombre
_b = np.zeros((256, 256, 3)) + (.08, .07, .06); _rg = np.random.default_rng(9)
for row in range(3):
    y1 = 85 * row + 80
    for k in range(16):
        x = 4 + k * 16; h = int(_rg.integers(40, 70)); c = _rg.choice([(.45, .25, .08), (.15, .35, .12), (.8, .75, .6), (.55, .1, .1), (.2, .3, .55), (.9, .6, .15)])
        _b[y1 - h:y1, x:x + 11] = c; _b[y1 - h - 14:y1 - h, x + 3:x + 8] = c; _b[y1 - h + 12:y1 - h + 26, x + 1:x + 10] = (.92, .88, .75)
    _b[y1:y1 + 4] = (.9, .7, .35)
_save(_b, 'bouteilles_bar')
_solid('led', (1.0, .72, .38), .02); _solid('cristal', (1.0, .93, .78), .05); _solid('miroir', (.32, .30, .28), .08); _solid('fleurs', (.75, .08, .12), .3)
_solid('laiton', (.80, .62, .30), .08)
# ecran jackpot (UV 0..1 sur la face)
_jw, _jh = 1024, 384; _j = _Im.new('RGB', (_jw, _jh), (8, 6, 20)); _d = _D.Draw(_j)
_d.rectangle((6, 6, _jw - 7, _jh - 7), outline=(230, 180, 70), width=10)
for k in range(28): _d.ellipse((20 + k * 36, 18, 34 + k * 36, 32), fill=(255, 210, 110)); _d.ellipse((20 + k * 36, _jh - 32, 34 + k * 36, _jh - 18), fill=(255, 210, 110))
_f1 = _F.truetype(_FB, 120); _f2 = _F.truetype(_FB, 74)
for t, f, y, c in (('JACKPOT', _f1, 40, (255, 205, 80)), ('1 254 870 $', _f2, 200, (255, 80, 80))):
    w = _d.textlength(t, font=f); _d.text(((_jw - w) / 2, y), t, font=f, fill=c)
_j.save(os.path.join(TEX, 'jackpot.png'))

def _emis(name, tex, k, tile=1):
    m = mat(name, (1, 1, 1), .3, 0, 1, tex, tile); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    nt.links.new(nt.nodes['Image Texture'].outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k
    m['sz_shader'] = 'emissive.sps'; return m
M.update(moquette=mat('Moquette', (.4, .08, .1), .95, 0, 1, 'moquette', 3), moquette_vip=mat('Moquette_VIP', (.1, .1, .25), .95, 0, 1, 'moquette_vip', 3),
         bouteilles=mat('Bouteilles_bar', (.4, .3, .2), .15, 0, 1, 'bouteilles_bar', 1), led=_emis('LED', 'led', 4), cristal=_emis('Cristal', 'cristal', 3),
         miroir=mat('Miroir', (.3, .3, .3), .05, 1, 1, 'miroir', 1), fleurs=mat('Fleurs', (.7, .1, .1), .7, 0, 1, 'fleurs', 1),
         laiton=mat('Laiton', (.8, .6, .3), .25, .95, 1, 'laiton', 1), jackpot=_emis('Ecran_jackpot', 'jackpot', 2.5))
M['verre'] = M['vint']; M['medaillon'] = _emis('Logo_Medaillon', 'logo_medaillon', .6)

# Prop.quad : face a UV 0..1 (ecrans) conservee apres la projection cubique
_done0 = Prop.done
def _quad(s, a, b, c, d, m):
    v = [s.bm.verts.new(p) for p in (a, b, c, d)]; f = s.bm.faces.new(v); f.material_index = s.mi(m)
    s.__dict__.setdefault('_q', []).append(f); return s
def _done(s):
    s.bm.faces.index_update(); qi = [f.index for f in s.__dict__.get('_q', [])]; nm = s.name; _done0(s); me = LIB[nm]; uv = me.uv_layers.active
    for i in qi:
        for l, t in zip(me.polygons[i].loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[l].uv = t
Prop.quad = _quad; Prop.done = _done
def band(p, r, z0, z1, m, n=16, t=.06):                      # cerclage fin (anneau ouvert)
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        for rr in (r - t / 2, r + t / 2): pass
        q = [(r * math.cos(a0), r * math.sin(a0)), (r * math.cos(a1), r * math.sin(a1))]
        v = [p.bm.verts.new((x, y, z)) for z in (z0, z1) for x, y in q]
        p.bm.faces.new((v[0], v[1], v[3], v[2])).material_index = p.mi(m)
def ring(p, r, z0, z1, m, n=16, t=.05):                       # anneau creux : n barreaux fins
    for k in range(n):
        a = 2 * math.pi * k / n; x, y = r * math.cos(a), r * math.sin(a); p.box(x - t, x + t, y - t, y + t, z0, z1, m)

# ------------------------------------------------ props
L = M['laiton']
p = Prop('bar_module')            # comptoir 2 m, face client vers -y
p.box(-1, 1, -.35, .35, .1, 1.02, M['noyer']).box(-1, 1, -.33, .35, 0, .1, M['noir'])
for x in (-.98, -.5, 0, .5, .98): p.box(x - .025, x + .025, -.37, -.35, .1, 1.0, L)
p.box(-1, 1, -.4, -.36, .92, .97, M['led'])                                         # bandeau LED sous plateau
p.box(-1.02, 1.02, -.5, .42, 1.02, 1.08, M['marbre']).box(-1.02, 1.02, -.52, -.5, 1.02, 1.08, L)
p.box(-1, 1, -.64, -.58, .2, .25, L)
for x in (-.8, 0, .8): p.box(x - .02, x + .02, -.58, -.35, .2, .25, L)               # repose-pied laiton
p.box(-1, 1, .35, .65, .78, .82, M['chrome']).box(-1, 1, .6, .65, 0, .78, M['chrome'])  # plan de travail barman
p.box(-.8, -.3, .38, .62, .82, .9, M['chrome']).box(.3, .8, .38, .62, .82, .86, M['verre']); p.done()
p = Prop('bar_angle'); p.box(-.5, .5, -.5, .5, .1, 1.02, M['noyer']).box(-.52, .52, -.52, .52, 1.02, 1.08, M['marbre']).box(-.5, .5, -.5, .5, 0, .1, M['noir'])
p.box(-.54, .54, -.54, -.5, .92, .97, M['led']).box(-.54, -.5, -.54, .54, .92, .97, M['led']); p.done()
def backbar(name, double):
    p = Prop(name); ys = (-1, 1) if double else (-1,)
    p.box(-1, 1, -.3 if not double else -.6, .3 if not double else .6, 0, .95, M['noyer']).box(-1.02, 1.02, -.32 if not double else -.62, .32 if not double else .62, .95, 1.0, M['marbre'])
    p.box(-1, 1, -.05 if double else .22, .05 if double else .3, 1.0, 3.0, M['miroir'])
    for s in ys:
        y0, y1 = (s * .05, s * .32) if double else (-.05, .22)
        y0, y1 = min(y0, y1), max(y0, y1)
        for z in (1.25, 1.75, 2.25):
            p.box(-.98, .98, y0, y1, z - .03, z, M['led'] if z == 1.25 else M['verre']); p.box(-.96, .96, y0 + .03, y1 - .03, z, z + .32, M['bouteilles'])
        p.box(-.98, .98, y0, y1, 2.75, 2.82, M['led'])
    p.box(-1.02, 1.02, -.34 if double else -.06, .34 if double else .32, 3.0, 3.25, L)
    for x in (-1.0, 1.0): p.box(x - .03, x + .03, -.34 if double else -.06, .34 if double else .32, 1.0, 3.0, L)
    p.done()
backbar('backbar', False); backbar('backbar_double', True)
p = Prop('tireuse'); p.box(-.35, .35, -.05, .05, 0, .02, M['chrome']).box(-.04, .04, -.04, .04, 0, .4, M['chrome']).box(-.35, .35, -.05, .05, .4, .5, M['chrome'])
for x in (-.25, -.08, .08, .25): p.box(x - .015, x + .015, -.12, -.05, .38, .42, L).box(x - .012, x + .012, -.12, -.1, .42, .55, M['noir'])
p.done()
p = Prop('caisse_bar'); p.box(-.2, .2, -.15, .15, 0, .12, M['noir']).box(-.15, .15, -.02, .02, .12, .35, M['noir']).quad((-.14, -.025, .14), (.14, -.025, .14), (.14, -.025, .33), (-.14, -.025, .33), M['ecran']); p.done()
p = Prop('tabouret_bar'); p.cyl(0, 0, .24, 0, .03, L, 12).cyl(0, 0, .035, .03, .72, L, 8).cyl(0, 0, .19, .28, .3, L, 12)
p.cyl(0, 0, .23, .72, .82, M['velours'], 12).box(-.2, .2, .15, .22, .82, 1.15, M['velours']).box(-.02, .02, .18, .2, .76, .84, L); p.done()
p = Prop('rack_verres')           # porte-verres suspendu 4 x .8 m (z local 0 = bas)
p.box(-2, 2, -.4, .4, .25, .3, L).box(-2, 2, -.42, -.38, 0, .3, L).box(-2, 2, .38, .42, 0, .3, L)
for x in (-1.8, -1.2, -.6, 0, .6, 1.2, 1.8):
    for y in (-.25, 0, .25): p.cyl(x, y, .04, .02, .2, M['verre'], 6, .05)
for x in (-1.6, 1.6): p.box(x - .01, x + .01, -.01, .01, .3, 2.0, L)
p.box(-2.05, 2.05, -.45, .45, -.08, -.02, M['led']); p.done()
p = Prop('suspension'); p.cyl(0, 0, .008, .45, 1.6, M['noir'], 4).cyl(0, 0, .22, .15, .45, L, 12, .05).cyl(0, 0, .12, .12, .16, M['cristal'], 10); p.done()
p = Prop('lustre')                 # 2.3 m de haut, z local 0 = bas
for r, z in ((1.5, .3), (1.05, .95), (.6, 1.55)):
    ring(p, r, z, z + .55, M['cristal'], 18 if r > 1 else 12, .035); band(p, r, z + .5, z + .62, L, 18); band(p, r, z - .04, z + .06, L, 18)
    p.box(-r, r, -.025, .025, z + .55, z + .6, L).box(-.025, .025, -r, r, z + .55, z + .6, L)
p.cyl(0, 0, .1, 0, .4, M['cristal'], 8, .02).cyl(0, 0, .04, .3, 2.3, L, 6).cyl(0, 0, .35, 2.2, 2.3, L, 12); p.done()
p = Prop('lustre_atrium')          # piece maitresse de l'atrium, 9 m de haut
for r, z in ((4.2, 0.6), (3.4, 2.4), (2.6, 4.0), (1.7, 5.4), (.9, 6.6)):
    ring(p, r, z, z + 1.3 - r * .12, M['cristal'], 28 if r > 3 else 20, .05); band(p, r, z + 1.2 - r * .12, z + 1.42 - r * .12, L, 28); band(p, r, z - .05, z + .1, L, 28)
    p.box(-r, r, -.04, .04, z + 1.3 - r * .12, z + 1.38 - r * .12, L).box(-.04, .04, -r, r, z + 1.3 - r * .12, z + 1.38 - r * .12, L)
p.cyl(0, 0, .3, 0, .8, M['cristal'], 10, .02).cyl(0, 0, .08, .4, 9.0, L, 6)
for k in range(6):
    a = k * math.pi / 3; p.box(-.03, .03, -.03, .03, 1.2, 9.0, L) if False else None
p.cyl(0, 0, 1.2, 8.8, 9.0, L, 16); p.done()
p = Prop('colonne')                # colonne decorative 5.1 m (marbre, bagues laiton)
p.box(-.5, .5, -.5, .5, 0, .35, L).box(-.42, .42, -.42, .42, .35, 4.7, M['marbre']).box(-.5, .5, -.5, .5, 4.7, 5.1, L)
for z in (1.2, 1.3, 3.6, 3.7): p.box(-.44, .44, -.44, .44, z, z + .04, L)
for s in (-1, 1): p.box(s * .43 - .01, s * .43 + .01, -.3, .3, .6, 4.4, M['led']); p.box(-.3, .3, s * .43 - .01, s * .43 + .01, .6, 4.4, M['led'])
p.done()
p = Prop('file_attente')           # 4 poteaux laiton + cordons velours, 4.5 m selon x
for k in range(4):
    x = -2.25 + k * 1.5; p.cyl(x, 0, .17, 0, .04, L, 10).cyl(x, 0, .025, .04, .95, L, 6).cyl(x, 0, .045, .95, 1.02, L, 8)
    if k < 3: p.box(x + .05, x + 1.45, -.025, .025, .78, .86, M['velours']).box(x + .5, x + 1.0, -.025, .025, .72, .8, M['velours'])
p.done()
p = Prop('chariot_bagages'); p.box(-.55, .55, -.35, .35, .12, .17, L).box(-.6, -.55, -.03, .03, .17, 1.9, L).box(.55, .6, -.03, .03, .17, 1.9, L).box(-.6, .6, -.03, .03, 1.85, 1.95, L)
p.box(-.6, .6, -.03, .03, 1.85, 1.95, L).cyl(-.45, -.25, .07, 0, .14, M['noir'], 8).cyl(.45, -.25, .07, 0, .14, M['noir'], 8).cyl(-.45, .25, .07, 0, .14, M['noir'], 8).cyl(.45, .25, .07, 0, .14, M['noir'], 8)
p.box(-.45, .1, -.28, .02, .17, .85, M['cuir']).box(.12, .5, -.25, .1, .17, .6, M['noir']).box(-.35, .35, -.2, .2, .85, 1.1, M['velours']); p.done()
p = Prop('pouf_rond'); p.cyl(0, 0, 1.6, 0, .45, M['velours'], 20).cyl(0, 0, 1.62, .45, .5, L, 20).cyl(0, 0, .75, .5, 1.1, M['velours'], 16)
p.cyl(0, 0, .45, 1.1, 1.6, M['marbre'], 12, .55).blob(0, 0, 2.1, .8, .8, .6, M['feuille']).blob(.2, .1, 2.4, .5, .5, .35, M['fleurs']).blob(-.3, -.2, 2.25, .35, .35, .3, M['fleurs']); p.done()
p = Prop('bouquet'); p.cyl(0, 0, .3, 0, .9, M['marbre'], 10, .38).cyl(0, 0, .39, .9, .95, L, 10).blob(0, 0, 1.5, .7, .7, .6, M['feuille']).blob(.15, .1, 1.8, .45, .45, .35, M['fleurs']).blob(-.25, -.15, 1.65, .35, .35, .3, M['fleurs']); p.done()
p = Prop('tapis'); p.box(-2.5, 2.5, -1.75, 1.75, 0, .015, M['moquette_vip']).box(-2.55, 2.55, -1.8, -1.75, 0, .016, L).box(-2.55, 2.55, 1.75, 1.8, 0, .016, L)
p.box(-2.55, -2.5, -1.8, 1.8, 0, .016, L).box(2.5, 2.55, -1.8, 1.8, 0, .016, L); p.done()
p = Prop('atm'); p.box(-.4, .4, -.35, .35, 0, 1.75, M['noir']).box(-.42, .42, -.37, .37, 1.75, 1.95, L).box(-.42, .42, -.37, -.33, 1.0, 1.04, L)
p.quad((-.28, -.36, 1.12), (.28, -.36, 1.12), (.28, -.36, 1.6), (-.28, -.36, 1.6), M['ecran']).box(-.3, .3, -.5, -.35, .95, 1.0, M['chrome']).box(-.35, .35, -.37, -.36, 1.78, 1.92, M['led']); p.done()
p = Prop('ecran_jackpot')          # double face 4 x 1.5, suspendu (z local 0 = bas)
p.box(-2.1, 2.1, -.12, .12, -.1, 1.6, M['noir']).box(-2.15, 2.15, -.14, .14, 1.6, 1.68, L).box(-2.15, 2.15, -.14, .14, -.18, -.1, L)
p.quad((-2, -.13, 0), (2, -.13, 0), (2, -.13, 1.5), (-2, -.13, 1.5), M['jackpot']).quad((2, .13, 0), (-2, .13, 0), (-2, .13, 1.5), (2, .13, 1.5), M['jackpot'])
for x in (-1.6, 1.6): p.box(x - .01, x + .01, -.01, .01, 1.68, 3.0, L)
p.done()
p = Prop('banquette'); p.box(-1.5, 1.5, -.3, .3, 0, .45, M['velours']).box(-1.5, 1.5, .2, .35, .45, 1.2, M['velours'])
for k in range(5): p.box(-1.5 + k * .6 + .02, -1.5 + (k + 1) * .6 - .02, .3, .36, .55, 1.15, M['velours'])
p.box(-1.52, 1.52, -.32, .37, 1.2, 1.26, L).box(-1.5, 1.5, -.28, .28, 0, .06, L); p.done()
p = Prop('kiosque_caisse')         # petite caisse de jetons 3 x 2 m (face -y)
p.box(-1.5, 1.5, -1, 1, 0, 1.1, M['noyer']).box(-1.55, 1.55, -1.05, 1.05, 1.1, 1.16, M['marbre']).box(-1.5, 1.5, -1.02, -.98, .95, 1.0, M['led'])
p.box(-1.5, 1.5, -.95, -.9, 1.16, 2.5, M['verre']).box(-1.5, -1.45, -1, 1, 1.16, 2.5, M['verre']).box(1.45, 1.5, -1, 1, 1.16, 2.5, M['verre'])
p.box(-1.55, 1.55, -1.05, 1.05, 2.5, 2.8, L).box(-1.5, 1.5, .9, 1, 1.1, 2.5, M['noyer']); p.done()
p = Prop('banque_accueil')         # module de reception 2 m (face client -y) : plateau bas personnel + tablette haute client
p.box(-1, 1, -.4, .45, 0, .76, M['noyer']).box(-1, 1, -.4, -.25, .76, 1.12, M['noyer'])
p.box(-1.02, 1.02, -.5, -.22, 1.12, 1.17, M['marbre']).box(-1.02, 1.02, -.42, .48, .76, .8, M['marbre'])
for x in (-.66, 0, .66): p.box(x - .03, x + .03, -.42, -.4, .05, 1.1, L)
p.box(-1, 1, -.52, -.48, 0, .05, M['led']).box(-1, 1, -.48, -.42, 1.07, 1.1, M['led'])
p.box(-.4, -.1, .1, .4, .8, .82, M['noir']).box(-.35, -.15, .3, .33, .82, 1.15, M['noir']).quad((-.33, .295, .85), (-.17, .295, .85), (-.17, .295, 1.13), (-.33, .295, 1.13), M['ecran']); p.done()
p = Prop('mur_accueil')            # mur de fond de reception 9 x 4.3 m (face -y), tasseaux bois + cadre laiton
p.box(-4.5, 4.5, 0, .25, 0, 4.3, M['noyer'])
for k in range(31): x = -4.35 + k * .29; p.box(x - .05, x + .05, -.08, 0, .1, 4.2, M['noyer'] if k % 2 else M['noir'])
p.box(-4.55, 4.55, -.12, .26, 4.3, 4.45, L).box(-4.55, 4.55, -.12, -.08, 0, .1, M['led']).box(-2.6, 2.6, -.14, -.1, 1.5, 4.0, M['noir']); p.done()
p = Prop('podium_jeton')           # podium tournant avec jeton geant Orion
p.cyl(0, 0, 1.8, 0, .4, M['marbre'], 24).cyl(0, 0, 1.85, .4, .48, L, 24).cyl(0, 0, 1.9, .05, .12, M['led'], 24)
bm2 = Prop('_tmp')
p.cyl(0, 0, .15, .48, .9, L, 10)
# jeton vertical : cylindre couche (axe y)
for k in range(16):
    a0, a1 = 2 * math.pi * k / 16, 2 * math.pi * (k + 1) / 16; r = 1.3; z0 = 2.25
    v = [p.bm.verts.new(q) for q in ((r * math.cos(a0), -.15, z0 + r * math.sin(a0)), (r * math.cos(a1), -.15, z0 + r * math.sin(a1)), (r * math.cos(a1), .15, z0 + r * math.sin(a1)), (r * math.cos(a0), .15, z0 + r * math.sin(a0)))]
    p.bm.faces.new(v).material_index = p.mi(M['velours'] if k % 2 else M['literie'])
for s in (-1, 1):
    v = [p.bm.verts.new((1.3 * math.cos(2 * math.pi * k / 16), s * .15, 2.25 + 1.3 * math.sin(2 * math.pi * k / 16))) for k in range(16)]
    p.bm.faces.new(v if s > 0 else v[::-1]).material_index = p.mi(M['velours'])
p.quad((-.85, -.16, 1.4), (.85, -.16, 1.4), (.85, -.16, 3.1), (-.85, -.16, 3.1), M['medaillon'] if 'medaillon' in M else M['laiton'])
p.quad((.85, .16, 1.4), (-.85, .16, 1.4), (-.85, .16, 3.1), (.85, .16, 3.1), M['medaillon'] if 'medaillon' in M else M['laiton'])
p.done(); bm2.bm.free()
p = Prop('table_haute'); p.cyl(0, 0, .4, 1.05, 1.09, M['marbre'], 14).cyl(0, 0, .05, 0, 1.05, L, 8).cyl(0, 0, .28, 0, .03, L, 12); p.done()

# ------------------------------------------------ helpers de pose
def H(lv): z, h = LVZ[lv]; return h - .9 - .07                # hauteur sous dalle depuis le sol fini
def run(lib, x0, y0, n, step, lv, rot, axis='x', dz=0):
    for k in range(n): put(lib, x0 + (k * step if axis == 'x' else 0), y0 + (k * step if axis == 'y' else 0), lv, rot, dz)
def bar_line(lv, x0, y0, n, rot, axis, stools=True, back_off=2.0, pend=True):
    """Comptoir de n modules de 2 m (centres le long de axis), arriere-bar a back_off derriere, tabourets devant."""
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); fx, fy = s, -c   # direction client (-y local tourne)
    for k in range(n):
        x = x0 + (2 * k if axis == 'x' else 0); y = y0 + (2 * k if axis == 'y' else 0)
        put('bar_module', x, y, lv, rot); put('backbar', x - fx * back_off, y - fy * back_off, lv, rot)
        if stools:
            for d in (-.55, .55): put('tabouret_bar', x + fx * 1.0 + (d if axis == 'x' else 0), y + fy * 1.0 + (d if axis == 'y' else 0), lv, rot)
        if pend and lv: put('suspension', x, y, lv, 0, H(lv) - 1.6)
    xm = x0 + (n - 1) * (1 if axis == 'x' else 0); ym = y0 + (n - 1) * (1 if axis == 'y' else 0)
    put('tireuse', xm, ym, lv, rot, 1.08); put('caisse_bar', x0, y0, lv, rot, 1.08)
    if lv: put('rack_verres', xm - fx * 1.0, ym - fy * 1.0, lv, rot + (0 if axis == 'x' else 0), H(lv) - 2.0)
def moquette(lv, rects, m):
    for x0, x1, y0, y1 in rects: box(f'N{lv}_Moquette', x0, x1, y0, y1, LVZ[lv][0] + .07, LVZ[lv][0] + .085, m)

# ------------------------------------------------ N1 : grand bar ilot (remplace l'ancien comptoir) + hall + salle des machines
for k in range(4):
    x = -12.5 + 2 * k
    put('bar_module', x, -9.0, 1, 180); put('bar_module', x, -13.4, 1, 0)
    for d in (-.55, .55): put('tabouret_bar', x + d, -8.0, 1, 180); put('tabouret_bar', x + d, -14.4, 1, 0)
    put('suspension', x, -9.0, 1, 0, H(1) - 1.6); put('suspension', x, -13.4, 1, 0, H(1) - 1.6)
for sx in (-1, 1):
    xe = -9.5 + sx * 4.6; put('bar_module', xe, -11.2, 1, sx * 90)
    for d in (-.55, .55): put('tabouret_bar', xe + sx * 1.0, -11.2 + d, 1, sx * 90)
    put('bar_angle', xe, -9.0, 1); put('bar_angle', xe, -13.4, 1)
put('backbar_double', -10.5, -11.2, 1, 0); put('backbar_double', -8.5, -11.2, 1, 0)
put('rack_verres', -9.5, -11.2, 1, 0, H(1) - 1.9)
for x in (-11.5, -7.5): put('tireuse', x, -9.0, 1, 180, 1.08); put('tireuse', x, -13.4, 1, 0, 1.08)
put('caisse_bar', -13.0, -9.0, 1, 180, 1.08); put('caisse_bar', -6.0, -13.4, 1, 0, 1.08)
for x, y in ((-15.4, -9.5), (-15.4, -12.8), (-3.6, -9.5), (-3.6, -12.8)): put('table_haute', x, y, 1); chairs_around(x, y, 1, .75, 3, 90, 'tabouret_bar')
# hall d'accueil
put('mur_accueil', 22.45, 0, 1, 90)
for y in (-3, -1, 1, 3): put('banque_accueil', 24.4, y, 1, 90); put('chaise_bureau', 23.3, y, 1, -90)
put('bar_angle', 24.4, -4.5, 1); put('bar_angle', 24.4, 4.5, 1)
for y in (-1.3, 1.3): put('file_attente', 28.2, y, 1, 0)
put('lustre', 27.5, 0, 1, 0, H(1) - 2.3); put('lustre', 25, 9.5, 1, 0, H(1) - 2.3); put('lustre', 27.5, -6, 1, 0, H(1) - 2.3)
put('tapis', 29.5, 10, 1, 0); put('tapis', 29.5, -5.5, 1, 0)
put('pouf_rond', 24.5, 9.5, 1)
for y in (6.2, 7.4): put('chariot_bagages', 31.0, y, 1, 90)
put('banque_accueil', 20.0, 13.5, 1, 180); put('banque_accueil', 22.0, 13.5, 1, 180); put('chaise_bureau', 21, 14.7, 1, 180)    # conciergerie / bagagerie
put('etagere', 21, 15.2, 1, 180)
for x in (19.0, 20.0, 21.0): put('atm', x, -8.0, 1, 180)
for x, y in ((31.2, 14.8), (31.2, -7.6), (18.6, 6.5), (18.6, -4.5)): put('bouquet', x, y, 1)
for x, y in ((26.5, 13.8), (26.5, -7.6)): put('colonne', x, y, 1)
put('ecran_jackpot', 18.2, 0, 1, 90, H(1) - 3.0)
for y in (-3, 3): put('banquette', 31.5, y + (4 if y > 0 else -4) * 0, 1, 90) if False else None
# salle des machines N1 : moquette, colonnes, lustres, ecrans, banquettes, podium de l'atrium
moquette(1, [(-16, -8, -7.6, 8.4), (8, 18, -8.6, 8.4), (-8, 8, -7.6, -6), (-8, 8, 6, 8.4)], M['moquette'])
for x, y in ((-12, -4.5), (-12, 4.5), (12.5, -4.5), (12.5, 4.5)): put('colonne', x, y, 1)
for x, y in ((-12, 0), (12.5, 0), (13, 6.5), (13, -6.5)): put('lustre', x, y, 1, 0, H(1) - 2.3)
put('podium_jeton', 0, 0, 1, 90)
for a in range(4):
    t = math.radians(45 + 90 * a); put('banquette', 3.3 * math.cos(t), 3.3 * math.sin(t), 1, math.degrees(t) + 90)
put('ecran_jackpot', 0, -6.6, 1, 0, H(1) - 3.0); put('ecran_jackpot', 0, 6.6, 1, 0, H(1) - 3.0)
put('banquette', -15.6, 6.7, 1, 90); put('banquette', 17.6, -5.5, 1, -90); put('banquette', 17.6, 5.5, 1, -90)
for x in (7.0, 8.0): put('atm', x, -8.6, 1, 180)
# lustre maitre dans le vide de l'atrium (N1 -> sous-face N4)
put('lustre_atrium', 0, 0, 3, 0, LVZ[4][0] - .9 - 9.0 - LVZ[3][0] - .07)

# ------------------------------------------------ N2 : bar du restaurant, salle des tables
bar_line(2, -19.6, -3.0, 5, -90, 'y', back_off=1.9)
for x, y in ((-20.4, -5.0), (-20.4, 7.0)): put('bouquet', x, y, 2)
moquette(2, [(-16, -8, -15.2, 8.4), (8, 18, -15.2, 8.4), (-8, 8, -15.2, -6), (-8, 8, 6, 8.4)], M['moquette'])
for x, y in ((-12, -11), (-12, 4), (4, -11), (-4, -11)): put('colonne', x, y, 2)
for x, y in ((-12, -3.5), (0, -10.5), (13, -10.5), (13, 2)): put('lustre', x, y, 2, 0, H(2) - 2.3)
put('kiosque_caisse', 15.5, -13.8, 2, 180); put('atm', 17.4, -9.5, 2, -90); put('atm', 17.4, -8.5, 2, -90)
put('ecran_jackpot', -12, -7.2, 2, 0, H(2) - 3.0); put('ecran_jackpot', 13, 7.6, 2, 0, H(2) - 3.0)
for x in (-14.5, -1.5, 10.5): put('banquette', x, -15.0, 2, 0) if False else None
for x, y in ((-15.4, 8.0), (17.4, 8.0), (-15.4, -15.0)): put('bouquet', x, y, 2)
for k, x in enumerate((-28, -24.5)): put('lustre', x, 5, 2, 0, H(2) - 2.3)            # restaurant

# ------------------------------------------------ N3 : bar VIP, high limit
bar_line(3, 27.4, -5.0, 3, -90, 'y', back_off=2.0)
moquette(3, [(-16, -8, -15.2, 8.4), (8, 18, -15.2, 8.4), (-8, 8, -15.2, -6), (-8, 8, 6, 8.4)], M['moquette_vip'])
moquette(3, [(22.2, 31.8, -8.3, 1.8)], M['moquette_vip'])
for x, y in ((-12, -11), (-12, 4), (12, -11), (12, 4)): put('colonne', x, y, 3)
for x, y in ((-12, -3.5), (0, -10.5), (12, -3.5), (27, -3)): put('lustre', x, y, 3, 0, H(3) - 2.3)
put('kiosque_caisse', 15.5, -13.8, 3, 180); put('ecran_jackpot', 12, 7.6, 3, 0, H(3) - 3.0)
for x, y in ((-15.4, 8.0), (17.4, 8.0), (-15.4, -15.0), (17.4, -15.0)): put('bouquet', x, y, 3)
put('tapis', 23.8, -5.5, 3, 90); put('tapis', 23.8, .2, 3, 90)

# ------------------------------------------------ N4 : couloir de l'hotel
for x in (-29, -23, -17, -5, 1, 7, 13): put('suspension', x, 0, 4, 0, H(4) - 1.6)
moquette(4, [(-32, 18, -1.4, 1.4)], M['moquette'])

# ------------------------------------------------ exterieur : bar de la terrasse refait
bar_line(0, 23.0, -25.5, 4, 180, 'x', back_off=2.2, pend=False)
put('bar_angle', 21.5, -25.5, 0); put('bar_angle', 30.5, -25.5, 0)
for x in (18, 34): put('table_haute', x, -24, 0); chairs_around(x, -24, 0, .75, 3, 90, 'tabouret_bar')
