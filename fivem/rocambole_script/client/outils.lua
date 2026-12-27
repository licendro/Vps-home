-- Boîte à outils : modèles, particules, rayons, objets animés image par image, sons.
RW = { arme = nil, porteurs = {} }

-- Vecteurs -----------------------------------------------------------------------
function RW.unite(v)
    local n = #v
    if n < 0.0001 then return vector3(0.0, 0.0, 1.0) end
    return v / n
end

function RW.cap(d)      -- angles (rx, ry, rz) qui alignent l'axe X d'un modèle sur la direction d
    local h = math.sqrt(d.x * d.x + d.y * d.y)
    return 0.0, -math.deg(math.atan(d.z, h)), math.deg(math.atan(d.y, d.x))
end

function RW.capY(d)     -- idem pour ce qui regarde le long de l'axe Y (particules, personnages)
    local h = math.sqrt(d.x * d.x + d.y * d.y)
    return math.deg(math.atan(d.z, h)), 0.0, math.deg(math.atan(-d.x, d.y))
end

function RW.directionCamera()
    local r = GetGameplayCamRot(2)
    local x, z = math.rad(r.x), math.rad(r.z)
    return vector3(-math.sin(z) * math.cos(x), math.cos(z) * math.cos(x), math.sin(x))
end

-- Générateur pseudo-aléatoire partagé : même graine = même dispersion chez tous les joueurs
function RW.hasard(graine)
    local s = graine % 2147483647
    if s <= 0 then s = 1 end
    return function(a, b)
        s = (s * 48271) % 2147483647
        return a + (b - a) * (s / 2147483647)
    end
end

-- Modèles et animations -------------------------------------------------------------
local function attendre(pret, demande, ms)
    if pret() then return true end
    demande()
    local fin = GetGameTimer() + (ms or 8000)
    while not pret() do
        if GetGameTimer() > fin then return false end
        Wait(0)
    end
    return true
end

function RW.modele(nom)
    local h = GetHashKey(nom)
    if not IsModelInCdimage(h) then
        print(('[rocambole] modèle introuvable : %s (la ressource rocambole_armes est-elle démarrée ?)'):format(nom))
        return nil
    end
    if attendre(function() return HasModelLoaded(h) end, function() RequestModel(h) end) then return h end
    return nil
end

function RW.dico(d)
    return DoesAnimDictExist(d) and attendre(function() return HasAnimDictLoaded(d) end, function() RequestAnimDict(d) end)
end

local mesProps = {}
RW.mesProps = mesProps

function RW.prop(nom, pos, solide)
    local h = RW.modele(nom)
    if not h then return 0 end
    local e = CreateObjectNoOffset(h, pos.x, pos.y, pos.z, false, false, false)
    SetModelAsNoLongerNeeded(h)
    if e == 0 then return 0 end
    mesProps[e] = true
    SetEntityAsMissionEntity(e, true, true)
    SetEntityCollision(e, solide == true, solide == true)
    FreezeEntityPosition(e, true)
    return e
end

function RW.suppr(e)
    if e and e ~= 0 and mesProps[e] then
        mesProps[e] = nil
        if DoesEntityExist(e) then
            SetEntityAsMissionEntity(e, true, true)
            DeleteEntity(e)
        end
    end
end

-- Joue un clip embarqué dans la ressource de modèles (le dictionnaire porte le nom du modèle)
function RW.animer(e, modele, clip, boucle)
    if e == 0 or not RW.dico(modele) or not DoesEntityExist(e) then return end
    PlayEntityAnim(e, clip, modele, 8.0, boucle == true, not boucle, false, 0.0, 0)
end

function RW.animPed(ped, dico, anim, ms, drapeau)
    if RW.dico(dico) then
        TaskPlayAnim(ped, dico, anim, 8.0, -8.0, ms or -1, drapeau or 48, 0.0, false, false, false)
        RemoveAnimDict(dico)
    end
end

-- Position d'un os du modèle, avec repli si l'os n'est pas exposé par le jeu
function RW.os(e, os, repli)
    if e ~= 0 and DoesEntityExist(e) then
        local i = GetEntityBoneIndexByName(e, os)
        if i ~= -1 then return GetWorldPositionOfEntityBone(e, i) end
        return GetOffsetFromEntityInWorldCoords(e, repli or 0.7, 0.0, 0.05)
    end
    return nil
end

-- Particules -----------------------------------------------------------------------
RW.FX = {
    flash = { 'core', 'muz_shotgun', 1.0 }, flash_mini = { 'core', 'muz_minigun', 1.0 },
    fumee = { 'core', 'exp_grd_grenade_smoke', 0.5 }, vapeur = { 'core', 'exp_sht_steam', 1.2 },
    jet_eau = { 'core', 'water_cannon_jet', 0.7 }, gerbe = { 'core', 'water_cannon_spray', 0.7 }, eau = { 'core', 'liquid_splash_water', 2.0 },
    givre = { 'core', 'exp_sht_extinguisher', 0.7 }, neige = { 'core', 'exp_grd_snowball', 1.6 }, brume = { 'core', 'ent_amb_dry_ice_area', 1.2 },
    flamme = { 'core', 'exp_sht_flame', 0.7 }, feu = { 'core', 'fire_object', 1.0 }, reacteur = { 'core', 'veh_backfire', 1.6 },
    acide = { 'core', 'liquid_splash_gloopy', 1.6 }, jus = { 'core', 'liquid_splash_paint', 2.6 },
    poussiere = { 'core', 'ent_dst_dust', 1.6 }, beton = { 'core', 'ent_dst_concrete_large', 0.8 }, impact = { 'core', 'bul_concrete', 1.6 },
    etincelles = { 'core', 'ent_brk_metal_frag', 0.8 }, elec = { 'core', 'ent_dst_elec_fire_sp', 1.0 }, crepite = { 'core', 'ent_amb_elec_crackle', 1.0 },
    trombe = { 'core', 'env_dust_devil_urban_lrg', 1.6 }, nuage = { 'core', 'exp_grd_bzgas_smoke', 2.2 },
    plumes = { 'core', 'ent_sht_feathers', 1.6 }, bois = { 'core', 'ent_dst_wood_chunky', 1.6 }, trainee = { 'core', 'proj_rpg_trail', 0.6 },
    pop = { 'core', 'ent_dst_inflate_ball', 1.2 },
    confettis = { 'scr_xs_celebration', 'scr_xs_confetti_burst', 1.0 },
    clown = { 'scr_rcbarry2', 'scr_exp_clown', 1.2 }, clown_apparait = { 'scr_rcbarry2', 'scr_clown_appears', 1.4 },
    teleport = { 'scr_rcbarry1', 'scr_alien_teleport', 1.0 },
}

local function preparerFx(nom)
    local f = RW.FX[nom]
    if not attendre(function() return HasNamedPtfxAssetLoaded(f[1]) end, function() RequestNamedPtfxAsset(f[1]) end, 3000) then return nil end
    UseParticleFxAsset(f[1])
    return f
end

function RW.fx(nom, pos, echelle, d, r, g, b)
    local f = preparerFx(nom)
    if not f then return end
    local rx, ry, rz = 0.0, 0.0, 0.0
    if d then rx, ry, rz = RW.capY(d) end
    if r then SetParticleFxNonLoopedColour(r, g, b) end
    StartParticleFxNonLoopedAtCoord(f[2], pos.x, pos.y, pos.z, rx, ry, rz, f[3] * (echelle or 1.0), false, false, false)
end

-- Particule entretenue : à rappeler régulièrement, elle s'éteint seule après `ms`
local boucles = {}
function RW.boucle(cle, nom, pos, echelle, ms, d, r, g, b)
    local l = boucles[cle]
    local rx, ry, rz = 0.0, 0.0, 0.0
    if d then rx, ry, rz = RW.capY(d) end
    if l then StopParticleFxLooped(l.h, false) end
    local f = preparerFx(nom)
    if not f then boucles[cle] = nil return end
    local h = StartParticleFxLoopedAtCoord(f[2], pos.x, pos.y, pos.z, rx, ry, rz, f[3] * (echelle or 1.0), false, false, false, false)
    if r then SetParticleFxLoopedColour(h, r, g, b, false) end
    boucles[cle] = { h = h, fin = GetGameTimer() + (ms or 400) }
end

-- Jet visible quelle que soit l'orientation propre de l'effet : des bouffées réparties sur la ligne
function RW.filet(nom, o, c, echelle, r, g, b)
    local l = #(c - o)
    local n = math.max(2, math.min(5, math.floor(l / 2.5)))
    for i = 1, n do
        local t = (i - math.random() * 0.8) / n
        RW.fx(nom, o + (c - o) * t, (echelle or 1.0) * (0.4 + 0.8 * t), nil, r, g, b)
    end
end

-- Rayons ----------------------------------------------------------------------------
-- 1 monde, 2 véhicules, 4 et 8 personnages, 16 objets
function RW.rayon(a, b, ignore, masque)
    local h = StartExpensiveSynchronousShapeTestLosProbe(a.x, a.y, a.z, b.x, b.y, b.z, masque or 31, ignore or 0, 7)
    local _, touche, fin, normale, ent = GetShapeTestResult(h)
    if touche == true or touche == 1 then
        if ent and ent ~= 0 and (GetEntityType(ent) == 0 or mesProps[ent]) then ent = 0 end
        return true, fin, normale, ent or 0
    end
    return false, b, vector3(0.0, 0.0, 1.0), 0
end

function RW.sol(p)
    local ok, z = GetGroundZFor_3dCoord(p.x, p.y, p.z + 1.0, false)
    if ok then return vector3(p.x, p.y, z) end
    local t, fin = RW.rayon(p + vector3(0.0, 0.0, 1.0), p - vector3(0.0, 0.0, 60.0), 0, 1)
    return t and fin or p
end

-- Objets vivants : une seule boucle par image, nettoyage garanti même en cas d'erreur ----
local vivants, tourne = {}, false
function RW.vivre(maj, fin)     -- maj(dt, age) renvoie false pour s'arrêter
    vivants[#vivants + 1] = { maj = maj, fin = fin, t0 = GetGameTimer() }
    if tourne then return end
    tourne = true
    CreateThread(function()
        local avant = GetGameTimer()
        while #vivants > 0 do
            Wait(0)
            local t = GetGameTimer()
            local dt = math.min((t - avant) / 1000.0, 0.1)
            avant = t
            for i = #vivants, 1, -1 do
                local v = vivants[i]
                local ok, suite = pcall(v.maj, dt, t - v.t0)
                if not ok then print('[rocambole] ' .. tostring(suite)) end
                if not ok or suite == false then
                    table.remove(vivants, i)
                    if v.fin then
                        local ok2, e = pcall(v.fin)
                        if not ok2 then print('[rocambole] ' .. tostring(e)) end
                    end
                end
            end
        end
        tourne = false
    end)
end

function RW.plusTard(ms, f)
    SetTimeout(ms, f)
end

CreateThread(function()     -- extinction des particules entretenues
    while true do
        Wait(next(boucles) and 100 or 500)
        local t = GetGameTimer()
        for k, l in pairs(boucles) do
            if t > l.fin then
                StopParticleFxLooped(l.h, false)
                boucles[k] = nil
            end
        end
    end
end)

-- Sons : synthétisés dans la page NUI, volume selon la distance --------------------------
function RW.son(nom, pos, portee, hauteur)
    local v = 1.0
    if pos then
        local d = #(GetFinalRenderedCamCoord() - pos)
        v = 1.0 - d / (portee or 90.0)
        if v <= 0.02 then return end
        v = v * v
    end
    SendNUIMessage({ a = 'son', nom = nom, vol = v * Config.Volume, ton = hauteur or 1.0 })
end

function RW.secousse(pos, force, portee)
    local d = #(GetEntityCoords(PlayerPedId()) - pos)
    portee = portee or 35.0
    if d < portee then ShakeGameplayCam('SMALL_EXPLOSION_SHAKE', force * (1.0 - d / portee)) end
end

-- Éclair dessiné entre deux points
function RW.eclair(a, b, ecart, r, g, bl)
    local p, n = a, math.max(4, math.floor(#(b - a) / 1.5))
    n = math.min(n, 24)
    for i = 1, n do
        local q = a + (b - a) * (i / n)
        if i < n then q = q + vector3((math.random() - 0.5) * ecart, (math.random() - 0.5) * ecart, (math.random() - 0.5) * ecart) end
        DrawLine(p.x, p.y, p.z, q.x, q.y, q.z, r or 150, g or 210, bl or 255, 255)
        DrawLine(p.x + 0.02, p.y, p.z + 0.02, q.x + 0.02, q.y, q.z + 0.02, 255, 255, 255, 200)
        p = q
    end
end

function RW.enZoneSure(p)
    for _, z in ipairs(Config.ZonesSures) do
        if #(p - z.pos) < z.rayon then return true end
    end
    return false
end

AddEventHandler('onResourceStop', function(r)
    if r ~= GetCurrentResourceName() then return end
    for e in pairs(mesProps) do if DoesEntityExist(e) then DeleteEntity(e) end end
    for _, l in pairs(boucles) do StopParticleFxLooped(l.h, false) end
end)
