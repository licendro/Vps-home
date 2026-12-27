-- Le comportement de chaque arme. RW.tirs[id](c) est joué chez TOUS les clients avec les mêmes
-- données ; seul le tireur (c.moi) décide des impacts, via c.effet(...).
-- c = { src, moi, ped, id, arme, o (bouche), d (direction), p (point visé), cible, mode, h (hasard partagé), prop }
RW.tirs = {}
local T = RW.tirs
local HAUT = vector3(0.0, 0.0, 1.0)
local V0 = vector3(0.0, 0.0, 0.0)

local function rot(e, d, roulis)
    local _, ry, rz = RW.cap(d)
    SetEntityRotation(e, roulis or 0.0, ry, rz, 2, true)
end

local function anim(c, clip, boucle)
    local po = RW.porteurs[c.src]
    if not po then return end
    local t = GetGameTimer()
    if t < (po.animFin or 0) then return end
    for i, e in ipairs(po.props) do RW.animer(e, po.modeles[i], clip or 'tir', boucle) end
    po.animFin = t + math.max(100, GetAnimDuration(po.modeles[1] or '', clip or 'tir') * 1000 - 30)
end

local function recul(c, f, chute)
    if not c.moi then return end
    ShakeGameplayCam('SMALL_EXPLOSION_SHAKE', math.min(0.4, f / 25))
    if IsPedInAnyVehicle(c.ped, false) then return end
    if chute then SetPedToRagdoll(c.ped, chute, chute, 0, false, false, false) end
    if chute or not IsEntityInAir(c.ped) then
        SetEntityVelocity(c.ped, GetEntityVelocity(c.ped) + vector3(-c.d.x * f, -c.d.y * f, chute and f * 0.35 or 0.0))
    end
end

-- Balle native : traçante, impacts et dégâts gérés par le jeu
local function balle(c, o, p, degats, arme)
    if not c.moi then return end
    local h = GetHashKey(arme or 'WEAPON_COMBATMG')
    if not HasWeaponAssetLoaded(h) then RequestWeaponAsset(h, 31, 0) end
    ShootSingleBulletBetweenCoords(o.x, o.y, o.z, p.x, p.y, p.z, math.floor(degats * Config.Degats + 0.5), true, h, c.ped, true, false, -1.0)
end

local function disperse(c, p, k)
    local l = #(p - c.o) * k
    return p + vector3(c.h(-l, l), c.h(-l, l), c.h(-l, l))
end

-- Projectile générique, simulé à l'identique chez chacun --------------------------------------
-- t : modele, vitesse, gravite, vie, rebonds, amorti, tourne, large, chaque(pos, dt, age, prop, vit),
--     impact(pos, normale, ent, prop, vit) -> 'continue' | 'rebond' | 'reste' (prop gardé t.garde ms)
local function projectile(c, t)
    CreateThread(function()
        local pos, vit = t.depart or c.o, t.vit or (c.d * t.vitesse)
        local prop = t.modele and RW.prop(t.modele, pos) or 0
        if prop ~= 0 and t.clip then RW.animer(prop, t.modele, t.clip, true) end
        local rebonds, garde, ignore = t.rebonds or 0, false, c.ped
        local cotes = t.large and RW.unite(vector3(-c.d.y, c.d.x, 0.0)) * t.large or nil
        RW.vivre(function(dt, age)
            if age > (t.vie or 6000) then
                if t.expire then t.expire(pos) end
                return false
            end
            vit = vit - HAUT * ((t.gravite or 0.0) * dt)
            local suiv = pos + vit * dt
            local d = RW.unite(vit)
            local touche, fin, n, ent = RW.rayon(pos - d * 0.1, suiv + d * 0.15, ignore)
            if not touche and cotes then
                touche, fin, n, ent = RW.rayon(pos + cotes, suiv + cotes, ignore, 14)
                if not touche then touche, fin, n, ent = RW.rayon(pos - cotes, suiv - cotes, ignore, 14) end
            end
            if touche then
                local suite = t.impact(fin, n, ent, prop, vit)
                if suite == 'continue' then
                    ignore = ent ~= 0 and ent or ignore
                elseif suite == 'rebond' and rebonds > 0 then
                    rebonds = rebonds - 1
                    vit = (vit - n * (2 * (vit.x * n.x + vit.y * n.y + vit.z * n.z))) * (t.amorti or 0.6)
                    suiv = fin + n * 0.12
                    ignore = c.ped
                else
                    garde = suite == 'reste'
                    if garde then SetEntityCoordsNoOffset(prop, fin.x, fin.y, fin.z, false, false, false) end
                    return false
                end
            end
            pos = suiv
            if prop ~= 0 then
                SetEntityCoordsNoOffset(prop, pos.x, pos.y, pos.z, false, false, false)
                if t.tourne then
                    local a = age / 1000
                    SetEntityRotation(prop, t.tourne.x * a, t.tourne.y * a, t.tourne.z * a, 2, true)
                else
                    rot(prop, d)
                end
            end
            if t.chaque then t.chaque(pos, dt, age, prop, vit) end
        end, function()
            if garde then RW.plusTard(t.garde or 5000, function() RW.suppr(prop) end) else RW.suppr(prop) end
        end)
    end)
end

-- Poursuivants : poulets, abeilles, drones -------------------------------------------------------
local function poursuite(c, t)
    CreateThread(function()
        local prop = RW.prop(t.modele, t.depart or c.o)
        if prop == 0 then return end
        if t.clip then RW.animer(prop, t.modele, t.clip, true) end
        local pos, d, ph = t.depart or c.o, t.dir or c.d, t.phase or 0.0
        RW.vivre(function(dt, age)
            local but = c.p
            if c.cible ~= 0 and DoesEntityExist(c.cible) then but = GetEntityCoords(c.cible) + HAUT * (t.hauteur or 0.0) end
            local vers = but - pos
            local s = age / 1000
            if #vers < (t.touche or 1.2) and age > 250 then
                if t.arrivee(pos, c.cible, s) then return false end
            end
            if age > t.vie then
                if t.expire then t.expire(pos) end
                return false
            end
            -- vire de plus en plus serré avec le temps : sinon il peut tourner en orbite autour de la cible
            local agilite = math.min(1.0, dt * (t.agilite or 4.0) * math.min(1.0, age / 400) * (1 + s * s * 0.6))
            d = RW.unite(d + (RW.unite(vers) - d) * agilite)
            local lat = vector3(-d.y, d.x, 0.0)
            local onde = (lat * math.sin(s * 9 + ph) + HAUT * math.cos(s * 7 + ph * 2)) * (t.ondule or 0.0)
            pos = pos + (d * t.vitesse + onde) * dt
            local vu = pos
            if t.sol then
                local g = RW.sol(pos + HAUT * 0.8)
                pos = vector3(pos.x, pos.y, pos.z + (g.z + 0.02 - pos.z) * math.min(1.0, dt * 8))
                vu = pos + HAUT * (math.abs(math.sin(s * 11)) * 0.16)
            end
            SetEntityCoordsNoOffset(prop, vu.x, vu.y, vu.z, false, false, false)
            rot(prop, t.sol and vector3(d.x, d.y, 0.0) or d, t.sol and math.sin(s * 22) * 9 or 0.0)
            if t.chaque then t.chaque(pos, age) end
        end, function() RW.suppr(prop) end)
    end)
end

local function trainee(cle, fx, pas)
    local n = 0
    return function(pos)
        n = n + 1
        if n % (pas or 3) == 0 then RW.fx(fx, pos, 0.5) end
    end
end

-- 1. Double batteuse -------------------------------------------------------------------------------
T[1] = function(c)
    anim(c)
    local g = vector3(-c.d.y, c.d.x, 0.0) * 0.45
    RW.fx('flash_mini', c.o, 1.0, c.d) RW.fx('flash_mini', c.o + g, 1.0, c.d)
    if not c.moi then return end
    balle(c, c.o, disperse(c, c.p, 0.022), c.arme.balle, 'WEAPON_MINIGUN')
    balle(c, c.o + g, disperse(c, c.p, 0.022), c.arme.balle, 'WEAPON_MINIGUN')
    ShakeGameplayCam('SMALL_EXPLOSION_SHAKE', 0.04)
    if math.random() < 0.35 then recul(c, 1.1) end
end

local function boulet(c, vitesse, gravite)
    projectile(c, { modele = 'w_rw_boulet', vitesse = vitesse, gravite = gravite, vie = 7000, tourne = vector3(0.0, 400.0, 0.0),
        chaque = trainee('b', 'trainee', 2),
        impact = function(pos, n, ent)
            RW.fx('beton', pos)
            if c.moi then c.effet('boulet', pos, c.d, ent) c.effet('boum', pos) end
        end })
end

-- 2. Canon de poche ----------------------------------------------------------------------------------
T[2] = function(c)
    anim(c)
    RW.fx('flash', c.o, 2.0, c.d) RW.fx('fumee', c.o, 0.5)
    RW.son('canon', c.o, 150.0, 1.4)
    boulet(c, 70.0, 9.0)
    recul(c, 11.0, 1500)
end

-- 3. Canon de navire ------------------------------------------------------------------------------------
T[3] = function(c)
    if c.mode == 'meche' then
        RW.son('meche', c.o, 40.0)
        RW.vivre(function(_, age)
            local p = RW.os(c.prop(), 'gun_fuse', -0.35)
            if not p or age > 3000 then return false end
            if math.random() < 0.3 then RW.fx('etincelles', p, 0.25) end
            DrawLightWithRange(p.x, p.y, p.z, 255, 160, 40, 2.0, 5.0)
        end)
        return
    end
    anim(c)
    RW.fx('flash', c.o, 4.0, c.d) RW.fx('fumee', c.o, 1.6)
    RW.son('canon', c.o, 300.0, 0.7)
    RW.secousse(c.o, 0.4, 30.0)
    boulet(c, 85.0, 9.8)
    recul(c, 9.0, 1200)
end

-- 4. Orgue de Staline -------------------------------------------------------------------------------------
T[4] = function(c)
    anim(c)
    for i = 1, 12 do
        local ecart = vector3(c.h(-3.5, 3.5), c.h(-3.5, 3.5), c.h(-0.5, 0.5))
        local lat = c.h(-0.18, 0.18)
        RW.plusTard((i - 1) * 180, function()
            if not DoesEntityExist(c.ped) then return end
            local o = GetEntityCoords(c.ped) + HAUT * 1.05 + vector3(-c.d.y, c.d.x, 0.0) * lat
            RW.fx('reacteur', o, 0.8) RW.son('roquette', o, 130.0, 0.9 + i * 0.02)
            local d = RW.unite(c.p + ecart - o)
            projectile(c, { modele = 'w_rw_roquette', depart = o, vit = RW.unite(d + HAUT * 0.12) * 48.0, gravite = 3.0, vie = 6000,
                chaque = trainee('r', 'trainee', 2),
                impact = function(pos) if c.moi then c.effet('boum', pos) end end })
            recul(c, 0.8)
        end)
    end
end

-- 5. Fusil à 8 canons ----------------------------------------------------------------------------------------
T[5] = function(c)
    local n = math.max(1, math.min(8, tonumber(string.match(c.mode or '', '^salve(%d)$')) or 1))
    anim(c)
    RW.fx('flash', c.o, n > 1 and 3.0 or 1.0, c.d)
    RW.son('canon', c.o, 160.0, n > 1 and 0.9 or 1.8)
    for _ = 1, n do balle(c, c.o, disperse(c, c.p, n > 1 and 0.05 or 0.004), c.arme.balle, 'WEAPON_MUSKET') end
    if n > 1 then recul(c, 2.0 + n * 1.2, n >= 5 and 1600 or nil) else recul(c, 1.2) end
end

-- 6. Gatling à vapeur ------------------------------------------------------------------------------------------
T[6] = function(c)
    if c.mode == 'soupape' then
        RW.son('vapeur', c.o, 60.0)
        RW.fx('vapeur', c.o - c.d * 0.8, 1.4)
        if c.moi then c.effet('vapeur', c.o - c.d * 0.8) end
        return
    end
    anim(c)
    RW.fx('flash_mini', c.o, 1.2, c.d)
    if math.random() < 0.3 then RW.fx('vapeur', c.o - c.d * 0.7 + HAUT * 0.25, 0.5) end
    balle(c, c.o, disperse(c, c.p, 0.018), c.arme.balle, 'WEAPON_COMBATMG')
    if c.moi then ShakeGameplayCam('SMALL_EXPLOSION_SHAKE', 0.05) end
end

-- 7. Mortier ----------------------------------------------------------------------------------------------------
-- Vitesse initiale en cloche pour atteindre p : partagée par le tir et par l'aperçu de trajectoire
RW.G_MORTIER = 14.0
function RW.cloche(o, p)
    local g = RW.G_MORTIER
    local dx, dy, dz = p.x - o.x, p.y - o.y, p.z - o.z
    local x = math.max(0.5, math.sqrt(dx * dx + dy * dy))
    -- 62 degrés, ou plus raide si la cible est très en hauteur ; la vitesse s'adapte à la distance
    local a = math.max(math.rad(62.0), (math.atan(dz / x) + math.pi / 2) / 2)
    local v = math.min(75.0, math.sqrt(g * x * x / (2 * math.cos(a) ^ 2 * (x * math.tan(a) - dz))))
    return vector3(dx / x * math.cos(a) * v, dy / x * math.cos(a) * v, math.sin(a) * v)
end
T[7] = function(c)
    anim(c)
    RW.fx('fumee', c.o, 0.8) RW.son('mortier', c.o, 180.0)
    recul(c, 2.5)
    projectile(c, { modele = 'w_rw_roquette', vit = RW.cloche(c.o, c.p), gravite = RW.G_MORTIER, vie = 14000,
        chaque = trainee('m', 'trainee', 3),
        impact = function(pos, _, ent) if c.moi then c.effet('boulet', pos, nil, ent) c.effet('boum', pos) end end })
end

-- 8. Canon à rails ------------------------------------------------------------------------------------------------
T[8] = function(c)
    if c.mode == 'charge' then
        RW.son('charge', c.o, 80.0)
        RW.vivre(function(_, age)
            local p = RW.os(c.prop(), 'gun_muzzle', 1.2)
            local po = RW.porteurs[c.src]
            if not p or age > 4000 or (po and po.annule) then return false end
            local k = age / 4000
            DrawLightWithRange(p.x, p.y, p.z, 60, 180, 255, 2.0 + 4.0 * k, 8.0 * k)
            if math.random() < k * 0.6 then RW.eclair(p - c.d * 0.9, p, 0.12 * k, 80, 190, 255) end
        end)
        return
    end
    anim(c)
    local fin = c.o + c.d * 400.0
    local mur = RW.rayon(c.o, fin, c.ped, 1)
    if mur then local _, f = RW.rayon(c.o, fin, c.ped, 1) fin = f end
    RW.son('rail', c.o, 300.0) RW.fx('elec', c.o, 1.5)
    RW.vivre(function(_, age)
        local a = math.floor(255 * (1 - age / 700))
        for i = -2, 2 do
            local k = vector3(0.0, 0.0, i * 0.012)
            local p, q = c.o + k, fin + k
            DrawLine(p.x, p.y, p.z, q.x, q.y, q.z, 120, 210, 255, a)
        end
        if age < 250 then RW.eclair(c.o, c.o + RW.unite(fin - c.o) * math.min(40.0, #(fin - c.o)), 0.5, 90, 190, 255) end
        return age < 700
    end)
    recul(c, 6.0, 900)
    if not c.moi then return end
    c.fxImpact(fin, 'beton')
    local de, ignore, vus = c.o, c.ped, {}
    for _ = 1, 8 do             -- traverse : on repart juste derrière chaque cible
        local t, pos, _, ent = RW.rayon(de, fin, ignore, 14)
        if not t then break end
        if ent ~= 0 and not vus[ent] then vus[ent] = true c.effet('rail', pos, c.d, ent) end
        ignore, de = ent, pos + c.d * 0.05
    end
end

-- 9. Lance-enclumes ---------------------------------------------------------------------------------------------------
T[9] = function(c)
    anim(c)
    RW.son('ressort', c.o, 60.0)
    recul(c, 2.0)
    CreateThread(function()
        local but = c.p
        local prop = RW.prop('w_rw_enclume', but + HAUT * 60.0)
        if prop == 0 then return end
        local h, v, siffle = 60.0, 0.0, false
        SetEntityRotation(prop, 0.0, 0.0, c.h(0, 360), 2, true)
        RW.vivre(function(dt, age)
            if age < 700 and c.cible ~= 0 and DoesEntityExist(c.cible) then but = GetEntityCoords(c.cible) - HAUT * 0.9 end
            local r = 0.6 + 1.4 * (1 - h / 60)
            DrawMarker(1, but.x, but.y, but.z - 0.05, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, r * 2, r * 2, 0.08, 10, 10, 10, 170, false, false, 2, false, nil, nil, false)
            if age > 700 then
                if not siffle then siffle = true RW.son('chute', but, 90.0) end
                v = v + 38.0 * dt
                h = h - v * dt
            end
            local z = math.max(0.0, h)
            SetEntityCoordsNoOffset(prop, but.x, but.y, but.z + z, false, false, false)
            if h <= 0.0 then
                RW.fx('beton', but, 1.6) RW.fx('poussiere', but, 2.0) RW.son('enclume', but, 200.0)
                if c.moi then c.effet('enclume', but) end
                return false
            end
        end, function()
            RW.secousse(but, 0.6)
            RW.plusTard(9000, function() RW.suppr(prop) end)
        end)
    end)
end

-- 10. La Valise -----------------------------------------------------------------------------------------------------------
local tourelles = {}
RW.tourelles = tourelles
local function plier(src)
    local t = tourelles[src]
    if not t then return end
    tourelles[src] = nil
    RW.fx('fumee', t.pos, 0.4) RW.son('clic', t.pos, 30.0)
    RW.suppr(t.prop)
    if t.moi then TriggerServerEvent('rocambole:mode', false) end
end
local function hostile(t, ped, moi)
    if ped == moi or IsEntityDead(ped) then return false end
    if ped == t.cible then return not IsPedAPlayer(ped) or (Config.PvP and Config.TourelleAttaqueJoueurs) end
    return not IsPedAPlayer(ped) and IsPedInCombat(ped, moi)
end
T[10] = function(c)
    if c.mode == 'rappel' then return plier(c.src) end
    if c.mode == 'feu' then
        local t = tourelles[c.src]
        if not t then return end
        SetEntityHeading(t.prop, math.deg(math.atan(c.d.y, c.d.x)))
        RW.animer(t.prop, 'w_rw_valise_tourelle', 'tir', false)
        RW.fx('flash_mini', c.o, 1.0, c.d) RW.son('tir', c.o, 120.0)
        balle(c, c.o, disperse(c, c.p, 0.02), c.arme.balle, 'WEAPON_COMBATMG')
        return
    end
    plier(c.src)
    CreateThread(function()
        local prop = RW.prop('w_rw_valise_tourelle', c.p, true)
        if prop == 0 then return end
        local t = { prop = prop, pos = c.p, moi = c.moi, cap = math.deg(math.atan(c.d.y, c.d.x)) }
        tourelles[c.src] = t
        SetEntityHeading(prop, t.cap)
        RW.animer(prop, 'w_rw_valise_tourelle', 'deploie', false)
        RW.son('deploie', c.p, 50.0)
        local pret, prochain = false, 1500
        RW.vivre(function(_, age)
            if tourelles[c.src] ~= t or age > c.arme.duree or not DoesEntityExist(c.ped) then return false end
            if age > 1500 and Player(c.src).state.rw ~= 10 then return false end      -- valise rangée
            if age > 1250 and not pret then pret = true RW.animer(prop, 'w_rw_valise_tourelle', 'veille', true) end
            if not c.moi or age < prochain then return end
            prochain = age + 180
            local o = c.p + HAUT * 0.42
            local mieux, dm = 0, 45.0
            for _, ped in ipairs(GetGamePool('CPed')) do
                local q = GetEntityCoords(ped)
                local d = #(q - o)
                if d < dm and hostile(t, ped, c.ped) then
                    local touche, _, _, ent = RW.rayon(o, q, prop, 1)
                    if not touche or ent == ped then mieux, dm = ped, d end
                end
            end
            if mieux ~= 0 then
                local q = GetEntityCoords(mieux) + HAUT * 0.2
                local d = RW.unite(q - o)
                c.relancer('feu', o + d * 0.55, d, q, mieux)
            else
                prochain = age + 400
            end
        end, function() if tourelles[c.src] == t then plier(c.src) else RW.suppr(prop) end end)
    end)
end

-- Jets continus --------------------------------------------------------------------------------------------------------------
local function bout(c)      -- où finit le jet : point d'impact ou portée maximale
    local fin = c.o + c.d * c.arme.portee * 0.6
    local t, pos, _, ent = RW.rayon(c.o, fin, c.ped)
    return pos, ent, t
end

-- 21. Lance-glace
T[21] = function(c)
    anim(c)
    local pos, ent, t = bout(c)
    RW.filet('givre', c.o, pos, 1.0)
    RW.son('glace', c.o, 50.0)
    if not c.moi or not t then return end
    if ent ~= 0 then c.effet('gel', pos, c.d, ent) else c.parfois('sol', 600, function() c.effet('sol', pos) end) end
end

-- 22. Canon à lave
T[22] = function(c)
    anim(c)
    RW.son('lave', c.o, 80.0) RW.fx('flamme', c.o, 1.5, c.d)
    recul(c, 1.5)
    projectile(c, { modele = 'w_rw_boulet', vitesse = 32.0, gravite = 14.0, vie = 6000, tourne = vector3(200.0, 300.0, 0.0),
        chaque = function(pos)
            DrawLightWithRange(pos.x, pos.y, pos.z, 255, 100, 10, 6.0, 8.0)
            DrawMarker(28, pos.x, pos.y, pos.z, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.17, 0.17, 0.17, 255, 90, 0, 220, false, false, 2, false, nil, nil, false)
            if math.random() < 0.5 then RW.fx('flamme', pos, 0.5) end
        end,
        impact = function(pos) RW.fx('flamme', pos, 2.0) if c.moi then c.effet('sol', pos) end end })
end

-- 23. Lance-tornade
T[23] = function(c)
    anim(c)
    RW.son('vent', c.o, 120.0) RW.fx('poussiere', c.o, 1.5)
    recul(c, 3.0)
    if c.moi then c.effet('tornade', c.o + vector3(c.d.x, c.d.y, 0.0) * 8.0, c.d) end
end

-- 24. Canon à eau
T[24] = function(c)
    anim(c)
    local pos, ent, t = bout(c)
    RW.boucle('eau' .. c.src, 'jet_eau', c.o, 1.0, 300, c.d)
    RW.fx('eau', pos, 1.0)
    RW.son('eau', c.o, 60.0)
    if c.moi and t then c.effet('eau', pos, c.d, ent) end
end

-- 25. Lance-acide
T[25] = function(c)
    anim(c)
    local pos, ent, t = bout(c)
    RW.filet('acide', c.o, pos, 0.8, 0.35, 1.0, 0.05)
    RW.son('acide', c.o, 50.0)
    if c.moi and t then c.effet('acide', pos, c.d, ent) end
end

-- 26. Marteau sismique
T[26] = function(c)
    RW.plusTard(520, function()
        if not DoesEntityExist(c.ped) or IsEntityDead(c.ped) then return end
        anim(c)
        if c.moi then c.effet('onde', RW.sol(GetEntityCoords(c.ped) + c.d * 1.2)) end
    end)
end

-- 27. Arc de foudre
T[27] = function(c)
    if c.mode == 'charge' then anim(c) RW.son('corde', c.o, 25.0) return end
    RW.son('fleche', c.o, 60.0)
    projectile(c, { modele = 'w_rw_fleche', vitesse = 75.0, gravite = 5.0, vie = 5000, garde = 6000,
        chaque = function(pos) if math.random() < 0.4 then RW.fx('crepite', pos, 0.4) end end,
        impact = function(pos, _, ent, prop)
            if ent ~= 0 and prop ~= 0 then
                local q = GetOffsetFromEntityGivenWorldCoords(ent, pos.x, pos.y, pos.z)
                AttachEntityToEntity(prop, ent, 0, q.x, q.y, q.z, 0.0, 0.0, 0.0, false, false, false, false, 2, false)
            end
            RW.plusTard(450, function()
                if not c.moi then return end
                c.effet('foudre', (ent ~= 0 and DoesEntityExist(ent)) and GetEntityCoords(ent) or pos)
            end)
            return 'reste'
        end })
end

-- 28. Canon à sable
T[28] = function(c)
    anim(c)
    RW.son('vent', c.o, 90.0, 1.3) RW.fx('nuage', c.o, 0.6, nil, 0.85, 0.68, 0.4)
    recul(c, 2.0)
    projectile(c, { vitesse = 45.0, gravite = 6.0, vie = 3500,
        chaque = function(pos) if math.random() < 0.5 then RW.fx('nuage', pos, 0.3, nil, 0.85, 0.68, 0.4) end end,
        impact = function(pos) if c.moi then c.effet('nuage', pos + HAUT) end end,
        expire = function(pos) if c.moi then c.effet('nuage', pos) end end })
end

-- 29. Lance-poulets
T[29] = function(c)
    anim(c)
    RW.son('cot', c.o, 80.0) RW.fx('plumes', c.o, 0.8)
    recul(c, 1.0)
    local prochain = 0
    local function fin(pos)
        RW.fx('plumes', pos, 2.0)
        if c.moi then c.effet('plumes', pos) c.effet('boum', pos) end
        return true
    end
    poursuite(c, { modele = 'w_rw_poulet', vitesse = 11.0, vie = 7000, agilite = 5.0, sol = true, touche = 1.6, depart = c.o + c.d * 0.4,
        arrivee = fin, expire = fin,
        chaque = function(pos, age)
            if age > prochain then prochain = age + 550 RW.son('cot', pos, 45.0, 1.0 + math.random() * 0.4) end
        end })
end

-- 30. Canon à pastèques
T[30] = function(c)
    anim(c)
    RW.son('bouchon', c.o, 90.0)
    recul(c, 1.5)
    projectile(c, { modele = 'w_rw_pasteque', vitesse = 42.0, gravite = 9.8, vie = 6000, tourne = vector3(0.0, 540.0, 90.0), large = 0.12,
        impact = function(pos, _, ent)
            RW.fx('jus', pos, 1.2, nil, 0.9, 0.05, 0.1) RW.fx('jus', pos, 0.7, nil, 0.1, 0.6, 0.1) RW.son('splash', pos, 60.0)
            if c.moi then c.effet('splash', pos, c.d, ent) end
        end })
end

-- 31. Lance-tronçonneuses
T[31] = function(c)
    anim(c)
    RW.son('tronco', c.o, 90.0) RW.son('ressort', c.o, 60.0)
    recul(c, 2.0)
    projectile(c, { modele = 'w_rw_tronco', clip = 'tir', vitesse = 38.0, gravite = 7.0, vie = 5000, garde = 8000,
        impact = function(pos, _, ent, prop)
            if ent ~= 0 and prop ~= 0 then
                local q = GetOffsetFromEntityGivenWorldCoords(ent, pos.x, pos.y, pos.z)
                local r = GetEntityRotation(prop, 2) - GetEntityRotation(ent, 2)
                AttachEntityToEntity(prop, ent, 0, q.x, q.y, q.z, r.x, r.y, r.z, false, false, false, false, 2, false)
            end
            local prochain = 0
            RW.vivre(function(_, age)
                if age > 7800 then return false end
                if age < prochain then return end
                prochain = age + 320
                local ici = pos
                if ent ~= 0 then if not DoesEntityExist(ent) then return false end ici = GetOffsetFromEntityInWorldCoords(ent, 0.0, 0.0, 0.0) end
                RW.fx('etincelles', prop ~= 0 and DoesEntityExist(prop) and GetEntityCoords(prop) or ici, 0.6)
                RW.son('tronco', ici, 50.0)
                if c.moi then c.effet('scie', ici) end
            end)
            return 'reste'
        end })
end

-- 32. Bazooka à confettis
T[32] = function(c)
    anim(c)
    RW.son('fete', c.o, 120.0)
    for i = 1, 4 do RW.fx('confettis', c.o + c.d * (i * 1.6), 0.6 + i * 0.25) end
    recul(c, 1.0)
    if c.moi then
        c.effet('fete', c.p)
        if Config.ConfettisPieges > 0 and math.random(Config.ConfettisPieges) == 1 then c.effet('boum', c.p) end
    end
end

-- 33. Canon à vaches
T[33] = function(c)
    anim(c)
    RW.son('meuh', c.o, 200.0) RW.son('canon', c.o, 120.0, 1.0) RW.fx('fumee', c.o, 0.8)
    recul(c, 5.0)
    local touches = 0
    projectile(c, { modele = 'w_rw_vache', depart = c.o + c.d * 1.6, vitesse = 48.0, gravite = 9.8, vie = 9000, rebonds = 3, amorti = 0.55,
        tourne = vector3(70.0, 260.0, 40.0), large = 0.7, garde = 6000,
        impact = function(pos, _, ent)
            touches = touches + 1
            RW.fx('poussiere', pos, 1.6) RW.son('meuh', pos, 120.0, 1.0 + touches * 0.12)
            if c.moi then c.effet('meuh', pos, c.d, ent) end
            return touches > 3 and 'reste' or 'rebond'
        end })
end

-- 34. Fusil à abeilles
T[34] = function(c)
    anim(c)
    RW.son('bourdon', c.o, 60.0)
    local prochain, prochainSon = 0, 0
    for i = 1, 7 do
        poursuite(c, { modele = 'w_rw_abeille', clip = 'vol', vitesse = 13.0, vie = 9000, agilite = 5.0, ondule = 3.5, phase = i * 0.9, hauteur = 0.4, touche = 0.9,
            dir = RW.unite(c.d + vector3(c.h(-0.4, 0.4), c.h(-0.4, 0.4), c.h(0.0, 0.5))),
            chaque = i == 1 and function(pos, age) if age > prochainSon then prochainSon = age + 700 RW.son('bourdon', pos, 45.0) end end or nil,
            arrivee = function(pos, ent)
                if ent == 0 then return false end
                if c.moi and GetGameTimer() > prochain then prochain = GetGameTimer() + 600 c.effet('piqure', pos, nil, ent) end
                return false
            end })
    end
end

-- 35. Lance-pianos
T[35] = function(c)
    anim(c)
    RW.son('canon', c.o, 100.0, 0.9) RW.son('piano', c.o, 80.0, 1.5)
    recul(c, 5.0)
    projectile(c, { modele = 'w_rw_piano', depart = c.o + c.d * 1.3, vitesse = 34.0, gravite = 11.0, vie = 8000, tourne = vector3(60.0, 90.0, 120.0), large = 0.6, garde = 8000,
        impact = function(pos, _, ent)
            RW.fx('bois', pos, 2.0) RW.son('piano', pos, 200.0)
            if c.moi then c.effet('piano', pos, c.d, ent) end
            return 'reste'
        end })
end

-- 36. Pistolet à bulles
T[36] = function(c)
    anim(c)
    RW.son('bulle', c.o, 40.0)
    projectile(c, { modele = 'w_rw_bulle', depart = c.o + c.d * 0.5, vitesse = 13.0, gravite = -0.25, vie = 6000, large = 0.35, tourne = vector3(20.0, 30.0, 40.0),
        impact = function(pos, _, ent)
            if ent ~= 0 then
                if c.moi then c.effet('bulle', pos, nil, ent) end
            else RW.fx('eau', pos, 0.4) RW.son('pop', pos, 30.0, 1.4) end
        end,
        expire = function(pos) RW.fx('eau', pos, 0.4) RW.son('pop', pos, 30.0, 1.4) end })
end

-- 37. Mitrailleuse à baguettes
T[37] = function(c)
    anim(c)
    RW.son('baguette', c.o, 60.0)
    local d = RW.unite(c.d + vector3(c.h(-0.02, 0.02), c.h(-0.02, 0.02), c.h(-0.02, 0.02)))
    projectile(c, { modele = 'w_rw_baguette', vit = d * 60.0, gravite = 6.0, vie = 3000, garde = 5000,
        impact = function(pos, _, ent)
            RW.fx('impact', pos, 0.6)
            if ent == 0 then return 'reste' end
            if c.moi then c.effet('baguette', pos, d, ent) end
        end })
end

-- 38. Canon à clowns
T[38] = function(c)
    anim(c)
    RW.son('klaxon', c.o, 120.0) RW.fx('clown', c.o, 0.6)
    recul(c, 3.0)
    projectile(c, { modele = 'w_rw_clown', depart = c.o + c.d * 0.4, vitesse = 34.0, gravite = 10.0, vie = 5000, rebonds = 2, amorti = 0.6, tourne = vector3(120.0, 400.0, 0.0), large = 0.15,
        impact = (function()
            local n = 0
            return function(pos, _, ent)
                n = n + 1
                if n < 3 and ent == 0 then RW.son('klaxon', pos, 60.0, 1.4) return 'rebond' end
                RW.fx('clown_apparait', pos) RW.son('klaxon', pos, 150.0, 0.8)
                if c.moi then c.effet('pouet', pos, nil, ent) c.effet('fumee', pos) end
            end
        end)() })
end

-- Mêlée : ce que je touche devant moi ------------------------------------------------------------------------------------------
local function devant(c, allonge, rayon)
    local pos = GetEntityCoords(c.ped)
    local mieux, dm = 0, allonge
    local function essai(e)
        if e == c.ped then return end
        local q = GetEntityCoords(e)
        local v = q - pos
        local d = #v
        if IsEntityAVehicle(e) then
            local mini, maxi = GetModelDimensions(GetEntityModel(e))
            d = d - (maxi.y - mini.y) * 0.4
        end
        local u = RW.unite(vector3(v.x, v.y, 0.0))
        if d < dm and u.x * c.d.x + u.y * c.d.y > (rayon or 0.5) then mieux, dm = e, d end
    end
    for _, e in ipairs(GetGamePool('CPed')) do if not IsEntityDead(e) and not IsPedInAnyVehicle(e, false) then essai(e) end end
    for _, e in ipairs(GetGamePool('CVehicle')) do essai(e) end
    return mieux
end

-- 39. Gant-fusée
T[39] = function(c)
    anim(c)
    RW.son('reacteur', c.o, 90.0)
    if c.moi then
        local v = vector3(c.d.x, c.d.y, 0.0)
        SetEntityVelocity(c.ped, v * 9.0 + HAUT * 0.6)
    end
    RW.vivre(function(_, age)
        local p = DoesEntityExist(c.ped) and GetPedBoneCoords(c.ped, 57005, 0.0, 0.0, 0.0)
        if not p or age > 450 then return false end
        if math.random() < 0.4 then RW.fx('flamme', p - c.d * 0.4, 0.5) end
        DrawLightWithRange(p.x, p.y, p.z, 255, 140, 40, 4.0, 6.0)
    end)
    RW.plusTard(260, function()
        if not c.moi or IsEntityDead(c.ped) then return end
        local e = devant(c, 2.6)
        if e ~= 0 then
            local p = GetEntityCoords(e)
            c.effet('ko', p, c.d, e)
            c.fxImpact(p, 'etincelles', 'choc')
        end
    end)
end

-- 40. Tronçonneuse double lame
T[40] = function(c)
    anim(c, 'tir', true)
    c.parfois('son', 320, function() RW.son('tronco', c.o, 70.0) end)
    if not c.moi then return end
    local p = GetEntityCoords(c.ped)
    local d = RW.unite(vector3(c.d.x, c.d.y, 0.0))
    local arriere = c.h(0, 1) > 0.5
    c.effet('scie', p + d * (arriere and -0.9 or 1.0))
end

-- 41. Marteau à réaction
T[41] = function(c)
    if c.mode == 'charge' then
        RW.son('reacteur', c.o, 90.0) anim(c)
        RW.vivre(function(_, age)
            local p = RW.os(c.prop(), 'reacteur', -0.3)
            if not p or age > 700 then return false end
            RW.fx('flamme', p, 0.35)
            DrawLightWithRange(p.x, p.y, p.z, 120, 170, 255, 5.0, 6.0)
        end)
        return
    end
    if c.moi then SetEntityVelocity(c.ped, vector3(c.d.x, c.d.y, 0.0) * 13.0 + HAUT * 2.0) end
    RW.plusTard(330, function()
        if not DoesEntityExist(c.ped) or IsEntityDead(c.ped) then return end
        local p = GetEntityCoords(c.ped) + vector3(c.d.x, c.d.y, 0.0) * 1.4
        RW.fx('beton', p - HAUT * 0.8) RW.son('enclume', p, 120.0, 1.3) RW.secousse(p, 0.4)
        if c.moi then c.effet('choc', p, vector3(c.d.x, c.d.y, 0.0)) end
    end)
end

-- 42. Fouet électrique
T[42] = function(c)
    anim(c)
    RW.son('fouet', c.o, 60.0)
    if c.cible == 0 then return end
    RW.vivre(function(_, age)
        if age > 750 or not DoesEntityExist(c.cible) or not DoesEntityExist(c.ped) then return false end
        RW.eclair(GetPedBoneCoords(c.ped, 57005, 0.0, 0.0, 0.0), GetEntityCoords(c.cible), 0.35)
    end)
    if c.moi then c.effet('attrape', GetEntityCoords(c.cible), nil, c.cible) end
end

-- 43. Parapluie blindé (fermé : fusil)
T[43] = function(c)
    anim(c)
    RW.fx('flash', c.o, 0.8, c.d) RW.son('tir', c.o, 160.0, 0.8)
    balle(c, c.o, disperse(c, c.p, 0.004), c.arme.balle, 'WEAPON_CARBINERIFLE')
    recul(c, 0.7)
end

-- 44. Guitare lance-flammes
local ACCORDS = { 1.0, 1.189, 1.335, 1.0, 1.189, 1.414, 1.335, 0.891 }
T[44] = function(c)
    anim(c)
    local pos, ent, t = bout(c)
    RW.filet('flamme', c.o, pos, 1.6)
    DrawLightWithRange(c.o.x, c.o.y, c.o.z, 255, 130, 30, 8.0, 5.0)
    c.parfois('accord', 420, function(n) RW.son('guitare', c.o, 110.0, ACCORDS[n % #ACCORDS + 1]) end)
    if not c.moi then return end
    if ent ~= 0 then c.effet('brule', pos, c.d, ent) end
    if t and ent == 0 then c.parfois('feu', 1500, function()
        local f = StartScriptFire(pos.x, pos.y, pos.z, 2, false)
        RW.plusTard(6000, function() RemoveScriptFire(f) end)
    end) end
end

-- 45. Lance-grappin
-- Corde épaisse, visible des deux côtés (DrawLine ne fait qu'un pixel de large)
local function corde(a, b, r)
    local d, cam = RW.unite(b - a), GetFinalRenderedCamCoord() - a
    local l = RW.unite(vector3(d.y * cam.z - d.z * cam.y, d.z * cam.x - d.x * cam.z, d.x * cam.y - d.y * cam.x)) * r
    local p, q, u, v = a - l, a + l, b - l, b + l
    DrawPoly(p.x, p.y, p.z, q.x, q.y, q.z, u.x, u.y, u.z, 38, 34, 30, 255)
    DrawPoly(u.x, u.y, u.z, q.x, q.y, q.z, p.x, p.y, p.z, 38, 34, 30, 255)
    DrawPoly(u.x, u.y, u.z, q.x, q.y, q.z, v.x, v.y, v.z, 38, 34, 30, 255)
    DrawPoly(v.x, v.y, v.z, q.x, q.y, q.z, u.x, u.y, u.z, 38, 34, 30, 255)
end

-- Où finir : debout sur le rebord s'il y en a un juste au-dessus du crochet, sinon contre la paroi.
-- Renvoie la liste des points à suivre et vrai si on arrive debout.
local MONDE = 1 + 16            -- décor et objets
local function trajet(pos, n, ped)
    if n.z > 0.6 then return { pos + HAUT * 1.0 }, true end
    if n.z < -0.5 then return { pos - HAUT * 1.4 }, false end
    local mur = RW.unite(vector3(n.x, n.y, 0.0))
    for _, recul in ipairs({ 0.6, 1.0 }) do
        local haut = pos - mur * recul + HAUT * 3.2
        local t, toit, nt = RW.rayon(haut, haut - HAUT * 3.6, ped, MONDE)
        if t and nt.z > 0.6 and not RW.rayon(toit + HAUT * 0.2, toit + HAUT * 1.9, ped, MONDE) then
            return { vector3(pos.x, pos.y, toit.z + 1.25) + mur * 0.7, toit + HAUT * 1.0 }, true
        end
    end
    return { pos + mur * 0.75 }, false
end

-- Traction : la position est imposée à chaque image, la physique du personnage ne peut donc pas
-- bloquer la montée ; les murs restent infranchissables grâce au rayon devant soi.
local function tracter(c, suivre, points, debout)
    local ped = c.ped
    local v, i, coince, t0 = 6.0, 1, 0.0, GetGameTimer()
    local pos = GetEntityCoords(ped)
    SetPedCanRagdoll(ped, false)
    ClearPedTasks(ped)
    CreateThread(function() RW.animPed(ped, 'missrappel', 'rope_idle', -1, 1) end)
    RW.traction = true
    local function finir(vel)
        RW.traction = false
        RW.sansChute = GetGameTimer() + 5000
        if DoesEntityExist(ped) then
            ClearPedTasks(ped)
            SetEntityVelocity(ped, vel.x, vel.y, vel.z)
        end
        SetTimeout(1200, function() if not RW.traction then SetPedCanRagdoll(ped, true) end end)
        return false
    end
    return function(dt, age)
        if not DoesEntityExist(ped) or IsEntityDead(ped) then return finir(V0) end
        RW.sansChute = GetGameTimer() + 5000
        DisableControlAction(0, 22, true)
        local but = suivre and suivre() or points[i]
        if not but then return finir(V0) end
        local ici = GetEntityCoords(ped)
        if #(ici - pos) > 6.0 then return finir(V0) end      -- téléporté par un autre script
        local reste = but - pos
        local d = RW.unite(reste)
        if IsDisabledControlJustPressed(0, 22) and GetGameTimer() - t0 > 250 then     -- Saut : lâcher avec l'élan
            return finir(d * math.min(v, 13.0) + HAUT * 4.0)
        end
        v = math.min(24.0, v + 26.0 * dt)
        local pas = math.min(#reste, v * dt)
        if suivre and #reste < 2.4 then return finir(HAUT * 1.5) end
        if #reste <= pas + 0.05 then
            pos = but
            i = i + 1
            SetEntityCoordsNoOffset(ped, pos.x, pos.y, pos.z, true, true, false)
            if suivre or i > #points then return finir(debout and V0 or HAUT * 3.0) end
            return
        end
        local suiv = pos + d * pas
        local touche, _, n = RW.rayon(pos, suiv + d * 0.45, ped, MONDE)
        if touche then          -- obstacle : on glisse le long, en montant
            local k = d.x * n.x + d.y * n.y + d.z * n.z
            suiv = pos + (d - n * k) * pas + n * 0.02 + HAUT * (pas * 0.7)
            coince = coince + dt
            local bloque = RW.rayon(pos, suiv + RW.unite(suiv - pos) * 0.3, ped, MONDE)
            if bloque then suiv = pos end
            if coince > 1.2 then return finir(HAUT * 2.0) end
        else coince = math.max(0.0, coince - dt) end
        pos = suiv
        SetEntityCoordsNoOffset(ped, pos.x, pos.y, pos.z, true, true, false)
        SetEntityVelocity(ped, d.x * v, d.y * v, d.z * v)       -- pour l'interpolation chez les autres
        SetEntityHeading(ped, math.deg(math.atan(-d.x, d.y)))
        if age > 9000 then return finir(V0) end
    end
end

T[45] = function(c)
    anim(c)
    RW.son('grappin', c.o, 80.0)
    CreateThread(function()
        local ent, vide, n, decal = c.cible, c.mode == 'rate', HAUT, V0
        local fin = c.p
        if ent == 0 and not vide then       -- le point exact et l'orientation de la surface
            local d = RW.unite(c.p - c.o)
            local t, q, m = RW.rayon(c.o, c.p + d * 0.6, c.ped, MONDE)
            if t then fin, n = q, m else n = d * -1.0 end
        elseif ent ~= 0 then decal = GetOffsetFromEntityGivenWorldCoords(ent, fin.x, fin.y, fin.z) end
        if ent ~= 0 and #decal > 6.0 then decal = V0 end
        local crochet = RW.prop('w_rw_crochet', c.o)
        local pos, accroche, tire, proche, t1 = c.o, false, nil, 1e9, 0
        RW.vivre(function(dt, age)
            if not DoesEntityExist(c.ped) or IsEntityDead(c.ped) or age > 12000 then return false end
            if ent ~= 0 then
                if not DoesEntityExist(ent) then return false end
                fin = GetOffsetFromEntityInWorldCoords(ent, decal.x, decal.y, decal.z)
            end
            local main = GetPedBoneCoords(c.ped, 57005, 0.0, 0.0, 0.0)
            if not accroche then
                local v = fin - pos
                local pas = 110.0 * dt
                if #v > pas then pos = pos + RW.unite(v) * pas
                else
                    pos, accroche, t1 = fin, true, age
                    if vide then return false end
                    RW.son('clic', pos, 60.0) RW.fx('etincelles', pos, 0.6)
                    if c.moi then
                        if ent ~= 0 and c.mode ~= 'soi' then c.effet('tire', pos, nil, ent)
                        else
                            local points, debout
                            if ent == 0 then points, debout = trajet(fin, n, c.ped) end
                            tire = tracter(c, ent ~= 0 and function() return DoesEntityExist(ent) and GetEntityCoords(ent) + HAUT * 0.8 or nil end or nil, points, debout)
                        end
                    end
                end
            else
                pos = fin
                local l = #(main - pos)
                if tire then
                    if tire(dt, age - t1) == false then return false end
                elseif ent ~= 0 and c.mode ~= 'soi' then
                    if age - t1 > c.arme.effets.tire.duree or l < 3.0 then return false end
                else        -- vu par les autres : fini quand il arrive, ou qu'il a lâché
                    proche = math.min(proche, l)
                    if l < 2.2 or l > proche + 3.0 then return false end
                end
            end
            corde(main, pos, 0.018)
            if crochet ~= 0 then
                SetEntityCoordsNoOffset(crochet, pos.x, pos.y, pos.z, false, false, false)
                rot(crochet, RW.unite(pos - main))
            end
        end, function()
            RW.suppr(crochet)
            if c.moi then RW.traction = false end
        end)
    end)
end

-- 46. Lance-colle
T[46] = function(c)
    anim(c)
    RW.son('colle', c.o, 50.0)
    projectile(c, { vitesse = 26.0, gravite = 12.0, vie = 4000,
        chaque = function(pos)
            DrawMarker(28, pos.x, pos.y, pos.z, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.13, 0.11, 0.13, 250, 248, 235, 235, false, false, 2, false, nil, nil, false)
        end,
        impact = function(pos) if c.moi then c.effet('flaque', pos) end end })
end

-- 47. Fusil à disques
T[47] = function(c)
    anim(c)
    RW.son('disque', c.o, 70.0)
    projectile(c, { modele = 'w_rw_disque', vitesse = 52.0, gravite = 0.0, vie = 5000, rebonds = 6, amorti = 1.0, tourne = vector3(0.0, 0.0, 2400.0), garde = 5000,
        impact = (function()
            local n = 0
            return function(pos, _, ent)
                RW.fx('etincelles', pos, 0.6)
                if ent ~= 0 then
                    if c.moi then c.effet('lame', pos, c.d, ent) end
                    if IsEntityAPed(ent) then return 'continue' end
                end
                n = n + 1
                RW.son('ricochet', pos, 60.0, 0.9 + n * 0.08)
                return n > 6 and 'reste' or 'rebond'
            end
        end)() })
end

-- 48. Lance-drones
T[48] = function(c)
    anim(c)
    for i = 1, 5 do
        local dir = RW.unite(c.d + vector3(c.h(-0.5, 0.5), c.h(-0.5, 0.5), c.h(0.15, 0.6)))
        RW.plusTard((i - 1) * 260, function()
            RW.son('drone', c.o, 70.0, 0.9 + i * 0.05)
            local prochain = 0
            local function boum(pos)
                if c.moi then c.effet('boum', pos) end
                return true
            end
            poursuite(c, { modele = 'w_rw_drone', clip = 'vol', vitesse = 17.0, vie = 9000, agilite = 2.6, ondule = 2.0, phase = i * 1.3, hauteur = 0.2, touche = 1.1, dir = dir,
                arrivee = boum, expire = boum,
                chaque = function(pos, age) if age > prochain then prochain = age + 500 RW.son('drone', pos, 45.0, 1.0 + i * 0.05) end end })
        end)
    end
end

-- 49. Canon à ballons
T[49] = function(c)
    anim(c)
    RW.son('ballon', c.o, 60.0)
    projectile(c, { modele = 'w_rw_ballon', vitesse = 30.0, gravite = -0.6, vie = 4500, large = 0.15,
        impact = function(pos, _, ent)
            if ent ~= 0 then if c.moi then c.effet('ballons', pos, nil, ent) end
            else RW.fx('pop', pos) RW.son('pop', pos, 60.0) end
        end,
        expire = function(pos) RW.fx('pop', pos) RW.son('pop', pos, 60.0) end })
end

-- 50. Pistolet à échange
T[50] = function(c)
    anim(c)
    RW.son('echange', c.o, 60.0, 1.4)
    local fin = c.cible ~= 0 and DoesEntityExist(c.cible) and GetEntityCoords(c.cible) or c.p
    RW.vivre(function(_, age)
        RW.eclair(c.o, fin, 0.25, 60, 130, 255) RW.eclair(c.o, fin, 0.25, 255, 140, 40)
        return age < 260
    end)
    if c.moi and c.cible ~= 0 then c.effet('echange', GetEntityCoords(c.ped), nil, c.cible) end
end

-- Exécution ------------------------------------------------------------------------------------------------------------------------
local memo = {}
function RW.jouer(src, id, t)
    local a = Armes[id]
    if not a or not T[id] then return end
    local moi = src == GetPlayerServerId(PlayerId())
    local pl = moi and PlayerId() or GetPlayerFromServerId(src)
    if pl == -1 then return end
    local cible = 0
    if t.n and t.n ~= 0 and NetworkDoesEntityExistWithNetworkId(t.n) then cible = NetworkGetEntityFromNetworkId(t.n) end
    if moi then cible = t.ent or cible end
    local c = { src = src, moi = moi, ped = GetPlayerPed(pl), id = id, arme = a, o = t.o, d = t.d, p = t.p, cible = cible, mode = t.m, h = RW.hasard(t.s) }
    c.prop = function() local po = RW.porteurs[src] return po and po.props[1] or 0 end
    c.effet = function(nom, pos, dir, ent) if moi then RW.effet(id, nom, pos, dir, ent) end end
    c.relancer = function(mode, o, d, p, ent) RW.tirer(id, mode, o, d, p, ent) end
    c.fxImpact = function(pos, fx, son) RW.fx(fx, pos) if son then RW.son(son, pos, 100.0) end end
    c.parfois = function(cle, ms, f)      -- au plus une fois toutes les `ms`, par tireur
        local k = src .. ':' .. id .. ':' .. cle
        local m = memo[k] or { t = -100000, n = 0 }
        memo[k] = m
        if GetGameTimer() - m.t >= ms then m.t = GetGameTimer() m.n = m.n + 1 f(m.n) end
    end
    CreateThread(function() T[id](c) end)
end

function RW.tirer(id, mode, o, d, p, ent)
    local net = 0
    if ent and ent ~= 0 and NetworkGetEntityIsNetworked(ent) then net = NetworkGetNetworkIdFromEntity(ent) end
    local t = { o = o, d = d, p = p, n = net, m = mode, s = math.random(1, 2000000000) }
    TriggerServerEvent('rocambole:tir', id, t)
    t.ent = ent
    RW.jouer(GetPlayerServerId(PlayerId()), id, t)
end

RegisterNetEvent('rocambole:tir', function(src, id, t)
    if src ~= GetPlayerServerId(PlayerId()) then RW.jouer(src, id, t) end
end)

RegisterNetEvent('rocambole:parti', function(src)
    plier(src)
    for k in pairs(memo) do if k:match('^' .. src .. ':') then memo[k] = nil end end
end)
