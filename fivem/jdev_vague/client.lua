-- La vague : 32 modèles par tranche, affichés l'un après l'autre pendant que l'ensemble avance le long du trajet
local IMAGES, CADENCE = 32, 18.0
local LARGE, BORD, NAPPE, RACCORD = 30.0, 16.0, 60.0, 62.0

local vague                                 -- vague en cours : { c, depart, v, n, reste, demi }
local tour = 0                              -- change à chaque nouvel état : arrête les tâches en retard
local colonnes, nappes, queues, debris = {}, {}, {}, {}
local cree = 0
local manquants = {}

local function temps() return (GetGameTimer() - vague.depart) / 1000.0 end

local function charger(nom)
    local m = joaat(nom)
    if not IsModelInCdimage(m) then manquants[nom] = true return end
    RequestModel(m)
    local limite = GetGameTimer() + 10000
    while not HasModelLoaded(m) do
        if GetGameTimer() > limite then manquants[nom] = true return end
        Wait(0)
    end
    return m
end

local function creer(nom, visible)
    local m = charger(nom)
    if not m or not vague then return end
    local x, y, z = Chemin.a(vague.c, 0.0)
    local o = CreateObjectNoOffset(m, x, y, z - 40.0, false, false, false)
    SetModelAsNoLongerNeeded(m)
    if not o or o == 0 then manquants[nom] = true return end
    SetEntityCollision(o, false, false)
    FreezeEntityPosition(o, true)
    SetEntityLodDist(o, 1500)
    SetEntityVisible(o, visible or false, false)
    cree = cree + 1
    return o
end

local function supprimer()
    local function effacer(o) if o and DoesEntityExist(o) then DeleteEntity(o) end end
    for _, c in ipairs(colonnes) do for _, o in pairs(c.o) do effacer(o) end end
    for _, l in ipairs(nappes) do for _, q in ipairs(l) do effacer(q.o) end end
    for _, q in ipairs(queues) do effacer(q.o) end
    for _, d in ipairs(debris) do effacer(d.o) end
    colonnes, nappes, queues, debris, cree = {}, {}, {}, {}, 0
end

-- décalages latéraux : tranches centrales puis bords
local function rangees(n)
    local r = {}
    for i = 1, n do r[#r + 1] = { 'c', (i - (n + 1) / 2) * LARGE } end
    r[#r + 1] = { 'g', -(n * LARGE + BORD) / 2 }
    r[#r + 1] = { 'd', (n * LARGE + BORD) / 2 }
    return r
end

local function placer(o, x, y, z, fx, fy, pente)
    SetEntityCoordsNoOffset(o, x, y, z, false, false, false)
    SetEntityRotation(o, math.deg(math.atan(pente or 0.0)), 0.0, math.deg(math.atan(-fx, fy)), 2, false)
end

local DEBRIS = { 'prop_log_01', 'prop_rub_flotsam_01', 'prop_pallet_01a', 'prop_rub_planks_01', 'prop_barrel_02a', 'prop_rub_flotsam_02', 'prop_log_02', 'prop_rub_tyre_01',
    'prop_dumpster_01a', 'prop_rub_flotsam_03', 'prop_rub_carwreck_3', 'prop_bin_07a', 'prop_rub_planks_02', 'prop_log_03', 'prop_rub_carwreck_5', 'prop_rub_binbag_01' }

local function construire(mien)
    local r = rangees(vague.n)
    for _, q in ipairs(r) do colonnes[#colonnes + 1] = { p = q[1], x = q[2], o = {} } end
    for k = 0, IMAGES - 1 do
        for _, c in ipairs(colonnes) do
            local o = creer(('jvague_%s%02d'):format(c.p, k))
            if mien ~= tour then if o then DeleteEntity(o) end return end
            c.o[k] = o
        end
    end
    for _, q in ipairs(r) do
        queues[#queues + 1] = { o = creer('jvague_queue_' .. q[1]), x = q[2] }
        -- la même pièce retournée ferme l'eau sous la vague : on la découvre quand la vague s'affaisse au bout
        queues[#queues + 1] = { o = creer('jvague_queue_' .. (q[1] == 'g' and 'd' or q[1] == 'd' and 'g' or 'c')), x = q[2], bout = true }
        if mien ~= tour then return end
    end
    for i = 0, math.min(60, math.ceil((vague.c.l + 60) / NAPPE)) do
        local l = {}
        nappes[#nappes + 1] = l                         -- le premier reste posé au départ, les autres suivent la vague
        for _, q in ipairs(r) do
            l[#l + 1] = { o = creer('jvague_nappe_' .. q[1]), x = q[2] }
            if mien ~= tour then return end
        end
    end
    for i = 1, Config.Debris do
        local o = creer(DEBRIS[(i - 1) % #DEBRIS + 1])
        if mien ~= tour then if o then DeleteEntity(o) end return end
        -- les premiers roulent dans le front, les autres flottent derrière
        debris[#debris + 1] = { o = o, x = (math.random() - 0.5) * vague.demi * 1.7, a = i % 3 == 0 and 1.0 or -3.0 - math.random() * 60.0, ph = math.random() * 6.28, k = 0.6 + math.random() }
    end
end

-- place tout pour l'instant t
local avant
local function animer(t)
    local c = vague.c
    local s, bas, basNappe = Chemin.etat(c, t, vague.v, vague.reste)
    bas, basNappe = bas + Config.Enfoncement, basNappe + Config.Enfoncement
    vague.s, vague.bas, vague.basNappe = s, bas, basNappe
    local x, y, z, fx, fy, pente = Chemin.corde(c, s, RACCORD)
    vague.x, vague.y, vague.z, vague.fx, vague.fy = x, y, z, fx, fy
    local k = math.floor(t * CADENCE) % IMAGES
    local montre = t > 0.0 and bas < 13.5
    for _, q in ipairs(colonnes) do
        local o = montre and q.o[k]
        if o then
            placer(o, x + fy * q.x, y - fx * q.x, z - bas, fx, fy, pente)
            if q.vu ~= k then SetEntityVisible(o, true, false) end
        end
        -- l'image d'avant reste une image de plus : aucun trou au changement
        if q.cache and q.cache ~= k and q.o[q.cache] then SetEntityVisible(q.o[q.cache], false, false) end
        q.cache = nil
        if q.vu and q.vu ~= k or not montre and q.vu then
            if o and q.o[q.vu] then placer(q.o[q.vu], x + fy * q.x, y - fx * q.x, z - bas - 0.05, fx, fy, pente) end
            q.cache = q.vu
        end
        q.vu = o and k or nil
        if not montre and q.cache and q.o[q.cache] then SetEntityVisible(q.o[q.cache], false, false) q.cache = nil end
    end
    -- l'eau derrière : un morceau fixe au départ, puis des morceaux qui suivent la vague une fois entièrement sortis
    for i, l in ipairs(nappes) do
        local si = i == 1 and NAPPE or s - RACCORD - (i - 2) * NAPPE
        local oui = (i == 1 and s > RACCORD + 2.0 or i > 1 and si >= NAPPE) and basNappe < 6.9
        local nx, ny, nz, gx, gy, gp
        if oui then
            nx, ny, nz, gx, gy, gp = Chemin.corde(c, si, NAPPE)
            nz = nz - basNappe - (i == 1 and 0.03 or 0.0)
        end
        for _, q in ipairs(l) do
            if q.o then
                if oui then placer(q.o, nx + gy * q.x, ny - gx * q.x, nz, gx, gy, gp) end
                if q.vu ~= oui then q.vu = oui SetEntityVisible(q.o, oui, false) end
            end
        end
    end
    -- la fin de l'eau : collée à l'arrière de la vague, puis elle reste au départ ; la même, retournée et cachée sous la vague, ferme l'autre bout
    local parti = s > RACCORD
    local qx, qy, qz, gx, gy, gp = Chemin.corde(c, math.min(s - RACCORD, 0.0), NAPPE)
    if not parti then qz = z - pente * RACCORD end
    local bx, by, bz = x - fx * RACCORD, y - fy * RACCORD, z - pente * RACCORD
    for _, q in ipairs(queues) do
        local oui = q.bout and parti and basNappe < 6.9 or not q.bout and (parti and basNappe < 6.9 or not parti and montre)
        if q.o then
            if oui and q.bout then placer(q.o, bx + fy * q.x, by - fx * q.x, bz - basNappe - 0.1 - 5.0 * (1 - Chemin.doux((s - RACCORD) / NAPPE)), -fx, -fy, -pente)
            elseif oui then placer(q.o, qx + gy * q.x, qy - gx * q.x, qz - (parti and basNappe or bas), gx, gy, gp) end
            if q.vu ~= oui then q.vu = oui SetEntityVisible(q.o, oui, false) end
        end
    end
    for _, d in ipairs(debris) do
        if d.o then
            local w = t * d.k
            local h = d.a > 0 and 2.2 + 1.8 * math.sin(w * 2.1 + d.ph) or Chemin.hauteur(d.a) + 0.25 * math.sin(w * 2.6 + d.ph)
            local xx = d.x + 2.5 * math.sin(w * 0.7 + d.ph)
            if montre then
                SetEntityCoordsNoOffset(d.o, x + fx * d.a + fy * xx, y + fy * d.a - fx * xx, z - bas + h, false, false, false)
                local r = d.a > 0 and 95.0 or 14.0
                SetEntityRotation(d.o, d.a > 0 and (w * r + d.ph * 57) % 360 - 180 or r * math.sin(w * 1.7), r * math.sin(w * 1.3 + d.ph), (d.ph * 57 + w * 20) % 360 - 180, 2, false)
            end
            if d.vu ~= montre then d.vu = montre SetEntityVisible(d.o, montre, false) end
        end
    end
end

-- eau à cet endroit : hauteur au-dessus du point, direction du courant ; nil si le point est au sec
local function eau(p)
    if not vague or not vague.s then return end
    local s, x, z, fx, fy = Chemin.proche(vague.c, p.x, p.y, math.max(0.0, vague.s - 60 * NAPPE), vague.s + 6.0)
    local a = s - vague.s
    if s < 0.0 or a > 2.5 or math.abs(x) > vague.demi - 3.0 then return end
    local bas = a > -RACCORD and vague.bas or vague.basNappe
    if a > -RACCORD and a < -30.0 then bas = math.min(bas, vague.basNappe) end
    local surface = z + Chemin.hauteur(a) - bas
    if p.z > surface + 1.5 or surface < z + 0.6 or p.z < z - 6.0 then return end
    return surface - p.z, fx, fy, a
end

local function emporter()
    local moi = PlayerPedId()
    local function pousser(e, vehicule, k)
        local p = GetEntityCoords(e)
        local h, fx, fy, a = eau(p)
        if not h then return end
        local fort = a > -25.0 and 1.0 or 0.45
        local v = GetEntityVelocity(e)
        local cible = vague.v * fort * k
        local haut = math.max(-2.0, math.min(6.0, h * 1.6))
        SetEntityVelocity(e, v.x + (fx * cible - v.x) * 0.35, v.y + (fy * cible - v.y) * 0.35, v.z + (haut - v.z) * 0.35)
        if vehicule and fort == 1.0 then
            local w = GetGameTimer() / 700.0 + e
            SetEntityAngularVelocity(e, math.sin(w) * 1.6, math.cos(w * 0.8) * 1.6, math.sin(w * 0.6) * 1.2)
        end
        return true
    end
    for _, e in ipairs(GetGamePool('CVehicle')) do
        if NetworkHasControlOfEntity(e) and not IsEntityPositionFrozen(e) and pousser(e, true, 0.95) and GetIsVehicleEngineRunning(e) then SetVehicleEngineOn(e, false, true, true) end
    end
    for _, e in ipairs(GetGamePool('CPed')) do
        if (e == moi or not IsPedAPlayer(e) and NetworkHasControlOfEntity(e)) and not IsPedInAnyVehicle(e, false) and not IsEntityPositionFrozen(e) and eau(GetEntityCoords(e)) then
            if not IsPedRagdoll(e) then SetPedToRagdoll(e, 1200, 1500, 0, false, false, false) end
            pousser(e, false, 1.0)
        end
    end
    return eau(GetEntityCoords(moi)) ~= nil
end

local function finir()
    tour = tour + 1
    if not vague then return end
    vague = nil
    Cine.arreter(false)
    Effets.arreter()
    supprimer()
end

RegisterNetEvent('jdev_vague:etat', function(e)
    finir()
    if type(e) ~= 'table' then return end
    local c = Chemin.nouveau(e.pts)
    if e.t / 1000.0 >= Chemin.duree(c, e.v, e.r) then return end
    vague = { c = c, depart = GetGameTimer() - e.t, v = e.v, n = e.n, reste = e.r, demi = e.n * LARGE / 2 + BORD }
    local mien = tour
    CreateThread(function() construire(mien) end)
    Effets.preparer(vague)
    if e.cine then Cine.jouer(vague, temps) end
    CreateThread(function()
        while mien == tour do
            local t = temps()
            if t > Chemin.duree(vague.c, vague.v, vague.reste) then break end
            animer(t)
            Effets.image(vague, t)
            Wait(0)
        end
        if mien == tour then finir() end
    end)
    CreateThread(function()
        while mien == tour do
            local mouille = false
            if Config.Emporter and vague.s and temps() > 0.5 then mouille = emporter() end
            if mouille and Config.Degats > 0 and not Cine.camera() then
                vague.mal = (vague.mal or 0) + Config.Degats * 0.05
                if vague.mal >= 1 then ApplyDamageToPed(PlayerPedId(), math.floor(vague.mal), false) vague.mal = vague.mal % 1 end
            end
            Wait(50)
        end
    end)
end)

-- altitude du sol, de proche en proche : cherche à peine au-dessus du point d'avant, pour ne pas monter sur un toit ou un arbre
local function sol(x, y, z)
    local ok, h = GetGroundZFor_3dCoord(x, y, z + 1.6, false)
    if ok and z - h < 6.0 then return h end
    return z
end

-- trajet droit : la vague part devant le joueur et arrive sur lui
RegisterNetEvent('jdev_vague:ici', function()
    local p, h = GetEntityCoords(PlayerPedId()), math.rad(GetGameplayCamRot(2).z)
    local fx, fy, demi = -math.sin(h), math.cos(h), Config.Longueur / 2
    local devant, derriere, z0 = {}, {}, sol(p.x, p.y, p.z - 1.0)
    local z = z0
    for d = 5, math.floor(demi), 5 do z = sol(p.x + fx * d, p.y + fy * d, z) devant[#devant + 1] = { p.x + fx * d, p.y + fy * d, z } end
    z = z0
    for d = 5, math.floor(demi), 5 do z = sol(p.x - fx * d, p.y - fy * d, z) derriere[#derriere + 1] = { p.x - fx * d, p.y - fy * d, z } end
    local pts = {}
    for i = #devant, 1, -1 do pts[#pts + 1] = devant[i] end
    pts[#pts + 1] = { p.x, p.y, z0 }
    for _, q in ipairs(derriere) do pts[#pts + 1] = q end
    Chemin.lisser(pts, 5.0)
    TriggerServerEvent('jdev_vague:chemin', pts)
end)

-- enregistrement d'un trajet : un point tous les 8 mètres
local trace
RegisterNetEvent('jdev_vague:tracer', function(oui)
    if not oui then
        local pts = trace or {}
        trace = nil
        Chemin.lisser(pts, 8.0)
        return TriggerServerEvent('jdev_vague:chemin', pts)
    end
    local l = {}
    trace = l
    CreateThread(function()
        while trace == l do
            local p = GetEntityCoords(PlayerPedId())
            local d = l[#l]
            if (not d or (p.x - d[1]) ^ 2 + (p.y - d[2]) ^ 2 > 64.0) and #l < 600 then
                l[#l + 1] = { p.x, p.y, sol(p.x, p.y, p.z - 1.0) }
            end
            for _, q in ipairs(l) do
                if (q[1] - p.x) ^ 2 + (q[2] - p.y) ^ 2 < 40000.0 then DrawMarker(28, q[1], q[2], q[3] + 0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.6, 0.6, 0.6, 40, 160, 255, 160, false, false, 2, false, nil, nil, false) end
            end
            Wait(0)
        end
    end)
end)

RegisterNetEvent('jdev_vague:diag', function()
    local m = {}
    for nom in pairs(manquants) do m[#m + 1] = nom end
    local vus = 0
    for _, c in ipairs(colonnes) do local o = c.vu and c.o[c.vu] if o and IsEntityVisible(o) and IsEntityOnScreen(o) then vus = vus + 1 end end
    TriggerServerEvent('jdev_vague:diag', ('vague=%s t=%.1f front=%.0f/%.0f objets=%d tranches vues=%d/%d manquants=%s particules=%s cine=%s'):format(
        tostring(vague ~= nil), vague and temps() or -1, vague and vague.s or -1, vague and vague.c.l or -1, cree, vus, #colonnes, #m > 0 and table.concat(m, ',') or 'aucun', Effets.compte(), tostring(Cine.camera() ~= nil)))
end)

AddEventHandler('onResourceStop', function(r)
    if r ~= GetCurrentResourceName() then return end
    Cine.arreter(true)
    Effets.arreter()
    supprimer()
end)

CreateThread(function()
    while not NetworkIsSessionStarted() do Wait(200) end
    TriggerServerEvent('jdev_vague:demande')
end)
