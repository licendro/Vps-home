# Realisme : (1) plafonds avec dalles lumineuses, (2) remplacement du mobilier par les VRAIS props de GTA V
# (noms verifies dans la liste officielle des objets du jeu), ecrits dans nebuleux_casino/props.lua.
# Les meubles remplaces restent dans la maquette (apercu) mais ne sont plus exportes dans les .ydr.
import json
RES = os.path.join(os.path.dirname(ROOT), 'nebuleux_casino') if 'ROOT' in dir() else os.path.join(os.path.dirname(os.path.dirname(HERE)), 'nebuleux_casino')

# ---------------- plafonds (sous-face des dalles), trous : atrium (N1, N2) et cages d'escalier
def rect_minus(R, holes):
    xs = sorted({R[0], R[1], *[h[i] for h in holes for i in (0, 1) if R[0] < h[i] < R[1]]})
    ys = sorted({R[2], R[3], *[h[i] for h in holes for i in (2, 3) if R[2] < h[i] < R[3]]})
    out = []
    for j in range(len(ys) - 1):
        row = []
        for i in range(len(xs) - 1):
            cx, cy = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            if not any(h[0] < cx < h[1] and h[2] < cy < h[3] for h in holes): row.append((xs[i], xs[i + 1]))
        for a, b in row:                                      # fusion horizontale
            if out and out[-1][3] == ys[j + 1] and out[-1][1] == a and out[-1][2] == ys[j]: out[-1] = (out[-1][0], b, ys[j], ys[j + 1])
            else: out.append((a, b, ys[j], ys[j + 1]))
    return out
M['plafond'] = mat('Plafond', (.92, .91, .88), .7, 0, 1, 'platre', 2)
M['dalle_lum'] = emissive('Dalle_lumineuse', 'cristal', 2.5) if 'emissive' in dir() else M['cristal']
for lv in (1, 2, 3, 4):
    z, h = LVZ[lv]; zc = z + h - .9 - .35
    holes = [(-14.2, -3.8, 8.3, 15.7), (21.8, 32.2, -15.7, -8.3)] + ([(AT[0], AT[1], AT[2], AT[3])] if lv in (1, 2) else [])
    for k, (x0, x1, y0, y1) in enumerate(rect_minus((-32, 32, -15.5, 15.5), holes)):
        box(f'N{lv}_Plafond', x0, x1, y0, y1, zc, zc + .08, M['plafond'])
    for x in range(-30, 31, 4):
        for y in range(-13, 14, 4):
            if any(h[0] - .8 < x < h[1] + .8 and h[2] - .8 < y < h[3] + .8 for h in holes): continue
            quad(f'SIGL_N{lv}_PlafondLum', (x, y, zc - .01), (.6, 0, 0), (0, -.6, 0), M['dalle_lum'])
    if lv in (1, 2):                                         # bandeau laiton autour du vide de l'atrium
        x0, x1, y0, y1 = AT
        for a in ((x0 - .3, x1 + .3, y0 - .3, y0), (x0 - .3, x1 + .3, y1, y1 + .3), (x0 - .3, x0, y0, y1), (x1, x1 + .3, y0, y1)):
            box(f'N{lv}_Plafond_bandeau', *a, zc - .25, zc + .08, M['laiton'])

# ---------------- props GTA V d'origine
# lib -> [(modele, decalage de cap en degres, dz)]
VMAP = {
    'chaise': [('hei_heist_din_chair_01', 0, 0)], 'chaise_bureau': [('prop_off_chair_01', 0, 0)],
    'tabouret': [('prop_bar_stool_01', 0, 0)], 'tabouret_bar': [('ba_prop_int_glam_stool', 0, 0)],
    'canape': [('apa_mp_h_stn_sofa2seat_02', 0, 0)], 'canape_cuir': [('ex_mp_h_off_sofa_01', 0, 0)], 'canape_velours': [('ex_mp_h_off_sofa_02', 0, 0)],
    'fauteuil': [('apa_mp_h_stn_chairarm_01', 0, 0)], 'fauteuil_cuir': [('ex_mp_h_off_easychair_01', 0, 0)],
    'table_basse': [('v_res_d_coffeetable', 0, 0)], 'table_ronde': [('hei_heist_din_table_04', 0, 0)],
    'table_bistro': [('ba_prop_int_glam_table', 0, 0)], 'table_haute': [('ba_prop_int_edgy_table_01', 0, 0)],
    'bureau': [('v_corp_officedesk', 0, 0)], 'poste_pc': [('v_corp_officedesk', 0, 0), ('prop_monitor_01a', 0, .78)],
    'lit_double': [('apa_mp_h_bed_double_08', 0, 0)], 'chevet': [('v_res_tre_bedsidetable', 0, 0)], 'armoire': [('v_res_tre_wardrobe', 0, 0)],
    'wc': [('prop_toilet_01', 0, 0)], 'lavabo': [('prop_sink_02', 0, 0)], 'frigo': [('prop_fridge_01', 0, 0)],
    'plante': [('prop_plant_int_01a', 0, 0)], 'palmier_pot': [('prop_plant_int_04a', 0, 0)], 'lampadaire': [('apa_mp_h_lit_floorlamp_01', 0, 0)],
    'atm': [('prop_atm_01', 0, 0)], 'parasol': [('prop_parasol_01', 0, 0)], 'transat': [('prop_patio_lounger1', 0, 0)],
}
VPROPS = []
def vadd(model, x, y, z, h): VPROPS.append((model, round(x, 3), round(y, 3), round(z, 3), round(h % 360, 1)))
for o in PLACED:
    lib = o.get('lib')
    if lib in VMAP:
        o['vanilla'] = 1
        for model, dh, dz in VMAP[lib]: vadd(model, o.location.x, o.location.y, o.location.z + dz, math.degrees(o.rotation_euler.z) + dh)
    elif lib == 'bar_module':                                  # accessoires de bar poses sur le comptoir
        k = len(VPROPS) % 4; zc = o.location.z + 1.08; a = o.rotation_euler.z
        ox, oy = .5 * math.cos(a), .5 * math.sin(a)
        vadd(('ba_prop_battle_champ_open', 'prop_bar_fruit', 'prop_bar_napkindisp', 'vw_prop_casino_champset')[k], o.location.x - ox, o.location.y - oy, zc, math.degrees(a))
        if k % 2: vadd('prop_bar_coasterdisp', o.location.x + ox, o.location.y + oy, zc, math.degrees(a))
# decoration supplementaire du casino Diamond (oeuvres, plantes, eclairage, cameras)
def fz(lv): return (LVZ[lv][0] if lv else ZP) + .07
ART = ['vw_prop_casino_art_horse_01a', 'vw_prop_casino_art_panther_01a', 'vw_prop_casino_art_statue_01a', 'vw_prop_casino_art_vase_01a']
for lv, pts in ((1, [(-15.3, -6.8), (7.3, 7.6), (17.2, -8.0), (-15.3, 1.0)]), (2, [(-15.2, -14.6), (17.2, -14.6), (-15.2, 7.8), (6.5, 7.8)]), (3, [(-15.2, -14.6), (17.2, 7.8), (-15.2, 7.8), (6.5, -14.6)])):
    for i, (x, y) in enumerate(pts): vadd(ART[(i + lv) % 4], x, y, fz(lv), 45 + 90 * i)
for lv in (1, 2, 3):
    for i, (x, y) in enumerate([(-15.4, -4), (17.5, 2), (5.5, 8.0), (-6, 8.0), (-15.4, 4.5)]):
        vadd('vw_prop_casino_art_plant_%02da' % (1 + (i * 3 + lv) % 12), x, y, fz(lv), 0)
for lv in (1, 2, 3, 4):                                       # plafonniers (eclairage reel du jeu) aux points des dalles
    zc = LVZ[lv][0] + LVZ[lv][1] - .9 - .36
    for x in range(-28, 31, 8):
        for y in (-11, -3, 5, 13):
            if lv in (1, 2) and AT[0] - 1 < x < AT[1] + 1 and AT[2] - 1 < y < AT[3] + 1: continue
            if (-14.5 < x < -3.5 and y > 8) or (x > 21.5 and y < -8): continue
            vadd('ch_prop_ch_lamp_ceiling_g_01a', x + 2, y, zc, 0)
    for x, y, h in ((-31.5, -15, 45), (31.5, 15, 225), (-31.5, 15, 315), (31.5, -7.5, 135)):
        vadd('prop_cctv_cam_01a', x, y, LVZ[lv][0] + LVZ[lv][1] - 1.5, h)
for x, y in ((30.8, 5.4), (30.2, 5.0)): vadd('h4_prop_h4_luggage_01a', x, y, fz(1), 90)
vadd('vw_prop_casino_till', 24.4, 4.5, fz(1) + 1.08, 90)
for x in range(-36, -6, 5): vadd('prop_beach_parasol_01', x, -27, ZP + .07, 0)

with open(os.path.join(RES, 'props.lua'), 'w') as f:
    f.write('-- Genere par blender/realisme.py : props GTA V d\'origine, repere local du batiment (x est, y nord, z depuis le niveau de la mer)\n')
    f.write('-- {modele, x, y, z, cap}. Si un modele est tourne a l\'envers en jeu, ajuste Config.PropHeadingFix[modele] dans config.lua.\n')
    f.write('Props = {\n' + ''.join(f"  {{'{m}', {x}, {y}, {z}, {h}}},\n" for m, x, y, z, h in VPROPS) + '}\n')
print('[realisme]', len(VPROPS), 'props GTA d\'origine,', len({p[0] for p in VPROPS}), 'modeles')
