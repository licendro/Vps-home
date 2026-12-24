if not Guard or not Guard.ok then return end

-- ===========================================================================
--  Postes Orion OS posables (/mccapc, 2 au total), sessions « PC », 2ᵉ écran visiteur, droits des apps.
--  Le Lua vérifie le rôle (Orion_RoleOf) et la distance RÉELLE (coordonnées serveur), puis enregistre
--  via le cœur (Orion_SystemCall, acteur = joueur) qui revérifie rôle, limite et permissions.
--  État diffusé aux clients : GlobalState.orion_irs_devices (postes + écrans, contenu public seulement)
--  et GlobalState.orion_irs_pc_use (agent en session sur chaque poste).
-- ===========================================================================
local RES = GetCurrentResourceName()
local PC = Config.PC or {}
local SCR = Config.Screen or {}

local sessions = {} -- src -> { postId, label }

local function notify(src, text, kind)
    if src == 0 then print('[orion_irs] ' .. text) return end
    TriggerClientEvent('ox_lib:notify', src, { title = 'Orion OS', description = text, type = kind or 'inform' })
end

local function Identifier(src)
    local x = ESX.GetPlayerFromId(tonumber(src))
    return x and x.identifier or nil, x
end

--- Rôle calculé par le cœur (nil si inconnu). À appeler depuis un thread.
local function RoleOf(identifier)
    if not identifier then return nil end
    local p, done = promise.new(), false
    local function finish(r) if not done then done = true p:resolve(r) end end
    local ok = pcall(function() exports[RES]:Orion_RoleOf(identifier, finish) end)
    if not ok then return nil end
    SetTimeout(10000, function() finish(false) end)
    local r = Citizen.Await(p)
    return type(r) == 'table' and r or nil
end

--- Appel système au cœur : data, erreur.
local function SystemCall(method, params)
    local p, done = promise.new(), false
    local function finish(r) if not done then done = true p:resolve(r) end end
    local ok = pcall(function() exports[RES]:Orion_SystemCall(method, params or {}, finish) end)
    if not ok then return nil, 'Cœur indisponible.' end
    SetTimeout(15000, function() finish({ error = 'Délai dépassé.' }) end)
    local r = Citizen.Await(p)
    if type(r) ~= 'table' then return nil, 'Pas de réponse.' end
    if r.error then return nil, r.error end
    return r.data
end

local function IsPcRole(role) return role and (role.mcca == true or role.governor == true) end

---------------------------------------------------------------------------
-- État (posé par le cœur JS via l'événement local 'orion_irs:devices:state')
---------------------------------------------------------------------------
local State = { posts = {}, screens = {}, max = PC.MaxTotal or 2 }

local function SetState(st)
    if type(st) ~= 'table' then return end
    State = { posts = st.posts or {}, screens = st.screens or {}, max = st.max or PC.MaxTotal or 2 }
    GlobalState.orion_irs_devices = State
end
AddEventHandler('orion_irs:devices:state', SetState)

local function LoadState()
    CreateThread(function()
        local st = SystemCall('devices.state', {})
        if st then SetState(st) end
    end)
end
AddEventHandler('orion_irs:coreReady', LoadState)
AddEventHandler('onResourceStart', function(res) if res == RES then SetTimeout(8000, LoadState) end end)

local function PostById(id)
    for _, p in ipairs(State.posts) do if p.id == id then return p end end
end

local function Dist(c, p) local dx, dy, dz = c.x - p.x, c.y - p.y, c.z - p.z return math.sqrt(dx * dx + dy * dy + dz * dz) end
local function PedCoords(src)
    local ped = GetPlayerPed(src)
    if not ped or ped == 0 then return nil end
    return GetEntityCoords(ped)
end
local function NearPost(src, post)
    local c = PedCoords(src)
    return c and post and Dist(c, post) <= (PC.useDistance or 1.8) + (PC.serverMargin or 2.0)
end

---------------------------------------------------------------------------
-- Sessions sur un poste
---------------------------------------------------------------------------
local function PublishUse()
    local use = {}
    for _, s in pairs(sessions) do use[s.postId] = s.name end
    GlobalState.orion_irs_pc_use = use
end

local function EndSession(src, closeClient)
    if not sessions[src] then return end
    sessions[src] = nil
    pcall(function() exports[RES]:Orion_SetSession(src, nil) end)
    PublishUse()
    if closeClient then TriggerClientEvent('orion_irs:devices:forceClose', src) end
end

lib.callback.register('orion_irs:pc:open', function(src, postId)
    local identifier, x = Identifier(src)
    if not identifier then return false end
    local post = PostById(postId)
    if not post then return false, 'Poste introuvable.' end
    if not NearPost(src, post) then return false, 'Approchez-vous du poste.' end
    local role = RoleOf(identifier)
    if not IsPcRole(role) then return false end -- refus silencieux
    for other, s in pairs(sessions) do
        if s.postId == post.id and other ~= src then
            if GetPlayerPing(other) > 0 then return false, ('Poste occupé (%s).'):format(s.name) end
            sessions[other] = nil
        end
    end
    sessions[src] = { postId = post.id, label = post.label, name = role.name or (x and x.getName()) or 'Agent' }
    exports[RES]:Orion_SetSession(src, { device = 'pc', postId = post.id, postLabel = post.label })
    PublishUse()
    return { ok = true, postId = post.id, label = post.label }
end)

RegisterNetEvent('orion_irs:devices:closed', function() EndSession(source, false) end)
RegisterNetEvent('orion_irs:devices:tablet', function()
    local src = source
    if sessions[src] then EndSession(src, false) else pcall(function() exports[RES]:Orion_SetSession(src, nil) end) end
end)
AddEventHandler('playerDropped', function() if sessions[source] then sessions[source] = nil PublishUse() end end)

-- Le joueur s'éloigne du poste (téléportation, poussé...) ou le poste est retiré : fin de session.
CreateThread(function()
    while true do
        Wait(5000)
        for src, s in pairs(sessions) do
            local post = PostById(s.postId)
            if GetPlayerPing(src) <= 0 then sessions[src] = nil PublishUse()
            elseif not post or not NearPost(src, post) then EndSession(src, true) end
        end
    end
end)

---------------------------------------------------------------------------
-- Droits affichés côté client (apps lb-tablet, interaction avec les postes)
---------------------------------------------------------------------------
lib.callback.register('orion_irs:devices:access', function(src)
    local role = RoleOf((Identifier(src)))
    if not role then return { pc = false, business = false, mcca = false } end
    return {
        pc = IsPcRole(role),
        business = type(role.boss) == 'table',
        mcca = role.mcca == true or role.governor == true or role.judge == true or type(role.service) == 'table',
    }
end)

-- Agent du pôle finance M.C.C.A (utilisé par orion_vehicle pour le véhicule de service)
exports('IsMccaAgent', function(src)
    local role = RoleOf((Identifier(tonumber(src))))
    return role ~= nil and role.mcca == true
end)

---------------------------------------------------------------------------
-- Pose / retrait des postes
---------------------------------------------------------------------------
local placing = {} -- src -> true pendant le placement

local function ValidVec(d)
    for _, k in ipairs({ 'x', 'y', 'z' }) do
        local v = tonumber(d[k])
        if not v or v ~= v or math.abs(v) > 20000 then return false end
    end
    return true
end

RegisterCommand(PC.command or 'mccapc', function(src, args)
    if src == 0 then return notify(0, 'Commande à utiliser en jeu.') end
    CreateThread(function()
        local role = RoleOf((Identifier(src)))
        if not IsPcRole(role) then return end -- réservé, sans message
        if args[1] == 'liste' or args[1] == 'list' then
            if #State.posts == 0 then return notify(src, 'Aucun poste Orion OS posé.') end
            for _, p in ipairs(State.posts) do
                notify(src, ('Poste %d · %s · %s · %.1f, %.1f, %.1f'):format(p.slot or 0, p.label, p.placedName or '?', p.x, p.y, p.z))
            end
            return
        end
        if #State.posts >= (State.max or PC.MaxTotal or 2) then
            return notify(src, ('Nombre maximal de postes atteint (%d). Retirez-en un avec /%s.'):format(State.max or 2, PC.removeCommand or 'mccapcdel'), 'error')
        end
        if placing[src] then return end
        local used = {}
        for _, p in ipairs(State.posts) do used[p.slot] = true end
        local slot = 1
        while used[slot] do slot = slot + 1 end
        placing[src] = true
        TriggerClientEvent('orion_irs:pc:startPlacement', src, { slot = slot, label = table.concat(args, ' '):sub(1, 80) })
        SetTimeout(180000, function() placing[src] = nil end)
    end)
end, false)

lib.callback.register('orion_irs:pc:place', function(src, d)
    placing[src] = nil
    if type(d) ~= 'table' or not ValidVec(d) then return false, 'Position invalide.' end
    local identifier = Identifier(src)
    local role = RoleOf(identifier)
    if not IsPcRole(role) then return false, 'Accès refusé.' end
    local c = PedCoords(src)
    if not c or Dist(c, { x = d.x + 0.0, y = d.y + 0.0, z = d.z + 0.0 }) > (PC.placeMaxDistance or 10.0) + 2.0 then return false, 'Trop loin du joueur.' end
    if #State.posts >= (State.max or PC.MaxTotal or 2) then return false, 'Nombre maximal de postes atteint.' end
    local res, e = SystemCall('devices.pc.place', {
        actor = identifier, label = tostring(d.label or ''):sub(1, 80), model = tostring(d.model or ''):sub(1, 80),
        x = d.x, y = d.y, z = d.z, rx = tonumber(d.rx) or 0, ry = tonumber(d.ry) or 0, rz = tonumber(d.rz) or 0,
    })
    if not res then return false, e end
    return { ok = true, id = res.id, slot = res.slot, label = res.label }
end)

RegisterNetEvent('orion_irs:pc:cancelPlacement', function() placing[source] = nil end)

RegisterCommand(PC.removeCommand or 'mccapcdel', function(src)
    if src == 0 then return end
    CreateThread(function()
        local identifier = Identifier(src)
        local role = RoleOf(identifier)
        if not role or not (IsPcRole(role) or role.admin) then return end
        local c = PedCoords(src)
        local best, bestD
        for _, p in ipairs(State.posts) do
            local dd = Dist(c, p)
            if dd <= 3.0 and (not bestD or dd < bestD) then best, bestD = p, dd end
        end
        if not best then return notify(src, 'Aucun poste Orion OS à moins de 3 m.', 'error') end
        local res, e = SystemCall('devices.pc.remove', { actor = identifier, id = best.id })
        if not res then return notify(src, e or 'Retrait impossible.', 'error') end
        for other, s in pairs(sessions) do if s.postId == best.id then EndSession(other, true) end end
        notify(src, ('Poste « %s » retiré.'):format(best.label), 'success')
    end)
end, false)

---------------------------------------------------------------------------
-- 2ᵉ écran visiteur : posé depuis Orion OS (session « pc » obligatoire)
---------------------------------------------------------------------------
lib.callback.register('orion_irs:screen:begin', function(src)
    local s = sessions[src]
    if not s then return false, 'Session de poste requise.' end
    local post = PostById(s.postId)
    if not post then return false, 'Poste introuvable.' end
    local slotCfg = (SCR.slots or {})[post.slot or 1] or (SCR.slots or {})[1] or {}
    return { postId = post.id, slot = post.slot or 1, model = slotCfg.model, maxFromPc = SCR.maxFromPc or 8.0, post = { x = post.x, y = post.y, z = post.z } }
end)

lib.callback.register('orion_irs:screen:place', function(src, d)
    local s = sessions[src]
    if not s then return false, 'Session de poste requise.' end
    if type(d) ~= 'table' or not ValidVec(d) then return false, 'Position invalide.' end
    local post = PostById(s.postId)
    if not post then return false, 'Poste introuvable.' end
    if Dist({ x = d.x + 0.0, y = d.y + 0.0, z = d.z + 0.0 }, post) > (SCR.maxFromPc or 8.0) then
        return false, ('L\'écran doit être à moins de %.0f m du poste.'):format(SCR.maxFromPc or 8.0)
    end
    local res, e = SystemCall('devices.screen.place', {
        actor = Identifier(src), postId = post.id, x = d.x, y = d.y, z = d.z,
        rx = tonumber(d.rx) or 0, ry = tonumber(d.ry) or 0, rz = tonumber(d.rz) or 0,
    })
    if not res then return false, e end
    return { ok = true }
end)

AddEventHandler('onResourceStop', function(res)
    if res ~= RES then return end
    GlobalState.orion_irs_pc_use = {}
end)

---------------------------------------------------------------------------
-- Badge M.C.C.A porté (objet attaché au personnage) : réservé aux membres du M.C.C.A
---------------------------------------------------------------------------
lib.callback.register('orion_irs:badge:allowed', function(src)
    local role = RoleOf((Identifier(src)))
    return role ~= nil and role.mcca == true
end)
