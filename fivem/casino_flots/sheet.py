"""Planche concours : perspective + plans detailles par niveau (fond bleu nuit).
Usage : python sheet.py   (lit plans/render.png produit par blender/render.py)"""
import os, math, json, numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, FancyBboxPatch
from shapely.geometry import box, Point
from shape import base, outline, wedge, ring, LEVELS, CORES, LA, LB, DECK
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'plans')
NAVY, PANEL, GOLD, LINE = '#0f1d2e', '#13253a', '#e3c27e', '#c9a96a'
WALL = '#4a3e2c'
CAT = dict(public='#efe6d2', empty='#f6efdf', cash='#ead2c4', bar='#ecd3ad', admin='#d6dfe6', secu='#c4ccd6',
           vip='#e6d6dc', hotel='#dfe4d0', staff='#d8e2dc', tech='#d9d6cf', wc='#d7e5ea', garden='#bcd3a0', void='#ffffff')
plt.rcParams.update({'font.family': 'DejaVu Sans'})

def P(ax, g, **kw):
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type == 'Polygon' and not q.is_empty:
            ax.add_patch(MP(np.array(q.exterior.coords), closed=True, **kw))
            for h in q.interiors:
                ax.add_patch(MP(np.array(h.coords), closed=True, fc=kw.get('_hole', 'none'), ec=kw.get('ec', 'none'), lw=kw.get('lw', 1), zorder=kw.get('zorder', 1)))

def sectors(g, c, a0, a1, n):
    return [g.intersection(wedge(c, a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n)) for k in range(n)]

def rooms(lv):
    inn = outline(lv['d']); A = inn.intersection(box(-50, -60, 62, 60)); W = inn.intersection(box(62, -60, 100, 60))
    B = inn.intersection(box(100, -60, 300, 60)); R = []
    def add(name, cat, g, f=(), cal=None): R.append(dict(name=name, cat=cat, g=g, f=f, cal=cal))
    if lv['id'] == 'N1':
        rA = ring(inn, 9).intersection(A); hall = inn.intersection(Point(12, 0).buffer(1).buffer(13))
        add("Passerelle d'arrivee & grand atrium d'accueil", 'public', hall, ('sofas',),
            ("Passerelle d'arrivee &\nGrand atrium d'accueil", 'Lobby, portiques de securite,\nreception, vestiaire'))
        add('Caisses centrales & change', 'cash', rA.intersection(wedge(LA, 200, 300)).difference(hall), ('guichets',),
            ('Zone des caisses centrales', 'Guichets securises, change,\ncoffre-fort central, comptage'))
        add('Coffre-fort & salle de comptage', 'cash', rA.intersection(wedge(LA, 300, 345)), ('vault',))
        add("Poste de securite d'entree & vestiaire", 'secu', rA.intersection(wedge(LA, 130, 200)).difference(hall), ('desks',))
        add('Bureau chef de caisse & change', 'admin', rA.intersection(wedge(LA, 15, 130)), ('desks',))
        add('Zone machines a sous (vide)', 'empty', A.difference(rA).difference(hall), (),
            ('Zone vide', 'Emplacement reserve,\nsans machines'))
        add('Grand bar central & lounges', 'bar', W, ('bar', 'sofas'),
            ('Grand bar central & lounges', 'Comptoir courbe, salons,\nacces terrasse cascade'))
        tech = ring(inn, 7).intersection(wedge(LB, -35, 35)).intersection(B)
        add('Salle de paris hippiques (racebook)', 'cash', B.intersection(box(100, -2, 300, 60)).difference(tech), ('pcs',),
            ('Salle de paris hippiques\n(racebook)', 'Rangees de postes PC individuels,\nmur video geant, guichets de paris'))
        add("Guichets de paris & mur d'ecrans", 'cash', B.intersection(box(100, -60, 300, -2)).difference(tech), ('guichets', 'pcs'))
        add('Sanitaires & local technique', 'tech', tech, ('wc',))
    elif lv['id'] == 'N2':
        rA = ring(inn, 9).intersection(A); rB = ring(inn, 8).intersection(B)
        add('Zone blackjack, poker & roulettes (vide)', 'empty', A.difference(rA), (),
            ('Zone prevue pour Blackjack,\nPoker & Roulettes', '(Espace vide, sans tables)'))
        add('Salle de poker (vide)', 'empty', rA.intersection(wedge(LA, 40, 140)))
        add('Zone roue de la fortune (vide)', 'empty', rA.intersection(wedge(LA, 200, 330)), ('wheel',),
            ('Zone prevue pour la\nRoue de la Fortune', '(Espace vide)'))
        add('Bar & lounge ouest', 'bar', rA.intersection(wedge(LA, 140, 200)), ('bar',))
        add('Restaurant & bars de niveau', 'bar', W.union(rA.intersection(wedge(LA, 330, 400))), ('dining',),
            ('Bars & restaurants de niveau', 'Comptoirs, salle a manger,\ncuisines'))
        add('Bureaux administratifs & direction', 'admin', rB.intersection(wedge(LB, 40, 160)), ('desks',),
            ('Bureaux administratifs\n& direction', 'Direction, salles de reunion,\nRH, archives'))
        add('Salle du conseil', 'admin', B.difference(rB).intersection(box(0, 0, 300, 60)), ('meeting',))
        add('Poste de securite & videosurveillance', 'secu', rB.intersection(wedge(LB, -40, 40)), ('screens', 'desks'),
            ('Poste de securite &\nvideosurveillance', "Salle de controle, murs\nd'ecrans, pupitres"))
        add('Cuisines', 'tech', rB.intersection(wedge(LB, 200, 320)), ('kitchen',))
        add('Salle serveurs & archives', 'tech', B.difference(rB).intersection(box(0, -60, 300, 0)), ('servers',))
        add('RH & comptabilite', 'admin', rB.intersection(wedge(LB, 160, 200)), ('desks',))
    elif lv['id'] == 'N3':
        rA = ring(inn, 9).intersection(A); rB = ring(inn, 8).intersection(B)
        add('Espace grosses mises (vide)', 'empty', A.difference(rA), (),
            ('Espace grosses mises', '(Zone vide, sans tables de jeu)'))
        for k, g in enumerate(sectors(rA, LA, 30, 150, 3) + sectors(rA, LA, 210, 330, 3)):
            add(f'Salon prive VIP {k + 1}', 'vip', g, ('sofas',),
                ('Salons prives VIP', 'Salons exclusifs, reception,\nbar prive VIP') if k == 1 else None)
        add('Accueil VIP & conciergerie', 'vip', rA.intersection(wedge(LA, 150, 210)), ('counter',))
        add('Galerie lounge', 'public', W, ('sofas',))
        add('Bureaux de gestion VIP & conciergerie', 'admin', rB.intersection(wedge(LB, 60, 160)), ('desks',),
            ('Bureaux de gestion VIP\n& conciergerie', 'Administration privee,\nrelation grands joueurs'))
        add('Coffre VIP - depots des joueurs', 'cash', rB.intersection(wedge(LB, 160, 200)), ('vault',))
        add('Bar VIP exclusif', 'bar', B.difference(rB), ('bar', 'sofas'),
            ('Bar VIP exclusif &\nterrasses d\'observation', 'Comptoir panoramique,\nterrasse sur la mer'))
        add("Salon panoramique & acces terrasses", 'vip', rB.intersection(wedge(LB, 200, 420)), ('sofas',))
    else:
        rA = ring(inn, 10).intersection(A); rB = ring(inn, 8).intersection(B)
        for k, g in enumerate(sectors(rA, LA, 20, 340, 8)):
            add(f'Suite prestige {k + 1}', 'hotel', g, ('beds',),
                ('Suites prestige &\nchambres d\'hotel', 'Suites de luxe, salles de bain,\nbalcons prives') if k == 2 else None)
        add('Patio jardin interieur', 'garden', A.difference(rA), ('plants',))
        add('Lobby hotel & conciergerie', 'public', W, ('counter', 'sofas'))
        add('Dortoirs du personnel', 'staff', rB.intersection(wedge(LB, 30, 180)), ('beds',),
            ('Dortoirs du personnel\n& espaces de repos', 'Chambres, casiers,\nsalle commune'))
        add('Vestiaires & douches du personnel', 'wc', rB.intersection(wedge(LB, 180, 300)), ('wc',))
        add("Bureaux d'intendance & gestion hoteliere", 'admin', rB.intersection(wedge(LB, 300, 390)), ('desks',),
            ("Bureaux d'intendance\n& gestion hoteliere", ''))
        add('Refectoire & salle de repos', 'staff', B.difference(rB), ('dining',))
    cores = [box(c['r'][0], c['r'][2], c['r'][1], c['r'][3]) for c in CORES]
    for r in R:
        for c in cores: r['g'] = r['g'].difference(c)
    return R

def grid(g, sx, sy, w, h, m=.6):
    b = g.bounds; out = []
    for x in np.arange(b[0] + m, b[2], sx):
        for y in np.arange(b[1] + m, b[3], sy):
            if g.buffer(-m).contains(box(x, y, x + w, y + h)): out.append((x, y))
    return out

def furn(ax, kind, g):
    c = g.representative_point(); kw = dict(ec=WALL, lw=.35, zorder=5)
    if kind == 'pcs':
        for x, y in grid(g, 2.2, 2.4, 1.4, .8): ax.add_patch(Rectangle((x, y), 1.4, .7, fc='#9fb3c8', **kw)); ax.add_patch(Circle((x + .7, y - .35), .25, fc='#777', lw=0, zorder=5))
    elif kind == 'desks':
        for x, y in grid(g, 3.6, 3.2, 1.8, .9): ax.add_patch(Rectangle((x, y), 1.8, .9, fc='#c7b08a', **kw)); ax.add_patch(Circle((x + .9, y - .45), .3, fc='#777', lw=0, zorder=5))
    elif kind == 'beds':
        for x, y in grid(g, 4.6, 4.0, 2.2, 2.0, 1): ax.add_patch(Rectangle((x, y), 2.2, 2.0, fc='white', **kw)); ax.add_patch(Rectangle((x + 1.7, y + .2), .4, 1.6, fc='#cfc3a8', **kw))
    elif kind == 'sofas':
        for x, y in grid(g, 5, 5, 2, 2, 1.2)[::2]: ax.add_patch(FancyBboxPatch((x, y), 2, .9, boxstyle='round,pad=.2', fc='#b9a3a0', **kw)); ax.add_patch(Circle((x + 1, y + 1.7), .5, fc='#d9c9a6', **kw))
    elif kind == 'dining':
        for x, y in grid(g, 4.2, 4.2, 1.6, 1.6, 1):
            ax.add_patch(Circle((x + .8, y + .8), .75, fc='white', **kw))
            for a in range(0, 360, 90): ax.add_patch(Circle((x + .8 + 1.1 * math.cos(math.radians(a)), y + .8 + 1.1 * math.sin(math.radians(a))), .25, fc='#999', lw=0, zorder=5))
    elif kind == 'guichets':
        for x, y in grid(g, 2.0, 6, 1.4, 1.0): ax.add_patch(Rectangle((x, y), 1.4, 1.0, fc='#d7a78f', **kw))
    elif kind == 'servers':
        for x, y in grid(g, 1.8, 3.4, .8, 2.4): ax.add_patch(Rectangle((x, y), .8, 2.4, fc='#555', **kw))
    elif kind == 'kitchen':
        for x, y in grid(g, 4, 3, 3, .9): ax.add_patch(Rectangle((x, y), 3, .9, fc='#bbb', **kw))
    elif kind == 'screens':
        for x, y in grid(g, 3, 2.6, 2.2, .3)[::2]: ax.add_patch(Rectangle((x, y), 2.2, .3, fc='#223', **kw))
    elif kind == 'wc':
        for x, y in grid(g, 2.2, 3, 1.2, 1.6): ax.add_patch(Rectangle((x, y), 1.2, 1.6, fc='#e8f2f5', **kw))
    elif kind == 'plants':
        for x, y in grid(g, 3, 3, 1, 1): ax.add_patch(Circle((x + np.random.rand(), y + np.random.rand()), np.random.uniform(.6, 1.3), fc='#8cae66', ec='#5c7b3f', lw=.3, zorder=5))
    elif kind == 'meeting':
        ax.add_patch(FancyBboxPatch((c.x - 4, c.y - 1.2), 8, 2.4, boxstyle='round,pad=.3', fc='#c7b08a', **kw))
    elif kind == 'vault':
        ax.add_patch(Circle((c.x, c.y), 2.2, fc='#8a8f96', ec=WALL, lw=1, zorder=5)); ax.add_patch(Circle((c.x, c.y), 1, fc='none', ec='white', lw=.8, zorder=6))
    elif kind == 'bar':
        a = np.linspace(-2.2, 2.2, 30); ax.plot(c.x + 5 * np.cos(a), c.y + 5 * np.sin(a), color='#7a5a32', lw=3.2, zorder=6, solid_capstyle='round')
    elif kind == 'counter':
        ax.add_patch(Rectangle((c.x - 3, c.y - .5), 6, 1, fc='#7a5a32', ec='none', zorder=5))
    elif kind == 'wheel':
        ax.add_patch(Circle((c.x, c.y), 3.5, fc='none', ec='#b08d3c', lw=1, ls='--', zorder=6))

def draw(ax, lv, rs):
    ax.set_aspect('equal'); ax.axis('off'); ax.set_xlim(-92, 258); ax.set_ylim(-42, 42)
    if lv['id'] == 'N1':
        P(ax, outline(DECK['d']), fc='#cdb995', ec='#8c7a5a', lw=.8, zorder=1)                     # plateforme
        for x in np.arange(-20, 190, 1.4):
            P(ax, outline(DECK['d']).difference(outline(lv['d'])).intersection(box(x, -60, x + .07, 60)), fc='#ad9670', zorder=1)
        ax.add_patch(Rectangle((-30, -4), 22, 8, fc='#cdb995', ec='#8c7a5a', lw=.8, zorder=1))   # passerelle
        pool = Point(40, -38).buffer(1).buffer(0)
        from shapely import affinity
        pool = affinity.scale(Point(40, -37).buffer(1, 48), 18, 4.5)
        P(ax, pool, fc='#6fb6cf', ec='#2f6a80', lw=.8, zorder=2)
        ax.text(40, -37, 'bassin & cascades', ha='center', va='center', fontsize=4.6, color='#123', style='italic', zorder=3)
    else:
        prev = LEVELS[[l['id'] for l in LEVELS].index(lv['id']) - 1]
        P(ax, outline(prev['d']), fc='#2a3b52', ec='#6d7f99', lw=.6, ls='--', zorder=1)
        if lv['id'] == 'N4':
            P(ax, outline(prev['d']).difference(outline(lv['d'])), fc='#9fbf86', ec='none', zorder=1)
            for p in grid(outline(prev['d']).difference(outline(lv['d']).buffer(.5)), 2.5, 2.5, .5, .5, .2)[::3]:
                ax.add_patch(Circle((p[0] + .3, p[1] + .3), .55, fc='#6f9850', lw=0, zorder=2))
    inn = outline(lv['d'])
    P(ax, inn.buffer(.9), fc=WALL, ec='none', zorder=2)
    P(ax, inn, fc='#efe6d2', ec='none', zorder=2)
    for r in rs:
        if r['g'].is_empty: continue
        em = r['cat'] == 'empty'
        P(ax, r['g'], fc=CAT[r['cat']], ec=WALL, lw=.45 if em else .7, ls=(0, (3, 2)) if em else '-', zorder=3)
        if em:
            ax.text(*r['g'].representative_point().coords[0], r['name'].replace(' (vide)', '') + '\n(zone vide)', ha='center', va='center',
                    fontsize=4.6, color='#7b6a45', style='italic', zorder=6)
        for f in r['f']: furn(ax, f, r['g'])
    for c in CORES:
        x0, x1, y0, y1 = c['r']; ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#8d8478', ec=WALL, lw=.8, zorder=6))
        for i in range(7): ax.plot([x0 + .3, x0 + (x1 - x0) / 2], [y0 + .6 + i * (y1 - y0 - 1) / 6] * 2, color=WALL, lw=.4, zorder=7)
        ax.add_patch(Rectangle((x0 + (x1 - x0) / 2 + .3, y0 + .5), (x1 - x0) / 2 - .8, y1 - y0 - 1, fc='#6d655b', ec=WALL, lw=.4, zorder=7))
    # cotes
    b = inn.bounds
    ax.annotate('', xy=(b[0], 30), xytext=(b[2], 30), arrowprops=dict(arrowstyle='<->', color=LINE, lw=.6))
    ax.text((b[0] + b[2]) / 2, 31, f'{b[2] - b[0]:.0f} m', ha='center', va='bottom', fontsize=5.5, color=LINE)
    # etiquettes, colonnes gauche/droite triees en y
    cal = [r for r in rs if r['cal'] and not r['g'].is_empty]
    for side in ('L', 'R'):
        lst = [r for r in cal if (r['g'].representative_point().x < 84) == (side == 'L')]
        lst.sort(key=lambda r: -r['g'].representative_point().y)
        n = len(lst)
        for k, r in enumerate(lst):
            p = r['g'].representative_point(); ly = 27 - (54 * (k + .5) / n) if n else 0
            lx = -36 if side == 'L' else 180
            ax.plot([p.x, lx + (2 if side == 'L' else -2), lx], [p.y, ly, ly], color='#e9e2d0', lw=.55, zorder=10)
            ax.add_patch(Circle((p.x, p.y), .8, fc='#e9e2d0', zorder=11))
            ha = 'right' if side == 'L' else 'left'; dx = -1.5 if side == 'L' else 1.5
            t, d = r['cal']; nt = t.count('\n') + 1
            ax.annotate(t, (lx + dx, ly), xytext=(0, 3), textcoords='offset points', ha=ha, va='bottom' if not d else 'center',
                        fontsize=6.4, weight='bold', color='white', zorder=12) if False else None
            ax.text(lx + dx, ly + .5, t, ha=ha, va='bottom', fontsize=6.4, weight='bold', color='white', zorder=12, linespacing=1.1)
            if d: ax.text(lx + dx, ly - .5, d, ha=ha, va='top', fontsize=5.4, color='#c8cfda', zorder=12, linespacing=1.1)

def main():
    fig = plt.figure(figsize=(16, 9.6), dpi=200, facecolor=NAVY)
    fig.add_artist(Rectangle((.006, .008), .988, .984, transform=fig.transFigure, fill=False, ec=LINE, lw=1.2))
    fig.add_artist(Rectangle((.012, .93), .976, .056, transform=fig.transFigure, fill=False, ec=LINE, lw=.8))
    fig.text(.5, .958, 'CONCOURS ARCHITECTURAL : CASINO-VAISSEAU DES FLOTS SUR PILOTIS  -  PERSPECTIVE ET PLANS DETAILLES PAR NIVEAU',
             ha='center', va='center', fontsize=14.5, weight='bold', color=GOLD)
    rp = os.path.join(OUT, 'render.png')
    if os.path.exists(rp):
        img = plt.imread(rp); axh = fig.add_axes([.018, .505, .964, .415]); axh.axis('off')
        H, W = img.shape[:2]; r = (.964 * 16) / (.415 * 9.6); ch = int(W / r)
        if ch < H: img = img[(H - ch) // 2:(H - ch) // 2 + ch]
        axh.imshow(img, aspect='auto')
        axh.add_patch(Rectangle((0, 0), 1, 1, transform=axh.transAxes, fill=False, ec=LINE, lw=1))
    for k, lv in enumerate(LEVELS):
        cx, cy = .018 + (k % 2) * .486, .018 + (1 - k // 2) * .243
        fig.add_artist(Rectangle((cx, cy), .478, .233, transform=fig.transFigure, fc=PANEL, ec=LINE, lw=.8, zorder=-2))
        fig.add_artist(Rectangle((cx, cy + .205), .478, .028, transform=fig.transFigure, fc='#0c1826', ec=LINE, lw=.8, zorder=-1))
        fig.text(cx + .008, cy + .219, f"NIVEAU {k + 1} : {lv['name'].upper()}", fontsize=9.6, color='white', va='center', weight='bold')
        ax = fig.add_axes([cx + .004, cy + .006, .470, .196]); ax.set_facecolor(PANEL)
        np.random.seed(k); draw(ax, lv, rooms(lv))
        if k == 2:
            for i in range(4):
                ax.add_patch(Rectangle((-70 + i * 5, -39), 5, 1.1, fc='white' if i % 2 else LINE, ec=LINE, lw=.4))
            ax.text(-70, -41.5, '0      5      10     15     20 m', fontsize=4.8, color=LINE, va='top')
        if k == 3:
            ax.annotate('', xy=(244, 38), xytext=(244, 30), arrowprops=dict(arrowstyle='-|>', color=LINE, lw=1))
            ax.text(244, 39, 'N', ha='center', color=LINE, fontsize=7, weight='bold')
    fig.text(.985, .011, 'Plans de principe - aucune machine ni table de jeu posee (zones reservees vides)', ha='right', fontsize=6, color='#8796ad')
    p = os.path.join(OUT, 'CONCOURS_Casino_des_Flots.png'); fig.savefig(p, dpi=200, facecolor=NAVY); print(p)
    json.dump({lv['id']: [dict(name=r['name'], cat=r['cat'], area=round(r['g'].area)) for r in rooms(lv)] for lv in LEVELS},
              open(os.path.join(HERE, 'programme.json'), 'w'), indent=1, ensure_ascii=False)

if __name__ == '__main__':
    main()
