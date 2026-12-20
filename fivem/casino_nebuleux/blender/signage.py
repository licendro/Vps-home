# Orion Resort & Casino : logos facade, totem lumineux, logos interieurs, socle + statue du croupier (exec depuis build.py)
from PIL import Image as _Im2
for _n, _c in (('or', (212, 170, 80)), ('or_sombre', (120, 92, 40))):
    _Im2.new('RGB', (64, 64), _c).save(os.path.join(TEX, _n + '.png'))
M['or'] = mat('Or', (.83, .66, .3), .28, .95, 1, 'or', 1)
M['or_sombre'] = mat('Or_patine', (.47, .36, .16), .4, .9, 1, 'or_sombre', 1)

def emissive(name, tex, power=3.0):
    m = mat(name, (1, 1, 1), .3, 0, 1, tex, 1); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    nt.links.new(nt.nodes['Image Texture'].outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = power
    m['sz_shader'] = 'emissive.sps'; return m
M['logo'] = emissive('Logo_Orion', 'logo_orion', 3.0)
M['medaillon'] = emissive('Logo_Medaillon', 'logo_medaillon', .6)
M['ouvert'] = emissive('Panneau_Ouvert', 'panneau_ouvert', 4.0)

def quad(name, c, u, v, m):
    """Panneau texture 0..1 : centre c, demi-axes u (droite) et v (haut) ; face = u x v."""
    c, u, v = Vector(c), Vector(u), Vector(v); bm = bmesh.new()
    vs = [bm.verts.new(c - u - v), bm.verts.new(c + u - v), bm.verts.new(c + u + v), bm.verts.new(c - u + v)]
    f = bm.faces.new(vs); uv = bm.loops.layers.uv.new('UVMap')
    for l, t in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = t
    return obj(name, bm, m)

def disc(name, c, r, m, n=24):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    vs = [bm.verts.new((c[0] + r * math.cos(2 * math.pi * i / n), c[1] + r * math.sin(2 * math.pi * i / n), c[2])) for i in range(n)]
    f = bm.faces.new(vs)
    for l in f.loops: l[uv].uv = (.5 + (l.vert.co.x - c[0]) / (2 * r), .5 + (l.vert.co.y - c[1]) / (2 * r))
    return obj(name, bm, m)

def logo_wall(name, c, normal, w, m=None, frame=.15):
    """Logo 2:1 plaque sur un mur : normal = direction ou il regarde (axe x ou y)."""
    nx, ny = normal; h = w / 2
    u = (-ny * w / 2, nx * w / 2, 0)  # droite vue de face
    quad('SIGL_' + name, (c[0] + nx * .03, c[1] + ny * .03, c[2]), u, (0, 0, h / 2), m or M['logo'])
    ax = abs(u[0]) + frame if ny else .06; ay = abs(u[1]) + frame if nx else .06
    bx, by = c[0] - nx * .06, c[1] - ny * .06
    box('SIG_' + name + '_cadre', bx - ax, bx + ax, by - ay, by + ay, c[2] - h / 2 - frame, c[2] + h / 2 + frame, M['or'])

# ---- grands logos de facade, poses sur la toiture (est = cote passerelle, sud, ouest)
for nm, x, y, n in (('facade_est', 36.0, 0, (1, 0)), ('facade_ouest', -36.0, 0, (-1, 0)), ('facade_sud', 0, -18.5, (0, -1)), ('facade_nord', 0, 18.5, (0, 1))):
    W = 22 if n[0] else 26; H = W / 2; zc = ZR + .4 + H / 2
    logo_wall(nm, (x + n[0] * .1, y + n[1] * .1, zc), n, W, frame=.35)
    for s in (-1, 1):  # jambes de structure derriere le panneau
        px, py = x - n[0] * 1.2 + (s * W * .35 if n[1] else 0), y - n[1] * 1.2 + (s * W * .35 if n[0] else 0)
        box(f'SIG_{nm}_jambe{s}', px - .25, px + .25, py - .25, py + .25, ZR - .2, zc + H * .3, M['frame'])

# ---- grand totem lumineux au debarcadere de la passerelle (double face, regarde l'est et l'ouest)
TX, TY = 53.0, 22.0
box('SIG_totem_pied', TX - 1.4, TX + 1.4, TY - 3, TY + 3, ZP, ZP + 1.2, M['conc'])
for s in (-1, 1): box(f'SIG_totem_mat{s}', TX - .5, TX + .5, TY + s * 6.6 - .5, TY + s * 6.6 + .5, ZP + 1.2, ZP + 21, M['fascia'])
box('SIG_totem_caisson', TX - .45, TX + .45, TY - 7.4, TY + 7.4, ZP + 12, ZP + 20, M['or'])
for s in (1, -1): quad(f'SIGL_totem_{"est" if s > 0 else "ouest"}', (TX + s * .47, TY, ZP + 16), (0, s * 7, 0), (0, 0, 3.5), M['logo'])
box('SIG_totem_bandeau', TX - .5, TX + .5, TY - 7.4, TY + 7.4, ZP + 9, ZP + 11.4, M['fascia'])
for s in (1, -1): quad(f'SIGL_totem_ouvert_{s}', (TX + s * .52, TY, ZP + 10.2), (0, s * 3.2, 0), (0, 0, 1.2), M['ouvert'])

# ---- logos interieurs
for k in (1, 2, 3, 4):
    z, h = LVZ[k]; zc = z + min(3.4, h - 1.3)
    logo_wall(f'N{k}_cageA', (-9.0, 8.5 - .12, zc), (0, -1), 2.4)
    logo_wall(f'N{k}_cageB', (22.0 - .12, -12.0, zc), (-1, 0), 2.4)
disc('SIGL_N1_medaillon_hall', (26.0, 1.0, ZP + .06), 2.6, M['medaillon'], 32)
disc('SIGL_N1_medaillon_atrium', (0.0, 0.0, ZP + .06), 3.2, M['medaillon'], 32)
disc('SIGL_N3_medaillon_vip', (-24.0, -1.0, LVZ[3][0] + .06), 2.0, M['medaillon'], 32)
# totem d'accueil derriere la reception
box('SIG_N1_totem_accueil', 31.4, 31.8, -3.5, 3.5, ZP, ZP + 4.2, M['noyer'])
logo_wall('N1_accueil', (31.4 - .02, 0, ZP + 2.6), (-1, 0), 5.6)
# dessus des bars (N1 bar central, N2 restaurant, N3 bar VIP, terrasse ext.)
logo_wall('N1_bar', (-9.0, -15.5 + .12, ZP + 3.6), (0, 1), 3.2)
logo_wall('N2_bar', (-21.0, 1.0, LVZ[2][0] + 3.6), (1, 0), 2.6)
logo_wall('N3_bar', (29.5, -2.5, LVZ[3][0] + 3.8), (-1, 0), 2.6)
logo_wall('N4_couloir_ouest', (-32 + .12, 0, LVZ[4][0] + 2.9), (1, 0), 2.2)
logo_wall('N4_couloir_est', (18 - .12, 0, LVZ[4][0] + 2.9), (-1, 0), 2.2)

# ---- socle fixe sur le toit + statue deployable du croupier (archetype separe orion_croupier)
SX, SY, SZ = -24.0, 0.0, ZR + 5.2
box('SIG_socle', SX - 3.2, SX + 3.2, SY - 3.2, SY + 3.2, ZR - .3, SZ - .4, M['fascia'])
box('SIG_socle_dalle', SX - 3.6, SX + 3.6, SY - 3.6, SY + 3.6, SZ - .4, SZ, M['or_sombre'])
STATUE = []
def sbox(n, x0, x1, y0, y1, z0, z1, m=None):
    STATUE.append(box('STATUE_' + n, SX + x0, SX + x1, SY + y0, SY + y1, SZ + z0, SZ + z1, m or M['or']))
def scyl(n, x, y, r, z0, z1, m=None, v=8, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=z1 - z0, location=(SX + x, SY + y, SZ + (z0 + z1) / 2))
    o = bpy.context.object; o.name = 'STATUE_' + n; o.data.materials.append(m or M['or']); STATUE.append(o)
def sball(n, x, y, z, r, m=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=7, radius=r, location=(SX + x, SY + y, SZ + z))
    o = bpy.context.object; o.name = 'STATUE_' + n; o.data.materials.append(m or M['or']); STATUE.append(o)
def slimb(n, a, b, r, m=None):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=r, depth=d.length, location=tuple(Vector((SX, SY, SZ)) + (a + b) / 2))
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    o.name = 'STATUE_' + n; o.data.materials.append(m or M['or']); STATUE.append(o)
# croupier de 13 m, face a l'est (+x) : pantalon, gilet, noeud papillon, bras leves tenant le panneau OUVERT
sbox('base', -1.6, 1.6, -1.6, 1.6, 0, .3, M['or_sombre'])
for s in (-1, 1):
    scyl(f'jambe{s}', 0, s * .7, .62, .3, 5.6, r2=.72); sbox(f'chaussure{s}', -.6, 1.3, s * .7 - .45, s * .7 + .45, .3, .9, M['or_sombre'])
scyl('bassin', 0, 0, 1.45, 5.4, 6.4, v=10)
scyl('torse', 0, 0, 1.4, 6.4, 9.6, v=10, r2=1.75)
sbox('gilet', .9, 1.55, -1.0, 1.0, 6.2, 9.0, M['or_sombre'])
for i in range(3): sball(f'bouton{i}', 1.56, 0, 6.7 + i * .7, .12)
sbox('col', -.6, .6, -.6, .6, 9.6, 10.1)
sbox('noeud_g', 1.3, 1.6, -.55, 0, 9.55, 9.95, M['or_sombre']); sbox('noeud_d', 1.3, 1.6, 0, .55, 9.55, 9.95, M['or_sombre'])
sball('tete', 0, 0, 10.9, 1.0); sball('nez', .95, 0, 10.85, .2)
scyl('cheveux', 0, 0, 1.02, 11.1, 11.75, M['or_sombre'], v=10, r2=.7)
for s in (-1, 1):
    sball(f'epaule{s}', 0, s * 1.75, 9.3, .6)
    slimb(f'bras{s}', (0, s * 1.9, 9.4), (.4, s * 2.6, 12.0), .42)
    slimb(f'avantbras{s}', (.4, s * 2.6, 12.0), (.5, s * 2.5, 14.2), .36)
    sball(f'main{s}', .5, s * 2.5, 14.4, .4)
# panneau tenu a bout de bras, double face
sbox('panneau_cadre', .25, .75, -4.6, 4.6, 14.2, 17.8, M['or'])
for s in (1, -1): STATUE.append(quad(f'STATUEL_ouvert_{s}', (SX + .5 + s * .27, SY, SZ + 16.0), (0, s * 4.4, 0), (0, 0, 1.65), M['ouvert']))
STATUE_ORIGIN = (SX, SY, SZ)
bpy.context.scene['statue_origin'] = STATUE_ORIGIN
