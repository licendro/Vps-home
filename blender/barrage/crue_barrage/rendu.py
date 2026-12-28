"""Lumière, calques, passes de rendu et sorties."""
import math

import bpy

from .noeuds import Arbre


def lumiere(sc):
    """Fin d'orage : ciel lourd, soleil bas derrière le barrage. La vague et les embruns sont à contre-jour."""
    w = bpy.data.worlds.new("CIEL_crue")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes.clear()
    a = Arbre(w.node_tree)
    d = a.n("ShaderNodeTexCoord", sortie="Generated")
    x, y, z = a.sep(d)
    haut = a.m("MAXIMUM", z, 0.0)
    ciel = a.melange(a.plage(haut, 0.0, .55), (.70, .66, .60), (.20, .29, .42))
    soleil = (-math.cos(.44) * math.cos(.20), math.cos(.44) * math.sin(.20), math.sin(.44))
    halo = a.m("POWER", a.m("MAXIMUM", a.v("DOT_PRODUCT", d, soleil), 0.0), 7.0)
    ciel = a.melange(a.m("MULTIPLY", halo, .85, borne=True), ciel, (1.15, .80, .50))
    q = a.v("DIVIDE", d, a.xyz(a.m("ADD", haut, .16), a.m("ADD", haut, .16), 1.0))
    nu = a.bruit(q, 1.15, 9.0, .6, deform=.25)
    dens = a.plage(nu, .42, .66)
    nuage = a.melange(a.plage(a.bruit(a.v("ADD", q, (.09, -.04, 0)), 1.15, 9.0, .6, deform=.25), .40, .72), (.55, .54, .54), (.13, .155, .19))
    nuage = a.melange(a.m("MULTIPLY", halo, .7, borne=True), nuage, (1.0, .68, .40))
    ciel = a.melange(a.m("MULTIPLY", dens, a.plage(haut, .015, .12)), ciel, nuage)
    ciel = a.melange(a.plage(z, -.06, 0.0, 1, 0), ciel, (.10, .09, .08))
    a.n("ShaderNodeOutputWorld", {"Surface": a.n("ShaderNodeBackground", {"Color": ciel, "Strength": 1.9})}, None)
    l = bpy.data.lights.new("SOLEIL", "SUN")
    l.energy, l.angle, l.color = 8.0, math.radians(1.2), (1.0, .82, .62)
    l.specular_factor = .3              # évite une tache blanche sur l'eau calme
    ob = bpy.data.objects.new("SOLEIL", l)
    sc.collection.objects.link(ob)
    from mathutils import Vector
    ob.rotation_euler = Vector(soleil).to_track_quat("Z", "Y").to_euler()


AOV = ("ecume", "profondeur_eau", "vitesse_eau", "front")


def _passes(vl):
    for k in ("use_pass_z", "use_pass_mist", "use_pass_normal", "use_pass_cryptomatte_object", "use_pass_cryptomatte_material",
              "use_pass_diffuse_direct", "use_pass_diffuse_indirect", "use_pass_glossy_direct", "use_pass_glossy_indirect", "use_pass_emit"):
        if hasattr(vl, k):
            setattr(vl, k, True)
    for n in AOV:
        q = vl.aovs.add()
        q.name, q.type = n, "VALUE"


def reglages(p, nb, qualite="final", couches=True):
    sc, r = bpy.context.scene, p["rendu"]
    ech, pct = {"apercu": (32, 25), "moyen": (96, 50), "final": (r["echantillons"], 100)}[qualite]
    sc.render.engine = "CYCLES"
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = r["largeur"], r["hauteur"], pct
    sc.render.fps, sc.frame_start, sc.frame_end = p["images_par_seconde"], 1, nb
    cy = sc.cycles
    cy.samples, cy.use_denoising, cy.use_adaptive_sampling, cy.adaptive_threshold = ech, True, True, .02 if qualite == "final" else .06
    cy.max_bounces, cy.transparent_max_bounces, cy.transmission_bounces, cy.caustics_refractive, cy.caustics_reflective = 8, 64, 6, False, False
    cy.sample_clamp_indirect = 6.0
    sc.render.use_motion_blur = qualite != "apercu" and r["flou_mouvement"] > 0
    sc.render.motion_blur_shutter = r["flou_mouvement"] or .5
    sc.render.use_persistent_data = False
    # carte graphique si elle existe
    try:
        pr = bpy.context.preferences.addons["cycles"].preferences
        for t in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
            try:
                pr.compute_device_type = t
                pr.get_devices()
            except (TypeError, ValueError):
                continue
            q = [d for d in pr.devices if d.type == t]
            if q:
                for d in pr.devices:
                    d.use = d.type == t
                cy.device = "GPU"
                break
    except KeyError:
        pass
    vs = sc.view_settings
    vs.view_transform = "AgX"
    try:
        vs.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    vs.exposure = .35
    m = sc.world.mist_settings
    m.start, m.depth, m.falloff = 40, 700, "LINEAR"
    # calques : l'image complète, puis les effets seuls (décor et eau en réserve) pour les doser au montage
    vl = sc.view_layers[0]
    vl.name = "Principal"
    _passes(vl)
    if couches:
        v2 = sc.view_layers.new("Effets")
        v2.use_pass_z = True

        def regler(lc):
            for q in lc.children:
                if q.name in ("DECOR", "EAU", "FLIP"):
                    q.holdout = True
                else:
                    regler(q)
        regler(v2.layer_collection)
    f = sc.render.image_settings
    if hasattr(f, "media_type"):
        f.media_type = "MULTI_LAYER_IMAGE"
    f.file_format = "OPEN_EXR_MULTILAYER"
    f.color_depth, f.exr_codec = "16", "DWAA"
    sc.render.filepath = r["sortie"] + "exr/crue_####"


def sortie_png(chemin):
    f = bpy.context.scene.render.image_settings
    if hasattr(f, "media_type"):
        f.media_type = "IMAGE"
    f.file_format, f.color_mode, f.color_depth = "PNG", "RGB", "8"
    bpy.context.scene.render.filepath = chemin
