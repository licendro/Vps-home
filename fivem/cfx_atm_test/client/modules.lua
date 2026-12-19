-- Coffres / portes a code, distributeurs de boissons, armurerie (cote client).
-- Interaction : cfx_world_prompt (pastilles [E]/[G]/[H]) ou ox_target en secours.
-- Ecrans : panneaux de l'overlay NUI (overlay/apps.js), camera de mise au point sur le prop.

local inv = exports.ox_inventory

---------------------------------------------------------------------------
-- outils communs
---------------------------------------------------------------------------
local Mods = { props = {}, prompts = {}, busy = false }

local function notify(msg, typ) lib.notify({ title = 'Distributeur / securite', description = msg, type = typ or 'inform' }) end

local function loadModel(name)
    local hash = type(name) == 'number' and name or joaat(name)
    if not IsModelInCdimage(hash) then return nil end
    RequestModel(hash)
    local t = GetGameTimer() + 5000
    while not HasModelLoaded(hash) and GetGameTimer() < t do Wait(0) end
    return HasModelLoaded(hash) and hash or nil
end

local function spawnProp(model, c)
    local hash = loadModel(model)
    if not hash then print(('^3[cfx_atm_test] modele %s introuvable^0'):format(model)) return nil end
    local obj = CreateObjectNoOffset(hash, c.x, c.y, c.z, false, false, false)
    SetEntityHeading(obj, c.w)
    PlaceObjectOnGroundProperly(obj)
    FreezeEntityPosition(obj, true)
    SetEntityInvincible(obj, true)
    SetModelAsNoLongerNeeded(hash)
    Mods.props[#Mods.props + 1] = obj
    return obj
end

-- hauteur utile du prop (centre de la facade) pour la pastille et la camera
local function propCenter(obj)
    local mn, mx = GetModelDimensions(GetEntityModel(obj))
    return vector3(0.0, 0.0, (mn.z + mx.z) / 2), mx.z - mn.z
end

local function usePrompt() return GetResourceState('cfx_world_prompt') == 'started' end

-- options = { { key='E', label=..., onSelect=fn, canInteract=fn }, ... }
local function addPrompt(key, obj, offset, options, dist)
    if usePrompt() then
        Mods.prompts[key] = exports['cfx_world_prompt']:register({
            id = key, entity = obj, offset = offset, dist = dist or 1.8,
            canInteract = function() return not Mods.busy end, options = options,
        })
    elseif GetResourceState('ox_target') == 'started' then
        local opts = {}
        for i, o in ipairs(options) do
            opts[i] = { name = key .. '_' .. i, label = o.label, icon = 'fa-solid fa-hand',
                distance = dist or 1.8, canInteract = function() return not Mods.busy and (not o.canInteract or o.canInteract()) end,
                onSelect = function() o.onSelect() end }
        end
        exports.ox_target:addLocalEntity(obj, opts)
        Mods.prompts[key] = obj
    end
end

-- camera de mise au point devant le prop (front = -1 : facade vers -Y local)
local Focus = {}
function Focus.open(obj, front, dist, height)
    local center, h = propCenter(obj)
    local z = height or (center.z + h * 0.15)
    local pos = GetOffsetFromEntityInWorldCoords(obj, 0.0, front * (dist or 1.1), z + 0.15)
    local tgt = GetOffsetFromEntityInWorldCoords(obj, 0.0, 0.0, z)
    Focus.cam = CreateCamWithParams('DEFAULT_SCRIPTED_CAMERA', pos.x, pos.y, pos.z, 0.0, 0.0, 0.0, 50.0, false, 0)
    PointCamAtCoord(Focus.cam, tgt.x, tgt.y, tgt.z)
    SetCamActive(Focus.cam, true)
    RenderScriptCams(true, true, 500, true, true)
    FreezeEntityPosition(PlayerPedId(), true)
end
function Focus.close()
    if not Focus.cam then return end
    RenderScriptCams(false, true, 500, true, true)
    DestroyCam(Focus.cam, false)
    Focus.cam = nil
    FreezeEntityPosition(PlayerPedId(), false)
end

local function faceEntity(obj)
    local ped = PlayerPedId()
    TaskTurnPedToFaceEntity(ped, obj, 600)
    Wait(600)
end

---------------------------------------------------------------------------
-- pont NUI : un panneau a la fois
---------------------------------------------------------------------------
local App = { name = nil, handlers = nil, onClose = nil }

function App.open(name, data, handlers, onClose)
    App.name, App.handlers, App.onClose = name, handlers or {}, onClose
    Mods.busy = true
    SetNuiFocus(true, true)
    SendNUIMessage({ app = name, action = 'open', data = data })
end

function App.update(data) if App.name then SendNUIMessage({ app = App.name, action = 'update', data = data }) end end

function App.close()
    if not App.name then return end
    SendNUIMessage({ app = App.name, action = 'close' })
    SetNuiFocus(false, false)
    local cb = App.onClose
    App.name, App.handlers, App.onClose = nil, nil, nil
    Focus.close()
    ClearPedTasks(PlayerPedId())
    Mods.busy = false
    if cb then cb() end
end

RegisterNUICallback('app_action', function(d, cb)
    cb('ok')
    local h = App.handlers and App.handlers[d.action]
    if h then CreateThread(function() h(d.data or {}) end) end
end)
RegisterNUICallback('app_close', function(_, cb) cb('ok'); App.close() end)

local function anim(dict, name, flag, dur)
    lib.requestAnimDict(dict)
    TaskPlayAnim(PlayerPedId(), dict, name, 4.0, -4.0, dur or -1, flag or 49, 0.0, false, false, false)
end

---------------------------------------------------------------------------
-- COFFRES / PORTES A CODE
---------------------------------------------------------------------------
local function openKeypad(s, obj, mode)
    local info = lib.callback.await('cfx:safe:info', false, s.id)
    if not info then return end
    faceEntity(obj)
    anim('anim@heists@keypad@', 'idle_a', 49)
    Focus.open(obj, s.front or -1, s.kind == 'door' and 0.6 or 1.0)
    App.open('keypad', { title = s.label, mode = mode, worn = info.worn, lockedFor = info.lockedFor,
                         min = Config.Safe.CodeLength.min, max = Config.Safe.CodeLength.max }, {
        submit = function(d)
            if mode == 'change' then
                local ok = lib.callback.await('cfx:safe:change', false, s.id, d.code)
                App.update({ result = ok and 'changed' or 'denied' })
                if ok then SetTimeout(1200, App.close) end
                return
            end
            local r = lib.callback.await('cfx:safe:try', false, s.id, d.code)
            if r.ok then
                App.update({ result = 'open' })
                Wait(900)
                App.close()
                if r.kind == 'safe' then inv:openInventory('stash', r.stash)
                else notify('Porte deverrouillee', 'success') end
            elseif r.locked then
                App.update({ result = 'locked', seconds = r.locked })
            else
                App.update({ result = 'denied', left = r.left })
            end
        end,
    })
end

local function crack(s, obj)
    local c = lib.callback.await('cfx:safe:crackStart', false, s.id)
    if not c then return end
    if c.error == 'item' then return notify('Il te faut : ' .. Config.Safe.CrackItem, 'error') end
    faceEntity(obj)
    anim('mini@safe_cracking', 'dial_turn_anti_fast_1', 49)
    Focus.open(obj, s.front or -1, s.kind == 'door' and 0.6 or 1.0)
    App.open('crack', { seq = c.seq, show = c.show, time = c.time }, {
        submit = function(d)
            local r = lib.callback.await('cfx:safe:crackEnd', false, d.code or '')
            App.update({ result = r.ok and 'open' or 'fail', broke = r.broke })
            Wait(1100)
            App.close()
            if r.ok and r.kind == 'safe' then inv:openInventory('stash', r.stash)
            elseif r.ok then notify('Porte forcee', 'success')
            elseif r.broke then notify(Config.Safe.CrackItem .. ' casse', 'error') end
        end,
    })
end

-- portes du jeu pilotees par GlobalState
local doors = {}
local function applyDoor(id, open)
    local d = doors[id]
    if d then DoorSystemSetDoorState(d, open and 0 or 1, false, true) end
end

local function setupSafes()
    for _, s in ipairs(Config.Safes) do
        local obj = s.spawn and spawnProp(s.kind == 'door' and Config.Safe.KeypadModel or Config.Safe.Model, s.coords)
        if obj then
            local center = propCenter(obj)
            local opts = {
                { key = 'E', label = s.kind == 'door' and 'Saisir le code' or 'Ouvrir le coffre', onSelect = function() openKeypad(s, obj, 'enter') end },
                { key = 'G', label = 'Changer le code', onSelect = function() openKeypad(s, obj, 'change') end },
                { key = 'H', label = 'Crocheter', onSelect = function() crack(s, obj) end,
                  canInteract = function() return inv:Search('count', Config.Safe.CrackItem) > 0 end },
            }
            addPrompt('cfx_safe_' .. s.id, obj, center + vector3(0.0, (s.front or -1) * 0.25, 0.0), opts)
        end
        if s.kind == 'door' and s.door then
            local h = joaat('cfx_door_' .. s.id)
            AddDoorToSystem(h, s.door.model, s.door.coords.x, s.door.coords.y, s.door.coords.z, false, false, false)
            doors[s.id] = h
            applyDoor(s.id, GlobalState['cfx_door_' .. s.id])
            AddStateBagChangeHandler('cfx_door_' .. s.id, 'global', function(_, _, value) applyDoor(s.id, value) end)
        end
    end
end

---------------------------------------------------------------------------
-- DISTRIBUTEURS DE BOISSONS
---------------------------------------------------------------------------
local function vendCoords(obj)
    local c = GetEntityCoords(obj)
    return vector3(c.x, c.y, c.z)
end

local function openVending(obj)
    local coords = vendCoords(obj)
    local view = lib.callback.await('cfx:vend:get', false, coords)
    if not view then return end
    faceEntity(obj)
    Focus.open(obj, Config.Vending.Front, 1.25)
    App.open('vending', view, {
        buy = function(d)
            local r = lib.callback.await('cfx:vend:buy', false, coords, d.code)
            if r and r.bought then
                PlaySoundFrontend(-1, 'PURCHASE', 'HUD_LIQUOR_STORE_SOUNDSET', true)
                anim('mini@sprunk', 'plyr_buy_drink_pt1', 48, 2200)
            end
            App.update(r)
        end,
        restock = function() App.update(lib.callback.await('cfx:vend:restock', false, coords)) end,
        collect = function() App.update(lib.callback.await('cfx:vend:collect', false, coords)) end,
    })
end

local function forceVending(obj)
    local coords = vendCoords(obj)
    local r = lib.callback.await('cfx:vend:forceStart', false, coords)
    if r.error then return notify(r.error, 'error') end
    Mods.busy = true
    faceEntity(obj)
    local done = lib.progressCircle({
        duration = r.seconds * 1000, label = 'Forcer la trappe…', position = 'bottom', useWhileDead = false,
        canCancel = true, disable = { move = true, car = true, combat = true },
        anim = { dict = 'missheistfbi3b_ig7', clip = 'lift_fibagent_loop' },
    })
    Mods.busy = false
    if not done then return notify('Interrompu', 'error') end
    local e = lib.callback.await('cfx:vend:forceEnd', false)
    if e.error then return notify(e.error, 'error') end
    notify(e.loot > 0 and ('Tu recuperes $' .. e.loot) or 'La caisse etait vide…', e.loot > 0 and 'success' or 'warning')
end

RegisterNetEvent('cfx:vend:alert', function(coords)
    notify('Effraction en cours sur un distributeur', 'warning')
    local blip = AddBlipForCoord(coords.x, coords.y, coords.z)
    SetBlipSprite(blip, 161); SetBlipColour(blip, 1); SetBlipScale(blip, 1.2)
    SetTimeout(90000, function() RemoveBlip(blip) end)
end)

local vendModels = {}
local function setupVending()
    for _, m in ipairs(Config.Vending.Models) do vendModels[joaat(m)] = true end
    for _, c in ipairs(Config.Vending.Spawn) do spawnProp(Config.Vending.Models[1], c) end
    -- tous les distributeurs du jeu proches du joueur recoivent leurs pastilles
    CreateThread(function()
        while true do
            local pos = GetEntityCoords(PlayerPedId())
            for _, obj in ipairs(GetGamePool('CObject')) do
                local key = 'cfx_vend_' .. obj
                if not Mods.prompts[key] and vendModels[GetEntityModel(obj)] and #(pos - GetEntityCoords(obj)) < 40.0 then
                    local center = propCenter(obj)
                    addPrompt(key, obj, center + vector3(0.0, Config.Vending.Front * 0.45, 0.0), {
                        { key = 'E', label = 'Acheter', onSelect = function() openVending(obj) end },
                        { key = 'H', label = 'Forcer la trappe', onSelect = function() forceVending(obj) end,
                          canInteract = function() return inv:Search('count', Config.Vending.ForceItem) > 0 end },
                    })
                end
            end
            for key, id in pairs(Mods.prompts) do
                local obj = tonumber(key:match('^cfx_vend_(%d+)$'))
                if obj and not DoesEntityExist(obj) then
                    if usePrompt() then exports['cfx_world_prompt']:remove(id) end
                    Mods.prompts[key] = nil
                end
            end
            Wait(2500)
        end
    end)
end

---------------------------------------------------------------------------
-- ARMURERIE
---------------------------------------------------------------------------
local rackObjs, rackWeapons = {}, {}

local function currentWeaponSlot()
    local w = inv:getCurrentWeapon()
    return w and w.slot or nil
end

-- armes visibles sur le dessus de la caisse, une par emplacement
local function drawRack(a)
    local obj = rackObjs[a.id]
    for _, w in pairs(rackWeapons[a.id] or {}) do if DoesEntityExist(w) then DeleteObject(w) end end
    rackWeapons[a.id] = {}
    if not obj then return end
    local mn, mx = GetModelDimensions(GetEntityModel(obj))
    local state = GlobalState['cfx_rack_' .. a.id] or {}
    for i = 1, a.slots do
        local weapon = state[tostring(i)]
        if weapon then
            local hash = joaat(weapon)
            RequestWeaponAsset(hash, 31, 0)
            local t = GetGameTimer() + 3000
            while not HasWeaponAssetLoaded(hash) and GetGameTimer() < t do Wait(0) end
            local y = mn.y + (mx.y - mn.y) * (i - 0.5) / a.slots
            local p = GetOffsetFromEntityInWorldCoords(obj, 0.0, y, mx.z + 0.03)
            local w = CreateWeaponObject(hash, 0, p.x, p.y, p.z, true, 1.0, 0)
            if w ~= 0 then
                SetEntityRotation(w, 90.0, 0.0, GetEntityHeading(obj) + 90.0, 2, true)
                FreezeEntityPosition(w, true)
                SetEntityCollision(w, false, false)
                rackWeapons[a.id][i] = w
            end
        end
    end
end

local function openArmory(a, obj)
    local view = lib.callback.await('cfx:arm:get', false, a.id)
    if not view then return end
    if view.denied then return notify('Acces refuse', 'error') end
    faceEntity(obj)
    Focus.open(obj, a.front or -1, 1.6)
    App.open('armory', view, {
        deposit = function(d) App.update(lib.callback.await('cfx:arm:deposit', false, a.id, d.slot, currentWeaponSlot())) end,
        withdraw = function(d) App.update(lib.callback.await('cfx:arm:withdraw', false, a.id, d.slot)) end,
        scan = function() App.update({ scan = lib.callback.await('cfx:arm:scan', false, a.id, currentWeaponSlot()) }) end,
    })
end

local function setupArmories()
    for _, a in ipairs(Config.Armories) do
        local obj = spawnProp(a.model, a.coords)
        if obj then
            rackObjs[a.id] = obj
            local center = propCenter(obj)
            addPrompt('cfx_arm_' .. a.id, obj, center + vector3(0.0, 0.0, 0.35), {
                { key = 'E', label = 'Ouvrir l\'armurerie', onSelect = function() openArmory(a, obj) end },
                { key = 'G', label = 'Verifier l\'arme en main', onSelect = function()
                    local r = lib.callback.await('cfx:arm:scan', false, a.id, currentWeaponSlot())
                    if not r or r.status == 'none' then return notify('Aucune arme en main', 'error') end
                    local txt = ({ filed = 'NUMERO LIME', declared = 'Declaree', unknown = 'Non declaree' })[r.status]
                    notify(('%s — %s %s'):format(r.label, r.serial or '', txt), r.status == 'declared' and 'success' or 'warning')
                end },
            }, 2.0)
            drawRack(a)
            AddStateBagChangeHandler('cfx_rack_' .. a.id, 'global', function() SetTimeout(0, function() drawRack(a) end) end)
        end
    end
end

---------------------------------------------------------------------------
-- demarrage / arret / teleportation
---------------------------------------------------------------------------
CreateThread(function()
    if GetResourceState('ox_lib') ~= 'started' or GetResourceState('ox_inventory') ~= 'started' then
        return print('^1[cfx_atm_test] modules desactives : ox_lib et ox_inventory requis^0')
    end
    local t = GetGameTimer() + 10000
    while GetResourceState('cfx_world_prompt') == 'starting' or
          (GetResourceState('cfx_world_prompt') == 'stopped' and GetGameTimer() < t) do Wait(250) end
    setupSafes()
    setupVending()
    setupArmories()
end)

local TP = {
    coffre = Config.Safes[1] and Config.Safes[1].coords,
    boissons = Config.Vending.Spawn[1],
    armurerie = Config.Armories[1] and Config.Armories[1].coords,
}
RegisterCommand('tpcfx', function(_, args)
    local c = TP[args[1] or '']
    if not c then return notify('Usage : /tpcfx coffre | boissons | armurerie (et /tpatm pour l\'ATM)', 'inform') end
    local h = math.rad(c.w)
    DoScreenFadeOut(250); Wait(300)
    SetEntityCoords(PlayerPedId(), c.x + math.sin(h) * 1.5, c.y - math.cos(h) * 1.5, c.z, false, false, false, false)
    SetEntityHeading(PlayerPedId(), c.w)
    Wait(300); DoScreenFadeIn(300)
end, false)

AddEventHandler('onResourceStop', function(res)
    if res ~= GetCurrentResourceName() then return end
    if App.name then App.close() end
    Focus.close()
    for _, obj in ipairs(Mods.props) do if DoesEntityExist(obj) then DeleteEntity(obj) end end
    for _, list in pairs(rackWeapons) do for _, w in pairs(list) do if DoesEntityExist(w) then DeleteObject(w) end end end
    if usePrompt() then
        for key, id in pairs(Mods.prompts) do pcall(function() exports['cfx_world_prompt']:remove(id) end) end
    end
end)
