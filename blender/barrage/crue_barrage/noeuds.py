"""Petite aide pour construire des arbres de nœuds, compatible Blender 4.2 à 5.x."""
import bpy


class Arbre:
    def __init__(self, tree):
        self.t = tree
        self.x = 0

    def n(self, type_, ins=None, sortie=0, **props):
        """Crée un nœud. ins : {nom ou numéro d'entrée: valeur ou sortie d'un autre nœud}. Renvoie la sortie demandée."""
        nd = self.t.nodes.new(type_)
        self.x += 190
        nd.location = (self.x % 3800, -260 * (self.x // 3800))
        for k, v in props.items():
            setattr(nd, k, v)
        for k, v in (ins or {}).items():
            s = self.entree(nd, k)
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, s)
            elif isinstance(v, bpy.types.Node):
                self.t.links.new(v.outputs[0], s)
            else:
                s.default_value = v
        return nd if sortie is None else self.sortie(nd, sortie)

    @staticmethod
    def entree(nd, k):
        if isinstance(k, int):
            return nd.inputs[k]
        for s in nd.inputs:                     # les nœuds « Mix » ont plusieurs entrées du même nom
            if s.name == k and s.enabled:
                return s
        return nd.inputs[k]

    @staticmethod
    def sortie(nd, k):
        if isinstance(k, int):
            q = [s for s in nd.outputs if s.enabled]
            return q[k]
        for s in nd.outputs:
            if s.name == k and s.enabled:
                return s
        return nd.outputs[k]

    # -- raccourcis de calcul
    def m(self, op, a, b=0.0, c=0.0, borne=False):
        return self.n("ShaderNodeMath", {0: a, 1: b, 2: c}, operation=op, use_clamp=borne)

    def v(self, op, a, b=(0, 0, 0), echelle=None):
        ins = {0: a}
        if op == "SCALE":
            ins["Scale"] = echelle
        elif op not in ("NORMALIZE", "LENGTH", "FRACTION", "ABSOLUTE"):
            ins[1] = b
        return self.n("ShaderNodeVectorMath", ins, "Value" if op in ("LENGTH", "DOT_PRODUCT", "DISTANCE") else "Vector", operation=op)

    def plage(self, x, a, b, c=0.0, d=1.0, lisse=True):
        """Passe de [a, b] à [c, d], borné."""
        return self.n("ShaderNodeMapRange", {"Value": x, "From Min": a, "From Max": b, "To Min": c, "To Max": d},
                      interpolation_type="SMOOTHSTEP" if lisse else "LINEAR")

    def xyz(self, x=0.0, y=0.0, z=0.0):
        return self.n("ShaderNodeCombineXYZ", {0: x, 1: y, 2: z})

    def sep(self, v):
        nd = self.n("ShaderNodeSeparateXYZ", {0: v}, None)
        return nd.outputs[0], nd.outputs[1], nd.outputs[2]

    def melange(self, f, a, b, type_="RGBA", mode="MIX"):
        """Mélange de deux couleurs ou deux nombres."""
        nd = self.n("ShaderNodeMix", sortie=None, data_type=type_)
        if type_ == "RGBA":
            nd.blend_type = mode
        for k, v in (("Factor", f), ("A", a), ("B", b)):
            s = self.entree(nd, k)
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, s)
            else:
                s.default_value = tuple(v) + (1,) if type_ == "RGBA" and k != "Factor" and len(v) == 3 else v
        return self.sortie(nd, "Result")

    def bruit(self, vec, echelle, detail=4.0, rug=0.55, w=None, sortie=0, deform=0.0):
        ins = {"Vector": vec, "Scale": echelle, "Detail": detail, "Roughness": rug, "Distortion": deform}
        if w is not None:
            ins["W"] = w
        return self.n("ShaderNodeTexNoise", ins, sortie, noise_dimensions="4D" if w is not None else "3D")


def materiau(nom):
    """Matériau neuf : (matériau, arbre, nœud de sortie)."""
    vieux = bpy.data.materials.get(nom)
    if vieux:
        bpy.data.materials.remove(vieux)
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    a = Arbre(m.node_tree)
    return m, a, a.n("ShaderNodeOutputMaterial", sortie=None)


def groupe_geo(ob, nom, entree_geo=False):
    """Ajoute un modificateur Geometry Nodes. Renvoie (arbre, entrée géométrie ou None, fonction de sortie)."""
    g = bpy.data.node_groups.new(nom, "GeometryNodeTree")
    g.interface.new_socket("Géométrie", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    a = Arbre(g)
    ent = None
    if entree_geo:
        g.interface.new_socket("Géométrie", in_out="INPUT", socket_type="NodeSocketGeometry")
        ent = a.n("NodeGroupInput")
    ob.modifiers.new(nom, "NODES").node_group = g

    def finir(geo):
        a.n("NodeGroupOutput", {0: geo}, None)
    return a, ent, finir


def collection(nom, parent=None):
    c = bpy.data.collections.get(nom)
    if not c:
        c = bpy.data.collections.new(nom)
        (parent or bpy.context.scene.collection).children.link(c)
    return c


def objet(nom, me, coll, mats=()):
    ob = bpy.data.objects.new(nom, me)
    coll.objects.link(ob)
    for m in mats:
        me.materials.append(m)
    return ob


def maillage(nom, v, f, mat=None, uv=None):
    """Maillage depuis des listes ou tableaux de sommets et de faces (3 ou 4 sommets, mélangés possibles)."""
    import numpy as np
    me = bpy.data.meshes.new(nom)
    if isinstance(f, np.ndarray):
        n, k = f.shape
        me.vertices.add(len(v))
        me.vertices.foreach_set("co", np.asarray(v, np.float32).ravel())
        me.loops.add(n * k)
        me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
        me.polygons.add(n)
        me.polygons.foreach_set("loop_start", np.arange(0, n * k, k, dtype=np.int32))
        me.update(calc_edges=True)
    else:
        me.from_pydata([tuple(map(float, q)) for q in v], [], f)
    if mat is not None:
        me.polygons.foreach_set("material_index", np.asarray(mat, np.int32))
    me.update()
    return me
