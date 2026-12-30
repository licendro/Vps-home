"""Banc d'essai : fait tourner les vrais scripts Lua dans un faux GTA, contrôle ce qui se passe et enregistre chaque image.

    python banc.py natives.json sortie.json
"""
import json
import math
import os
import re
import sys

from lupa.lua54 import LuaRuntime

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX = {"RegisterCommand", "RegisterNetEvent", "AddEventHandler", "TriggerEvent", "TriggerServerEvent", "TriggerClientEvent", "CreateThread", "Wait", "SetTimeout", "GetGameTimer", "GetPlayers", "joaat",
      "vector3", "vector2", "GetCurrentResourceName", "LoadResourceFile", "SaveResourceFile", "GetResourceState", "SendNUIMessage", "GetGamePool", "GetPlayerPed", "print", "Citizen", "IsEntityPositionFrozen"}


def natives(chemin):
    r = set()
    for ns in json.load(open(chemin)).values():
        for n in ns.values():
            for nom in [n["name"]] + n.get("old_names", []):
                if not nom.startswith("_0x"):
                    r.add("".join(p[:1].upper() + p[1:].lower() for p in nom.strip("_").split("_")))
    return r


PRE = r"""
local V = {}
V.__index = function(v, k) if k == 'xy' then return vector3(v.x, v.y, 0.0) end end
V.__add = function(a, b) return vector3(a.x + b.x, a.y + b.y, a.z + b.z) end
V.__sub = function(a, b) return vector3(a.x - b.x, a.y - b.y, a.z - b.z) end
V.__mul = function(a, b) if type(a) == 'number' then a, b = b, a end return vector3(a.x * b, a.y * b, a.z * b) end
V.__div = function(a, b) return vector3(a.x / b, a.y / b, a.z / b) end
V.__len = function(a) return math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z) end
function vector3(x, y, z) assert(x == x and y == y and z == z, 'NaN') return setmetatable({ x = x + 0.0, y = y + 0.0, z = z + 0.0 }, V) end
function joaat(s) return s end
taches = {}
function CreateThread(f) taches[#taches + 1] = { co = coroutine.create(f), a = GetGameTimer() } end
function Wait(n) coroutine.yield(n) end
function SetTimeout(n, f) taches[#taches + 1] = { co = coroutine.create(f), a = GetGameTimer() + n } end
function avancer()
    local i = 1
    while i <= #taches do
        local q = taches[i]
        if q.a <= GetGameTimer() then
            local ok, n = coroutine.resume(q.co)
            if not ok then error(debug.traceback(q.co, n)) end
            q.a = GetGameTimer() + math.max(n or 0, 1)
        end
        if coroutine.status(q.co) == 'dead' then table.remove(taches, i) else i = i + 1 end
    end
end
evts, cmds = {}, {}
function AddEventHandler(n, f) evts[n] = evts[n] or {} table.insert(evts[n], f) end
function RegisterNetEvent(n, f) if f then AddEventHandler(n, f) end end
function RegisterCommand(n, f, r) assert(r == true, 'commande ouverte à tous : ' .. n) cmds[n] = f end
function appeler(n, src, ...) for _, f in ipairs(evts[n] or {}) do source = src f(...) end end
"""


class Monde:
    """Un joueur et le serveur, avec chacun son environnement Lua et une horloge commune."""

    ville = False

    def __init__(self, noms):
        self.t, self.noms, self.manque, self.fichiers = 100000, noms, set(), {}
        self.obj, self.suiv, self.cam, self.ptfx, self.nui, self.fin = {}, 10, None, {}, [], []
        self.joueur, self.gel, self.vit = [0.0, 0.0, 30.0], False, {}
        self.vehicule = [6.0, -30.0, 30.0]
        self.sv, self.cl = self.env("sv"), self.env("cl")
        self.charger(self.sv, ["config.lua", "chemin.lua", "server.lua"])
        self.charger(self.cl, ["config.lua", "chemin.lua", "cine.lua", "effets.lua", "client.lua"])

    def sol(self, x, y):
        return 30.0 + (.004 * y if not self.ville else 5 * math.sin(y / 90) + .03 * x)

    def dessus(self, x, y, z):
        """Premier sol sous z : toits de 9 m en gradins de 3 m et arbres, comme en ville."""
        s = self.sol(x, y)
        if self.ville:
            k = abs((y % 70) - 45)
            for h, l in ((9, 6), (6, 9), (3, 12)):
                if k < l and z >= s + h:
                    return s + h
        return s

    def env(self, cote):
        L = LuaRuntime(unpack_returned_tuples=True)
        G = L.globals()
        G.GetGameTimer = lambda: self.t
        L.execute(PRE)
        G.SaveResourceFile = lambda r, f, d, n: self.fichiers.__setitem__(f, d)
        G.LoadResourceFile = lambda r, f: self.fichiers.get(f)
        G.GetCurrentResourceName = lambda: "jdev_vague"
        G.GetResourceState = lambda r: "missing"

        def vers(x):
            if hasattr(x, "items"):
                d = {k: vers(v) for k, v in x.items()}
                return [d[k] for k in sorted(d)] if d and all(isinstance(k, int) for k in d) else d
            return x

        def depuis(E, x):
            if isinstance(x, dict):
                return E.table_from({k: depuis(E, v) for k, v in x.items()})
            if isinstance(x, list):
                return E.table_from([depuis(E, v) for v in x])
            return x
        self.depuis = depuis
        L.execute("json = {}")
        G.json.encode = lambda x: json.dumps(vers(x))
        G.json.decode = lambda s: depuis(L, json.loads(s))
        if cote == "sv":
            G.GetPlayers = lambda: L.table_from(["1"])
            G.TriggerClientEvent = lambda n, i, *a: self.fin.append(("cl", n, None, [vers(q) for q in a]))
            G.TriggerEvent = lambda n, *a: self.fin.append(("evt", n, None, a))
        else:
            G.TriggerServerEvent = lambda n, *a: self.fin.append(("sv", n, 1, [vers(q) for q in a]))
            G.SendNUIMessage = lambda m: self.nui.append((self.t, vers(m)))
            G.GetGamePool = lambda n: L.table_from([2] if n == "CVehicle" else [1])
            self.jeu(L, G)
        return L

    def jeu(self, L, G):
        v3 = G.vector3
        o = self.obj

        def creer(m, x, y, z, a, b, c):
            assert not a, "objet réseau"
            self.suiv += 1
            o[self.suiv] = dict(m=m, p=(x, y, z), r=(0, 0, 0), vu=True)
            return self.suiv

        def pos(e):
            return v3(*(self.joueur if e == 1 else self.vehicule if e == 2 else o[e]["p"]))

        def ptfx(nom, e, *a):
            self.suiv += 1
            self.ptfx[self.suiv] = nom
            return self.suiv
        F = dict(
            CreateObjectNoOffset=creer, DoesEntityExist=lambda e: e in o or e in (1, 2), DeleteEntity=lambda e: o.pop(e), GetEntityCoords=lambda e, *a: pos(e),
            SetEntityCoordsNoOffset=lambda e, x, y, z, *a: o[e].__setitem__("p", (x, y, z)), SetEntityRotation=lambda e, x, y, z, *a: o[e].__setitem__("r", (x, y, z)),
            SetEntityVisible=lambda e, b, *a: o[e].__setitem__("vu", b), IsEntityVisible=lambda e: o[e]["vu"], IsEntityOnScreen=lambda e: True, PlayerPedId=lambda: 1,
            IsModelInCdimage=lambda m: True, HasModelLoaded=lambda m: True, GetGameplayCamRot=lambda n: v3(0, 0, 0), HasNamedPtfxAssetLoaded=lambda n: True,
            GetGroundZFor_3dCoord=lambda x, y, z, *a: (True, self.dessus(x, y, z)) if z >= self.sol(x, y) else (False, 0.0), IsEntityDead=lambda *a: False, IsDisabledControlJustPressed=lambda *a: False,
            StartParticleFxLoopedOnEntity=ptfx, StopParticleFxLooped=lambda h, *a: self.ptfx.pop(h), StartParticleFxNonLoopedAtCoord=lambda *a: True,
            CreateCam=lambda *a: self.__dict__.update(cam={}) or 5, DestroyCam=lambda *a: self.__dict__.update(cam=None),
            SetCamCoord=lambda c, x, y, z: self.cam.update(p=(x, y, z)), PointCamAtCoord=lambda c, x, y, z: self.cam.update(v=(x, y, z)), SetCamFov=lambda c, f: self.cam.update(f=f),
            GetFinalRenderedCamCoord=lambda: v3(*(self.cam.get("p", (0, 0, 32)) if self.cam else (self.joueur[0], self.joueur[1] - 4, self.joueur[2] + 2))),
            GetVehiclePedIsIn=lambda *a: 0, IsPedInAnyVehicle=lambda *a: False, NetworkHasControlOfEntity=lambda e: True, IsEntityPositionFrozen=lambda e: e == 1 and self.gel, IsPedAPlayer=lambda e: True,
            FreezeEntityPosition=lambda e, b: self.__dict__.update(gel=b) if e == 1 else None, GetEntityVelocity=lambda e: v3(*self.vit.get(e, (0, 0, 0))),
            SetEntityVelocity=lambda e, x, y, z: self.vit.__setitem__(e, (x, y, z)), IsPedRagdoll=lambda e: False, GetIsVehicleEngineRunning=lambda e: True,
            HasCollisionLoadedAroundEntity=lambda e: True, StartExpensiveSynchronousShapeTestLosProbe=lambda *a: 1, GetShapeTestResult=lambda h: (2, False, v3(0, 0, 0), v3(0, 0, 0), 0), NetworkIsSessionStarted=lambda: True)
        for k, f in F.items():
            G[k] = f
        G.natif = lambda k: (self.manque.add(k) if k not in self.noms and k not in FX else None) or (lambda *a: None)
        L.execute("local n = natif setmetatable(_G, { __index = function(_, k) if type(k) == 'string' and k:match('^%u%l+%u') then return n(k) end end })")
        for k in F:
            if k not in self.noms and k not in FX | {"GetGroundZFor_3dCoord"}:
                self.manque.add(k)

    def charger(self, L, fichiers):
        for f in fichiers:
            L.execute(open(os.path.join(ICI, f), encoding="utf-8").read())

    def pas(self, dt=16):
        self.t += dt
        self.sv.globals().avancer()
        self.cl.globals().avancer()
        q, self.fin = self.fin, []
        for ou, n, src, a in q:
            if ou == "evt":
                self.derniers = getattr(self, "derniers", []) + [(n, self.t)]
                continue
            E = self.cl if ou == "cl" else self.sv
            E.globals().appeler(n, src, *[self.depuis(E, x) for x in a])
        # physique simplifiée
        for e, p in ((1, self.joueur), (2, self.vehicule)):
            if e in self.vit and not (e == 1 and self.gel):
                v = self.vit[e]
                for k in range(3):
                    p[k] += v[k] * dt / 1000
                p[2] = max(p[2], self.sol(*p[:2]) + .9)

    def cmd(self, n, *a, src=1):
        self.sv.globals().cmds[n](src, self.sv.table_from(list(a)))


def controle(nom, ok, info=""):
    print(("OK    " if ok else "ECHEC ") + nom, info)
    global rate
    rate += not ok


rate = 0
if __name__ == "__main__":
    noms = natives(sys.argv[1])
    # 1. cinématique face au joueur, image par image
    M = Monde(noms)
    M.pas(); M.pas()
    M.cmd("vague_cine")
    film, maxi, trous = [], 0, 0
    debut = M.t
    while M.t - debut < 70000:
        M.pas()
        vis = [(q["m"], q["p"], q["r"]) for q in M.obj.values() if q["vu"]]
        corps = [v for v in vis if re.match(r"jvague_[cgd]\d\d", v[0])]
        maxi = max(maxi, len(corps))
        if film and film[-1]["corps"] and not corps and M.t - debut < 24000:
            trous += 1
        film.append(dict(t=(M.t - debut) / 1000 - 6, vis=vis, cam=dict(M.cam) if M.cam else None, corps=len(corps), force=0))
        if M.t - debut > 9000 and not M.obj:
            break
    for _ in range(60):
        M.pas()
    t = [f["t"] for f in film if f["cam"]]
    controle("fonctions du jeu toutes connues", not M.manque, sorted(M.manque))
    controle("cinématique", t and 25 < t[-1] - t[0] < 45, f"de {t[0]:.1f} à {t[-1]:.1f} s")
    controle("jamais de trou entre deux images de la vague", trous == 0, f"{trous}, au plus {maxi} tranches visibles")
    controle("tout est effacé à la fin", not M.obj and not M.ptfx and not M.cam and not M.gel, f"{len(M.obj)} objets, {len(M.ptfx)} particules")
    controle("événements pour le barrage", [n for n, _ in getattr(M, "derniers", [])] == ["jdev_vague:arrivee", "jdev_vague:finie"], getattr(M, "derniers", None))
    basse = min((f["cam"]["p"][2] - M.sol(*f["cam"]["p"][:2])) for f in film if f["cam"] and "p" in f["cam"])
    controle("caméra au-dessus du sol", basse > 1.0, f"{basse:.2f} m au plus bas")
    controle("écran mouillé une fois", sum(m["t"] == "ecran" for _, m in M.nui) == 1)
    json.dump([dict(t=f["t"], vis=f["vis"], cam=f["cam"]) for f in film], open(sys.argv[2], "w"))
    json.dump([dict(m, a=(q - debut) / 1000 - 6) for q, m in M.nui], open(sys.argv[2].replace(".json", "_son.json"), "w"))
    # 2. sans cinématique : joueur et voiture emportés, arrêt en route, arrivée tardive
    M = Monde(noms)
    M.pas(); M.pas()
    M.cmd("vague")
    for _ in range(1400):
        M.pas()
    controle("joueur emporté", M.joueur[1] < -60, [round(v) for v in M.joueur])
    controle("voiture emportée", M.vehicule[1] < -60, [round(v) for v in M.vehicule])
    n0 = len(M.fin)
    M.cmd("vague")
    controle("deuxième vague refusée", not any(f[1] == "jdev_vague:ici" for f in M.fin[n0:]))
    M.fin.append(("sv", "jdev_vague:demande", 1, []))
    n = len(M.obj)
    for _ in range(900):
        M.pas()
    controle("reprise en route sans doublon", 0 < len(M.obj) <= n + 1, f"{n} puis {len(M.obj)} objets")
    M.cl.globals().appeler("onResourceStop", None, "jdev_vague")
    controle("arrêt propre de la ressource", not M.obj and not M.ptfx, len(M.obj))
    # 3. trajet enregistré avec un virage, puis lancé par une autre ressource
    M = Monde(noms)
    M.pas(); M.pas()
    M.cmd("vague_tracer", "Canal")
    for i in range(900):
        a = i / 900 * 1.4
        M.joueur[0], M.joueur[1] = 250 * (1 - math.cos(a)), -250 * math.sin(a)
        M.joueur[2] = M.sol(*M.joueur[:2]) + 1
        M.pas()
    M.cmd("vague_tracer")
    M.pas(); M.pas(); M.pas()
    tr = json.loads(M.fichiers.get("chemins.json", "{}"))
    controle("trajet enregistré", "canal" in tr, f"{len(tr.get('canal', []))} points")
    r = M.sv.eval("lancer('canal', { cine = 'tous', vitesse = 25, preparation = 4 })")
    controle("lancement par une autre ressource", r is True or (isinstance(r, tuple) and r[0]))
    for _ in range(500):
        M.pas()
    controle("cinématique sur ce trajet", M.cam is not None)
    M.cmd("vague_stop")
    for _ in range(5):
        M.pas()
    controle("arrêt par commande", not M.obj and not M.cam and not M.gel)
    # 3 bis. en ville : l'eau reste au sol et les morceaux se touchent
    M = Monde(noms)
    M.ville = True
    M.joueur[2] = M.sol(0, 0) + 1
    M.pas(); M.pas()
    M.cmd("vague")
    haut, trou, jupe, vus = -9, 0, 9, 0
    for i in range(2200):
        M.pas()
        if i < 700 or i % 40:
            continue
        P = {}
        for q in M.obj.values():
            if q["vu"] and re.match(r"jvague_(nappe_c|queue_c|c\d\d)", q["m"]):
                P.setdefault((round(q["p"][1], 1), q["m"][7:9] if q["m"][7] != "c" else "c"), q)
        c = sorted(P.values(), key=lambda q: q["p"][1])
        for q in c:
            long = 62 if q["m"][7:9] != "na" and q["m"][7] == "c" else 60
            a = math.radians(q["r"][0])
            if "queue" in q["m"]:
                continue
            # la vague descend la rue vers y négatif : l'arrière de la pièce est côté y positif
            for u in range(0, long + 1, 10):
                x, y, z = q["p"][0], q["p"][1] + u * math.cos(a), q["p"][2] - u * math.sin(a)
                if abs(y) < 185 and 11.5 < i * .016 < 24:
                    haut, vus = max(haut, z - M.sol(0, y)), vus + 1
                    jupe = min(jupe, min(M.sol(d, y) for d in (-46, 46)) - (z - 12.6))
            for w in c:
                d = w["p"][1] - (q["p"][1] + long * math.cos(a))
                if w is not q and "queue" not in w["m"] and abs(d) < 2.5 and 11.5 < i * .016 < 24:
                    trou = max(trou, abs(w["p"][2] - (q["p"][2] - long * math.sin(a))))
    controle("en ville, l'eau reste au sol", vus and haut < 3.0, f"au plus {haut:.1f} m au-dessus du sol ({vus} mesures)")
    controle("morceaux d'eau raccordés", trou < .4, f"écart de {trou:.2f} m au plus")
    controle("jamais de vide sous les bords", jupe > 0, f"marge {jupe:.1f} m")
    # 4. messages piégés
    av = len(M.obj)
    for pts in ([[0, 0, 0]] * 3, [[float("nan"), 0, 0], [1, 1, 1]], "x", [[0, 0, 0], [5000, 0, 0]], [[0, 0, 0], [300, 0, 0]]):
        M.fin.append(("sv", "jdev_vague:chemin", 1, [pts]))
        M.pas()
    M.pas()
    controle("trajet envoyé sans autorisation ignoré", len(M.obj) == av)
    sys.exit(rate)
