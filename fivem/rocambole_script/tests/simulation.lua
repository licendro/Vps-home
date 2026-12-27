-- Banc d'essai hors jeu : exécute le vrai script dans un monde GTA simulé.
--   lua5.4 tests/simulation.lua <natives_universal.d.ts> <natives_server.d.ts> [n° arme]
-- Un serveur, deux joueurs (1 tire, 2 subit et observe), des véhicules et des PNJ.
-- Vérifie : noms et nombre d'arguments des natives, absence d'erreur, relais accepté par le
-- serveur, effets attendus, et aucun objet ni particule oublié à la fin.
local DTS, DTSS, SEULE = arg[1], arg[2], tonumber(arg[3])
local problemes, avert = {}, {}
local function probleme(s) if not problemes[s] then problemes[s] = true io.stderr:write('  ÉCHEC ' .. s .. '\n') end end

-- vector3 ------------------------------------------------------------------------------------
local V = {}
V.__index = V
local function vec(x, y, z) assert(x and y and z, 'vector3 incomplet') return setmetatable({ x = x + 0.0, y = y + 0.0, z = z + 0.0 }, V) end
local function estV(v) return getmetatable(v) == V end
V.__add = function(a, b) return vec(a.x + b.x, a.y + b.y, a.z + b.z) end
V.__sub = function(a, b) return vec(a.x - b.x, a.y - b.y, a.z - b.z) end
V.__unm = function(a) return vec(-a.x, -a.y, -a.z) end
V.__mul = function(a, b) if estV(a) then return vec(a.x * b, a.y * b, a.z * b) end return vec(a * b.x, a * b.y, a * b.z) end
V.__div = function(a, b) return vec(a.x / b, a.y / b, a.z / b) end
V.__len = function(a) return math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z) end
V.__eq = function(a, b) return a.x == b.x and a.y == b.y and a.z == b.z end
local function typ(v) if estV(v) then return 'vector3' end return type(v) end

-- Signatures ------------------------------------------------------------------------------------
local function signatures(f)
    local s = {}
    for l in io.lines(f) do
        local n, a = l:match('^declare function (%w+)%((.*)%):')
        if n then
            local c = 0
            for _ in a:gmatch('[%w_]+%??:') do c = c + 1 end
            s[n] = math.max(s[n] or 0, c)
        end
    end
    return s
end
local SIG, SIGS = signatures(DTS), signatures(DTSS)

-- Ordonnanceur --------------------------------------------------------------------------------------
local T, fils = 1000, {}
local function fil(f, nom, ...)
    local a = table.pack(...)
    fils[#fils + 1] = { co = coroutine.create(function() f(table.unpack(a, 1, a.n)) end), quand = T, nom = nom }
end
local function avancer(ms, chaque)
    local fin = T + ms
    while T < fin do
        T = T + 16
        if chaque then chaque() end
        local i = 1
        while i <= #fils do
            local t = fils[i]
            if t.quand <= T then
                local ok, d = coroutine.resume(t.co)
                if not ok then probleme(t.nom .. ' : ' .. tostring(d) .. debug.traceback(t.co):sub(1, 500)) end
                if coroutine.status(t.co) == 'dead' then table.remove(fils, i) i = i - 1 else t.quand = T + (d or 0) end
            end
            i = i + 1
        end
    end
end

-- Monde ------------------------------------------------------------------------------------------------
local ents, suivant = {}, 100
local function ent(t) suivant = suivant + 1 t.id = suivant t.vel = t.vel or vec(0, 0, 0) t.hp = t.hp or 200 t.cap = t.cap or 0 t.moteur, t.caisse = 1000.0, 1000.0 ents[suivant] = t return suivant end
local compte = {}
local function note(k, n) compte[k] = (compte[k] or 0) + (n or 1) end
local clients, serveur = {}, nil
local etats = {}

local function sac(src) etats[src] = etats[src] or {} return etats[src] end
local function hash(s) local h = 0 for i = 1, #s do h = (h * 31 + s:lower():byte(i)) % 4294967296 end return h end
local ANIM, FX = {}, {}
local modeles = {}
for l in io.popen('ls ../rocambole_armes/stream'):lines() do local n = l:match('^(.*)%.ydr$') if n then modeles[hash(n)] = n end local d = l:match('^(.*)%.ycd$') if d then ANIM[d] = true end end
modeles[hash('prop_rock_4_c')] = 'prop_rock_4_c'

local function commun(env, SIGNATURES, impl, cote)
    env._G = env
    for _, k in ipairs({ 'math', 'string', 'table', 'pairs', 'ipairs', 'next', 'pcall', 'error', 'select', 'tostring', 'tonumber', 'assert', 'coroutine', 'setmetatable', 'getmetatable' }) do env[k] = _G[k] end
    env.type, env.vector3 = typ, vec
    env.print = function(s) if tostring(s):find('rocambole') then probleme(cote .. ' ' .. tostring(s)) end end
    env.Wait = function(ms) coroutine.yield(ms) end
    env.CreateThread = function(f) fil(f, cote) end
    env.SetTimeout = function(ms, f) fil(function() coroutine.yield(ms) f() end, cote .. ' différé') end
    env.GetGameTimer = function() return T end
    env.GetCurrentResourceName = function() return 'rocambole_script' end
    env.json = { encode = function() return '{}' end, decode = function() return {} end }
    env.ev = {}
    env.AddEventHandler = function(n, f) env.ev[n] = env.ev[n] or {} table.insert(env.ev[n], f) end
    env.RegisterNetEvent = function(n, f) if f then env.AddEventHandler(n, f) end end
    env.cmds = {}
    env.RegisterCommand = function(n, f) env.cmds[n] = f end
    env.Player = function(s) return { state = setmetatable({}, { __index = function(_, k)
        if k == 'set' then return function(_, c, v) sac(tonumber(s))[c] = v end end
        return sac(tonumber(s))[k] end }) } end
    setmetatable(env, { __index = function(_, k)
        if type(k) ~= 'string' or not k:match('^%u') then return nil end
        if not impl[k] and not SIGNATURES[k] then if k == 'RW' or k == 'Armes' or k == 'Config' then return nil end probleme(cote .. ' native inconnue : ' .. k) end
        local f = impl[k] or function() return 0 end
        return function(...)
            local n = select('#', ...)
            local c, a = 0, table.pack(...)
            for i = 1, n do c = c + (estV(a[i]) and 3 or 1) if a[i] ~= a[i] then probleme(k .. ' reçoit NaN') end end
            local s = SIGNATURES[k]
            if s and c ~= s and k ~= 'GetEntityCoords' then probleme(('%s %s : %d arguments au lieu de %d'):format(cote, k, c, s)) end
            note(cote .. ':' .. k)
            return f(...)
        end
    end })
    return env
end

local function declencher(env, n, src, ...)
    if not env.ev[n] then return end
    local a = table.pack(...)
    for _, f in ipairs(env.ev[n]) do
        fil(function() env.source = src f(table.unpack(a, 1, a.n)) end, n)
    end
end

-- Rayon contre le sol (z=0), un mur (x=60) et des sphères pour les entités
local function lancer(a, b, ignore, masque)
    local d = b - a
    local mieux, res = 1.0001, nil
    local function garder(t, n, e) if t >= 0 and t < mieux then mieux, res = t, { a + d * t, n, e } end end
    if masque & 1 ~= 0 then
        if d.z < 0 and a.z >= 0 then garder(a.z / -d.z, vec(0, 0, 1), 0) end
        if d.x > 0 and a.x < 60 then local t = (60 - a.x) / d.x if t <= 1 then garder(t, vec(-1, 0, 0), 0) end end
    end
    for id, e in pairs(ents) do
        if id ~= ignore and e.net and ((e.genre == 'veh' and masque & 2 ~= 0) or (e.genre == 'ped' and masque & 12 ~= 0)) then
            local r, f = e.genre == 'veh' and 1.6 or 0.9, a - e.pos
            local A = d.x * d.x + d.y * d.y + d.z * d.z
            local B = 2 * (f.x * d.x + f.y * d.y + f.z * d.z)
            local C = f.x * f.x + f.y * f.y + f.z * f.z - r * r
            local disc = B * B - 4 * A * C
            if A > 0 and disc >= 0 then local t = (-B - math.sqrt(disc)) / (2 * A) garder(t, (a + d * t - e.pos) / r, id) end
        end
    end
    return res
end

local function nouveauClient(sid, ped)
    local cl = { sid = sid, ped = ped, props = {}, fx = {}, nui = {}, touches = {}, cam = vec(1, 0, 0) }
    local I = {}
    local function E(id) local e = ents[id] if not e then error('entité inexistante ' .. tostring(id), 3) end return e end
    local function xyz(a, b, c) if estV(a) then return a, b end return vec(a, b, c) end
    I.PlayerId = function() return sid end
    I.PlayerPedId = function() return ped end
    I.GetPlayerServerId = function(p) return p end
    I.GetPlayerFromServerId = function(s) return clients[s] and s or -1 end
    I.GetPlayerPed = function(p) return clients[p] and clients[p].ped or 0 end
    I.GetActivePlayers = function() local l = {} for s in pairs(clients) do l[#l + 1] = s end return l end
    I.GetHashKey = hash
    I.IsModelInCdimage = function(h) return modeles[h] ~= nil end
    I.HasModelLoaded = function() return true end
    I.CreateObjectNoOffset = function(h, x, y, z) note('props') local id = ent({ genre = 'obj', pos = vec(x, y, z), modele = modeles[h], a = sid }) cl.props[id] = modeles[h] return id end
    I.DoesEntityExist = function(id) return ents[id] ~= nil end
    I.DeleteEntity = function(id) if ents[id] and ents[id].net then probleme('supprime une entité réseau') end ents[id] = nil cl.props[id] = nil end
    I.GetEntityCoords = function(id) local e = E(id) if e.sur and ents[e.sur] then return ents[e.sur].pos end return e.pos end
    I.SetEntityCoordsNoOffset = function(id, x, y, z) E(id).pos = vec(x, y, z) end
    I.GetEntityVelocity = function(id) return E(id).vel end
    I.SetEntityVelocity = function(id, a, b, c)
        local v = xyz(a, b, c)
        local e = E(id)
        if e.net and e.proprio ~= sid then probleme(('client %d pousse une entité de %d'):format(sid, e.proprio)) end
        if #v > 60 then probleme('vitesse délirante ' .. #v) end
        e.vel = v e.pousse = true
    end
    I.GetEntityType = function(id) local e = ents[id] return e and ({ ped = 1, veh = 2, obj = 3 })[e.genre] or 0 end
    I.IsEntityAPed = function(id) return ents[id] ~= nil and ents[id].genre == 'ped' end
    I.IsEntityAVehicle = function(id) return ents[id] ~= nil and ents[id].genre == 'veh' end
    I.IsPedAPlayer = function(id) return E(id).joueur ~= nil end
    I.IsEntityDead = function(id) return E(id).hp <= 0 end
    I.IsPedInAnyVehicle = function() return false end
    I.IsPedRagdoll = function(id) return (E(id).rag or 0) > T end
    I.SetPedToRagdoll = function(id, ms) if E(id).proprio ~= sid then probleme('ragdoll sur un perso d\'un autre') end E(id).rag = T + ms note('ragdoll') return true end
    I.IsEntityInAir = function(id) return E(id).pos.z > 1.3 end
    I.IsEntityOnFire = function(id) return E(id).feu == true end
    I.StartEntityFire = function(id) E(id).feu = true note('feu') return 1 end
    I.StopEntityFire = function(id) E(id).feu = false end
    I.FreezeEntityPosition = function(id, v) local e = E(id) if e.net then e.fige = v if v then note('fige') end end end
    I.ApplyDamageToPed = function(id, n) if E(id).proprio ~= sid then probleme('blesse un perso d\'un autre') end E(id).recu = (E(id).recu or 0) + n note('degats:' .. id, n) end
    I.NetworkGetEntityIsNetworked = function(id) return E(id).net == true end
    I.NetworkHasControlOfEntity = function(id) return E(id).proprio == sid end
    I.NetworkGetNetworkIdFromEntity = function(id) return id end
    I.NetworkGetEntityFromNetworkId = function(id) return id end
    I.NetworkDoesEntityExistWithNetworkId = function(id) return ents[id] ~= nil end
    I.GetEntityHeading = function(id) return E(id).cap end
    I.SetEntityHeading = function(id, c) E(id).cap = c end
    I.GetEntityRotation = function() return vec(0, 0, 0) end
    I.GetEntityModel = function(id) return E(id).modele or 1 end
    I.GetModelDimensions = function() return vec(-1, -2, -1), vec(1, 2, 1) end
    I.GetVehicleEngineHealth = function(id) return E(id).moteur end
    I.SetVehicleEngineHealth = function(id, v) E(id).moteur = v note('moteur') end
    I.GetVehicleBodyHealth = function(id) return E(id).caisse end
    I.SetVehicleBodyHealth = function(id, v) E(id).caisse = v end
    I.AttachEntityToEntity = function(a, b) E(a).sur = b E(b) end
    I.IsEntityAttached = function(id) return E(id).sur ~= nil end
    I.GetCurrentPedWeaponEntityIndex = function(id) return E(id).armeEnt or 0 end
    I.HasPedGotWeapon = function(id, h) return E(id).armes and E(id).armes[h] or false end
    I.GiveWeaponToPed = function(id, h) local e = E(id) e.armes = e.armes or {} e.armes[h] = true end
    I.RemoveWeaponFromPed = function(id, h) local e = E(id) if e.armes then e.armes[h] = nil end end
    I.SetCurrentPedWeapon = function(id, h)
        local e = E(id) e.sel = h
        if e.armeEnt then ents[e.armeEnt] = nil e.armeEnt = nil end
        if h ~= hash('WEAPON_UNARMED') then e.armeEnt = ent({ genre = 'obj', pos = e.pos }) end
    end
    I.GetSelectedPedWeapon = function(id) return E(id).sel end
    I.GetEntityBoneIndexByName = function() return 1 end
    I.GetPedBoneIndex = function() return 1 end
    I.GetWorldPositionOfEntityBone = function(id) return I.GetEntityCoords(id) + cl.cam * 0.7 + vec(0, 0, 0.4) end
    I.GetOffsetFromEntityInWorldCoords = function(id, x, y, z) return I.GetEntityCoords(id) + vec(x, y, z) end
    I.GetOffsetFromEntityGivenWorldCoords = function(id, x, y, z) return vec(x, y, z) - E(id).pos end
    I.GetPedBoneCoords = function(id) return E(id).pos + vec(0.3, 0, 0.3) end
    I.GetGameplayCamCoord = function() return ents[ped].pos - cl.cam * 2.5 + vec(0, 0, 0.9) end
    I.GetFinalRenderedCamCoord = I.GetGameplayCamCoord
    I.GetGameplayCamRot = function() local d = cl.cam return vec(math.deg(math.asin(d.z)), 0, math.deg(math.atan(-d.x, d.y))) end
    I.StartExpensiveSynchronousShapeTestLosProbe = function(x1, y1, z1, x2, y2, z2, m, ig) cl.r = lancer(vec(x1, y1, z1), vec(x2, y2, z2), ig, m) return 1 end
    I.GetShapeTestResult = function() if cl.r then return 2, 1, cl.r[1], cl.r[2], cl.r[3] end return 2, 0, vec(0, 0, 0), vec(0, 0, 0), 0 end
    I.GetGroundZFor_3dCoord = function(x, y, z) return z >= 0, 0.0 end
    I.HasEntityClearLosToEntity = function() return true end
    I.GetGamePool = function(n) local g, l = ({ CPed = 'ped', CVehicle = 'veh', CObject = 'obj' })[n], {} for id, e in pairs(ents) do if e.genre == g and (e.net or e.a == sid) then l[#l + 1] = id end end return l end
    I.DoesAnimDictExist = function(d) return ANIM[d] == true end
    I.HasAnimDictLoaded = function() return true end
    I.GetAnimDuration = function() return 0.6 end
    I.PlayEntityAnim = function(id, clip, d) if E(id).modele ~= d then probleme('clip ' .. d .. ' sur ' .. tostring(E(id).modele)) end note('anim') return true end
    I.TaskPlayAnim = function(id) if E(id).proprio ~= sid then probleme('anime un perso d\'un autre') end note('animPed') end
    I.HasNamedPtfxAssetLoaded = function(d) cl.dico = d return true end
    I.UseParticleFxAsset = function(d) cl.dico = d end
    local function fx(n) local c = cl.dico .. '/' .. n if not FX[c] then probleme('particule inconnue ' .. c) end note('fx') end
    I.StartParticleFxNonLoopedAtCoord = function(n) fx(n) return true end
    I.StartParticleFxLoopedAtCoord = function(n) fx(n) local h = #cl.fx + 1 cl.fx[h] = true return h end
    I.StopParticleFxLooped = function(h) cl.fx[h] = false end
    I.SendNUIMessage = function(m) if m.a == 'son' then note('son:' .. m.nom) if not SONS[m.nom] then probleme('son inconnu ' .. m.nom) end else cl.nui[m.a] = m if m.a == 'ecran' then note('ecran:' .. m.nom) end end end
    I.IsDisabledControlPressed = function(_, c) return cl.touches[c] == true end
    I.IsDisabledControlJustPressed = function(_, c) local j = cl.touches[c] and not cl.avant[c] or false return j end
    I.IsControlPressed = function(_, c) return cl.touches[c] == true end
    I.IsControlJustPressed = function() return false end
    I.IsPauseMenuActive = function() return false end
    I.AddOwnedExplosion = function(p, x, y, z, g, s) note('explosion') if p ~= ped then probleme('explosion au nom d\'un autre') end end
    I.ShootSingleBulletBetweenCoords = function() note('balle') end
    I.HasWeaponAssetLoaded = function() return true end
    I.IsPedInCombat = function() return true end
    I.SetVehicleTyreBurst = function() note('pneu') end
    I.SetVehicleDoorBroken = function() note('portiere') end
    I.SetVehicleReduceGrip = function(_, v) if v then note('adherence') end end
    I.StopFireInRange = function() note('extinction') end
    I.StartScriptFire = function() note('scriptfire') return 1 end
    cl.avant = {}
    local env = {}
    cl.env = env
    commun(env, SIG, I, 'client' .. sid)
    env.TriggerServerEvent = function(n, ...) note('versServeur:' .. n) declencher(serveur, n, sid, ...) end
    env.LocalPlayer = env.Player(sid)
    env.RegisterNUICallback = function(n, f) cl.nuicb = cl.nuicb or {} cl.nuicb[n] = f end
    env.RegisterKeyMapping = function() end
    env.exports = {}
    clients[sid] = cl
    return cl
end

-- Données réelles : particules, dictionnaires d'animation, sons ------------------------------------------------
SONS = {}
for l in io.lines('html/sons.js') do local n = l:match('^    (%l+): S') if n then SONS[n] = true end end
local DUMP = os.getenv('GTA_DUMPS')
if DUMP then
    local dico
    for l in io.lines(DUMP .. '/particleEffectsCompact.json') do
        dico = l:match('"DictionaryName": "([^"]+)"') or dico
        local n = l:match('^%s+"([^"]+)",?%s*$')
        if n and dico then FX[dico .. '/' .. n] = true end
    end
    for l in io.lines(DUMP .. '/animDictsCompact.json') do local d = l:match('"DictionaryName": "([^"]+)"') if d then ANIM[d] = true end end
else setmetatable(FX, { __index = function() return true end }) setmetatable(ANIM, { __index = function() return true end }) end

-- Mise en place ----------------------------------------------------------------------------------------------------
local p1 = ent({ genre = 'ped', net = true, joueur = 1, proprio = 1, pos = vec(0, 0, 1) })
local p2 = ent({ genre = 'ped', net = true, joueur = 2, proprio = 2, pos = vec(7, 0, 1) })
local pnj = ent({ genre = 'ped', net = true, proprio = 2, pos = vec(9, 2.2, 1) })
local pnj1 = ent({ genre = 'ped', net = true, proprio = 1, pos = vec(8, -2.2, 1) })
local auto1 = ent({ genre = 'veh', net = true, proprio = 1, pos = vec(14, 0, 1) })
local auto2 = ent({ genre = 'veh', net = true, proprio = 2, pos = vec(20, 0, 1) })
local place = {}
for _, e in ipairs({ p1, p2, pnj, pnj1, auto1, auto2 }) do place[e] = ents[e].pos ents[e].sel = hash('WEAPON_UNARMED') end

serveur = {}
local IS = {
    GetPlayers = function() local l = {} for s in pairs(clients) do l[#l + 1] = tostring(s) end return l end,
    GetPlayerPed = function(s) local c = clients[tonumber(s)] return c and c.ped or 0 end,
    GetEntityCoords = function(id) return ents[id].pos end,
    GetPlayerName = function(s) return 'J' .. s end,
    IsPlayerAceAllowed = function(s) return tostring(s) == '1' end,
    DoesEntityExist = function(id) return ents[id] ~= nil end,
    NetworkGetEntityFromNetworkId = function(id) return id end,
    GetEntityHeading = function(id) return ents[id].cap end,
    LoadResourceFile = function() return nil end,
    CancelEvent = function() note('annule') end,
}
commun(serveur, SIGS, IS, 'serveur')
serveur.exports = setmetatable({}, { __call = function(_, n, f) serveur.exports[n] = f end })
serveur.TriggerClientEvent = function(n, dest, ...)
    note('versClient:' .. n)
    for s, c in pairs(clients) do if dest == -1 or dest == s then declencher(c.env, n, 65535, ...) end end
end

local function charger(env, f) local c, e = loadfile(f, 't', env) if not c then error(e) end c() end
nouveauClient(1, p1) nouveauClient(2, p2)
for _, f in ipairs({ 'config.lua', 'shared/armes.lua', 'server/serveur.lua' }) do charger(serveur, f) end
for _, c in ipairs(clients) do
    for _, f in ipairs({ 'config.lua', 'shared/armes.lua', 'client/outils.lua', 'client/effets.lua', 'client/porteurs.lua', 'client/tirs.lua', 'client/joueur.lua' }) do charger(c.env, f) end
end
local c1, c2 = clients[1], clients[2]

local maxVitesse = 0
local function physique()
    for _, c in pairs(clients) do c.avant = c.avantProchain or {} c.avantProchain = {} for k, v in pairs(c.touches) do c.avantProchain[k] = v end end
    for id, e in pairs(ents) do
        if e.net and not e.fige then
            e.pos = e.pos + e.vel * 0.016
            local z = e.vel.z - 9.8 * 0.016
            if e.pos.z <= 1.0 then e.pos = vec(e.pos.x, e.pos.y, 1.0) z = math.max(0, z) end
            e.vel = vec(e.vel.x * 0.97, e.vel.y * 0.97, z)
            e.haut = math.max(e.haut or 0, e.pos.z)
        end
    end
end
local function raz()
    for e, p in pairs(place) do
        local x = ents[e]
        x.pos, x.vel, x.hp, x.recu, x.pousse, x.fige, x.rag, x.feu, x.haut, x.moteur, x.caisse = p, vec(0, 0, 0), 200, 0, false, false, 0, false, 0, 1000.0, 1000.0
    end
    compte = {}
end
avancer(500, physique)

-- Ce que chaque arme doit produire : au moins un des repères listés ---------------------------------------------------
local ATTENDU = {
    [1] = 'balle', [2] = 'explosion', [3] = 'explosion', [4] = 'explosion', [5] = 'balle', [6] = 'balle', [7] = 'explosion', [8] = 'touche2', [9] = 'touche2', [10] = 'balle',
    [21] = 'fige', [22] = 'feu', [23] = 'envol', [24] = 'pousse2', [25] = 'touche2', [26] = 'touche2', [27] = 'touche2', [28] = 'ecran:sable', [29] = 'explosion', [30] = 'ecran:pasteque',
    [31] = 'touche2', [32] = 'son:fete', [33] = 'touche2', [34] = 'touche2', [35] = 'touche2', [36] = 'envol', [37] = 'touche2', [38] = 'touche2', [39] = 'pousse2', [40] = 'touche2',
    [41] = 'touche2', [42] = 'tire2', [43] = 'balle', [44] = 'feu', [45] = 'tire2', [46] = 'son:colle', [47] = 'touche2', [48] = 'explosion', [49] = 'envol', [50] = 'echange',
}
local ids = {}
for id in pairs(serveur.Armes) do ids[#ids + 1] = id end
table.sort(ids)
local function vivants(c) local n, noms = 0, {} for id, m in pairs(c.props) do if ents[id] then n = n + 1 noms[#noms + 1] = m end end return n, table.concat(noms, ' ') end

for _, id in ipairs(ids) do
    if not SEULE or SEULE == id then
        raz()
        local a = serveur.Armes[id]
        if a.melee and id ~= 42 then ents[p2].pos = vec(2, 0, 1) end
        if id == 10 then ents[p2].pos = vec(12, 6, 1) end
        c1.cam = c1.env.RW.unite(ents[p2].pos + vec(0, 0, 0.2) - (ents[p1].pos + vec(0, 0, 0.9)))
        serveur.cmds.rw(1, { tostring(id) })
        avancer(900, physique)
        if a.modele and not (vivants(c1) >= 1 and vivants(c2) >= 1) then probleme(id .. ' : arme non affichée chez les deux joueurs') end
        if a.jauge == 'pression' then c1.env.cmds['+rwspecial']() avancer(2000, physique) c1.env.cmds['-rwspecial']() end
        c1.touches[24] = true c1.touches[25] = true
        avancer(100 + (a.charge or 0) + (a.mode == 'auto' and 2500 or 0), physique)
        c1.touches[24] = nil
        avancer(5000, physique) c1.touches[25] = nil
        local r = {
            touche2 = (ents[p2].recu or 0) > 0, pousse2 = ents[p2].pousse, envol = math.max(ents[p2].haut, ents[pnj].haut) > 3,
            tire2 = ents[p2].pos.x < 5, echange = #(ents[p1].pos - vec(7, 0, 1)) < 2 and #(ents[p2].pos - vec(0, 0, 1)) < 2,
        }
        local w = ATTENDU[id]
        if not (r[w] or (compte[w] or 0) > 0) then probleme(('%d %s : effet attendu absent (%s)'):format(id, a.nom, w)) end
        -- second geste : spécial / reprise de la tourelle
        if id == 5 or id == 43 or id == 10 then c1.env.cmds['+rwspecial']() c1.env.cmds['-rwspecial']() avancer(1200, physique) end
        if id == 43 then
            if etats[1].rwm ~= true then probleme('43 : le parapluie ne s\'ouvre pas') end
            ents[p1].cap = -90
            for _, f in ipairs(serveur.ev.weaponDamageEvent) do f(2, { hitGlobalId = p1 }) end
            if not compte.annule then probleme('43 : balle de face non parée') end
            compte.annule = nil ents[p1].cap = 90
            for _, f in ipairs(serveur.ev.weaponDamageEvent) do f(2, { hitGlobalId = p1 }) end
            if compte.annule then probleme('43 : balle dans le dos parée') end
        end
        if id == 10 then c1.touches[24] = true avancer(60, physique) c1.touches[24] = nil avancer(500, physique) if etats[1].rwm then probleme('10 : valise non reprise') end
            -- posée à nouveau puis rangée : elle doit disparaître
            avancer(1500, physique) c1.touches[24] = true avancer(60, physique) c1.touches[24] = nil avancer(1000, physique)
            if not etats[1].rwm then probleme('10 : valise non reposée') end end
        local relais = compte['versClient:rocambole:tir'] or 0
        if relais == 0 then probleme(id .. ' : tir jamais relayé à l\'autre joueur') end
        local envoyes, recus = compte['versServeur:rocambole:effet'] or 0, compte['versClient:rocambole:effet'] or 0
        if recus < envoyes * 0.9 then probleme(('%d : le serveur a refusé %d effets sur %d'):format(id, envoyes - recus, envoyes)) end
        c1.env.cmds.rwranger()
        avancer(38000, physique)
        for s, c in ipairs(clients) do
            local n, noms = vivants(c)
            if n > 0 then probleme(('%d : %d objets oubliés chez le joueur %d (%s)'):format(id, n, s, noms)) end
            for _, v in pairs(c.fx) do if v then probleme(id .. ' : particule jamais éteinte') break end end
        end
        for e in pairs(place) do if ents[e].fige then probleme(id .. ' : entité restée figée') end end
        if next(ents[p1].armes or {}) then probleme(id .. ' : arme de base laissée au joueur') end
        print(('%2d %-26s tirs %3d  effets %3d/%-3d  dégâts joueur 2 : %-4d auto2 caisse %4d  objets %d'):format(id, a.nom, relais, recus, envoyes, ents[p2].recu or 0, math.floor(ents[auto2].caisse), compte.props or 0))
    end
end

-- Triche : effets et tirs invalides ----------------------------------------------------------------------------------------
if not SEULE then
    raz()
    serveur.cmds.rw(1, { '2' }) avancer(300, physique)
    local t = { o = vec(0, 0, 1), d = vec(1, 0, 0), p = vec(9, 0, 1), s = 5 }
    local function essai(nom, ev, attendu, ...)
        local avant = compte['versClient:' .. ev] or 0
        declencher(serveur, ev, 1, ...) avancer(50, physique)
        if ((compte['versClient:' .. ev] or 0) > avant) ~= attendu then probleme('triche : ' .. nom) end
    end
    essai('effet sans tir', 'rocambole:effet', false, 2, 'boulet', { p = vec(5, 0, 1) })
    essai('tir normal', 'rocambole:tir', true, 2, t)
    essai('cadence', 'rocambole:tir', false, 2, t)
    essai('arme non portée', 'rocambole:tir', false, 9, t)
    essai('tir de loin', 'rocambole:tir', false, 2, { o = vec(500, 0, 1), d = t.d, p = t.p, s = 1 })
    essai('effet normal', 'rocambole:effet', true, 2, 'boulet', { p = vec(5, 0, 1) })
    essai('effet trop loin', 'rocambole:effet', false, 2, 'boulet', { p = vec(2000, 0, 1) })
    essai('effet inconnu', 'rocambole:effet', false, 2, 'nucleaire', { p = vec(5, 0, 1) })
    essai('mauvais types', 'rocambole:effet', false, 2, 'boulet', { p = 'x' })
    declencher(serveur, 'rocambole:prendre', 2, 3) avancer(300, physique)
    if etats[2] and etats[2].rw then probleme('un joueur sans droit a pris une arme') end
    if not serveur.exports.Donner(2, 36) then probleme('export Donner') end
    if etats[2].rw ~= 36 then probleme('Donner n\'équipe pas') end
    serveur.exports.Retirer(2) if etats[2].rw then probleme('Retirer sans effet') end
end

local n = 0 for _ in pairs(problemes) do n = n + 1 end
print(n == 0 and 'TOUT PASSE' or (n .. ' problème(s)'))
os.exit(n == 0 and 0 or 1)
