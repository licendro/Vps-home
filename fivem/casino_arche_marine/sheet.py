"""Planche concept facon 'L'Arche Marine' : rendu 3D + 4 plans de niveaux avec etiquettes.
Usage : python sheet.py  (lit plans/concept_render.png produit par blender/hero.py)"""
import os, numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.colors as mc
from matplotlib.patches import Rectangle, Circle
from shapely.geometry import box
from plans import hull, interior, patch, furniture, draw_core, scalebar, OUT
from layout import LEVELS, ROOMS, CORES, CAT, ATRIUM
LV = {l['id']: l for l in LEVELS}
INK = '#3a3a3a'
plt.rcParams.update({'font.family': 'DejaVu Sans'})

def soft(c, k=.55):
    r = np.array(mc.to_rgb(c)); return tuple(r + (1 - r) * k)

def draw_level(ax, lid, extra_roof=False):
    lv = LV[lid]; h, inn = hull(lv), interior(lv)
    ax.set_aspect('equal'); ax.axis('off'); ax.set_xlim(-22, 176); ax.set_ylim(-36, 36)
    patch(ax, h.buffer(.6), fc='none', ec='#777', lw=.8, zorder=1)
    patch(ax, h, fc='#d8c3a2' if not extra_roof else '#d8c3a2', ec=INK, lw=1.0, zorder=1)
    for xx in np.arange(lv['x0'], lv['x1'], 1.0):
        patch(ax, h.difference(inn).intersection(box(xx, -40, xx + .06, 40)), fc='#b89a72', ec='none', zorder=1)
    patch(ax, inn, fc='#f7f2e8', ec=INK, lw=1.8, zorder=2)
    if lid == 'N1':
        ax.add_patch(Rectangle((-22, -4), 22 + lv['inset'], 8, fc='#d8c3a2', ec=INK, lw=.8, zorder=2))
        for xx in np.arange(-21.5, 1, 1.0): ax.plot([xx, xx], [-4, 4], color='#b89a72', lw=.4, zorder=2)
    if extra_roof:                                     # toit-terrasse vegetalise du N5 vu en surimpression
        r5 = hull(LV['N5'])
        g = h.difference(inn).union(box(120, -40, 200, 40).intersection(h)).difference(box(0, -40, 120, 40))
        patch(ax, g, fc='#cfe3bf', ec=INK, lw=.6, zorder=3)
        for _ in range(60):
            p = (np.random.uniform(124, lv['x1']), np.random.uniform(-lv['B'], lv['B']))
            from shapely.geometry import Point
            if g.contains(Point(p)): ax.add_patch(Circle(p, np.random.uniform(.5, 1.1), fc='#8fb36f', ec='#5e7d45', lw=.3, zorder=4))
    for rm in ROOMS[lid]:
        g = box(rm['r'][0], rm['r'][2], rm['r'][1], rm['r'][3]).intersection(inn)
        if tuple(rm['r']) != tuple(ATRIUM): g = g.difference(box(ATRIUM[0], ATRIUM[2], ATRIUM[1], ATRIUM[3]))
        if extra_roof: g = g.difference(box(120, -40, 200, 40))
        if g.is_empty: continue
        empty = rm['cat'] == 'empty'
        col = '#ffffff' if rm['cat'] == 'void' else soft(CAT[rm['cat']][0], .45 if not empty else .2)
        patch(ax, g, fc=col, ec=INK, lw=.7, ls='--' if empty else '-', zorder=3)
        if empty:                                      # emplacements futurs en pointilles (rien de pose)
            bx0, by0, bx1, by1 = g.bounds
            for x in np.arange(bx0 + 3, bx1 - 4, 7):
                for y in np.arange(by0 + 2.5, by1 - 3, 6):
                    if g.contains(box(x, y, x + 4, y + 3)):
                        ax.add_patch(Rectangle((x, y), 4, 3, fc='none', ec='#b9a77a', lw=.4, ls=(0, (2, 2)), zorder=4))
        for f in rm['f']:
            furniture(ax, f, g, rm['r'])
    for c in CORES:
        if inn.contains(box(c['r'][0], c['r'][2], c['r'][1], c['r'][3]).centroid): draw_core(ax, c)

def call(ax, tx, ty, lx, ly, title, desc, ha='center'):
    va = 'bottom' if ly > 0 else 'top'
    ax.annotate('', xy=(tx, ty), xytext=(lx, ly), arrowprops=dict(arrowstyle='-', lw=.7, color='#222', shrinkA=0, shrinkB=0), zorder=20)
    ax.add_patch(Circle((tx, ty), .7, fc='#222', zorder=21))
    fs, lh = 6.2, 7.4
    nd = len(desc.split('\n')) if desc else 0; nt = len(title.split('\n'))
    if ly > 0:
        if desc: ax.annotate(desc, (lx, ly), xytext=(0, 2), textcoords='offset points', ha=ha, va='bottom', fontsize=fs - .4, color='#333', zorder=22)
        ax.annotate(title, (lx, ly), xytext=(0, 2 + nd * lh), textcoords='offset points', ha=ha, va='bottom', fontsize=fs, weight='bold', zorder=22)
    else:
        ax.annotate(title, (lx, ly), xytext=(0, -2), textcoords='offset points', ha=ha, va='top', fontsize=fs, weight='bold', zorder=22)
        if desc: ax.annotate(desc, (lx, ly), xytext=(0, -2 - nt * lh), textcoords='offset points', ha=ha, va='top', fontsize=fs - .4, color='#333', zorder=22)

def callouts(ax, items):
    for tx, ty, lx, ly, t, d, *ha in items:
        call(ax, tx, ty, lx, ly, t, d, *(ha or ['center']))

PANELS = [
 ('N1', 'NIVEAU 1 : ACCUEIL, CAISSES & SALLE DE PARIS HIPPIQUES (RACEBOOK)', False, [
   (10, 0, -12, 27, "PASSERELLE D'ACCES / GRAND HALL", "Lobby, portiques de securite,\nreception, vestiaire"),
   (31, 9, 44, 27, 'ZONE DES CAISSES CENTRALES', 'Guichets securises, change,\ncoffre, salle de comptage'),
   (64, 16, 92, 27, 'SALLE DE PARIS HIPPIQUES', "Rangees de postes PC individuels,\nguichets de paris, mur d'ecrans"),
   (74, -4, 52, -27, 'GRAND BAR CENTRAL & LOUNGES', 'Bar sportif, lounge des courses'),
   (106, -8, 112, -27, 'ZONE PREVUE POUR MACHINES A SOUS', '(Espace vide, sans machines)'),
   (150, 0, 152, 22, 'LOUNGE DE PROUE', 'Vue panoramique'),
   (-14, 0, -6, -27, 'PONT SUR PILOTIS', 'vers la plage (180 m)')]),
 ('N2', 'NIVEAU 2 : ESPACES JEUX DE TABLE (VIDES) & ADMINISTRATION', False, [
   (16, 0, -4, 27, 'RESTAURANT PANORAMIQUE', 'Cuisines, bar a cocktails'),
   (72, 10, 50, 27, 'ZONE PREVUE POUR BLACKJACK,\nPOKER & ROULETTES', '(Espace vide, sans tables)'),
   (108, 0, 104, -27, 'ZONE PREVUE POUR\nLA ROUE DE LA FORTUNE', '(Espace vide)'),
   (108, 13, 102, 27, 'POKER & BACCARAT', '(Salles vides)'),
   (122, -10, 150, -27, 'CENTRE DE SECURITE &\nVIDEOSURVEILLANCE', "Mur d'ecrans, serveurs"),
   (139, 8, 150, 27, 'BUREAUX ADMINISTRATIFS\n& DIRECTION', 'Directeur, conseil, RH'),
   (56, -2, 50, -27, 'GRAND ATRIUM', '(Vide sur 3 niveaux)')]),
 ('N3', 'NIVEAU 3 : ESPACES VIP & GROSSES MISES', False, [
   (21, 0, -2, 27, 'SALONS VIP & BELVEDERE', "Salon d'honneur, salon cigare,\naccueil & conciergerie VIP"),
   (66, 0, 52, -27, 'ESPACE GROSSES MISES', '(Zone vide, sans tables de jeu)'),
   (96, 10, 68, 27, 'SALONS PRIVES', '4 salles privees (vides)'),
   (112, 9, 108, 27, 'BUREAUX DE GESTION VIP', '& service conciergerie'),
   (112, -9, 100, -27, 'COFFRE VIP', 'Depots des joueurs'),
   (122, 0, 152, 22, 'BAR VIP EXCLUSIF\n& CLUB PRIVE', ''),
   (138, -1, 150, -27, 'BELVEDERE DE PROUE', 'Salle de reunion VIP')]),
 ('N4', 'NIVEAU 4 : HOTEL, SUITES & DORTOIRS DU PERSONNEL', True, [
   (25, 5, 4, 27, 'SUITES PRESIDENTIELLES', 'Babord & tribord'),
   (70, 7, 52, 27, "CHAMBRES D'HOTEL", '18 chambres avec salle de bain'),
   (101, 7, 104, 27, 'DORTOIRS DU PERSONNEL', 'Chambres, refectoire,\ndouches, lingerie'),
   (101, -8, 80, -27, 'CHAMBRES DE GARDE', '& espaces repos'),
   (128, -6, 140, -27, 'TOIT-TERRASSE PANORAMIQUE', 'Sky bar, piscine, jardins\nsuspendus, heliport (N5)')]),
]

fig = plt.figure(figsize=(16, 10.6), dpi=200, facecolor='white')
fig.text(.5, .968, "CASINO-VAISSEAU SUR PILOTIS : L'ARCHE MARINE  -  CONCEPT ARCHITECTURAL & PLANS PAR NIVEAUX",
         ha='center', va='center', fontsize=16, weight='bold', color='#111')
img = plt.imread(os.path.join(OUT, 'concept_render.png'))
axh = fig.add_axes([.02, .585, .96, .355]); axh.axis('off')
H, W = img.shape[:2]; tgt = .96 * 16 / (.355 * 10.6)            # recadrage au ratio du cadre
ch = int(W / tgt)
if ch < H: img = img[(H - ch) // 2:(H - ch) // 2 + ch]
axh.imshow(img, aspect='auto'); axh.add_patch(Rectangle((0, 0), 1, 1, transform=axh.transAxes, fill=False, ec='#999', lw=.8))
for k, (lid, title, roof, items) in enumerate(PANELS):
    cx, cy = .015 + (k % 2) * .495, .025 + (1 - k // 2) * .28
    fig.text(cx, cy + .262, title, fontsize=10.5, weight='bold', color='#111', va='top')
    ax = fig.add_axes([cx, cy, .475, .225])
    np.random.seed(k); draw_level(ax, lid, roof); callouts(ax, items)
    if k == 3: scalebar(ax, -20, -33, 20)
fig.add_artist(plt.Line2D([.5, .5], [.03, .57], color='#ccc', lw=.8))
fig.add_artist(plt.Line2D([.02, .98], [.293, .293], color='#ccc', lw=.8))
fig.text(.98, .006, 'Plans de principe - aucune machine ni table de jeu posee (zones reservees vides)', ha='right', fontsize=7, color='#777')
p = os.path.join(OUT, 'CONCEPT_Arche_Marine.png'); fig.savefig(p, dpi=200); print(p)
