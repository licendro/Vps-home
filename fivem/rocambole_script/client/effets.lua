-- Effets. Chaque client n'agit QUE sur ce qu'il contrôle (son personnage, ses véhicules, ses
-- PNJ) : pas de prise de contrôle réseau, pas de double effet, pas de désynchronisation.
-- e = { src, moi (vrai si je suis le tireur), pos, dir, cible, p (paramètres), id (arme) }
local E = {}
RW.Effets = E

local HAUT = vector3(0.0, 0.0, 1.0)

local function aMoi(ent)
    if ent == PlayerPedId() then return true end
    if IsEntityAPed(ent) and IsPedAPlayer(ent) then return false end
    return NetworkGetEntityIsNetworked(ent) and NetworkHasControlOfEntity(ent)
end

local function vulnerable(e)    -- mon personnage peut-il subir cet effet ?
    local ped = PlayerPedId()
    return not e.moi and Config.PvP and not IsEntityDead(ped) and not RW.enZoneSure(GetEntityCoords(ped))
end

local function touchable(e, ent)
    if ent == 0 or not DoesEntityExist(ent) then return false end
    if ent == PlayerPedId() then return vulnerable(e) end
    return aMoi(ent)
end
RW.touchable = touchable

function RW.blesser(ped, n)
    n = math.floor(n * Config.Degats + 0.5)
    if n > 0 and not IsEntityDead(ped) then ApplyDamageToPed(ped, n, false) end
end

function RW.abimer(v, n, ecrase)
    n = n * Config.DegatsVehicules
    if n <= 0 then return end
    SetVehicleEngineHealth(v, GetVehicleEngineHealth(v) - n * 0.8)
    SetVehicleBodyHealth(v, math.max(0.0, GetVehicleBodyHealth(v) - n))
    if n > 60 then
        local f = math.min(n, 900) + 0.0
        SetVehicleDamage(v, 0.0, 0.0, ecrase and 1.2 or 0.4, f, ecrase and 2.5 or 1.2, true)
        for i = 0, 7 do if math.random() < n / 600 then SmashVehicleWindow(v, i) end end
    end
end

function RW.pousser(ent, v, ms)
    if IsEntityAPed(ent) and not IsPedInAnyVehicle(ent, false) then
        if #v > 3.0 then SetPedToRagdoll(ent, ms or 2200, ms or 2200, 0, false, false, false) end
    end
    SetEntityVelocity(ent, GetEntityVelocity(ent) + v)
end

-- Parcourt ce que je contrôle dans un rayon : f(entité, position, distance)
local function autour(e, pos, rayon, f, objets)
    local function essai(ent)
        local p = GetEntityCoords(ent)
        local d = #(p - pos)
        if d <= rayon and touchable(e, ent) then f(ent, p, d) end
    end
    for _, x in ipairs(GetGamePool('CPed')) do
        if x == PlayerPedId() or not IsPedAPlayer(x) then essai(x) end
    end
    for _, x in ipairs(GetGamePool('CVehicle')) do essai(x) end
    if objets then
        for _, x in ipairs(GetGamePool('CObject')) do
            if not RW.mesProps[x] and not IsEntityAttached(x) then essai(x) end
        end
    end
end
RW.autour = autour

-- États à durée (gel, bulle, ballons…) : un seul par entité et par genre ------------------
local statuts = {}
local function statut(genre, ent, ms, maj, fin)
    local k = genre .. ':' .. ent
    local s = statuts[k]
    if s then s.fin = GetGameTimer() + ms return s, false end
    s = { fin = GetGameTimer() + ms }
    statuts[k] = s
    RW.vivre(function(dt, age)
        if not DoesEntityExist(ent) or GetGameTimer() > s.fin or s.stop then return false end
        return maj(dt, age, s)
    end, function()
        statuts[k] = nil
        if fin then fin(s) end
    end)
    return s, true
end

-- Écran du joueur touché --------------------------------------------------------------------
local function ecran(nom, ms) SendNUIMessage({ a = 'ecran', nom = nom, ms = ms }) end

-- Effets simples ----------------------------------------------------------------------------
E.explosion = function(e)       -- jouée par le seul tireur : le jeu la synchronise et attribue les dégâts
    if e.moi then AddOwnedExplosion(PlayerPedId(), e.pos.x, e.pos.y, e.pos.z, e.p.genre, e.p.echelle, true, false, e.p.echelle) end
end

E.souffle = function(e)
    local p = e.p
    if p.fx then
        if p.fx == 'jus' then RW.fx('jus', e.pos, 1.0, nil, 0.9, 0.05, 0.1) else RW.fx(p.fx, e.pos) end
    end
    if p.force > 6 then RW.secousse(e.pos, math.min(0.5, p.force / 40)) end
    autour(e, e.pos, p.rayon + 0.8, function(ent, pos, d)
        local k = 1.0 - 0.6 * math.min(1.0, d / p.rayon)
        local sens = d > 0.3 and RW.unite(pos - e.pos) or (e.dir or HAUT)
        if e.dir then sens = RW.unite(sens + e.dir) end
        if p.force > 0 or p.haut > 0 then RW.pousser(ent, vector3(sens.x, sens.y, 0.0) * (p.force * k) + HAUT * (p.haut * k)) end
        if IsEntityAPed(ent) then
            RW.blesser(ent, p.degats * k)
            if p.tache and ent == PlayerPedId() then ecran(p.tache, 5000) end
        elseif IsEntityAVehicle(ent) then
            RW.abimer(ent, (p.vehicule or p.degats * 2) * k, p.ecrase)
        end
    end, p.force > 0)
end

E.frappe = function(e)
    local p, ent = e.p, e.cible
    if p.crispe then RW.son('bourdon', e.pos, 30.0, 1.4) end
    if not touchable(e, ent) then return end
    local v = (e.dir or HAUT) * p.force + HAUT * p.haut
    if #v > 0.1 then RW.pousser(ent, v) end
    if IsEntityAPed(ent) then
        RW.blesser(ent, p.degats)
        if p.crispe and not IsPedInAnyVehicle(ent, false) and not IsPedRagdoll(ent) then
            RW.animPed(ent, 'melee@unarmed@streamed_core', 'melee_damage_back', 700, 48)
        end
    elseif IsEntityAVehicle(ent) then
        RW.abimer(ent, p.vehicule or p.degats * 2)
    end
end

E.onde = function(e)            -- marteau sismique : anneau qui s'élargit, chacun est soulevé à son passage
    local p, vus, r = e.p, {}, 0.0
    RW.son('seisme', e.pos, 120.0)
    RW.secousse(e.pos, 0.6, 45.0)
    RW.fx('beton', e.pos, 1.5)
    RW.vivre(function(dt)
        r = r + 18.0 * dt
        DrawMarker(25, e.pos.x, e.pos.y, e.pos.z + 0.06, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, r * 2, r * 2, 1.0, 255, 170, 60, math.floor(200 * (1 - r / p.rayon)) + 20, false, false, 2, false, nil, nil, false)
        local a = math.random() * 6.283
        RW.fx('poussiere', e.pos + vector3(math.cos(a) * r, math.sin(a) * r, 0.0), 1.0)
        autour(e, e.pos, r, function(ent, pos, d)
            if vus[ent] or math.abs(pos.z - e.pos.z) > 4.0 then return end
            vus[ent] = true
            local k = 1.0 - 0.7 * d / p.rayon
            local s = RW.unite(pos - e.pos)
            RW.pousser(ent, vector3(s.x * p.force * k, s.y * p.force * k, p.haut * k))
            if IsEntityAPed(ent) then RW.blesser(ent, p.degats * k) elseif IsEntityAVehicle(ent) then RW.abimer(ent, 120 * k) end
        end, true)
        return r < p.rayon
    end)
end

E.foudre = function(e)
    local ciel = e.pos + vector3(6.0, 4.0, 70.0)
    ForceLightningFlash()
    RW.son('foudre', e.pos, 260.0)
    RW.fx('elec', e.pos, 2.0)
    RW.vivre(function(_, age)
        RW.eclair(ciel, e.pos, 5.0)
        DrawLightWithRange(e.pos.x, e.pos.y, e.pos.z + 1.5, 160, 210, 255, 30.0, 12.0)
        return age < 380
    end)
    E.souffle(e)
end

E.gel = function(e)             -- le givre s'accumule ; à 100 la cible est figée
    local p, ent = e.p, e.cible
    if not touchable(e, ent) then return end
    if IsEntityAVehicle(ent) then SetVehicleReduceGrip(ent, true) statut('givre', ent, 3000, function() end, function() if DoesEntityExist(ent) then SetVehicleReduceGrip(ent, false) end end) return end
    if not IsEntityAPed(ent) or IsPedInAnyVehicle(ent, false) then return end
    local s = statut('froid', ent, 2500, function(_, _, s2)
        SetPedMoveRateOverride(ent, 1.0 - 0.6 * math.min(1.0, (s2.n or 0) / 100))
    end)
    s.n = (s.n or 0) + p.cumul
    if s.n >= 100 and not statuts['glacon:' .. ent] then
        s.n = 0
        FreezeEntityPosition(ent, true)
        RW.son('glace', GetEntityCoords(ent), 40.0, 0.7)
        if ent == PlayerPedId() then ecran('givre', p.duree) end
        statut('glacon', ent, p.duree, function()
            if ent == PlayerPedId() then DisableControlAction(0, 24, true) DisableControlAction(0, 25, true) end
            if IsEntityDead(ent) then return false end
        end, function()
            if DoesEntityExist(ent) then
                FreezeEntityPosition(ent, false)
                RW.fx('neige', GetEntityCoords(ent), 2.0)
            end
        end)
    end
end

E.eau = function(e)
    local p = e.p
    StopFireInRange(e.pos.x, e.pos.y, e.pos.z, p.rayon)
    autour(e, e.pos, p.rayon, function(ent)
        if IsEntityOnFire(ent) then StopEntityFire(ent) end
        local v = GetEntityVelocity(ent)
        if #v < p.force then RW.pousser(ent, e.dir * (IsEntityAVehicle(ent) and 0.9 or 3.2) + HAUT * 0.4, 900) end
    end, true)
end

E.acide = function(e)
    local p, ent = e.p, e.cible
    if ent ~= 0 then RW.fx('vapeur', e.pos, 0.5, nil, 0.5, 1.0, 0.2) end
    if not touchable(e, ent) then return end
    if IsEntityAPed(ent) then RW.blesser(ent, p.degats) return end
    if not IsEntityAVehicle(ent) then return end
    local avant = GetVehicleBodyHealth(ent)
    RW.abimer(ent, p.vehicule)
    local apres = GetVehicleBodyHealth(ent)
    local function franchit(x) return avant > x and apres <= x end
    if franchit(900) then for i = 0, 7 do SmashVehicleWindow(ent, i) end end
    if franchit(750) then for i = 0, 5 do SetVehicleTyreBurst(ent, i, true, 1000.0) end end
    for i = 0, 5 do if franchit(620 - i * 70) then SetVehicleDoorBroken(ent, i, false) end end
end

E.brule = function(e)
    local p, ent = e.p, e.cible
    if not touchable(e, ent) then return end
    if IsEntityAPed(ent) then
        RW.blesser(ent, p.degats)
        if not IsEntityOnFire(ent) and not IsPedInAnyVehicle(ent, false) then
            StartEntityFire(ent)
            statut('feu', ent, 4000, function() end, function() if DoesEntityExist(ent) then StopEntityFire(ent) end end)
        end
    elseif IsEntityAVehicle(ent) then
        RW.abimer(ent, p.vehicule)
    end
end

E.tire = function(e)            -- fouet et grappin : la cible file vers le tireur
    local p, ent = e.p, e.cible
    if p.choc then RW.fx('elec', e.pos, 0.8) end
    if not touchable(e, ent) then return end
    local tireur = GetPlayerPed(GetPlayerFromServerId(e.src))
    if IsEntityAPed(ent) then
        RW.blesser(ent, p.degats)
        if not IsPedInAnyVehicle(ent, false) then SetPedToRagdoll(ent, p.duree + 800, p.duree + 800, 0, false, false, false) end
    end
    statut('tire', ent, p.duree, function()
        if not DoesEntityExist(tireur) then return false end
        local d = GetEntityCoords(tireur) - GetEntityCoords(ent)
        if #d < (IsEntityAVehicle(ent) and 5.0 or 2.0) then return false end
        local v = RW.unite(d) * p.vitesse
        if IsEntityAVehicle(ent) then ActivatePhysics(ent) end        -- un véhicule garé dort
        SetEntityVelocity(ent, v.x, v.y, math.max(v.z, 0.0) + 1.2)
    end)
end

-- Bulle et ballons : visuel chez tous, portance chez celui qui contrôle la cible
local function envol(e, genre, creer, rompre)
    local p, ent = e.p, e.cible
    if ent == 0 or not DoesEntityExist(ent) then return end
    if ent == PlayerPedId() and not vulnerable(e) then return end
    if statuts[genre .. ':' .. ent] then return end
    local props = {}
    statut(genre, ent, p.duree, function(_, age)
        if touchable(e, ent) then
            if IsEntityAPed(ent) and not IsPedInAnyVehicle(ent, false) and not IsPedRagdoll(ent) then SetPedToRagdoll(ent, 1500, 1500, 0, false, false, false) end
            local v = GetEntityVelocity(ent)
            local m = age < 600 and p.montee * 2 or p.montee
            SetEntityVelocity(ent, v.x * 0.98, v.y * 0.98, m)
        end
    end, function()
        local pos = DoesEntityExist(ent) and GetEntityCoords(ent) or e.pos
        for _, x in ipairs(props) do RW.suppr(x) end
        rompre(pos)
    end)
    creer(ent, props)
end

E.bulle = function(e)
    envol(e, 'bulle', function(ent, props)
        local b = RW.prop('w_rw_bulle_xl', e.pos)
        if b == 0 then return end
        props[1] = b
        AttachEntityToEntity(b, ent, 0, 0.0, 0.0, 0.1, 0.0, 0.0, 0.0, false, false, false, false, 2, false)
        if ent == PlayerPedId() then ecran('bulle', e.p.duree) end
    end, function(pos) RW.fx('eau', pos, 0.8) RW.son('pop', pos, 50.0, 0.8) end)
end

E.ballons = function(e)
    envol(e, 'ballons', function(ent, props)
        local mini, maxi = GetModelDimensions(GetEntityModel(ent))
        for i = 1, 6 do
            local b = RW.prop('w_rw_ballon', e.pos)
            if b == 0 then return end
            props[i] = b
            local a = i * 1.047
            AttachEntityToEntity(b, ent, 0, math.cos(a) * 0.22, math.sin(a) * 0.22, maxi.z + 0.35 + (i % 2) * 0.3, math.cos(a) * 12.0, math.sin(a) * 12.0, i * 60.0, false, false, false, false, 2, false)
        end
        RW.son('ballon', e.pos, 40.0)
    end, function(pos) RW.fx('pop', pos + vector3(0.0, 0.0, 1.2)) RW.son('pop', pos, 60.0) end)
end

E.echange = function(e)         -- e.pos : place du tireur au moment du tir
    local ent = e.cible
    if ent == 0 or not DoesEntityExist(ent) then return end
    local la = GetEntityCoords(ent)
    RW.fx('teleport', la) RW.fx('teleport', e.pos)
    RW.son('echange', la, 60.0) RW.son('echange', e.pos, 60.0)
    if e.moi then
        local moi = PlayerPedId()
        local h = GetEntityHeading(ent)
        SetTimeout(120, function()      -- laisse la cible quitter sa place
            SetEntityCoordsNoOffset(moi, la.x, la.y, la.z + 0.15, false, false, false)
            SetEntityHeading(moi, h)
            AnimpostfxPlay('MP_TransformRaceFlash', 600, false)
        end)
    end
    if touchable(e, ent) then
        SetEntityCoordsNoOffset(ent, e.pos.x, e.pos.y, e.pos.z + 0.15, false, false, false)
        if IsEntityAVehicle(ent) then SetVehicleOnGroundProperly(ent) end
        if ent == PlayerPedId() then AnimpostfxPlay('MP_TransformRaceFlash', 600, false) end
    end
end

-- Zones au sol --------------------------------------------------------------------------------
local Z, zones, nz = {}, {}, 0

local function disque(z, r, g, b, a, h)
    DrawMarker(1, z.pos.x, z.pos.y, z.pos.z - 0.05, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, z.r * 2, z.r * 2, h or 0.12, r, g, b, a, false, false, 2, false, nil, nil, false)
end

E.zone = function(e)
    local p = e.p
    local z = { e = e, p = p, pos = p.zone == 'sable' and e.pos or RW.sol(e.pos), dir = e.dir, r = p.rayon, prochain = 0, vus = {}, k = 'zone' .. nz }
    nz = nz + 1
    -- repasser au même endroit prolonge la zone au lieu d'en empiler
    for _, x in ipairs(zones) do
        if x.p.zone == p.zone and x.e.src == e.src and p.zone ~= 'tornade' and #(x.pos - z.pos) < p.rayon * 0.6 then
            x.prolonge = x.age or 0
            return
        end
    end
    zones[#zones + 1] = z
    local def = Z[p.zone]
    if def.debut then def.debut(z) end
    RW.vivre(function(dt, age)
        z.age = age
        local reste = p.duree + (z.prolonge or 0) - age
        if reste <= 0 then return false end
        local loin = #(GetEntityCoords(PlayerPedId()) - z.pos) > 180.0
        if not loin and def.image then def.image(z, dt, math.min(1.0, reste / 1500)) end
        if def.bouge then def.bouge(z, dt) end
        if age >= z.prochain then
            z.prochain = age + (def.pas or 250)
            if def.tic then def.tic(z, loin) end
        end
    end, function()
        for i, x in ipairs(zones) do if x == z then table.remove(zones, i) break end end
        if def.fin then def.fin(z) end
    end)
end

local function dansZone(z, f, haut)
    autour(z.e, z.pos, z.r + 1.0, function(ent, pos, d)
        if math.abs(pos.z - z.pos.z) < (haut or 2.2) then f(ent, pos, d) end
    end)
end

Z.glace = {
    pas = 300,
    image = function(z, _, a) disque(z, 190, 230, 255, math.floor(110 * a)) end,
    tic = function(z, loin)
        if not loin then RW.boucle(z.k, 'brume', z.pos, 0.8, 1500) end
        dansZone(z, function(ent)
            if IsEntityAVehicle(ent) then
                SetVehicleReduceGrip(ent, true)
                statut('givre', ent, 700, function() end, function() if DoesEntityExist(ent) then SetVehicleReduceGrip(ent, false) end end)
            elseif IsEntityAPed(ent) and not IsPedInAnyVehicle(ent, false) and not IsPedRagdoll(ent) then
                local v = GetEntityVelocity(ent)
                if #v > 2.5 and math.random() < 0.25 then
                    SetPedToRagdoll(ent, 1200, 1500, 0, false, false, false)
                    SetEntityVelocity(ent, v * 1.6)
                end
            end
        end)
    end,
}

Z.lave = {
    pas = 400,
    debut = function(z) RW.son('lave', z.pos, 50.0) end,
    image = function(z, _, a)
        local q = 0.75 + 0.25 * math.sin(GetGameTimer() / 180)
        disque(z, 255, math.floor(80 * q) + 10, 0, math.floor(190 * a), 0.16)
        DrawLightWithRange(z.pos.x, z.pos.y, z.pos.z + 0.6, 255, 90, 10, z.r * 2.5, 4.0 * q * a)
    end,
    tic = function(z, loin)
        if not loin then
            local a, r = math.random() * 6.28, math.random() * z.r
            RW.fx('flamme', z.pos + vector3(math.cos(a) * r, math.sin(a) * r, 0.1), 0.8)
        end
        dansZone(z, function(ent)
            if IsEntityAPed(ent) then
                if IsPedInAnyVehicle(ent, false) then return end
                RW.blesser(ent, z.p.degats)
                if not IsEntityOnFire(ent) then
                    StartEntityFire(ent)
                    statut('feu', ent, 2500, function() end, function() if DoesEntityExist(ent) then StopEntityFire(ent) end end)
                end
            else
                RW.abimer(ent, 30)
                for i = 0, 5 do SetVehicleTyreBurst(ent, i, false, 1000.0) end
            end
        end, 1.8)
    end,
    fin = function(z)           -- la flaque refroidit : un rocher bloque le passage 20 s
        RW.fx('vapeur', z.pos, 2.0)
        CreateThread(function()
            local r = RW.prop('prop_rock_4_c', z.pos, true)
            if r == 0 then return end
            RW.plusTard(20000, function() RW.suppr(r) end)
        end)
    end,
}

Z.colle = {
    pas = 0,
    debut = function(z) RW.son('colle', z.pos, 40.0) RW.fx('acide', z.pos, 1.4, nil, 1.0, 1.0, 0.95) end,
    image = function(z, _, a) disque(z, 250, 248, 235, math.floor(200 * a), 0.1) end,
    tic = function(z)
        dansZone(z, function(ent)
            local v = GetEntityVelocity(ent)
            if IsEntityAPed(ent) and IsPedInAnyVehicle(ent, false) then return end
            SetEntityVelocity(ent, 0.0, 0.0, math.min(0.0, v.z))
            if ent == PlayerPedId() then
                for _, c in ipairs({ 21, 22, 30, 31, 32, 33, 34, 35, 36, 44 }) do DisableControlAction(0, c, true) end
            elseif IsEntityAPed(ent) and not z.vus[ent] then
                z.vus[ent] = true
                TaskStandStill(ent, math.max(1000, z.p.duree - (z.age or 0)))
            end
        end, 1.8)
    end,
}

Z.tornade = {
    pas = 120,
    debut = function(z) z.dir = RW.unite(vector3(z.dir.x, z.dir.y, 0.0)) end,
    bouge = function(z, dt)
        local a = math.sin((z.age or 0) / 900) * 0.6
        local d = vector3(z.dir.x * math.cos(a) - z.dir.y * math.sin(a), z.dir.x * math.sin(a) + z.dir.y * math.cos(a), 0.0)
        z.pos = z.pos + d * (z.p.vitesse * dt)
    end,
    tic = function(z, loin)
        z.pos = RW.sol(z.pos + vector3(0.0, 0.0, 2.0))
        z.n = (z.n or 0) + 1
        if not loin then
            RW.boucle(z.k .. (z.n % 6), 'trombe', z.pos, 1.0, 900)
            if z.n % 3 == 0 then RW.fx('poussiere', z.pos, 2.0) end
            if z.n % 8 == 1 then RW.son('vent', z.pos, 90.0) end
        end
        autour(z.e, z.pos, z.r, function(ent, pos, d)
            local vers = vector3(z.pos.x - pos.x, z.pos.y - pos.y, 0.0)
            local u = RW.unite(vers)
            local k = 1.0 - d / (z.r * 1.3)
            local lourd = IsEntityAVehicle(ent) and 0.7 or 1.0
            local haut = pos.z - z.pos.z
            local v = vector3(-u.y, u.x, 0.0) * (11.0 * k) + u * (6.0 * k) + HAUT * (haut < 14.0 and 7.0 * k or -2.0)
            if IsEntityAPed(ent) and not IsPedInAnyVehicle(ent, false) then SetPedToRagdoll(ent, 1500, 1500, 0, false, false, false) end
            SetEntityVelocity(ent, v * lourd)
        end, true)
    end,
}

Z.sable = {
    pas = 700,
    debut = function(z) RW.son('vent', z.pos, 90.0, 0.7) end,
    tic = function(z, loin)
        if not loin then
            for i = 1, 3 do
                local a, r = math.random() * 6.28, math.random() * z.r * 0.8
                RW.fx('nuage', z.pos + vector3(math.cos(a) * r, math.sin(a) * r, 0.3), 1.5, nil, 0.85, 0.68, 0.4)
            end
        end
        dansZone(z, function(ent)
            if ent == PlayerPedId() then
                ecran('sable', 1500)
            elseif IsEntityAPed(ent) and not IsPedInAnyVehicle(ent, false) and not z.vus[ent] then
                z.vus[ent] = true
                ClearPedTasks(ent)
                SetPedAccuracy(ent, 1)
                TaskCower(ent, 6000)
            end
        end, 9.0)
    end,
}

local TEINTES = { { 1.0, 0.2, 0.6 }, { 0.2, 0.7, 1.0 }, { 1.0, 0.8, 0.1 }, { 0.4, 1.0, 0.3 }, { 0.7, 0.3, 1.0 } }
Z.clown = {
    pas = 600,
    tic = function(z, loin)
        if loin then return end
        z.n = (z.n or 0) + 1
        local t = TEINTES[z.n % #TEINTES + 1]
        local a, r = math.random() * 6.28, math.random() * z.r * 0.6
        RW.fx('nuage', z.pos + vector3(math.cos(a) * r, math.sin(a) * r, 0.4), 0.9, nil, t[1], t[2], t[3])
        if z.n % 4 == 1 then RW.fx('clown_apparait', z.pos + vector3(0.0, 0.0, 0.6)) end
    end,
}

-- Réception -----------------------------------------------------------------------------------
function RW.appliquer(src, id, nom, d)
    local a = Armes[id]
    local p = a and a.effets[nom]
    if not p then return end
    local cible = 0
    if d.n and d.n ~= 0 and NetworkDoesEntityExistWithNetworkId(d.n) then cible = NetworkGetEntityFromNetworkId(d.n) end
    CreateThread(function()
        E[p.type]({ src = src, moi = src == GetPlayerServerId(PlayerId()), pos = d.p, dir = d.d, cible = cible, p = p, id = id, nom = nom })
    end)
end

-- Appelée par le tireur : effet immédiat chez lui, relayé aux autres par le serveur
function RW.effet(id, nom, pos, dir, ent)
    local net = 0
    if ent and ent ~= 0 and DoesEntityExist(ent) and NetworkGetEntityIsNetworked(ent) then net = NetworkGetNetworkIdFromEntity(ent) end
    local d = { p = pos, d = dir, n = net }
    RW.appliquer(GetPlayerServerId(PlayerId()), id, nom, d)
    if Armes[id].effets[nom].type ~= 'explosion' then TriggerServerEvent('rocambole:effet', id, nom, d) end
end

RegisterNetEvent('rocambole:effet', function(src, id, nom, d)
    if src ~= GetPlayerServerId(PlayerId()) then RW.appliquer(src, id, nom, d) end
end)
