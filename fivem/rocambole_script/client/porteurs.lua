-- Affiche la bonne arme dans les mains de chaque joueur visible. L'arme portée est un état
-- réseau posé par le serveur (Player.state.rw) : un joueur qui arrive la voit tout de suite.
-- Chaque client crée ses propres objets, donc rien n'encombre le réseau.
RW.ajustements = {}     -- réglages de position faits en jeu (/rwajuste), partagés par le serveur

local POSES = {
    arme = { 28422, vector3(0.0, 0.0, 0.0), vector3(0.0, 0.0, 0.0) },   -- main droite (si l'arme de base n'existe pas encore)
    main = { 28422, vector3(0.0, 0.0, 0.0), vector3(0.0, 0.0, 0.0) },
    dos = { 24818, vector3(0.0, 0.0, 0.0), vector3(90.0, 0.0, 90.0) },  -- colonne vertébrale
}

local function attacher(po)
    local a, ped = po.arme, po.ped
    local pose = POSES[a.tenue]
    local parent, os = ped, GetPedBoneIndex(ped, pose[1])
    if a.tenue == 'arme' then
        local w = GetCurrentPedWeaponEntityIndex(ped)
        if w ~= 0 and DoesEntityExist(w) then parent, os = w, 0 end
    end
    po.parent = parent
    local j = RW.ajustements[tostring(a.id)] or { 0, 0, 0, 0, 0, 0 }
    for i, e in ipairs(po.props) do
        -- la seconde arme (bras gauche) reste parallèle à la première, 45 cm sur sa gauche
        local dy = i == 2 and 0.45 or 0.0
        AttachEntityToEntity(e, parent, os,
            pose[2].x + j[1], pose[2].y + j[2] + dy, pose[2].z + j[3],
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
            local cle = id .. ':' .. tostring(alt) .. ':' .. ped
            local po = RW.porteurs[sid]
            if not po or po.cle ~= cle then
                retirer(sid)
                equiper(sid, ped, id, alt, cle)
            else
                local w = po.arme.tenue == 'arme' and GetCurrentPedWeaponEntityIndex(ped) or 0
                local voulu = (w ~= 0 and DoesEntityExist(w)) and w or ped
                if voulu ~= po.parent or (po.props[1] and not IsEntityAttached(po.props[1])) then attacher(po) end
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

CreateThread(function()     -- l'arme de base reste invisible : elle ne sert qu'à la posture
    while true do
        if next(RW.porteurs) then
            for _, po in pairs(RW.porteurs) do
                if DoesEntityExist(po.ped) then
                    local w = GetCurrentPedWeaponEntityIndex(po.ped)
                    if w ~= 0 then SetEntityVisible(w, false, false) end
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
