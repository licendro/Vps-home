-- Le joueur local : équipement, visée, tir, jauges, rechargement, menu.
local moi = GetPlayerServerId(PlayerId())
local etat = { id = nil, mun = {}, jauge = 0.0, prochain = 0, recharge = 0, bloque = 0, charge = nil, special = false, vu = 0 }
local donneeParNous = {}    -- armes de base ajoutées par le script : seules celles-là sont reprises
local menuOuvert = false

-- ox_inventory : l'arme en main, les munitions et l'usure sont les siennes ; le script ne fait que tirer
local oxArme                -- arme tenue selon ox_inventory
function RW.ox() return Config.Ox and GetResourceState('ox_inventory') == 'started' end
local parNom = {}
for id, a in pairs(Armes) do parNom[a.arme] = id end

local function avertir(txt)
    SendNUIMessage({ a = 'message', txt = txt })
end

-- Munitions restantes de l'arme en main
local function restant(a)
    if RW.ox() then return GetAmmoInPedWeapon(PlayerPedId(), GetHashKey(a.arme)) end
    return etat.mun[a.id] or a.mun
end

local function hud(force)
    local a = etat.id and Armes[etat.id]
    if not a then SendNUIMessage({ a = 'hud', off = true }) return end
    local t = GetGameTimer()
    if not force and t - etat.vu < 80 then return end
    etat.vu = t
    local alt = LocalPlayer.state.rwm == true
    SendNUIMessage({ a = 'hud', id = a.id, nom = a.nom, cat = a.cat, aide = a.aide, special = a.special, img = a.modele,
        mun = a.mun and restant(a) or nil, max = a.mun, infini = Config.MunitionsInfinies,
        jauge = a.jauge, valeur = etat.jauge, bloque = t < etat.bloque,
        charge = etat.charge and math.min(1.0, (t - etat.charge) / a.charge) or 0,
        recharge = etat.recharge > t and 1.0 - (etat.recharge - t) / a.recharge or 0,
        alt = alt, touches = Config.Touches })
end

-- Équipement ------------------------------------------------------------------------------------
local function baseVoulue(a)
    local h = GetHashKey(a.arme)
    if IsWeaponValid(h) then return h end
    if not etat.signale then
        etat.signale = true
        print('[rocambole_script] ' .. a.arme .. ' inconnue du jeu : rocambole_armes est-il démarré ? Redémarre aussi ton client.')
    end
    return GetHashKey(a.base)
end

local UNARMED = GetHashKey('WEAPON_UNARMED')

local function retirerBases(sauf)
    local ped = PlayerPedId()
    for h in pairs(donneeParNous) do
        if h ~= sauf then
            SetPedInfiniteAmmoClip(ped, false)
            RemoveWeaponFromPed(ped, h)
            donneeParNous[h] = nil
        end
    end
end

local function prendreBase(a)
    local ped, h = PlayerPedId(), baseVoulue(a)
    retirerBases(h)
    if h ~= UNARMED then
        if not HasPedGotWeapon(ped, h, false) then
            GiveWeaponToPed(ped, h, 5, false, true)
            donneeParNous[h] = true
        end
    end
    SetCurrentPedWeapon(ped, h, true)
end

-- Journal côté serveur (Config.Journal) : ce que le jeu affiche vraiment
local function constat()
    local a, po, ped = etat.id and Armes[etat.id], RW.porteurs[moi], PlayerPedId()
    if not a then return end
    local w, h = GetCurrentPedWeaponEntityIndex(ped), GetHashKey(a.arme)
    local p = po and po.props[1] or 0
    local la = p ~= 0 and DoesEntityExist(p)
    TriggerServerEvent('rocambole:journal', ('%s ox=%s natif=%s arme_valide=%s en_main=%s objet_arme=%s arme_visible=%s modele_connu=%s modele_charge=%s porteur=%s prop=%s attache=%s visible=%s alpha=%s ecran=%s distance=%s mun=%s'):format(
        a.arme, tostring(RW.ox()), tostring(RW.natif), tostring(IsWeaponValid(h)), tostring(GetSelectedPedWeapon(ped) == h), w, w ~= 0 and tostring(IsEntityVisible(w)) or '-',
        tostring(IsModelInCdimage(GetHashKey(a.modele))), tostring(HasModelLoaded(GetHashKey(a.modele))), tostring(po ~= nil), tostring(la),
        la and tostring(IsEntityAttached(p)) or '-', la and tostring(IsEntityVisible(p)) or '-', la and GetEntityAlpha(p) or '-', la and tostring(IsEntityOnScreen(p)) or '-',
        la and ('%.2f'):format(#(GetEntityCoords(p) - GetEntityCoords(ped))) or '-', a.mun and restant(a) or '-'))
end

local function changer(id)
    etat.id, etat.charge, etat.recharge, etat.bloque, etat.special = id, nil, 0, 0, false
    etat.jauge = 0.0
    etat.equipeA = GetGameTimer()
    RW.arme = id
    if id then
        if Config.Journal then SetTimeout(2500, constat) end
        local a = Armes[id]
        etat.prochain = GetGameTimer() + 500
        etat.vuMun = a.mun and restant(a)
        if not RW.ox() then prendreBase(a) end
    elseif not RW.ox() then
        retirerBases(nil)
        SetCurrentPedWeapon(PlayerPedId(), UNARMED, true)
    end
    RW.actualiserPorteurs()
    hud(true)
end

-- Visée --------------------------------------------------------------------------------------------
local ASSISTE = { [9] = 3.0, [29] = 6.0, [34] = 8.0, [42] = 14.0, [45] = 3.0, [48] = 6.0, [50] = 4.0 }  -- degrés

local function viser(a)
    local ped = PlayerPedId()
    local o, d = GetGameplayCamCoord(), RW.directionCamera()
    local loin = math.max(60.0, a.portee)
    local _, p, _, ent = RW.rayon(o, o + d * loin, ped)
    if ent ~= 0 and not (IsEntityAPed(ent) or IsEntityAVehicle(ent)) then ent = 0 end
    local angle = ASSISTE[a.id]
    if angle and ent == 0 then
        local mieux = math.cos(math.rad(angle))
        local max = a.allonge or a.portee
        local function essai(e)
            if e == ped or IsEntityDead(e) then return end
            local q = GetEntityCoords(e)
            local v = q - o
            if #(q - GetEntityCoords(ped)) > max then return end
            local u = RW.unite(v)
            local k = u.x * d.x + u.y * d.y + u.z * d.z
            if k > mieux and HasEntityClearLosToEntity(ped, e, 17) then mieux, ent, p = k, e, q end
        end
        for _, e in ipairs(GetGamePool('CPed')) do if not IsPedInAnyVehicle(e, false) then essai(e) end end
        for _, e in ipairs(GetGamePool('CVehicle')) do essai(e) end
    end
    return p, ent, d
end

local function depart(a, p, dCam)
    local ped = PlayerPedId()
    local po = RW.porteurs[moi]
    local prop = po and po.props[1] or GetCurrentPedWeaponEntityIndex(ped)
    local o = a.tenue ~= 'dos' and RW.os(prop, 'gun_muzzle', 0.8) or nil
    if not o or #(o - GetEntityCoords(ped)) > 3.5 then o = GetPedBoneCoords(ped, 57005, 0.0, 0.0, 0.0) end
    local d = p - o
    if #d < 1.5 or a.melee then d = dCam else d = RW.unite(d) end
    return o, d
end

local function tirer(a, mode)
    local p, ent, dCam = viser(a)
    local o, d = depart(a, p, dCam)
    if a.id == 42 and ent ~= 0 and #(GetEntityCoords(ent) - GetEntityCoords(PlayerPedId())) > a.allonge then ent = 0 end
    if a.id == 45 and ent == 0 then
        local touche = RW.rayon(GetGameplayCamCoord(), GetGameplayCamCoord() + dCam * a.portee, PlayerPedId())
        if not touche then mode = 'rate' end
    end
    RW.tirer(a.id, mode, o, d, p, ent)
end

local COUPS = {
    [26] = { 'melee@large_wpn@streamed_core', 'ground_attack_0', 1100 },
    [39] = { 'melee@unarmed@streamed_core', 'heavy_punch_a', 800 },
    [40] = { 'melee@large_wpn@streamed_core', 'short_90_attack', 700 },
    [41] = { 'melee@large_wpn@streamed_core', 'long_0_attack', 1000 },
    [42] = { 'melee@small_wpn@streamed_core', 'small_melee_wpn_long_range_0', 900 },
}

-- Munitions ------------------------------------------------------------------------------------------
local function recharger(a)
    if not a.mun or etat.recharge > GetGameTimer() or restant(a) >= a.mun then return end
    if RW.ox() then         -- ox_inventory prend les munitions dans le sac et recharge lui-même
        local t = GetGameTimer()
        if t - (etat.demande or -5000) < 1500 then return end
        etat.demande = t
        local ox = exports.ox_inventory
        local case = ox:GetSlotIdWithItem(a.munition, nil, false)
        if case then ox:useSlot(case) else avertir('Il te faut : ' .. Munitions[a.munition].nom) end
        return
    end
    etat.recharge = GetGameTimer() + a.recharge
    etat.charge = nil
    RW.son('recharge', nil)
    if a.base ~= 'WEAPON_UNARMED' and not a.melee and a.tenue ~= 'dos' then TaskReloadWeapon(PlayerPedId(), true) end
    local id = a.id
    SetTimeout(a.recharge, function()
        etat.mun[id] = a.mun
        if etat.id == id then etat.recharge = 0 hud(true) end
    end)
end

local function consommer(a, n)
    if not a.mun or Config.MunitionsInfinies then return end
    if RW.ox() then
        etat.vuMun = math.max(0, restant(a) - (n or 1))
        SetPedAmmo(PlayerPedId(), GetHashKey(a.arme), etat.vuMun)      -- le serveur, lui, décompte sur l'objet
        return
    end
    etat.mun[a.id] = math.max(0, (etat.mun[a.id] or a.mun) - (n or 1))
end

local function possible(a)
    local t = GetGameTimer()
    if t < etat.prochain or t < etat.bloque or t < etat.recharge then return false end
    if RW.enZoneSure(GetEntityCoords(PlayerPedId())) then
        if t - (etat.averti or 0) > 3000 then etat.averti = t avertir('Zone sans armes') end
        return false
    end
    if RW.ox() then
        if not oxArme or parNom[oxArme.name] ~= a.id or IsPedReloading(PlayerPedId()) then return false end
        if (oxArme.metadata and oxArme.metadata.durability or 100) <= 0 then
            if t - (etat.averti or 0) > 3000 then etat.averti = t avertir('Cette arme est cassée') end
            return false
        end
    end
    if a.mun and not Config.MunitionsInfinies and restant(a) <= 0 then recharger(a) return false end
    return true
end

local function feu(a)
    local t = GetGameTimer()
    if a.jauge == 'pression' then
        if etat.jauge < 6 then
            if t - (etat.averti or 0) > 2500 then etat.averti = t avertir('Plus de pression : maintiens ' .. Config.Touches.special .. ' pour tourner la manivelle') end
            etat.prochain = t + 200
            return
        end
        etat.jauge = etat.jauge - 1.6
        etat.prochain = t + math.floor(a.cadence * (1.9 - 0.9 * etat.jauge / 100))
    else
        etat.prochain = t + a.cadence
    end
    if a.jauge == 'chaleur' then
        etat.jauge = etat.jauge + 2.0
        etat.froid = t + 350
        if etat.jauge >= 100 then
            etat.jauge, etat.bloque = 100.0, t + 3500
            avertir('Surchauffe !')
            local p = RW.os(RW.porteurs[moi] and RW.porteurs[moi].props[1] or 0, 'gun_barrels', 0.4)
            if p then RW.fx('vapeur', p, 1.5) RW.son('vapeur', p, 50.0) end
        end
    end
    local c = COUPS[a.id]
    if c and t >= (etat.animA or 0) then
        etat.animA = t + c[3] - 60
        local rapide = c
        CreateThread(function() RW.animPed(PlayerPedId(), rapide[1], rapide[2], rapide[3], 48) end)
    end
    consommer(a)
    tirer(a, nil)
end

-- Touche spéciale ---------------------------------------------------------------------------------------
local function special(a)
    if a.id == 5 and possible(a) then
        local n = math.max(1, math.min(8, Config.MunitionsInfinies and 8 or restant(a)))
        etat.prochain = GetGameTimer() + 1500
        consommer(a, n)
        tirer(a, 'salve' .. n)
    elseif a.id == 45 and possible(a) then
        etat.prochain = GetGameTimer() + a.cadence
        tirer(a, 'soi')
    elseif a.id == 43 then
        TriggerServerEvent('rocambole:mode', LocalPlayer.state.rwm ~= true)
        RW.son('parapluie', nil)
    elseif a.id == 10 then
        local t = RW.tourelles[moi]
        local _, ent = viser({ id = 34, portee = 60.0 })
        if t and ent ~= 0 and IsEntityAPed(ent) then t.cible = ent avertir('Cible désignée') end
    end
end

-- Boucle principale ---------------------------------------------------------------------------------------
local BLOQUES = { 24, 257, 140, 141, 142, 263, 264, 37, 12, 13, 14, 15, 16, 17, 45, 157, 158, 159, 160, 161, 162, 163, 164, 165, 261, 262 }

local function trajectoire(a)
    local p, _, d = viser(a)
    local o = depart(a, p, d)
    local pos, v = o, RW.cloche(o, p)
    for _ = 1, 90 do
        local suiv = pos + v * 0.09
        v = v - vector3(0.0, 0.0, RW.G_MORTIER * 0.09)
        DrawLine(pos.x, pos.y, pos.z, suiv.x, suiv.y, suiv.z, 255, 200, 60, 200)
        local touche, fin = RW.rayon(pos, suiv, PlayerPedId())
        pos = suiv
        if touche then
            DrawMarker(25, fin.x, fin.y, fin.z + 0.05, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 6.0, 6.0, 1.0, 255, 120, 30, 180, false, false, 2, false, nil, nil, false)
            break
        end
    end
end

local function image(a, dt)
    local ped, t = PlayerPedId(), GetGameTimer()
    DisablePlayerFiring(PlayerId(), true)
    for _, c in ipairs(BLOQUES) do DisableControlAction(0, c, true) end

    -- un autre script (inventaire…) a imposé une arme : on lui laisse la main
    if RW.ox() then etat.ecart = nil
    elseif GetSelectedPedWeapon(ped) & 0xFFFFFFFF ~= baseVoulue(a) & 0xFFFFFFFF then
        etat.ecart = etat.ecart or t
        if t - etat.ecart > 1500 then
            etat.ecart = nil
            if t - etat.equipeA < 6000 then prendreBase(a) else TriggerServerEvent('rocambole:ranger') end
        end
    else etat.ecart = nil end

    if RW.ox() and a.mun then       -- munitions ajoutées par ox_inventory : temps de rechargement de l'arme
        local n = restant(a)
        if n > (etat.vuMun or n) then
            etat.recharge, etat.charge = t + a.recharge, nil
            RW.son('recharge', nil)
        end
        etat.vuMun = n
    end

    -- jauges
    if a.jauge == 'chaleur' then
        if t > (etat.froid or 0) then etat.jauge = math.max(0.0, etat.jauge - (t < etat.bloque and 28 or 22) * dt) end
    elseif a.jauge == 'pression' then
        if etat.special then
            etat.jauge = etat.jauge + 38 * dt
            if t - (etat.manivelle or 0) > 300 then etat.manivelle = t RW.son('manivelle', nil, nil, 0.8 + etat.jauge / 150) end
            if etat.jauge >= 100 then etat.jauge = 62.0 tirer(a, 'soupape') avertir('Soupape !') end
        else etat.jauge = math.max(0.0, etat.jauge - 1.2 * dt) end
    end

    local actif = not menuOuvert and not IsPedInAnyVehicle(ped, false) and not IsEntityDead(ped) and not IsPedRagdoll(ped) and not IsPauseMenuActive()
        and not RW.traction and not IsNuiFocused()       -- inventaire ou menu ouvert
    local alt = LocalPlayer.state.rwm == true
    local appui = IsDisabledControlPressed(0, 24)
    local neuf = IsDisabledControlJustPressed(0, 24)

    if a.id == 43 and alt then      -- bouclier ouvert : on avance de face, sans courir
        SetPlayerForcedAim(PlayerId(), true)
        DisableControlAction(0, 21, true)
        DisableControlAction(0, 22, true)
        if actif and neuf then avertir('Ferme le parapluie pour tirer') end
        etat.vise = true
        hud()
        return
    end

    if a.id == 10 and alt then      -- tourelle posée
        if actif and neuf then tirer(a, 'rappel') etat.prochain = t + 1500 end
        hud()
        return
    end

    if a.id == 7 and actif and IsControlPressed(0, 25) then trajectoire(a) end

    -- tir à la hanche : le personnage se tourne tout seul vers la visée
    local arme = a.tenue ~= 'main' and not a.melee and a.id ~= 10
    if arme and actif and (appui or etat.charge or t < etat.prochain) then
        SetPlayerForcedAim(PlayerId(), true)
        etat.vise = true
    elseif etat.vise then
        SetPlayerForcedAim(PlayerId(), false)
        etat.vise = false
    end

    if etat.charge then
        if a.mode == 'charge' and (not appui or not actif) then
            etat.charge, etat.prochain = nil, t + 400
            local po = RW.porteurs[moi]
            if po then po.annule = true end
        elseif t - etat.charge >= a.charge then
            etat.charge = nil
            if actif then feu(a) end
        end
    elseif actif then
        if a.id == 10 then
            if neuf and possible(a) then
                local p = GetEntityCoords(ped)
                local d = RW.directionCamera()
                local s = RW.sol(p + RW.unite(vector3(d.x, d.y, 0.0)) * 1.6)
                if #(s - p) < 3.5 then
                    etat.prochain = t + 1500
                    TriggerServerEvent('rocambole:mode', true)
                    RW.tirer(10, 'pose', s, d, s, 0)
                else avertir('Pas de place ici') end
            end
        elseif a.mode == 'auto' then
            if appui and possible(a) then feu(a) end
        elseif a.mode == 'semi' then
            if neuf and possible(a) then feu(a) end
        elseif neuf and possible(a) then        -- charge et mèche
            etat.charge = t
            local po = RW.porteurs[moi]
            if po then po.annule = false end
            tirer(a, a.mode)
        end
    end
    hud()
end

CreateThread(function()
    local avant = GetGameTimer()
    while true do
        local voulu = LocalPlayer.state.rw
        local alt = LocalPlayer.state.rwm == true
        if voulu ~= etat.id then
            etat.alt = alt
            changer(voulu)
        elseif etat.id and alt ~= etat.alt then
            etat.alt = alt
            if not RW.ox() then prendreBase(Armes[etat.id]) end
            etat.equipeA = GetGameTimer()
            RW.actualiserPorteurs()
        end
        local t = GetGameTimer()
        if etat.id then
            local ok, e = pcall(image, Armes[etat.id], math.min(0.1, (t - avant) / 1000))
            if not ok then print('[rocambole] ' .. tostring(e)) end
        elseif etat.vise then
            SetPlayerForcedAim(PlayerId(), false)
            etat.vise = false
        end
        -- après un grappin : pas de dégâts de chute pendant 4 s
        local proteger = RW.sansChute and t < RW.sansChute or false
        if proteger ~= (etat.protege or false) then
            etat.protege = proteger
            SetEntityProofs(PlayerPedId(), false, false, false, proteger, false, false, false, false)
        end
        avant = t
        Wait(etat.id and 0 or 150)
    end
end)

CreateThread(function()     -- mort : l'arme retourne dans son étui
    while true do
        Wait(1000)
        if etat.id and not RW.ox() and IsEntityDead(PlayerPedId()) then TriggerServerEvent('rocambole:ranger') end
        if RW.ox() then RW.verifierOx() end
    end
end)

-- ox_inventory annonce l'arme prise ou rangée ; le serveur vérifie auprès d'ox_inventory
local function suivreOx(w)
    local avant = oxArme and parNom[oxArme.name]
    oxArme = w
    local id = w and parNom[w.name]
    if id ~= avant then TriggerServerEvent('rocambole:ox') end
end
-- filet de sécurité : si une annonce s'est perdue, on se recale sur l'inventaire
function RW.verifierOx()
    local ok, w = pcall(function() return exports.ox_inventory:getCurrentWeapon() end)
    if not ok then return end
    oxArme = w
    if (w and parNom[w.name]) ~= etat.id then TriggerServerEvent('rocambole:ox') end
end

-- Arme prise au menu : l'objet vient d'arriver dans l'inventaire, on le sort
RegisterNetEvent('rocambole:sortir', function(nom, case)
    local inv = exports.ox_inventory
    local fin = GetGameTimer() + 3000
    while not inv:GetSlotIdWithItem(nom, nil, false) and GetGameTimer() < fin do Wait(100) end
    Wait(200)
    local w = inv:getCurrentWeapon()
    if w and w.name == nom then return end      -- déjà en main : useSlot la rangerait
    case = case or inv:GetSlotIdWithItem(nom, nil, false)
    if case then inv:useSlot(case) end
end)

AddEventHandler('ox_inventory:currentWeapon', function(w) if Config.Ox then suivreOx(w) end end)

CreateThread(function()
    for _, a in pairs(Armes) do AddTextEntry('WT_' .. a.arme:sub(8), a.nom) end
    if RW.ox() then
        local ok, w = pcall(function() return exports.ox_inventory:getCurrentWeapon() end)
        if ok and w then suivreOx(w) end
    end
end)

-- Touches --------------------------------------------------------------------------------------------------------
RegisterCommand('+rwspecial', function()
    if etat.id and not menuOuvert then
        etat.special = true
        local ok, e = pcall(special, Armes[etat.id])
        if not ok then print('[rocambole] ' .. tostring(e)) end
    end
end, false)
RegisterCommand('-rwspecial', function() etat.special = false end, false)
RegisterCommand('rwrecharger', function() if etat.id and not RW.ox() then recharger(Armes[etat.id]) end end, false)
RegisterCommand('rwranger', function()
    if not etat.id then return end
    if RW.ox() then TriggerEvent('ox_inventory:disarm') else TriggerServerEvent('rocambole:ranger') end
end, false)
RegisterCommand('rwaffichage', function()
    RW.natif = not RW.natif
    SetResourceKvpInt('rw_natif', RW.natif and 1 or 0)
    RW.actualiserPorteurs()
    if Config.Journal then SetTimeout(1500, constat) end
    avertir(RW.natif and 'Affichage : arme GTA simple' or 'Affichage : modèle animé')
end, false)
RegisterCommand('rwmenu', function() TriggerServerEvent('rocambole:menu') end, false)
RegisterKeyMapping('+rwspecial', 'Rocambole : action spéciale', 'keyboard', Config.Touches.special)
RegisterKeyMapping('rwrecharger', 'Rocambole : recharger', 'keyboard', Config.Touches.recharger)
RegisterKeyMapping('rwranger', 'Rocambole : ranger l\'arme', 'keyboard', Config.Touches.ranger)
RegisterKeyMapping('rwmenu', 'Rocambole : ouvrir le menu', 'keyboard', Config.Touches.menu)

-- Menu ----------------------------------------------------------------------------------------------------------------
local function catalogue(permis)
    local l = {}
    for id, a in pairs(Armes) do
        if permis == true or (permis and permis[tostring(id)]) then
            l[#l + 1] = { id = id, nom = a.nom, cat = a.cat, aide = a.aide, img = a.modele, special = a.special }
        end
    end
    table.sort(l, function(x, y) return x.id < y.id end)
    return l
end

RegisterNetEvent('rocambole:menu', function(permis)
    menuOuvert = true
    SetNuiFocus(true, true)
    SendNUIMessage({ a = 'menu', armes = catalogue(permis), actuelle = etat.id })
end)

RegisterNetEvent('rocambole:avis', avertir)

local function fermer()
    menuOuvert = false
    SetNuiFocus(false, false)
end

RegisterNUICallback('fermer', function(_, cb) fermer() cb('ok') end)
RegisterNUICallback('prendre', function(d, cb)
    fermer()
    TriggerServerEvent('rocambole:prendre', tonumber(d.id))
    cb('ok')
end)

-- Réglage de la position d'une arme en main (admin) --------------------------------------------------------------------
RegisterNetEvent('rocambole:ajuster', function()
    if not etat.id then avertir('Prends d\'abord une arme') return end
    menuOuvert = true
    SetNuiFocus(true, true)
    SendNUIMessage({ a = 'ajuster', nom = Armes[etat.id].nom, v = RW.ajustements[tostring(etat.id)] or { 0, 0, 0, 0, 0, 0 } })
end)

local function lireAjustement(d)
    local v = {}
    for i = 1, 6 do v[i] = (tonumber(d.v and d.v[i]) or 0) + 0.0 end
    return v
end
RegisterNUICallback('ajuster', function(d, cb)
    if etat.id then
        RW.ajustements[tostring(etat.id)] = lireAjustement(d)
        RW.reattacher()
    end
    cb('ok')
end)
RegisterNUICallback('enregistrer', function(d, cb)
    fermer()
    if etat.id then TriggerServerEvent('rocambole:ajustement', etat.id, lireAjustement(d)) end
    cb('ok')
end)

CreateThread(function()     -- particules chargées d'avance : pas d'à-coup au premier tir
    for _, f in pairs(RW.FX) do RequestNamedPtfxAsset(f[1]) end
    TriggerServerEvent('rocambole:pret')
    if Config.Journal then
        Wait(5000)
        local v, m, n, faux = 0, 0, 0, {}
        for _, a in pairs(Armes) do
            n = n + 1
            local x, y = IsWeaponValid(GetHashKey(a.arme)), IsModelInCdimage(GetHashKey(a.modele))
            if x then v = v + 1 end
            if y then m = m + 1 end
            if not (x and y) and #faux < 5 then faux[#faux + 1] = a.arme end
        end
        TriggerServerEvent('rocambole:journal', ('connexion : %d/%d armes et %d/%d modèles connus du jeu, ox=%s %s'):format(v, n, m, n, tostring(RW.ox()), table.concat(faux, ' ')))
    end
end)

AddEventHandler('onResourceStop', function(r)
    if r ~= GetCurrentResourceName() then return end
    if etat.id then
        SetPlayerForcedAim(PlayerId(), false)
        retirerBases(nil)
    end
    if menuOuvert then SetNuiFocus(false, false) end
end)
