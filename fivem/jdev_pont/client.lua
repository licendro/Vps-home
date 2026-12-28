local IPL = 'jdev_pont_col'             -- collisions du pont intact
local BASCULE = 1000                    -- instant de la première explosion : le vrai pont laisse la place aux morceaux
local LARGEUR = 14.2                    -- demi-largeur de la route, barrières comprises
local PENTE = 0.906                     -- cos 25° : au-delà, on ne tient plus debout

local CENTRE = vector3(-409.2, -2328.4, 55.0)
-- décor lointain où le pont est soudé au reste : modèle, position, distance (m) à partir de laquelle le jeu l'affiche
local LOINTAINS = {
    { m = 'ap1_lod_04', c = vector3(-912.1, -2183.1, 60.5), d = 750.0 },
    { m = 'po1_lod_slod2_02_03', c = vector3(-166.6, -2515.3, 55.1), d = 800.0 },
}
local pont                              -- morceaux et mouvement de l'explosion en cours
local explosionActuelle

local depart                            -- GetGameTimer() du début de la chute ; nil = pont intact
local bascule = false                   -- le vrai pont est masqué
local objets, lampes = {}, {}           -- morceaux et lampadaires créés sur ce PC
local tour = 0                          -- change à chaque nouvel état : arrête les tâches en retard
local creation, complet, anime = false, false, false
local sens                              -- sens du quaternion attendu par le jeu (1 ou -1), mesuré une fois
local routes = {}
local lointainMasque = false

local function installer(explosion)
    if explosionActuelle == explosion then
        for _, p in ipairs(pont.pieces) do p.i, p.fini, p.visible = 1, nil, nil end
        for _, l in ipairs(pont.lampes) do l.eteint = nil end
        return true
    end
    local d = Pose.charger(explosion)
    if not d then print(('[jdev_pont] data/%s.json est illisible'):format(explosion)) return false end
    -- les grands modèles lointains d'abord, les petits détails ensuite
    local function rang(h) return type(h[1]) == 'string' and (h[1]:find('lod') and 1 or h[1]:find('^prop_') and 4 or h[1]:find('cablemesh') and 3) or 2 end
    local ordre = {}
    for i, h in ipairs(d.masques) do ordre[h] = rang(h) * 1000 + i end
    table.sort(d.masques, function(a, b) return ordre[a] < ordre[b] end)
    d.centre = CENTRE
    pont, explosionActuelle, routes = d, explosion, {}
    for _, p in ipairs(d.pieces) do if p.y == 'route' then p.pose, p.av = {}, {} routes[#routes + 1] = p end end
    return true
end

local function temps() return GetGameTimer() - depart end
local function distance() return #((Cine.position() or GetEntityCoords(PlayerPedId())).xy - CENTRE.xy) end

local function placer(ent, x, y, z, qx, qy, qz, qw)
    local s = sens or 1
    SetEntityCoordsNoOffset(ent, x, y, z, false, false, false)
    SetEntityQuaternion(ent, qx * s, qy * s, qz * s, qw)
end

-- le tablier au repos doit pointer le long du pont ; sinon le jeu lit le quaternion à l'envers
local function mesurerSens(ent, p)
    for _, s in ipairs({ -1, 1 }) do
        sens = s
        placer(ent, Pose.a(p, 0))
        local v = GetOffsetFromEntityInWorldCoords(ent, 1.0, 0.0, 0.0) - GetEntityCoords(ent)
        if v.x * 0.81857 - v.y * 0.57441 > 0.9 then return end
    end
end

local function masquer(oui)
    for _, h in ipairs(pont.masques) do
        local nom = type(h[1]) == 'string' and h[1]
        local modele = nom and joaat(nom) or h[1]
        if not oui then RemoveModelHide(h[2] + 0.0, h[3] + 0.0, h[4] + 0.0, h[5] + 0.0, modele, false)
        elseif nom and nom:sub(1, 5) == 'prop_' then CreateModelHideExcludingScriptObjects(h[2] + 0.0, h[3] + 0.0, h[4] + 0.0, h[5] + 0.0, modele, true)
        else CreateModelHide(h[2] + 0.0, h[3] + 0.0, h[4] + 0.0, h[5] + 0.0, modele, true) end
    end
end

local function masquerLointain(oui)
    if lointainMasque == oui then return end
    lointainMasque = oui
    for _, l in ipairs(LOINTAINS) do
        if oui then CreateModelHide(l.c.x, l.c.y, l.c.z, 6.0, joaat(l.m), true)
        else RemoveModelHide(l.c.x, l.c.y, l.c.z, 6.0, joaat(l.m), false) end
    end
end

-- tant que le pont est détruit, repousse la distance où le jeu passe au décor simplifié (qui montre le pont intact)
local detail = false
local function garderDetail()
    if detail or Config.PorteeDetail <= 1.0 then return end
    detail = true
    CreateThread(function()
        while bascule do
            local c, k = GetFinalRenderedCamCoord(), 1.0
            for _, l in ipairs(LOINTAINS) do k = math.max(k, #(c - l.c) / l.d * 1.08) end
            if k <= Config.PorteeDetail then OverrideLodscaleThisFrame(k) Wait(0) else Wait(300) end
        end
        detail = false
    end)
end

local function circulation(ouverte)
    local a, b = pont.trou[1], pont.trou[2]
    if ouverte then SetRoadsBackToOriginalInAngledArea(a[1], a[2], 25.0, b[1], b[2], 90.0, 34.0, true)
    else SetRoadsInAngledArea(a[1], a[2], 25.0, b[1], b[2], 90.0, 34.0, false, false, false) end
end

local function supprimer()
    for _, l in ipairs(lampes) do if DoesEntityExist(l.o) then DeleteEntity(l.o) end end
    for _, o in pairs(objets) do if DoesEntityExist(o) then DeleteEntity(o) end end
    objets, lampes, creation, complet = {}, {}, false, false
end

local function charger(modele)
    if not IsModelInCdimage(modele) then return false end
    RequestModel(modele)
    local limite = GetGameTimer() + 10000
    while not HasModelLoaded(modele) do
        if GetGameTimer() > limite then return false end
        Wait(10)
    end
    return true
end

local function poser(p, ent, t)
    local x, y, z, qx, qy, qz, qw = Pose.a(p, t)
    placer(ent, x, y, z, qx, qy, qz, qw)
    p.fini = t >= p.t[p.n]
    local visible = bascule and not (p.h and t >= p.h)
    if p.visible ~= visible then
        p.visible = visible
        SetEntityVisible(ent, visible, false)
        SetEntityCollision(ent, visible and p.c == 1, false)
    end
end

-- crée les morceaux petit à petit, invisibles tant que le vrai pont est là
local function creer()
    if creation then return end
    creation = true
    local mien = tour
    CreateThread(function()
        for _, p in ipairs(pont.pieces) do RequestModel(joaat(p.m)) end
        local parNom, manque, k = {}, 0, 0
        for i, p in ipairs(pont.pieces) do
            local modele = joaat(p.m)
            local ok = charger(modele)
            if mien ~= tour or not creation then SetModelAsNoLongerNeeded(modele) return end
            local x, y, z = Pose.a(p, 0)
            local ent = ok and CreateObjectNoOffset(modele, x, y, z, false, false, false) or 0
            SetModelAsNoLongerNeeded(modele)
            if ent ~= 0 then
                FreezeEntityPosition(ent, true)
                SetEntityLodDist(ent, 2000)
                SetEntityInvincible(ent, true)
                SetEntityVisible(ent, false, false)
                SetEntityCollision(ent, false, false)
                if p.y == 'route' and not sens then mesurerSens(ent, p) end
                p.visible = false
                parNom[p.m], objets[i], p.rang = p, ent, i
                poser(p, ent, temps())
            else manque = manque + 1 end
            k = k + 1
            if k % 8 == 0 then Wait(0) if mien ~= tour or not creation then return end end
        end
        for _, l in ipairs(pont.lampes) do
            local support, modele = parNom[l.n] and objets[parNom[l.n].rang], joaat(l.m)
            if support and charger(modele) then
                if mien ~= tour or not creation then return end
                local repos = { Pose.a(parNom[l.n], 0) }
                local ox, oy, oz = Pose.versLocal(repos, l.x[1], l.x[2], l.x[3])
                local lampe = CreateObjectNoOffset(modele, l.x[1], l.x[2], l.x[3], false, false, false)
                SetModelAsNoLongerNeeded(modele)
                if lampe ~= 0 then
                    SetEntityLodDist(lampe, 500)
                    AttachEntityToEntity(lampe, support, 0, ox, oy, oz, 0.0, 0.0, l.h + 35.06, false, false, false, false, 2, true)
                    SetEntityVisible(lampe, bascule, false)
                    lampes[#lampes + 1] = { o = lampe, l = parNom[l.n].l }
                end
            end
        end
        if manque > 0 then print(('[jdev_pont] %d morceaux non chargés'):format(manque)) end
        complet = true
    end)
end

local function basculer()
    bascule = true
    local t = temps()
    for i, p in ipairs(pont.pieces) do if objets[i] then poser(p, objets[i], t) end end
    for _, l in ipairs(lampes) do SetEntityVisible(l.o, true, false) end
    masquer(true)
    masquerLointain(Config.MasquerLointain)
    garderDetail()
    RemoveIpl(IPL)
    circulation(false)
end

-- section de route sous un point, d'après la pose de l'image précédente
local function section(x, y, z, bas, haut)
    for _, p in ipairs(routes) do
        local m = p.av
        if m[1] and not p.fini and math.abs(m[1] - x) < 25.0 and math.abs(m[2] - y) < 25.0 then
            local lx, ly, lz = Pose.versLocal(m, x, y, z)
            if lx >= p.a and lx < p.b and math.abs(ly) < LARGEUR then
                local h = lz - (p.z[1] + (p.z[2] - p.z[1]) * (lx - p.a) / (p.b - p.a))
                if h > bas and h < haut then return p, lx, ly, lz end
            end
        end
    end
end

-- vrai si l'entité a été portée ; sinon donne la vitesse du sol à cet endroit
local function suivre(ent, dt)
    local c = GetEntityCoords(ent)
    local p, lx, ly, lz = section(c.x, c.y, c.z, -0.6, 2.2)
    if not p then return end
    local x, y, z = Pose.versMonde(p.pose, lx, ly, lz)
    local vx, vy, vz = (x - c.x) / dt, (y - c.y) / dt, (z - c.z) / dt
    if vx * vx + vy * vy + vz * vz < 36.0 and Pose.aplomb(p.pose) > PENTE then
        if math.abs(x - c.x) + math.abs(y - c.y) + math.abs(z - c.z) > 0.0005 then SetEntityCoordsNoOffset(ent, x, y, z, true, true, false) end
        return true
    end
    return false, vector3(vx, vy, vz)
end

local tombe = {}
local function pieton(ped, dt)
    if IsPedInAnyVehicle(ped, true) or IsPedRagdoll(ped) or IsEntityAttached(ped) then return end
    local porte, v = suivre(ped, dt)
    if porte == false and not tombe[ped] then
        tombe[ped] = true
        SetPedToRagdoll(ped, 5000, 8000, 0, false, false, false)
        SetEntityVelocity(ped, v.x, v.y, v.z)
    end
end

local vehicules, passants, maj = {}, {}, 0
local function inventaire()
    if GetGameTimer() < maj then return end
    maj, vehicules, passants = GetGameTimer() + 300, {}, {}
    for _, v in ipairs(GetGamePool('CVehicle')) do
        if NetworkHasControlOfEntity(v) and #(GetEntityCoords(v).xy - CENTRE.xy) < 300.0 then vehicules[#vehicules + 1] = v ActivatePhysics(v) end
    end
    for _, ped in ipairs(GetGamePool('CPed')) do
        if not IsPedAPlayer(ped) and NetworkHasControlOfEntity(ped) and #(GetEntityCoords(ped).xy - CENTRE.xy) < 300.0 then passants[#passants + 1] = ped end
    end
end

-- la voiture tombe avec la vraie physique : on l'empêche seulement de rester en l'air derrière une route qui file
local function voiture(v, dt)
    if not DoesEntityExist(v) or IsEntityAttached(v) then return end
    local c = GetEntityCoords(v)
    local p, lx, ly, lz = section(c.x, c.y, c.z, -0.8, 2.5)
    if not p then return end
    local _, _, z = Pose.versMonde(p.pose, lx, ly, lz)
    local vz, vit = (z - c.z) / dt, GetEntityVelocity(v)
    if vz < -0.5 and vit.z > vz then SetEntityVelocity(v, vit.x, vit.y, vz) end
end

local function animer()
    if anime then return end
    anime = true
    local mien, miennes = tour, routes
    CreateThread(function()
        local suite, n = Effets.programme(pont), 1
        tombe = {}
        while depart and mien == tour and suite[n] and suite[n].t < temps() - 400 do n = n + 1 end
        local avant
        while depart and mien == tour and creation do
            local t = temps()
            if not bascule and t >= BASCULE and (complet or t > BASCULE + 15000) then basculer() end
            if t < BASCULE - 1500 then Wait(100)
            else
                if bascule then
                    local reste = false
                    for i, p in ipairs(pont.pieces) do
                        local o = objets[i]
                        if o and (not p.fini or (p.h and p.visible)) then
                            if p.y == 'route' then
                                p.pose[1], p.pose[2], p.pose[3], p.pose[4], p.pose[5], p.pose[6], p.pose[7] = Pose.a(p, t)
                                if not p.av[1] then for k = 1, 7 do p.av[k] = p.pose[k] end end
                            end
                            poser(p, o, t)
                            reste = true
                        end
                    end
                    local dt = avant and (t - avant) / 1000.0 or 0.0
                    if dt > 0.0 and dt < 0.25 then
                        inventaire()
                        pieton(PlayerPedId(), dt)
                        for _, ped in ipairs(passants) do if DoesEntityExist(ped) then pieton(ped, dt) end end
                        for _, v in ipairs(vehicules) do voiture(v, dt) end
                    end
                    for _, p in ipairs(routes) do if p.pose[1] then for k = 1, 7 do p.av[k] = p.pose[k] end end end
                    avant = t
                    if not reste and complet and t > pont.fin then break end
                end
                while suite[n] and suite[n].t <= t do suite[n].f() n = n + 1 end
                Effets.lueurs()
                Wait(0)
            end
        end
        for _, p in ipairs(miennes) do for k = 1, 7 do p.pose[k], p.av[k] = nil, nil end end
        anime = false
    end)
end

local function reparer()
    Cine.arreter()
    tour = tour + 1
    depart = nil
    if bascule then
        masquer(false)
        masquerLointain(false)
        circulation(true)
    end
    RequestIpl(IPL)
    bascule = false
    supprimer()
    Effets.arreter()
end

RegisterNetEvent('jdev_pont:etat', function(ecoule, explosion, filmer)
    if not ecoule then
        if depart then reparer() end
        return
    end
    local d = GetGameTimer() - ecoule
    if depart and explosion == explosionActuelle and math.abs(depart - d) < 3000 then return end
    if depart then reparer() end
    if not installer(explosion) then return end
    tour = tour + 1
    depart = d
    Effets.preparer()
    if filmer then Cine.jouer(explosion, temps) end
end)

CreateThread(function()
    while not NetworkIsSessionStarted() do Wait(500) end
    TriggerServerEvent('jdev_pont:demande')
    while true do
        if depart then
            local d, t = distance(), temps()
            if d < Config.Distance then
                creer()
                if t < pont.fin or not bascule or not complet then animer() elseif not anime then Effets.fumer(pont) end
            else
                if creation and d > Config.Distance + 200.0 and not anime then supprimer() end
                if not bascule and t >= BASCULE then basculer() end
            end
            if bascule and IsIplActive(IPL) then RemoveIpl(IPL) end
            -- un lampadaire s'éteint quand sa section de route lâche
            for _, l in ipairs(lampes) do if l.l and not l.eteint and t >= l.l then l.eteint = true SetEntityLights(l.o, true) end end
        end
        Wait(depart and 250 or 1000)
    end
end)

RegisterNetEvent('jdev_pont:lointain', function() masquerLointain(not lointainMasque) end)

-- état vu par ce PC, renvoyé au serveur qui l'écrit dans journal.txt
RegisterNetEvent('jdev_pont:diag', function()
    local c, n, v = GetFinalRenderedCamCoord(), 0, 0
    for i, o in pairs(objets) do
        if DoesEntityExist(o) then n = n + 1 if IsEntityVisible(o) then v = v + 1 end end
    end
    local l = {
        ('explosion=%s temps=%s bascule=%s complet=%s anime=%s'):format(explosionActuelle, depart and temps() or 'intact', bascule, complet, anime),
        ('morceaux=%d/%d visibles=%d lampes=%d collisions_origine=%s'):format(n, pont and #pont.pieces or 0, v, #lampes, IsIplActive(IPL)),
        ('camera=%.0f %.0f %.0f distance=%.0f lointain_masque=%s ips=%.0f'):format(c.x, c.y, c.z, #(c - CENTRE), lointainMasque, 1.0 / math.max(GetFrameTime(), 0.001)),
    }
    for _, x in ipairs(LOINTAINS) do l[#l + 1] = ('%s a %.0f m (affiche des %.0f m)'):format(x.m, #(c - x.c), x.d) end
    TriggerServerEvent('jdev_pont:diag', table.concat(l, ' | '))
end)

AddEventHandler('onResourceStop', function(nom)
    if nom == GetCurrentResourceName() then Cine.arreter(true) reparer() end
end)
