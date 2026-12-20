# Interieur architectural du Nebuleux des Flots (execute dans build.py).
# Cloisons, portes, cages d'escaliers et d'ascenseurs, atrium, comptoirs maconnes, revetements de sol.
# Aucune machine ni table de jeu : les zones de jeu restent vides (posees a la main en jeu).
# Repere : x ouest(-)/est(+), y sud(-)/nord(+). Passerelle et entree a l'est.
M.update(platre=mat('Platre', (.9, .9, .88), .8, 0, 1, 'platre', 2.5), marbre=mat('Marbre', (.9, .9, .9), .25, 0, 1, 'marbre', 2.5),
         parquet=mat('Parquet', (.6, .45, .3), .5, 0, 1, 'parquet', 2), dallage=mat('Dallage', (.6, .6, .6), .6, 0, 1, 'dallage', 2),
         vint=mat('Vitrage_interieur', (.7, .8, .85), .05, 0, .35, 'vitrage_a', 4))
LVZ = {1: (5.0, 6.0), 2: (11.0, 6.0), 3: (17.0, 6.0), 4: (23.0, 5.0)}
T = .2; DOOR = 1.6; HD = 2.4                      # epaisseur cloison, largeur et hauteur de porte
ZONES = []                                        # (niveau, nom, x0, x1, y0, y1) pour le plan et la visionneuse

def box(name, x0, x1, y0, y1, z0, z1, m):
    return poly_prism(name, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, m)

def wall(lv, a, b, doors=(), m=None, t=T, tag='Cloison'):
    """Cloison de a=(x,y) a b, interrompue aux portes (distance depuis a). Linteau au-dessus des portes."""
    z, h = LVZ[lv]; top = z + h - .9; m = m or M['platre']
    (x0, y0), (x1, y1) = a, b; L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L
    cuts = sorted((max(0, d - DOOR / 2), min(L, d + DOOR / 2)) for d in doors); s = 0
    def seg(p, q, za, zb):
        if q - p < .05: return
        ax, ay, bx, by = x0 + ux * p, y0 + uy * p, x0 + ux * q, y0 + uy * q
        nx, ny = -uy * t / 2, ux * t / 2
        poly_prism(f'N{lv}_{tag}', [(ax + nx, ay + ny), (bx + nx, by + ny), (bx - nx, by - ny), (ax - nx, ay - ny)], za, zb, m)
    for c0, c1 in cuts:
        seg(s, c0, z, top); seg(c0, c1, z + HD, top); s = c1
    seg(s, L, z, top)

def room(lv, name, x0, x1, y0, y1, sides='NSEW', doors=None, m=None, floor=None, t=T):
    """Piece rectangulaire ; doors = {'N': [distances], ...} (par defaut une porte au milieu du 1er cote)."""
    doors = doors if doors is not None else {sides[0]: [((x1 - x0) if sides[0] in 'NS' else (y1 - y0)) / 2]}
    seg = {'S': ((x0, y0), (x1, y0)), 'N': ((x0, y1), (x1, y1)), 'W': ((x0, y0), (x0, y1)), 'E': ((x1, y0), (x1, y1))}
    for sd in sides: wall(lv, *seg[sd], doors.get(sd, ()), m, t)
    if floor: box(f'N{lv}_Sol', x0, x1, y0, y1, LVZ[lv][0] + .05, LVZ[lv][0] + .07, floor)
    ZONES.append((lv, name, x0, x1, y0, y1))

def counter(lv, name, x0, x1, y0, y1, h=1.1):
    z = LVZ[lv][0]; box(f'N{lv}_Comptoir', x0, x1, y0, y1, z, z + h, M['marbre'])
    box(f'N{lv}_Comptoir', x0 - .1, x1 + .1, y0 - .1, y1 + .1, z + h, z + h + .06, M['fascia'])

def zone(lv, name, x0, x1, y0, y1): ZONES.append((lv, name, x0, x1, y0, y1))

# ---------------- cages : escaliers en deux volees + ascenseurs (A public au nord-ouest, B service au sud-est)
def stair(lv, x0, y0, sx, sy, z, h, name):
    """Escalier a 2 volees : volee 1 de x0 vers x0+5.5*sx (couloir y0..y0+1.7*sy), palier, volee 2 retour."""
    n = 17; run = 5.5; tr = run / n; rz = h / 2 / n
    for k in range(n):
        xa = x0 + sx * k * tr; box(f'N{lv}_Escalier', min(xa, xa + sx * tr), max(xa, xa + sx * tr), min(y0, y0 + 1.7 * sy), max(y0, y0 + 1.7 * sy), z, z + rz * (k + 1), M['marbre'])
    xl = x0 + sx * run; box(f'N{lv}_Palier', min(xl, xl + sx * 3), max(xl, xl + sx * 3), min(y0, y0 + 3.5 * sy), max(y0, y0 + 3.5 * sy), z, z + h / 2, M['marbre'])
    for k in range(n):
        xa = xl - sx * k * tr; box(f'N{lv}_Escalier', min(xa, xa - sx * tr), max(xa, xa - sx * tr), min(y0 + 1.8 * sy, y0 + 3.5 * sy), max(y0 + 1.8 * sy, y0 + 3.5 * sy), z + h / 2, z + h / 2 + rz * (k + 1), M['marbre'])
    box(f'N{lv}_Limon', min(x0, xl), max(x0, xl), min(y0 + 1.7 * sy, y0 + 1.8 * sy), max(y0 + 1.7 * sy, y0 + 1.8 * sy), z, z + h / 2 + 1.0, M['fascia'])
CUTTERS = []                                       # tremies (x0,x1,y0,y1, niveaux coupes)
CORES = {'A': (-14.0, 12.0, 1, 1, (-14, -4, 8.5, 15.5)), 'B': (32.0, -15.5, -1, 1, (22, 32, -15.5, -8.5))}
for key, (x0, y0, sx, sy, (cx0, cx1, cy0, cy1)) in CORES.items():
    for lv in (1, 2, 3):
        z, h = LVZ[lv]; stair(lv, x0, y0, sx, sy, z, LVZ[lv + 1][0] - z, 'Escalier ' + key)
    # tremie au-dessus de la 2e volee
    xs = sorted((x0, x0 + sx * 5.5)); ys = sorted((y0 + 1.75 * sy, y0 + 3.5 * sy)); CUTTERS.append((*xs, *ys, (2, 3, 4)))
    for lv in (1, 2, 3, 4):
        # murs de cage (porte sur le cote interieur)
        room(lv, f'Cage {key} (escalier + ascenseurs)', cx0, cx1, cy0, cy1, 'SW' if key == 'A' else 'NW',
             {'S': [3.5, 7.0]} if key == 'A' else {'N': [2.0], 'W': [4.0]}, M['conc'], None, .3)
# gaines d'ascenseurs (cage A : 2, cage B : 1 monte-charge), traversent les dalles
SHAFTS = [(-14, -9.2, 8.6, 11.8), (-9, -4.2, 8.6, 11.8), (26, 31.8, -12, -8.6)]
for sx0, sx1, sy0, sy1 in SHAFTS:
    CUTTERS.append((sx0, sx1, sy0, sy1, (2, 3, 4)))
    for lv in (1, 2, 3, 4):
        z, h = LVZ[lv]; box(f'N{lv}_Gaine', sx0, sx1, sy0, sy1, z, z + .02, M['fascia'])

# ---------------- atrium central sur N1-N3 (tremies N2, N3) + garde-corps vitres
AT = (-8, 8, -6, 6); CUTTERS.append((*AT, (2, 3)))
for lv in (2, 3):
    z = LVZ[lv][0]; x0, x1, y0, y1 = AT
    for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
        poly_prism(f'N{lv}_GardeCorps_atrium', [a, b, (b[0] + (0 if a[0] == b[0] else 0), b[1]), a], z, z + 1.1, M['vint']) if False else None
    for (ax, ay, bx, by) in ((x0, y0, x1, y0 + .06), (x1 - .06, y0, x1, y1), (x0, y1 - .06, x1, y1), (x0, y0, x0 + .06, y1)):
        box(f'N{lv}_GardeCorps_atrium', ax, bx, ay, by, z, z + 1.1, M['vint'])
        box(f'N{lv}_MainCourante_atrium', ax - .04, bx + .04, ay - .04, by + .04, z + 1.1, z + 1.16, M['fascia'])
zone(1, 'Atrium central (vide sur 3 niveaux)', *AT)
# verriere de l'atrium dans le plancher du N4 (dalle de verre)


# ---------------- N1 : accueil, caisses centrales, racebook
zone(1, "Hall d'entree & accueil (cote passerelle)", 18, 32, -8.5, 15.5)
counter(1, 'Banque d\'accueil', 24, 25.2, -4, 4)
room(1, 'Caisses centrales & change', 6, 18, 8.5, 15.5, 'SWE', {'S': [3, 6, 9], 'E': [3.5]}, M['vint'])
counter(1, 'Comptoir des caisses', 6.4, 17.6, 9.0, 9.7, 1.15)
room(1, 'Coffre-fort principal', 6, 13, -15.5, -9, 'NE', {'N': [3.5]}, M['conc'], M['conc'], .6)
room(1, 'Salle de comptage', 13, 18, -15.5, -9, 'NE', {'N': [2.5]}, None, M['parquet'])
room(1, 'Salle de paris hippiques (racebook)', -32, -16, -2, 8.5, 'SE', {'S': [5, 11], 'E': [5]}, M['vint'], M['parquet'])
counter(1, 'Guichets de paris', -31.5, -26, -1.5, -0.8)
room(1, 'Sanitaires', -32, -24, -15.5, -8, 'NE', {'N': [4]}, None, M['marbre'])
room(1, 'Local technique', -24, -16, -15.5, -8, 'NE', {'N': [4]}, M['conc'])
counter(1, 'Grand bar central (comptoir maconne)', -13, -5, -9.5, -8.6)
zone(1, 'Zone machines a sous (VIDE - pose a la main)', -16, 6, -8, 8.5)

# ---------------- N2 : jeux de table, administration, restaurant
zone(2, 'Zone blackjack / poker / roulette (VIDE)', -16, 18, -15.5, 8.5)
zone(2, 'Zone roue de la fortune (VIDE)', 8, 18, -6, 6)
room(2, 'Bureau direction', 18, 25, 2, 15.5, 'SW', {'S': [3.5]}, None, M['parquet'])
room(2, 'Bureau RH & comptabilite', 25, 32, 2, 15.5, 'SW', {'S': [3.5]}, None, M['parquet'])
room(2, 'Salle du conseil', 22, 32, -8.5, -2, 'NW', {'N': [5]}, M['vint'], M['parquet'])
room(2, 'PC securite & videosurveillance', 18, 22, -15.5, -2, 'NW', {'W': [6]}, None, M['parquet'])
wall(2, (18, -2), (18, 2), (), M['platre'])
room(2, 'Cuisines', -32, -22, -15.5, -6, 'NE', {'N': [5], 'E': [5]}, None, M['conc'])
zone(2, 'Restaurant panoramique', -32, -16, -6, 15.5)
counter(2, 'Bar du restaurant', -20, -18.8, -4, 6)

# ---------------- N3 : VIP & grosses mises
for i, (x0, x1) in enumerate(((-32, -24), (-24, -16))):
    room(3, f'Salon prive VIP {i + 1}', x0, x1, 4, 15.5, 'SE' if i else 'S', {'S': [4]}, M['vint'], M['parquet'])
    room(3, f'Salon prive VIP {i + 3}', x0, x1, -15.5, -4, 'NE' if i else 'N', {'N': [4]}, M['vint'], M['parquet'])
zone(3, 'Couloir des salons', -32, -16, -4, 4)
zone(3, 'Espace grosses mises - high limit (VIDE)', -16, 18, -15.5, 8.5)
room(3, 'Bureau gestion VIP', 18, 25, 2, 15.5, 'SW', {'S': [3.5]}, None, M['parquet'])
room(3, 'Conciergerie VIP', 25, 32, 2, 15.5, 'SW', {'S': [3.5]}, None, M['parquet'])
room(3, 'Coffre VIP (depots joueurs)', 18, 22, -15.5, -8.5, 'NE', {'N': [2]}, M['conc'], M['conc'], .6)
counter(3, 'Bar VIP exclusif', 27, 28.2, -6, 1)
zone(3, 'Club-lounge VIP', 22, 32, -8.5, 2)

# ---------------- N4 : hotel, suites, personnel
RN = [(-32, -26), (-26, -20), (-20, -14), (-4, 2), (2, 8), (8, 13), (13, 18)]
RS = [(-32, -26), (-26, -20), (-20, -14), (-14, -8), (-8, -2), (-2, 4), (4, 10), (10, 18)]
wall(4, (-32, 1.5), (-14, 1.5), [x0 + 4.5 + 32 for x0, _ in RN if x0 < -14])
wall(4, (-4, 1.5), (18, 1.5), [x0 + 4.5 + 4 for x0, _ in RN if x0 >= -4])
wall(4, (-32, -1.5), (18, -1.5), [x0 + 4.5 + 32 for x0, _ in RS])
zone(4, "Couloir de l'hotel", -32, 18, -1.5, 1.5)
k = 0
for rooms, (ya, yb), n in ((RN, (1.5, 15.5), 1), (RS, (-15.5, -1.5), -1)):
    for x0, x1 in rooms:
        k += 1
        wall(4, (x1, ya), (x1, yb)) if x1 < 18 else None
        ys = 1.5 + 3 if n > 0 else -1.5 - 3                             # salle de bain 3 x 3 cote couloir
        wall(4, (x0, ys), (x0 + 3, ys), [1.5]); wall(4, (x0 + 3, n * 1.5), (x0 + 3, ys))
        box('N4_Sol', x0, x1, ya, yb, LVZ[4][0] + .05, LVZ[4][0] + .07, M['parquet'])
        zone(4, f'Chambre {400 + k}', x0, x1, ya, yb)
room(4, 'Suite prestige', 18, 32, 1.5, 15.5, 'SW', {'S': [3, 10]}, None, M['parquet'])
wall(4, (25, 1.5), (25, 15.5), [7])
room(4, 'Dortoir du personnel 1', 18, 25, -8.5, -1.5, 'NW', {'N': [3.5]}, None, M['parquet'])
room(4, 'Dortoir du personnel 2', 25, 32, -8.5, -1.5, 'NW', {'N': [3.5]}, None, M['parquet'])
room(4, "Bureau d'intendance", 18, 22, -15.5, -8.5, 'NE', {'N': [2]}, None, M['parquet'])

# ---------------- exterieur : emplacements reserves (dallage granit, rien de pose)
def reserve(name, x0, x1, y0, y1, canopy=False):
    box('EXT_Dallage', x0, x1, y0, y1, ZP, ZP + .04, M['dallage']); ZONES.append((0, name, x0, x1, y0, y1))
    if canopy:                                   # auvent facette sur 4 poteaux (architecture seulement)
        for px, py in ((x0 + 1, y0 + 1), (x1 - 1, y0 + 1), (x0 + 1, y1 - 1), (x1 - 1, y1 - 1)):
            box('EXT_Poteau', px - .15, px + .15, py - .15, py + .15, ZP, ZP + 4.2, M['fascia'])
        bm = bmesh.new(); zt = ZP + 4.2
        v = [bm.verts.new(p) for p in ((x0 - 1, y0 - 1.5, zt - .4), (x1 + 1, y0 - 1, zt), (x1 + 1.5, y1 + 1, zt + .5), (x0 - 1, y1 + 1.5, zt + .2), ((x0 + x1) / 2, (y0 + y1) / 2, zt + 1.0))]
        for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)): bm.faces.new((v[a], v[b], v[4]))
        obj('EXT_Auvent', bm, M['fascia'])
reserve('Bar exterieur (emplacement reserve, comptoir a poser)', 8, 44, -31, -21, True)
reserve('Tables de casino exterieures (emplacement reserve, pose a la main)', -56, -38, -20, 20)
reserve('Terrasse lounge est', 40, 54, -14, 14)

# ---------------- tremies : booleens sur planchers et dalles
for (x0, x1, y0, y1, lvs) in CUTTERS:
    for lv in lvs:
        z = LVZ[lv][0]
        bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, z - .5)); c = bpy.context.object
        c.scale = (x1 - x0, y1 - y0, 3); c.name = 'cutter'; c.hide_render = True; c.display_type = 'WIRE'
        for nm in (f'Plancher_N{lv}', f'Dalle_N{lv}'):
            o = bpy.data.objects.get(nm)
            if o: md = o.modifiers.new('tremie', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c; md.solver = 'EXACT'
for o in [o for o in COL.objects if o.name.startswith(('Plancher_N', 'Dalle_N'))]:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
for c in [o for o in COL.objects if o.name.startswith('cutter')]: bpy.data.objects.remove(c)
# sols interieurs : marbre N1-N3, parquet N4
for lv in (1, 2, 3, 4):
    o = bpy.data.objects.get(f'Plancher_N{lv}')
    if o: o.data.materials[0] = M['marbre'] if lv < 4 else M['parquet']
import json as _j
_j.dump([dict(niveau=l, nom=n, x0=a, x1=b, y0=c, y1=d) for l, n, a, b, c, d in ZONES], open(os.path.join(OUT, 'zones.json'), 'w'), ensure_ascii=False, indent=1)
