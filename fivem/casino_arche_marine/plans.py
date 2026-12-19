"""Planches d'architecte de L'Arche Marine a partir de layout.py (a l'echelle, surfaces calculees).
Usage : python plans.py   -> plans/00_situation_coupe.png, plans/01..06_niveau_*.png"""
import math, os, textwrap
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly, Circle, Rectangle, FancyBboxPatch, Arc, Wedge
from shapely.geometry import Polygon, box
from shapely.validation import make_valid
from layout import LEVELS, ROOMS, CORES, CAT, ATRIUM, SITE, L

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'plans'); os.makedirs(OUT, exist_ok=True)
INK = '#2b2b2b'
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 9})


def hull(lv, n=200):
    x0, x1, B = lv['x0'], lv['x1'], lv['B']
    r = B * 0.55
    bow = 0.30 * (x1 - x0)
    xb = x1 - bow
    xs = np.concatenate([np.linspace(x0, x0 + r, 40), np.linspace(x0 + r, xb, 20), np.linspace(xb, x1, 60)])

    def b(x):
        if x < x0 + r:
            return B * math.sqrt(max(0.0, 1 - ((x0 + r - x) / r) ** 2)) * 0.88 + B * 0.12 * (x > x0)
        if x < xb:
            return B
        u = (x - xb) / bow
        return B * (1 - u ** 1.8)
    xs = np.unique(np.round(xs, 4))
    top = [(x, max(b(x), 0.01)) for x in xs]
    bot = [(x, -max(b(x), 0.01)) for x in xs[::-1]]
    g = make_valid(Polygon(top + bot))
    return max(getattr(g, 'geoms', [g]), key=lambda q: q.area) if g.geom_type != 'Polygon' else g


def interior(lv):
    h = hull(lv)
    return h.buffer(-lv['inset']) if lv['inset'] > 0 else h


def patch(ax, geom, **kw):
    if geom.is_empty:
        return
    geoms = getattr(geom, 'geoms', [geom])
    for g in geoms:
        if g.geom_type != 'Polygon':
            continue
        ax.add_patch(MPoly(np.array(g.exterior.coords), closed=True, **kw))


# ------------------------------------------------------------------ mobilier (indicatif, pas de jeux)
def furniture(ax, kind, g, r):
    x0, x1, y0, y1 = r
    bx0, by0, bx1, by1 = g.bounds
    cx, cy = g.representative_point().x, g.representative_point().y
    lw = .6
    def rect(x, y, w, h, fc='white', ec=INK, z=3, **k):
        ax.add_patch(Rectangle((x, y), w, h, fc=fc, ec=ec, lw=lw, zorder=z, **k))
    if kind == 'pcs':                     # rangees de postes PC individuels (paris hippiques)
        for row, yy in enumerate(np.arange(by0 + 1.2, by1 - 1.8, 1.8)):
            for xx in np.arange(bx0 + 1.0, bx1 - 1.0, 1.1):
                if g.contains(box(xx, yy, xx + .9, yy + .6)):
                    rect(xx, yy, .9, .6)
                    rect(xx + .2, yy + .45, .5, .1, fc='#333')
                    ax.add_patch(Circle((xx + .45, yy - .25), .2, fc='white', ec=INK, lw=.4, zorder=3))
    elif kind == 'pcs2':                  # bornes de paris debout
        for xx in np.arange(bx0 + 3, bx1 - 3, 3.0):
            rect(xx, cy - .4, 1.2, .8, fc='#eee'); rect(xx + .3, cy + .25, .6, .12, fc='#333')
    elif kind in ('screens_n', 'screens_s'):
        yy = by1 - .4 if kind == 'screens_n' else by0 + .1
        rect(bx0 + 2, yy, bx1 - bx0 - 4, .3, fc='#222')
        if bx1 - bx0 > 15: ax.text((bx0 + bx1) / 2, yy + (-.6 if kind == 'screens_n' else .9), 'mur d\'ecrans', ha='center', fontsize=5.5, color='#444', zorder=4)
    elif kind in ('guichets', 'guichets_s'):
        yy = by0 + .8 if kind == 'guichets' else by1 - 1.4
        rect(bx0 + .5, yy, bx1 - bx0 - 1, .6, fc='#e9c2b8')
        for xx in np.arange(bx0 + 1.2, bx1 - 1, 2.0):
            ax.plot([xx, xx], [yy, yy + .6], color=INK, lw=.5, zorder=4)
    elif kind in ('counter_s', 'counter_n'):
        yy = by0 + 1.5 if kind == 'counter_s' else by1 - 2.2
        ax.add_patch(FancyBboxPatch((cx - 3, yy), 6, .7, boxstyle='round,pad=0.1', fc='#ddd', ec=INK, lw=lw, zorder=3))
    elif kind == 'gates':
        for yy in np.arange(-5, 5.1, 2):
            rect(16, yy - .2, 1.6, .4, fc='#bbb')
    elif kind == 'sofa':
        for dx, dy in ((-2.5, 1.5), (2.5, -1.5)):
            ax.add_patch(FancyBboxPatch((cx + dx - 1.2, cy + dy - .5), 2.4, 1.0, boxstyle='round,pad=0.15', fc='#d8c7a8', ec=INK, lw=lw, zorder=3))
            ax.add_patch(Circle((cx + dx, cy + dy - 1.3), .45, fc='white', ec=INK, lw=lw, zorder=3))
    elif kind == 'islandbar':
        ax.add_patch(FancyBboxPatch((cx - 6, cy - 2), 12, 4, boxstyle='round,pad=0.6', fc='none', ec=INK, lw=1.6, zorder=3))
        for a in np.linspace(0, 2 * math.pi, 22, endpoint=False):
            ax.add_patch(Circle((cx + 7.6 * math.cos(a), cy + 3.6 * math.sin(a)), .3, fc='white', ec=INK, lw=.4, zorder=3))
    elif kind in ('bar_n', 'bar_s'):
        yy = by1 - 2.5 if kind == 'bar_n' else by0 + 1.8
        ax.add_patch(FancyBboxPatch((bx0 + 1.5, yy), bx1 - bx0 - 3, .8, boxstyle='round,pad=0.2', fc='#c99a6b', ec=INK, lw=lw, zorder=3))
        for xx in np.arange(bx0 + 2, bx1 - 1.5, 1.2):
            ax.add_patch(Circle((xx, yy + (-.6 if kind == 'bar_n' else 1.4)), .28, fc='white', ec=INK, lw=.4, zorder=3))
    elif kind == 'fountain':
        ax.add_patch(Circle((cx, cy), 3.0, fc='#bfe3f0', ec=INK, lw=.8, zorder=3))
        ax.add_patch(Circle((cx, cy), 1.0, fc='white', ec=INK, lw=.6, zorder=3))
    elif kind == 'void':
        ax.plot([bx0, bx1], [by0, by1], color='#999', lw=.6, zorder=3); ax.plot([bx0, bx1], [by1, by0], color='#999', lw=.6, zorder=3)
    elif kind == 'wheel':
        ax.add_patch(Circle((cx, cy), 5.5, fc='none', ec='#b08a2a', lw=1.0, ls='--', zorder=3))
        ax.text(cx, cy, 'emplacement\nroue (vide)', ha='center', va='center', fontsize=5.5, color='#8a6a10', zorder=4)
    elif kind in ('vault', 'vaultsmall'):
        rr = 1.6 if kind == 'vault' else .8
        xx = bx0 + rr + .3
        ax.add_patch(Circle((xx, cy), rr, fc='#9aa', ec=INK, lw=1.2, zorder=4))
        ax.add_patch(Circle((xx, cy), rr * .35, fc='#ccc', ec=INK, lw=.6, zorder=4))
        for a in range(0, 360, 60):
            ax.plot([xx, xx + rr * .8 * math.cos(math.radians(a))], [cy, cy + rr * .8 * math.sin(math.radians(a))], color=INK, lw=.5, zorder=5)
        if kind == 'vault':                # rayonnages de la chambre forte
            for yy in np.arange(by0 + .8, by1 - .8, 2.2):
                rect(bx0 + 5, yy, bx1 - bx0 - 6, .7, fc='#e0d3a8')
    elif kind == 'door2':
        ax.plot([cx, cx], [by0, by1], color=INK, lw=2.2, zorder=4)
    elif kind in ('lockers', 'lockers2'):
        for yy in (by0 + .2, by1 - .8):
            for xx in np.arange(bx0 + .5, bx1 - .6, .6 if kind == 'lockers' else .8):
                rect(xx, yy, .55 if kind == 'lockers' else .75, .6, fc='#c8c8c8')
    elif kind in ('desk',):
        rect(cx - 1, cy - .4, 2, .8, fc='#d9c4a0'); ax.add_patch(Circle((cx, cy - .9), .3, fc='white', ec=INK, lw=.4, zorder=3))
    elif kind == 'meeting':
        ax.add_patch(FancyBboxPatch((cx - 2.5, cy - .8), 5, 1.6, boxstyle='round,pad=0.3', fc='#d9c4a0', ec=INK, lw=lw, zorder=3))
        for xx in np.linspace(cx - 2, cx + 2, 4):
            for dy in (-1.5, 1.5):
                ax.add_patch(Circle((xx, cy + dy), .3, fc='white', ec=INK, lw=.4, zorder=3))
    elif kind == 'monitors':
        rect(bx0 + .6, by1 - .8, bx1 - bx0 - 1.2, .3, fc='#222')
        for yy in (by1 - 3, by1 - 5.5):
            rect(bx0 + 1.5, yy, bx1 - bx0 - 3, .8, fc='#d9c4a0')
    elif kind == 'servers':
        for xx in np.arange(bx0 + 1, bx1 - 1, 1.6):
            rect(xx, by0 + 1, .7, by1 - by0 - 2, fc='#555')
    elif kind == 'machines':
        for i, (xx, yy) in enumerate(((cx - 3, cy - 1), (cx + .5, cy - 1))):
            rect(xx, yy, 2.5, 2, fc='#aaa')
    elif kind == 'counttables':
        for yy in (by0 + 1.5, by0 + 4.5):
            if yy + 1 < by1:
                rect(bx0 + 1, yy, bx1 - bx0 - 2, 1.0, fc='#eee')
    elif kind == 'racks':
        for xx in np.arange(bx0 + .8, bx1 - .8, 1.4):
            rect(xx, by1 - 1.2, 1.0, .6, fc='#6b7')
    elif kind == 'shelves':
        for yy in np.arange(by0 + 1, by1 - 1, 2.2):
            rect(bx0 + 1, yy, bx1 - bx0 - 2, .6, fc='#ccc')
    elif kind == 'kitchen':
        rect(bx0 + .8, by0 + .8, bx1 - bx0 - 1.6, .8, fc='#bbb'); rect(bx0 + 3, cy - .6, bx1 - bx0 - 6, 1.2, fc='#ddd')
    elif kind == 'dining':
        for xx in np.arange(bx0 + 2.5, bx1 - 1.5, 3.2):
            for yy in np.arange(by0 + 2.5, by1 - 1.5, 3.2):
                if g.contains(box(xx - .8, yy - .8, xx + .8, yy + .8)):
                    ax.add_patch(Circle((xx, yy), .6, fc='#d9c4a0', ec=INK, lw=.4, zorder=3))
    elif kind in ('bed_n', 'bed_s', 'bed2'):
        n = 2 if kind == 'bed2' else 1
        for i in range(n):
            yy = (by1 - 3.2 if kind != 'bed_s' else by0 + 1.2) if kind != 'bed2' else cy - 1 + i * 0
            xx = bx0 + 1 + i * 6
            rect(xx, yy, 2.0, 2.2, fc='white'); rect(xx, yy + (1.8 if kind != 'bed_s' else 0), 2.0, .4, fc='#ddd')
        # salle de bain
        yb = by0 + .3 if kind != 'bed_s' else by1 - 2.8
        rect(bx1 - 2.6, yb, 2.3, 2.5, fc='#cfeaf5')
    elif kind == 'bunks':
        for xx in np.arange(bx0 + .8, bx1 - 1, 2.6):
            for yy in (by0 + .5, by1 - 2.5):
                rect(xx, yy, .9, 2.0, fc='white')
    elif kind == 'wc':
        for xx in np.arange(bx0 + .5, bx1 - 1.2, 1.3):
            rect(xx, by1 - 1.6, 1.2, 1.5, fc='white')
    elif kind == 'pool':
        rect(bx0 + .5, by0 + .5, bx1 - bx0 - 1, by1 - by0 - 1, fc='#5fb8d8')
    elif kind == 'heli':
        ax.add_patch(Circle((cx, cy), 8.5, fc='#7a7a7a', ec='white', lw=1.5, zorder=3))
        ax.add_patch(Circle((cx, cy), 6.5, fc='none', ec='#f5d000', lw=1.5, zorder=4))
        ax.text(cx, cy, 'H', ha='center', va='center', fontsize=26, color='white', weight='bold', zorder=5)
    elif kind == 'dock':
        ax.add_patch(Rectangle((bx0 + 2, by0 + 2), bx1 - bx0 - 4, 3, fc='#d9b98c', ec=INK, lw=.8, zorder=3))
        ax.add_patch(Rectangle((bx0 + 2, by1 - 5), bx1 - bx0 - 4, 3, fc='#d9b98c', ec=INK, lw=.8, zorder=3))
        for yy in (-6, 6):
            ax.add_patch(FancyBboxPatch((bx0 + 4, yy - 1.4), 12, 2.8, boxstyle='round,pad=0.2,rounding_size=1.2', fc='white', ec='#456', lw=.8, zorder=4))


def draw_core(ax, c):
    x0, x1, y0, y1 = c['r']
    ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#bdbdbd', ec=INK, lw=1.4, zorder=5))
    if c['n'] in 'AB':                    # escalier + 2 ascenseurs
        for i in range(8):
            ax.plot([x0 + .3, x0 + 3.3], [y0 + .4 + i * .8, y0 + .4 + i * .8], color=INK, lw=.5, zorder=6)
        for k in range(2):
            yy = y0 + .4 + k * 3.3
            ax.add_patch(Rectangle((x0 + 3.8, yy), 2.8, 2.9, fc='#9a9a9a', ec=INK, lw=.6, zorder=6))
            ax.plot([x0 + 3.8, x0 + 6.6], [yy, yy + 2.9], color=INK, lw=.4, zorder=7)
            ax.plot([x0 + 3.8, x0 + 6.6], [yy + 2.9, yy], color=INK, lw=.4, zorder=7)
    else:
        ax.add_patch(Rectangle((x0 + .4, y0 + .4), x1 - x0 - .8, 3.6, fc='#9a9a9a', ec=INK, lw=.6, zorder=6))
        ax.plot([x0 + .4, x1 - .4], [y0 + .4, y0 + 4], color=INK, lw=.4, zorder=7)
        for i in range(7):
            ax.plot([x0 + .3, x1 - .3], [y0 + 4.6 + i * .75, y0 + 4.6 + i * .75], color=INK, lw=.5, zorder=6)
    ax.text((x0 + x1) / 2, y1 + .6, c['n'], ha='center', fontsize=7, weight='bold', zorder=8)


def scalebar(ax, x, y, total=40):
    for i in range(4):
        ax.add_patch(Rectangle((x + i * total / 4, y), total / 4, 1.0, fc=INK if i % 2 == 0 else 'white', ec=INK, lw=.6, zorder=9))
        ax.text(x + i * total / 4, y - 2.2, f'{int(i * total / 4)}', ha='center', fontsize=7)
    ax.text(x + total, y - 2.2, f'{total} m', ha='center', fontsize=7)


def north(ax, x, y):
    ax.annotate('', xy=(x, y + 5), xytext=(x, y - 1), arrowprops=dict(arrowstyle='-|>', color=INK, lw=1.5))
    ax.text(x, y + 6, 'N', ha='center', fontsize=10, weight='bold')


def cartouche(fig, title, sub):
    fig.text(0.02, 0.955, 'L\'ARCHE MARINE  -  casino-navire sur pilotis', fontsize=19, weight='bold', color='#1d3a55')
    fig.text(0.02, 0.918, title, fontsize=13, weight='bold', color=INK)
    fig.text(0.02, 0.892, sub, fontsize=9, color='#555')
    fig.text(0.985, 0.02, 'Plans de principe - echelle graphique - aucune machine ni table de jeu posee (zones reservees vides)',
             ha='right', fontsize=8, color='#666')


def level_sheet(i, lv):
    fig = plt.figure(figsize=(18, 8.6), dpi=150)
    ax = fig.add_axes([0.02, 0.06, 0.70, 0.80])
    ax.set_aspect('equal'); ax.axis('off')
    ax.set_xlim(-16, 166); ax.set_ylim(-30, 30)
    ax.add_patch(Rectangle((-40, -40), 260, 80, fc='#e8f3f8', zorder=0))
    # niveau inferieur en fantome
    if i > 0:
        patch(ax, hull(LEVELS[i - 1]), fc='none', ec='#8aa', lw=.8, ls='--', zorder=1)
    h, inn = hull(lv), interior(lv)
    patch(ax, h, fc=CAT['deck'][0], ec=INK, lw=1.2, zorder=1)
    for xx in np.arange(lv['x0'], lv['x1'], 1.2):                # lames du pont
        seg = h.difference(inn).intersection(box(xx, -40, xx + .05, 40))
        patch(ax, seg, fc='#b8935f', ec='none', zorder=1)
    patch(ax, inn, fc='#faf6ee', ec=INK, lw=2.6, zorder=2)
    if lv['id'] == 'N1':                                         # arrivee du pont
        ax.add_patch(Rectangle((-16, -4), 16 + lv['inset'], 8, fc='#d9b98c', ec=INK, lw=1, zorder=2))
        for xx in np.arange(-15, 0, 1.2):
            ax.plot([xx, xx], [-4, 4], color='#b8935f', lw=.5, zorder=2)
        ax.text(-9, 5.5, 'PONT SUR PILOTIS\nvers la plage (180 m)', ha='center', fontsize=7, weight='bold')
    legend = []
    for n, rm in enumerate(ROOMS[lv['id']], 1):
        g = box(rm['r'][0], rm['r'][2], rm['r'][1], rm['r'][3]).intersection(inn if lv['id'] != 'N5' else h)
        if tuple(rm['r']) != tuple(ATRIUM):            # l'atrium traverse les niveaux : on le retire des autres pieces
            g = g.difference(box(ATRIUM[0], ATRIUM[2], ATRIUM[1], ATRIUM[3]))
        if g.is_empty:
            continue
        color = CAT[rm['cat']][0]
        empty = rm['cat'] == 'empty'
        patch(ax, g, fc=color, ec=INK, lw=1.0 if not empty else 1.1, ls='--' if empty else '-', zorder=2,
              hatch='////' if empty else None)
        for f in rm['f']:
            furniture(ax, f, g, rm['r'])
        p = g.representative_point()
        if empty and g.area > 200:
            ax.text(p.x, p.y - 2.6, 'ZONE VIDE\n' + '\n'.join(textwrap.wrap(rm['name'].replace(' (vide)', ''), 26)),
                    ha='center', va='top', fontsize=7, style='italic', color='#7a5c00', zorder=6,
                    bbox=dict(fc='#fff6d6', ec='none', alpha=.85, pad=1.5))
        ax.add_patch(Circle((p.x, p.y), 1.25, fc='white', ec=INK, lw=.8, zorder=8))
        ax.text(p.x, p.y, str(n), ha='center', va='center', fontsize=6.5, weight='bold', zorder=9)
        legend.append((n, rm['name'], g.area, rm['cat']))
    for c in CORES:
        if inn.contains(box(c['r'][0], c['r'][2], c['r'][1], c['r'][3]).centroid) or lv['id'] == 'N5':
            draw_core(ax, c)
    # cotes generales
    ax.annotate('', xy=(lv['x0'], -27), xytext=(lv['x1'], -27), arrowprops=dict(arrowstyle='<->', lw=.8))
    ax.text((lv['x0'] + lv['x1']) / 2, -26.2, f"{lv['x1'] - lv['x0']:.0f} m", ha='center', fontsize=8)
    ax.annotate('', xy=(163, -lv['B']), xytext=(163, lv['B']), arrowprops=dict(arrowstyle='<->', lw=.8))
    ax.text(164, 0, f"{2 * lv['B']:.0f} m", rotation=90, va='center', fontsize=8)
    ax.text(lv['x0'] - 2, -lv['B'] - 2.5, 'POUPE (plage)', fontsize=7, color='#456')
    scalebar(ax, 120, -28.5)
    north(ax, 156, 21)
    # nomenclature
    lg = fig.add_axes([0.73, 0.07, 0.26, 0.80]); lg.axis('off')
    lg.set_xlim(0, 1); lg.set_ylim(0, 1)
    lg.text(0, .99, 'NOMENCLATURE', weight='bold', fontsize=11, va='top')
    y = .955
    step = min(.036, .60 / max(1, len(legend)))
    fs = 8 if step > .025 else 6.8
    for n, name, area, cat in legend:
        lg.add_patch(Rectangle((0, y - .018), .035, .022, fc=CAT[cat][0], ec=INK, lw=.5))
        lg.text(.045, y - .007, f'{n:>2}', fontsize=fs, weight='bold', va='center')
        lg.text(.11, y - .007, textwrap.shorten(name, 48), fontsize=fs, va='center')
        lg.text(1, y - .007, f'{area:,.0f} m2'.replace(',', ' '), fontsize=fs, va='center', ha='right', color='#444')
        y -= step
    tot = interior(lv).area if lv['id'] != 'N5' else hull(lv).area
    lg.text(0, y - .02, f"Surface interieure du niveau : {tot:,.0f} m2".replace(',', ' '), fontsize=9, weight='bold')
    lg.text(0, y - .06, f"Cages : A, B = escalier + 2 ascenseurs publics ; C = monte-charge + escalier service", fontsize=7, color='#444')
    lg.text(0, y - .085, f"Plancher a +{lv['z']:.1f} m au-dessus de la mer, hauteur libre {lv['h']:.1f} m", fontsize=7, color='#444')
    # legende des couleurs
    yy = .2
    lg.text(0, yy + .03, 'LEGENDE', weight='bold', fontsize=9)
    cats = [c for c in CAT if c not in ('water',)]
    for k, c in enumerate(cats):
        cx_, cy_ = (k % 2) * .5, yy - (k // 2) * .025
        lg.add_patch(Rectangle((cx_, cy_ - .012), .03, .017, fc=CAT[c][0], ec=INK, lw=.4, hatch='////' if c == 'empty' else None))
        lg.text(cx_ + .04, cy_ - .004, CAT[c][1], fontsize=6.5, va='center')
    cartouche(fig, f"PLAN {i:02d} - {lv['name'].upper()}", f"Niveau {lv['id']}  |  plancher +{lv['z']:.1f} m  |  emprise {lv['x1'] - lv['x0']:.0f} x {2 * lv['B']:.0f} m")
    p = os.path.join(OUT, f"{i + 1:02d}_{lv['id']}_{lv['name'].split(' - ')[-1].split(',')[0].replace(' ', '_').replace('&', 'et')}.png")
    fig.savefig(p, dpi=150); plt.close(fig)
    print(p)


def situation_sheet():
    fig = plt.figure(figsize=(18, 10.5), dpi=150)
    # ---- plan de situation
    ax = fig.add_axes([0.02, 0.47, 0.96, 0.42]); ax.set_aspect('equal'); ax.axis('off')
    ax.set_xlim(-250, 175); ax.set_ylim(-55, 55)
    ax.add_patch(Rectangle((-400, -100), 800, 200, fc='#a9d8ea', zorder=0))
    for k in range(6):                                       # degrade de profondeur
        ax.add_patch(Rectangle((-185 + k * 60, -100), 600, 200, fc='#7fc0db', alpha=.12, zorder=0))
    sand = Polygon([(-400, -100), (-182, -100), (-176, -40), (-186, 10), (-178, 60), (-182, 100), (-400, 100)])
    patch(ax, sand, fc='#efd9a7', ec='#c9ad72', lw=1, zorder=1)
    for k in range(40):                                      # palmiers / vegetation
        x, y = -230 - (k * 37 % 160), -90 + (k * 53 % 180)
        ax.add_patch(Circle((x, y), 4 + k % 3, fc='#5f9a4f', ec='#3e6e34', lw=.5, zorder=2))
    pav = SITE['pavilion']['r']
    ax.add_patch(FancyBboxPatch((pav[0], pav[2]), pav[1] - pav[0], pav[3] - pav[2], boxstyle='round,pad=1', fc='#f3e6c8', ec=INK, lw=1, zorder=3))
    ax.text((pav[0] + pav[1]) / 2, 0, 'Pavillon\nd\'accueil', ha='center', va='center', fontsize=7, zorder=4)
    br = SITE['bridge']
    ax.add_patch(Rectangle((br['x0'], -br['w'] / 2), br['x1'] - br['x0'], br['w'], fc='#d9b98c', ec=INK, lw=1, zorder=3))
    for xx in np.arange(br['x0'] + 6, 0, br['pile_step']):
        for yy in (-br['w'] / 2 - .4, br['w'] / 2 + .4):
            ax.add_patch(Circle((xx, yy), .9, fc='#555', zorder=4))
    for lv in LEVELS[1:]:
        patch(ax, hull(lv), fc=CAT['deck'][0] if lv['id'] == 'N1' else '#f2ede3', ec=INK, lw=.8, zorder=5 + int(lv['id'][1]))
    patch(ax, box(*ATRIUM[:1], ATRIUM[2], ATRIUM[1], ATRIUM[3]) if False else box(ATRIUM[0], ATRIUM[2], ATRIUM[1], ATRIUM[3]), fc='#cfe9f5', ec=INK, lw=.8, zorder=12)
    ax.add_patch(Circle((116, 0), 8.5, fc='#7a7a7a', ec='white', lw=1, zorder=12)); ax.text(116, 0, 'H', color='white', ha='center', va='center', weight='bold', zorder=13)
    ax.add_patch(Rectangle((66, -6), 26, 12, fc='#5fb8d8', ec=INK, lw=.6, zorder=12))
    ax.text(-95, 8, 'PONT SUR PILOTIS - 180 m x 8 m (pietons + voiturettes de service)', ha='center', fontsize=8, weight='bold')
    ax.text(-300, 45, 'PLAGE', fontsize=14, weight='bold', color='#9a7a3a')
    ax.text(140, 40, 'OCEAN', fontsize=14, weight='bold', color='#2d6f8e')
    ax.text(80, -35, 'Casino-navire : 160 m x 44 m, 6 niveaux', fontsize=8, ha='center', weight='bold')
    scalebar(ax, 100, -50, 60)
    north(ax, 165, 30)
    ax.text(-250, 52, 'PLAN DE SITUATION', fontsize=11, weight='bold')

    # ---- coupe longitudinale AA
    cx = fig.add_axes([0.02, 0.06, 0.62, 0.38]); cx.set_aspect('equal'); cx.axis('off')
    cx.set_xlim(-60, 172); cx.set_ylim(-11, 46)
    cx.add_patch(Rectangle((-80, -SITE['water_depth']), 260, SITE['water_depth'], fc='#a9d8ea', zorder=0))
    cx.add_patch(Rectangle((-80, -12), 260, 12 - SITE['water_depth'], fc='#d8c49a', zorder=0))
    cx.plot([-80, 180], [0, 0], color='#2d6f8e', lw=1)
    cx.text(170, .5, '0.00 mer', fontsize=7, ha='right', color='#2d6f8e')
    for xx in np.arange(8, 150, 12):                          # pilotis du navire
        cx.add_patch(Rectangle((xx - .8, -SITE['water_depth']), 1.6, SITE['water_depth'] + 1.5, fc='#6d6d6d', zorder=2))
        cx.plot([xx - 4, xx, xx + 4], [1.2, -2.5, 1.2], color='#6d6d6d', lw=1.2, zorder=2)
    hullp = [(4, 1.0), (150, 1.0), (162, 7.5), (0, 7.5)]
    cx.add_patch(MPoly(hullp, fc='#8a5a33', ec=INK, lw=1.2, zorder=3))
    for lv in LEVELS:
        x0, x1 = lv['x0'] + (lv['inset'] if lv['id'] != 'N5' else 0), lv['x1'] - lv['B'] * .6
        if lv['id'] == 'N5':
            cx.add_patch(Rectangle((x0, lv['z']), x1 - x0, .5, fc='#777', ec=INK, lw=.8, zorder=5))
            continue
        cx.add_patch(Rectangle((x0, lv['z']), x1 - x0, lv['h'], fc='#faf6ee' if lv['id'] != 'N0' else '#e9e2d3', ec=INK, lw=1.0, zorder=4))
        cx.add_patch(Rectangle((x0, lv['z']), x1 - x0, .45, fc='#777', zorder=5))
        cx.text(x0 + 1.5, lv['z'] + lv['h'] / 2, f"{lv['id']}  {lv['name'].split(' - ')[-1]}", fontsize=7, va='center', zorder=6)
        cx.text(lv['x1'] - lv['B'] * .6 + 1.5, lv['z'] + .3, f"+{lv['z']:.1f}", fontsize=7, va='bottom', color='#444')
    cx.add_patch(Rectangle((ATRIUM[0], 7.45), ATRIUM[1] - ATRIUM[0], 31 - 7.45, fc='#e3f2f9', ec=INK, lw=.8, zorder=6))
    cx.add_patch(Wedge((56, 31), 8, 0, 180, fc='#cfe9f5', ec=INK, lw=.8, zorder=6))
    cx.text(56, 20, 'ATRIUM\n(vide sur\n3 niveaux)', ha='center', fontsize=6.5, zorder=7)
    cx.add_patch(Rectangle((106, 31), 20, .8, fc='#7a7a7a', zorder=6)); cx.text(116, 33, 'heliport', fontsize=7, ha='center')
    cx.add_patch(Rectangle((66, 30.2), 26, 1.3, fc='#5fb8d8', ec=INK, lw=.6, zorder=6)); cx.text(79, 33, 'piscine', fontsize=7, ha='center')
    cx.add_patch(Rectangle((24, 31), 16, 4, fc='#f6cf9f', ec=INK, lw=.8, zorder=6)); cx.text(32, 36, 'sky bar', fontsize=7, ha='center')
    for c in CORES:
        cx.add_patch(Rectangle((c['r'][0], 2.5), c['r'][1] - c['r'][0], 33, fc='none', ec='#555', lw=.8, ls=':', zorder=7))
    cx.add_patch(Rectangle((-60, 6.3), 60, .7, fc='#d9b98c', ec=INK, lw=.8, zorder=4))
    for xx in np.arange(-56, 0, 12):
        cx.add_patch(Rectangle((xx - .4, -SITE['water_depth']), .8, 13.3, fc='#6d6d6d', zorder=3))
    cx.text(-30, 8, 'pont sur pilotis', fontsize=7, ha='center')
    cx.text(-60, 44, 'COUPE LONGITUDINALE A-A', fontsize=11, weight='bold')
    scalebar(cx, 130, -10, 40)

    # ---- tableau des niveaux
    tb = fig.add_axes([0.66, 0.06, 0.33, 0.38]); tb.axis('off'); tb.set_xlim(0, 1); tb.set_ylim(0, 1)
    tb.text(0, .97, 'PROGRAMME PAR NIVEAU', fontsize=11, weight='bold', va='top')
    y = .88
    tot = 0
    for lv in LEVELS[::-1]:
        a = interior(lv).area if lv['id'] != 'N5' else hull(lv).area
        tot += a
        tb.add_patch(Rectangle((0, y - .05), 1, .085, fc='#f6f1e6' if lv['id'] != 'N5' else '#eef6fb', ec='#bbb', lw=.5))
        tb.text(.02, y, f"{lv['id']}", fontsize=10, weight='bold', va='center')
        tb.text(.1, y + .015, lv['name'].split(' - ')[-1], fontsize=8, va='center')
        tb.text(.1, y - .025, f"+{lv['z']:.1f} m", fontsize=7, va='center', color='#555')
        tb.text(.98, y, f"{a:,.0f} m2".replace(',', ' '), fontsize=9, va='center', ha='right')
        y -= .1
    tb.text(.98, y + .01, f"Total ~ {tot:,.0f} m2".replace(',', ' '), fontsize=10, weight='bold', ha='right')
    tb.text(0, y - .07, 'Acces : pont pietonnier depuis la plage, darse couverte\n(bateaux) en cale, heliport en toiture.', fontsize=8, color='#444')
    cartouche(fig, 'PLANCHE 00 - SITUATION, COUPE & PROGRAMME', 'Navire geant amarre sur pilotis a 180 m du rivage, relie a la plage par un pont pietonnier')
    p = os.path.join(OUT, '00_situation_coupe_programme.png')
    fig.savefig(p, dpi=150); plt.close(fig)
    print(p)


if __name__ == '__main__':
    situation_sheet()
    for i, lv in enumerate(LEVELS):
        level_sheet(i, lv)
