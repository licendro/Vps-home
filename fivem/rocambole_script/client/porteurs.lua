-- Affiche la bonne arme dans les mains de chaque joueur visible. L'arme portée est un état
-- réseau posé par le serveur (Player.state.rw) : un joueur qui arrive la voit tout de suite.
-- Chaque client crée ses propres objets, donc rien n'encombre le réseau.
RW.ajustements = {}     -- réglages de position faits en jeu (/rwajuste), partagés par le serveur

local POSES = {
    arme = { 28422, vector3(0.0, 0.0, 0.0), vector3(0.0, 0.0, 0.0) },   -- main droite
    main = { 28422, vector3(0.0, 0.0, 0.0), vector3(0.0, 0.0, 0.0) },
    dos = { 24818, vector3(0.0, 0.0, 0.0), vector3(90.0, 0.0, 90.0) },  -- colonne vertébrale
}

-- Écart entre l'origine du modèle et sa poignée (os gun_gripr) : avant, haut, en mètres
local PRISES = {
    [2] = { -0, 0.03 }, [3] = { -0, 0.03 }, [5] = { 0.09, -0 }, [6] = { 0.03, 0.04 }, [7] = { -0.02, 0.04 }, [8] = { 0.01, 0.035 },
    [9] = { 0.02, 0.04 }, [21] = { 0.06, 0.02 }, [22] = { 0.05, 0.035 }, [23] = { 0.02, 0.035 }, [24] = { 0.03, 0.03 }, [25] = { 0.06, 0.03 },
    [28] = { 0.08, 0.03 }, [29] = { 0.06, -0 }, [30] = { 0.05, 0.03 }, [31] = { 0.07, 0.04 }, [32] = { -0.01, 0.015 }, [33] = { 0.07, 0.02 },
    [34] = { 0.06, 0.03 }, [35] = { 0.06, 0.02 }, [36] = { 0.06, 0.02 }, [37] = { 0.06, 0.04 }, [38] = { 0.1, 0.02 }, [42] = { 0.05, -0 },
    [43] = { -0, 0.02 }, [44] = { 0.1, -0 }, [45] = { 0.055, 0.03 }, [46] = { 0.04, 0.03 }, [47] = { 0.09, 0.01 }, [48] = { 0.12, 0.02 },
    [49] = { 0.055, 0.03 }, [50] = { 0.045, 0.02 },
}

-- Secours (/rwaffichage) : montrer l'arme GTA elle-même au lieu du modèle animé
RW.natif = GetResourceKvpInt('rw_natif') == 1

local function attacher(po)
    local a, ped = po.arme, po.ped
    local pose = POSES[a.tenue]
    -- accroché à la main, jamais à l'arme GTA : elle est cachée, et ce qu'elle porte le serait aussi
    local os = GetPedBoneIndex(ped, pose[1])
    local prise = a.tenue ~= 'dos' and PRISES[a.id] or { 0.0, 0.0 }
    local j = RW.ajustements[tostring(a.id)] or { 0, 0, 0, 0, 0, 0 }
    for i, e in ipairs(po.props) do
        -- la seconde arme (bras gauche) reste parallèle à la première, 45 cm sur sa gauche
        local dy = i == 2 and 0.45 or 0.0
        FreezeEntityPosition(e, false)
        AttachEntityToEntity(e, ped, os,
            pose[2].x + prise[1] + j[1], pose[2].y + j[2] + dy, pose[2].z + prise[2] + j[3],
            pose[3].x + j[4], pose[3].y + j[5], pose[3].z + j[6],
            false, false, po.bouclier == true, false, 2, true)
    end
end

function RW.reattacher() for _, po in pairs(RW.porteurs) do attacher(po) end end

local function retirer(sid)
    local po = RW.porteurs[sid]
    if not po then return end
    RW.porteurs[sid] = nil
    for _, e in ipairs(po.props) do RW.suppr(e) end
end

local function equiper(sid, ped, id, alt, cle)
    local a = Armes[id]
    local po = { sid = sid, ped = ped, arme = a, props = {}, modeles = {}, cle = cle, alt = alt }
    RW.porteurs[sid] = po
    local liste = { a.modele, a.gauche }
    if alt and a.modele2 ~= nil then liste = { a.modele2 or nil } end
    po.bouclier = id == 43 and alt
    if RW.natif then liste = {} end
    for _, m in ipairs(liste) do
        local e = RW.prop(m, GetEntityCoords(ped), po.bouclier)
        if RW.porteurs[sid] ~= po then RW.suppr(e) return end   -- changé pendant le chargement
        if e ~= 0 then po.props[#po.props + 1] = e po.modeles[#po.modeles + 1] = m end
    end
    attacher(po)
end

function RW.actualiserPorteurs()
    local vus = {}
    for _, pl in ipairs(GetActivePlayers()) do
        local sid = GetPlayerServerId(pl)
        local ped = GetPlayerPed(pl)
        local st = Player(sid).state
        local id, alt = st.rw, st.rwm == true
        if id and Armes[id] and ped ~= 0 and DoesEntityExist(ped) and not IsPedInAnyVehicle(ped, false) and not IsEntityDead(ped) then
            vus[sid] = true
            local cle = id .. ':' .. tostring(alt) .. ':' .. ped .. (RW.natif and ':n' or '')
            local po = RW.porteurs[sid]
            if not po or po.cle ~= cle then
                retirer(sid)
                equiper(sid, ped, id, alt, cle)
            else
                if po.props[1] and DoesEntityExist(po.props[1]) then
                    if not IsEntityAttached(po.props[1]) then attacher(po) end
                elseif po.props[1] then retirer(sid) end        -- supprimé par un autre script : on le refait
            end
        end
    end
    for sid in pairs(RW.porteurs) do if not vus[sid] then retirer(sid) end end
end

CreateThread(function()
    while true do
        RW.actualiserPorteurs()
        Wait(200)
    end
end)

CreateThread(function()     -- l'arme GTA est cachée seulement quand le modèle animé est bien là
    while true do
        if next(RW.porteurs) then
            for _, po in pairs(RW.porteurs) do
                if DoesEntityExist(po.ped) then
                    local w = GetCurrentPedWeaponEntityIndex(po.ped)
                    local p = po.props[1]
                    local cacher = (p and DoesEntityExist(p) and IsEntityAttached(p)) or (po.alt and po.arme.modele2 == false) or false
                    if w ~= 0 and (cacher or po.cachee) then SetEntityVisible(w, not cacher, false) end
                    po.cachee = cacher
                end
            end
            Wait(0)
        else
            Wait(300)
        end
    end
end)

RegisterNetEvent('rocambole:ajustements', function(t)
    RW.ajustements = t or {}
    RW.reattacher()
end)

RegisterNetEvent('rocambole:pare', function(sid)    -- une balle s'écrase sur le parapluie
    local po = RW.porteurs[sid]
    if not po or not po.props[1] then return end
    local p = GetEntityCoords(po.props[1])
    RW.fx('etincelles', p, 0.6)
    RW.son('ricochet', p, 60.0)
    RW.animer(po.props[1], po.modeles[1], 'impact', false)
end)
