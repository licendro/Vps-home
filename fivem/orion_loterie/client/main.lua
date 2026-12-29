-- Interactions : pupitre, sortie de la chaîne, lecteur, tickets en main, pose des machines.
local RES = GetCurrentResourceName()
local ouvert, slotTicket = nil, nil

Touche.titre = 'Loterie'
Touche.bloque = function() return ouvert ~= nil or Machines.fantome ~= nil end

local function dire(texte, genre) lib.notify({ title = 'Loterie', description = texte, type = genre or 'inform' }) end
local function demander(nom, ...)
    local ok, r = pcall(lib.callback.await, 'orion_loterie:' .. nom, false, ...)
    return ok and type(r) == 'table' and r or { erreur = 'Pas de réponse du serveur.' }
end
local function estAgent()
    local x = ESX.GetPlayerData()
    local j = x and x.job
    return x and Config.Admins[x.group or ''] or j and j.name == Config.Agents.job and (Config.Agents.grades == nil or Config.Agents.grades[j.grade_name]) or false
end

---------------------------------------------------------------------------- Fenêtre
local function ouvrir(vue, d)
    if IsEntityDead(PlayerPedId()) then return end
    ouvert = vue
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'ouvrir', vue = vue, d = d })
end
local function fermer()
    if not ouvert then return end
    ouvert, slotTicket = nil, nil
    SetNuiFocus(false, false)
    SendNUIMessage({ action = 'fermer' })
    ClearPedSecondaryTask(PlayerPedId())
end
RegisterNUICallback('fermer', function(_, cb) fermer() cb(1) end)
CreateThread(function()
    while true do
        if ouvert and IsEntityDead(PlayerPedId()) then fermer() end
        Wait(500)
    end
end)

local function geste(dict, anim, duree, drapeau)
    RequestAnimDict(dict)
    local t = GetGameTimer() + 2000
    while not HasAnimDictLoaded(dict) and GetGameTimer() < t do Wait(10) end
    if HasAnimDictLoaded(dict) then TaskPlayAnim(PlayerPedId(), dict, anim, 4.0, 4.0, duree or -1, drapeau or 49, 0, false, false, false) RemoveAnimDict(dict) end
end

---------------------------------------------------------------------------- Pupitre ; tirage = depuis la sphère, seulement les lots et les tirages
local function pupitre(tirage)
    local r = demander('lots')
    if r.erreur then return dire(r.erreur, 'error') end
    r.jeux, r.limites, r.defaut, r.duree = Config.Jeux, Config.Limites, Config.Defaut, Config.DureeRouleau
    r.tirage = tirage == true
    ouvrir('pupitre', r)
end
for _, n in ipairs({ 'lots', 'imprimer', 'bloquer', 'tirage' }) do
    RegisterNUICallback(n, function(d, cb)
        if ouvert ~= 'pupitre' then return cb({ erreur = 'Action impossible.' }) end
        if n == 'bloquer' then cb(demander(n, d.id, d.oui)) elseif n == 'tirage' then cb(demander(n, d.id)) else cb(demander(n, d)) end
    end)
end

---------------------------------------------------------------------------- Sortie de la chaîne
local function prendre()
    geste('anim@heists@load_box', 'lift_box', 1200, 48)
    Wait(1200)
    local r = demander('prendre')
    dire(r.erreur or ('%d carnet(s) récupéré(s).'):format(r.pris), r.erreur and 'error' or 'success')
end

---------------------------------------------------------------------------- Comptoir de vente
local function garnir()
    geste('anim@heists@load_box', 'lift_box', 1200, 48)
    Wait(1200)
    local r = demander('garnir')
    dire(r.erreur or ('%d carnet(s) mis en vente.'):format(r.mis), r.erreur and 'error' or 'success')
end
local function comptoir()
    local r = demander('rayon')
    if r.erreur then return dire(r.erreur, 'error') end
    if #r.rayon == 0 then return dire('Aucun ticket en vente pour le moment.') end
    ouvrir('comptoir', r)
end
RegisterNUICallback('acheter', function(d, cb)
    if ouvert ~= 'comptoir' then return cb({ erreur = 'Action impossible.' }) end
    local r = demander('acheter', d.lot, d.combien, d.compte)
    if r.ok then
        local n = demander('rayon')
        r.rayon, r.especes, r.banque = n.rayon, n.especes, n.banque
    end
    cb(r)
end)

---------------------------------------------------------------------------- Lecteur
local function lecteur(resultats)
    local r = demander('mestickets')
    if r.erreur then return dire(r.erreur, 'error') end
    if #r.tickets == 0 then return dire("Vous n'avez aucun ticket sur vous.") end
    r.max, r.resultats = Config.ScanMax, resultats
    ouvrir('lecteur', r)
end
RegisterNUICallback('controler', function(d, cb)
    local r = demander('controler', d.slots)
    cb(r)
    if r.erreur then return end
    fermer()   -- on regarde la machine travailler
    geste('mp_common', 'givetake1_a', -1, 49)
end)
RegisterNetEvent('orion_loterie:resultats', function(res)
    ClearPedSecondaryTask(PlayerPedId())
    if #res > 0 and not ouvert then lecteur(res) end
end)
RegisterNUICallback('proches', function(_, cb)
    local ok, r = pcall(lib.callback.await, 'orion_loterie:proches', false)
    cb(ok and r or {})
end)
RegisterNUICallback('payer', function(d, cb) cb(demander('payer', d.numeros, d.cible)) end)
RegisterNUICallback('detruire', function(d, cb) cb(demander('detruire', d.numeros)) end)

---------------------------------------------------------------------------- Objets
exports('carnet', function(_, slot)
    local reste = slot and slot.metadata and slot.metadata.reste or 1
    local n = lib.inputDialog('Détacher des tickets', { { type = 'number', label = 'Combien ?', default = 1, min = 1, max = math.min(20, reste), required = true } })
    if not n then return end
    local r = demander('detacher', slot.slot, n[1])
    dire(r.erreur or ('%d ticket(s) détaché(s), il en reste %d.'):format(r.faits, r.reste), r.erreur and 'error' or 'success')
end)
exports('ticket', function(_, slot)
    if ouvert or not slot then return end
    local r = demander('regarder', slot.slot)
    if r.erreur then return dire(r.erreur, 'error') end
    slotTicket = slot.slot
    if not IsPedInAnyVehicle(PlayerPedId(), false) then geste('amb@world_human_clipboard@male@base', 'base') end
    ouvrir('ticket', r)
end)
RegisterNUICallback('gratter', function(_, cb)
    if ouvert ~= 'ticket' or not slotTicket then return cb({ erreur = 'Action impossible.' }) end
    cb(demander('gratter', slotTicket))
end)

---------------------------------------------------------------------------- Touche E sur les machines
function Machines.points(r, oui)
    local id = 'loterie_' .. r.m.id
    if not oui then return Touche.oterPoint(id) end
    local function la() return not Machines.absente(r.m) end
    local function agent() return la() and estAgent() end
    if r.m.genre == 'pupitre' then
        Touche.point(id, r.w(0.0, 0.0, 1.3), 0.5, { { label = "Commander l'impression", distance = 2.0, si = agent, action = function() pupitre() end } })
    elseif r.m.genre == 'scanner' then
        Touche.point(id, r.w(0.0, 0.0, 1.15), 0.4, { { label = 'Contrôler des tickets', distance = 2.0, si = agent, action = function() lecteur() end } })
    elseif r.m.genre == 'sphere' then
        Touche.point(id, r.w(0.0, -0.5, 1.1), 0.5, { { label = 'Lancer un tirage', distance = 2.0, si = agent, action = function() pupitre(true) end } })
    elseif r.m.genre == 'comptoir' then
        Touche.point(id, r.w(0.0, 0.0, 1.1), 0.6, { { label = 'Acheter des tickets', distance = 2.2, si = la, action = comptoir }, { label = 'Mettre les carnets en vente', distance = 2.2, si = agent, action = garnir } })
    else
        Touche.point(id, r.w(0.0, r.plan.sortie + 1.45, 0.95), 0.6, { { label = 'Prendre les carnets', distance = 2.0,
            si = function() return (((GlobalState.orion_loterie or {})[tostring(r.m.id)] or {}).sortie or 0) > 0 and (Config.SortieVolable or estAgent()) end, action = prendre } })
    end
end

---------------------------------------------------------------------------- Pose : on voit toute la machine avant de valider
RegisterNetEvent('orion_loterie:poser', function(genre)
    if Machines.fantome or ouvert then return end
    local ped = PlayerPedId()
    local c, h = GetEntityCoords(ped) + GetEntityForwardVector(ped) * 2.0, GetEntityHeading(ped)
    local pos = { genre = genre, x = c.x, y = c.y, z = c.z - 1.0, h = h }
    local r = Machines.creer(pos)
    Machines.batir(r)
    Machines.fantome = r
    for _, e in ipairs(r.fixes) do if e then SetEntityAlpha(e, 190, false) SetEntityCollision(e, false, false) end end
    local dz, choix = 0.0, nil
    while choix == nil do
        Wait(0)
        for _, k in ipairs({ 14, 15, 16, 17, 24, 25, 37, 44, 172, 173, 200 }) do DisableControlAction(0, k, true) end
        -- point visé
        local o, a = GetGameplayCamCoord(), GetGameplayCamRot(2)
        local rx, rz = math.rad(a.x), math.rad(a.z)
        local f = o + vector3(-math.sin(rz) * math.cos(rx), math.cos(rz) * math.cos(rx), math.sin(rx)) * 14.0
        local _, touche, ou = GetShapeTestResult(StartExpensiveSynchronousShapeTestLosProbe(o.x, o.y, o.z, f.x, f.y, f.z, 1 + 16, ped, 7))
        if touche == 1 or touche == true then pos.x, pos.y, pos.z = ou.x, ou.y, ou.z + dz end
        local pas = IsControlPressed(0, 21) and 1.0 or 7.5     -- Maj : réglage fin
        if IsDisabledControlJustPressed(0, 15) then pos.h = (pos.h + pas) % 360 elseif IsDisabledControlJustPressed(0, 14) then pos.h = (pos.h - pas) % 360 end
        if IsDisabledControlPressed(0, 172) then dz = dz + 0.004 elseif IsDisabledControlPressed(0, 173) then dz = dz - 0.004 end
        Machines.deplacer(r, pos)
        BeginTextCommandDisplayHelp('STRING')
        AddTextComponentSubstringPlayerName('~INPUT_PICKUP~ Poser   ~INPUT_FRONTEND_CANCEL~ Annuler~n~Molette : tourner (Maj : fin)~n~Flèches haut / bas : hauteur')
        EndTextCommandDisplayHelp(0, false, false, -1)
        if IsControlJustReleased(0, 38) then choix = true elseif IsDisabledControlJustPressed(0, 200) or IsControlJustPressed(0, 177) or IsEntityDead(ped) then choix = false end
    end
    Machines.supprimer(r)
    Machines.fantome = nil
    if not choix then return end
    local ok = lib.callback.await('orion_loterie:pose', false, genre, { x = pos.x + 0.0, y = pos.y + 0.0, z = pos.z + 0.0, h = pos.h + 0.0 })
    dire(ok and 'Machine posée.' or 'Pose refusée : approchez-vous.', ok and 'success' or 'error')
end)

AddEventHandler('onResourceStop', function(res) if res == RES and ouvert then SetNuiFocus(false, false) end end)
