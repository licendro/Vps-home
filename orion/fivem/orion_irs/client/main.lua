if GetCurrentResourceName() ~= 'orion_irs' then return end

-- ===========================================================================
--  Client Orion : pont NUI <-> serveur, Orion Tablet, apps lb-tablet.
--  Le serveur décide de tout (rôle, appareil) : le client n'affiche que ce qui lui est permis.
-- ===========================================================================
local RES = GetCurrentResourceName()
local Tab = Config.Tablet or {}

OrionUI = { current = nil, busy = false } -- current = 'tablet' | 'os' | nil
OrionAccess = { pc = false, business = false, mcca = false }

---------------------------------------------------------------------------
-- RPC : NUI -> serveur ('orion_irs:rpc') -> réponse ('orion_irs:rpc:res'), délai de garde 15 s
---------------------------------------------------------------------------
local pending, seq = {}, 0

RegisterNUICallback('rpc', function(data, cb)
    if type(data) ~= 'table' or type(data.method) ~= 'string' then return cb({ error = 'Requête invalide.' }) end
    seq = seq + 1
    local id = seq
    pending[id] = cb
    TriggerServerEvent('orion_irs:rpc', id, data.method, type(data.params) == 'table' and data.params or {})
    SetTimeout(15000, function()
        local p = pending[id]
        if p then pending[id] = nil p({ error = 'Pas de réponse du serveur.', code = 'network' }) end
    end)
end)

RegisterNetEvent('orion_irs:rpc:res', function(id, res)
    local p = pending[id]
    if not p then return end
    pending[id] = nil
    p(type(res) == 'table' and res or { error = 'Réponse invalide.' })
end)

---------------------------------------------------------------------------
-- Animation de la tablette (porté de l'ancienne ressource)
---------------------------------------------------------------------------
local TABLET_DICT, TABLET_ANIM = 'amb@code_human_in_bus_passenger_idles@female@tablet@base', 'base'
local PC_DICT, PC_ANIM = 'anim@heists@prison_heiststation@cop_reactions', 'cop_b_idle'
local prop = nil

local function LoadDict(dict)
    if HasAnimDictLoaded(dict) then return true end
    RequestAnimDict(dict)
    local t = GetGameTimer() + 3000
    while not HasAnimDictLoaded(dict) and GetGameTimer() < t do Wait(20) end
    return HasAnimDictLoaded(dict)
end

function OrionUI.StopAnim()
    local ped = PlayerPedId()
    if prop and DoesEntityExist(prop) then DeleteEntity(prop) end
    prop = nil
    StopAnimTask(ped, TABLET_DICT, TABLET_ANIM, 1.0)
    StopAnimTask(ped, PC_DICT, PC_ANIM, 1.0)
end

local function TabletAnim()
    if Tab.animation == false then return end
    local ped = PlayerPedId()
    if IsPedInAnyVehicle(ped, false) then return end
    if LoadDict(TABLET_DICT) then TaskPlayAnim(ped, TABLET_DICT, TABLET_ANIM, 3.0, 3.0, -1, 49, 0, false, false, false) end
    local model = joaat(Tab.prop or 'prop_cs_tablet')
    RequestModel(model)
    local t = GetGameTimer() + 3000
    while not HasModelLoaded(model) and GetGameTimer() < t do Wait(20) end
    if HasModelLoaded(model) then
        local c = GetEntityCoords(ped)
        prop = CreateObject(model, c.x, c.y, c.z + 0.2, false, false, false)
        AttachEntityToEntity(prop, ped, GetPedBoneIndex(ped, 28422), -0.05, 0.0, 0.0, 0.0, 0.0, 0.0, true, true, false, true, 1, true)
        SetModelAsNoLongerNeeded(model)
    end
end

function OrionUI.PcAnim()
    if (Config.PC or {}).animation == false then return end
    if LoadDict(PC_DICT) then TaskPlayAnim(PlayerPedId(), PC_DICT, PC_ANIM, 3.0, 3.0, -1, 49, 0, false, false, false) end
end

---------------------------------------------------------------------------
-- Ouverture / fermeture
---------------------------------------------------------------------------
--- Affiche l'interface (le serveur a déjà fixé l'appareil de la session).
function OrionUI.Show(shell, app)
    OrionUI.current = shell
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'open', shell = shell, app = app })
end

--- Ferme l'interface. notify = prévenir le serveur (fin de session du poste).
function OrionUI.Close(notify)
    if not OrionUI.current then return end
    OrionUI.current = nil
    SetNuiFocus(false, false)
    SendNUIMessage({ action = 'close' })
    OrionUI.StopAnim()
    if notify ~= false then TriggerServerEvent('orion_irs:devices:closed') end
end

function OrionUI.OpenTablet(app, group)
    if OrionUI.busy or OrionUI.current then return end
    if IsPauseMenuActive() or IsEntityDead(PlayerPedId()) then return end
    -- La session repasse en « tablette » côté serveur avant tout appel de l'interface (événements ordonnés).
    TriggerServerEvent('orion_irs:devices:tablet')
    TabletAnim()
    OrionUI.current = 'tablet'
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'open', shell = 'tablet', app = app, group = group })
end

RegisterNUICallback('close', function(_, cb)
    OrionUI.Close(true)
    cb({ ok = true })
end)

RegisterNetEvent('orion_irs:devices:forceClose', function()
    if OrionUI.current then OrionUI.Close(false) end
end)

local cmd = Tab.command or 'tablette'
RegisterCommand(cmd, function()
    if OrionUI.current then OrionUI.Close(true) else OrionUI.OpenTablet() end
end, false)
if Tab.key and Tab.key ~= '' then
    RegisterKeyMapping(cmd, 'Orion Tablet', 'keyboard', Tab.key)
end

RegisterCommand(Tab.citizenCommand or 'monespace', function()
    if OrionUI.current then OrionUI.Close(true) end
    OrionUI.OpenTablet(Tab.citizenApp, 'citizen')
end, false)

exports('openTablet', function(app) OrionUI.OpenTablet(app) end)
exports('close', function() OrionUI.Close(true) end)
exports('isOpen', function() return OrionUI.current end)

AddEventHandler('onResourceStop', function(res)
    if res == RES and OrionUI.current then SetNuiFocus(false, false) OrionUI.StopAnim() end
end)

-- Fermeture à la mort
CreateThread(function()
    while true do
        if OrionUI.current and Tab.closeOnDeath ~= false and IsEntityDead(PlayerPedId()) then OrionUI.Close(true) end
        Wait(OrionUI.current and 500 or 1500)
    end
end)

-- Alerte sonore à la réception d'un SMS du gouvernement
RegisterNetEvent('orion_irs:alert', function()
    CreateThread(function()
        for _ = 1, 2 do
            PlaySoundFrontend(-1, 'CONFIRM_BEEP', 'HUD_MINI_GAME_SOUNDSET', true)
            Wait(700)
        end
    end)
end)

---------------------------------------------------------------------------
-- Apps lb-tablet (ajoutées selon les droits confirmés par le serveur)
---------------------------------------------------------------------------
local Apps = Config.TabletApps or {}
local added = {}
local syncing, again, retry = false, false, false

local function AppUrl(group)
    return ('https://cfx-nui-%s/web/dist/index.html?embed=1&group=%s'):format(RES, group)
end

local function Apply()
    local acc = lib.callback.await('orion_irs:devices:access', false)
    if type(acc) ~= 'table' then error('réponse du serveur vide') end
    OrionAccess = acc
    if Apps.enabled == false or GetResourceState('lb-tablet') ~= 'started' then added = {} return end
    local want = { citizen = true, business = acc.business == true, mcca = acc.mcca == true }
    for key, app in pairs(Apps.apps or {}) do
        if want[key] and not added[key] then
            local ok, res = pcall(function()
                return exports['lb-tablet']:AddCustomApp({
                    identifier = app.identifier, name = app.name, description = app.description,
                    developer = Apps.developer or 'Gouvernement', defaultApp = true, size = 2048,
                    ui = AppUrl(app.group),
                    icon = ('https://cfx-nui-%s/%s'):format(RES, app.icon or 'web/img/seal.png'),
                })
            end)
            added[key] = ok and res == true
            if not added[key] then retry = true end
        elseif not want[key] and added[key] then
            pcall(function() exports['lb-tablet']:RemoveCustomApp(app.identifier) end)
            added[key] = false
        end
    end
end

local function Sync()
    if syncing then again = true return end
    syncing = true
    repeat
        again, retry = false, false
        local ok, e = pcall(Apply)
        if not ok then retry = true print(('[orion_irs] synchronisation des applications : %s'):format(tostring(e))) end
    until not again
    syncing = false
end
OrionUI.SyncAccess = Sync

AddEventHandler('onClientResourceStart', function(res)
    if res == 'lb-tablet' then added = {} SetTimeout(1000, Sync) end
end)
RegisterNetEvent('esx:setJob', function() SetTimeout(1500, Sync) end)
RegisterNetEvent('esx:playerLoaded', function() added = {} SetTimeout(2000, Sync) end)

CreateThread(function()
    while not ESX.PlayerLoaded do Wait(500) end
    Sync()
    local n = 0
    while true do
        Wait(20000)
        n = n + 1
        if n % 15 == 0 then added = {} end
        if retry or n % 3 == 0 then Sync() end
    end
end)
