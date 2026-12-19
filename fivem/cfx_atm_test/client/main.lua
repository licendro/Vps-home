-- Machine a etats : IDLE -> INSERTING_CARD -> PIN -> CHECKING -> (WRONG_PIN -> PIN) | MAMAN_SURPRISE -> TAKE_CARD -> EJECTING

local L = Layout.data
local model = joaat(Config.Model)
local spawned = {}      -- props crees par la ressource
local session = nil     -- session active
local token = 0         -- invalide les timers d'une session terminee

local DIGITS = { ['0'] = true, ['1'] = true, ['2'] = true, ['3'] = true, ['4'] = true,
                 ['5'] = true, ['6'] = true, ['7'] = true, ['8'] = true, ['9'] = true }
local ALL_DIGITS = { '0', '1', '2', '3', '4', '5', '6', '7', '8', '9' }

local ANIM = {
    enter = { 'amb@prop_human_atm@male@enter', 'enter' },
    idle  = { 'amb@prop_human_atm@male@idle_a', 'idle_a' },
    exit  = { 'amb@prop_human_atm@male@exit', 'exit' },
    facepalm = { 'anim@mp_player_intcelebrationmale@face_palm', 'face_palm' },
}

---------------------------------------------------------------------------
-- utilitaires
---------------------------------------------------------------------------
local function loadDict(dict)
    if HasAnimDictLoaded(dict) then return true end
    RequestAnimDict(dict)
    local t = GetGameTimer() + 3000
    while not HasAnimDictLoaded(dict) and GetGameTimer() < t do Wait(0) end
    return HasAnimDictLoaded(dict)
end

local function playAnim(a, flag, duration)
    local ped = PlayerPedId()
    if loadDict(a[1]) then
        TaskPlayAnim(ped, a[1], a[2], 4.0, -4.0, duration or -1, flag or 0, 0.0, false, false, false)
    end
end

-- Lance fn apres ms millisecondes, sauf si la session a change entre-temps
local function after(ms, fn)
    local my = token
    SetTimeout(ms, function()
        if session and my == token then fn() end
    end)
end

local function makeCam(entity, def)
    local pos = Layout.Offset(entity, def.offset)
    local tgt = Layout.Offset(entity, def.target)
    local cam = CreateCamWithParams('DEFAULT_SCRIPTED_CAMERA', pos.x, pos.y, pos.z, 0.0, 0.0, 0.0, def.fov, false, 0)
    PointCamAtCoord(cam, tgt.x, tgt.y, tgt.z)
    return cam
end

---------------------------------------------------------------------------
-- etats
---------------------------------------------------------------------------
local function setState(state, duiAction, duiData, enabledIds)
    session.state = state
    if duiAction then DUI.Send(duiAction, duiData) end
    Input.SetEnabled(enabledIds or {})
end

local function toPin()
    session.pin = ''
    local ids = { 'CANCEL', 'CLEAR', 'ENTER', 'R4' }
    for _, d in ipairs(ALL_DIGITS) do ids[#ids + 1] = d end
    setState('PIN', 'pin', { length = 0, max = Config.PinLength }, ids)
end

local function endSession()
    if not session then return end
    token = token + 1
    local s = session
    session = nil

    Input.Close()
    DUI.Send('welcome')

    local ped = PlayerPedId()
    ClearPedTasks(ped)
    FreezeEntityPosition(ped, false)

    RenderScriptCams(false, true, Config.CameraEase, true, true)
    if s.cam2 then DestroyCam(s.cam2, false) end
    if s.cam then DestroyCam(s.cam, false) end
    DisplayRadar(true)
end

local function ejectCard(sound)
    if not session or session.state == 'EJECTING' then return end
    setState('EJECTING', 'ejecting', { sound = sound ~= false })
    Input.Overlay('stop_fx')
    playAnim(ANIM.exit, 0)
    after(1400, endSession)
end

local function startSurprise()
    setState('MAMAN_SURPRISE', 'surprise', {}, { 'CANCEL', 'R4' })
    Input.Overlay('surprise')

    -- la camera "pousse" vers l'ecran pendant la surprise
    session.cam2 = makeCam(session.entity, L.surpriseCamera)
    SetCamActiveWithInterp(session.cam2, session.cam, 900, 1, 1)
    playAnim(ANIM.facepalm, 48, 2800)

    after(Config.SurpriseDuration, function()
        setState('TAKE_CARD', 'take_card', {}, { 'card_slot', 'R4', 'CANCEL' })
        SetCamActiveWithInterp(session.cam, session.cam2, 700, 1, 1)
        playAnim(ANIM.idle, 49)
        after(Config.TakeCardTimeout, function() ejectCard(true) end)
    end)
end

---------------------------------------------------------------------------
-- clics (souris sur l'overlay ou clavier)
---------------------------------------------------------------------------
local function onClick(id)
    if not session then return end
    local st = session.state

    if id == 'ESCAPE' then
        if st == 'IDLE' then endSession()
        elseif st ~= 'INSERTING_CARD' and st ~= 'CHECKING' then ejectCard(true) end
        return
    end
    if not Input.enabled[id] then
        if DIGITS[id] or id:match('^[LR]%d$') then DUI.Send('beep') end -- touche "morte" : simple bip
        return
    end

    if st == 'IDLE' and id == 'card_slot' then
        setState('INSERTING_CARD', 'card_inserting')
        playAnim(ANIM.enter, 0)
        after(Config.CardInsertTime, function()
            DUI.Send('card_accepted')
            playAnim(ANIM.idle, 49)
            after(Config.CardAcceptedTime, toPin)
        end)
    elseif st == 'IDLE' and id == 'CANCEL' then
        endSession()

    elseif st == 'PIN' then
        if DIGITS[id] then
            if #session.pin < Config.PinLength then
                session.pin = session.pin .. id
                DUI.Send('pin_update', { length = #session.pin, max = Config.PinLength })
            else
                DUI.Send('pin_full')
            end
        elseif id == 'CLEAR' then
            session.pin = session.pin:sub(1, -2)
            DUI.Send('pin_update', { length = #session.pin, max = Config.PinLength })
        elseif id == 'CANCEL' or id == 'R4' then
            ejectCard(true)
        elseif id == 'ENTER' then
            if #session.pin == Config.PinLength then
                setState('CHECKING', 'checking')
                TriggerServerEvent('cfx_atm_test:checkPin', session.pin)
                session.pin = ''
            else
                DUI.Send('pin_short')
            end
        end

    elseif st == 'MAMAN_SURPRISE' or st == 'TAKE_CARD' then
        ejectCard(true)
    end
end

RegisterNetEvent('cfx_atm_test:pinResult', function(result, data)
    if not session or session.state ~= 'CHECKING' then return end
    data = data or {}
    if result == 'unlocked_test' then
        startSurprise()
    elseif result == 'locked' then
        setState('LOCKED', 'locked')
        after(2600, function() ejectCard(true) end)
    else
        setState('WRONG_PIN', 'wrong_pin', { attemptsLeft = data.attemptsLeft })
        after(Config.WrongPinTime, toPin)
    end
end)

---------------------------------------------------------------------------
-- debut de session
---------------------------------------------------------------------------
local function startSession(entity)
    if session or not DoesEntityExist(entity) or IsPedInAnyVehicle(PlayerPedId(), false) then return end
    token = token + 1
    session = { entity = entity, state = 'OPENING', pin = '' }
    local my = token

    CreateThread(function()
        local ped = PlayerPedId()
        local stand = Layout.Offset(entity, L.ped.offset)
        local heading = GetEntityHeading(entity)

        TaskGoStraightToCoord(ped, stand.x, stand.y, stand.z, 1.0, 2500, heading, 0.05)
        local t = GetGameTimer() + 2600
        while GetGameTimer() < t and #(GetEntityCoords(ped).xy - stand.xy) > 0.12 do Wait(50) end
        if my ~= token then return end

        SetEntityHeading(ped, heading)
        FreezeEntityPosition(ped, true)
        playAnim(ANIM.idle, 49)

        session.cam = makeCam(entity, L.camera)
        SetCamActive(session.cam, true)
        RenderScriptCams(true, true, Config.CameraEase, true, true)
        DisplayRadar(false)

        setState('IDLE', 'welcome', {}, { 'card_slot', 'CANCEL' })
        Input.Open(entity, onClick)

        -- boucle par frame tant que la session vit
        while session and my == token do
            HideHudAndRadarThisFrame()
            DisableControlAction(0, 200, true) -- pas de menu pause sur Echap
            if Config.ScreenMode ~= 'replace' then DUI.DrawPoly(entity) end
            if Config.Debug then Input.DrawDebug(entity) end
            Wait(0)
        end
    end)
end

---------------------------------------------------------------------------
-- props, ciblage et detection
---------------------------------------------------------------------------
local function spawnProps()
    if not IsModelInCdimage(model) then
        print(('^1[cfx_atm_test] Modele "%s" introuvable : verifie stream/%s.ydr/.ytd/.ytyp (voir tools/blender/README.md)^0')
            :format(Config.Model, Config.Model))
        return
    end
    RequestModel(model)
    while not HasModelLoaded(model) do Wait(0) end
    for _, loc in ipairs(Config.Locations) do
        local obj = CreateObjectNoOffset(model, loc.x, loc.y, loc.z, false, false, false)
        SetEntityHeading(obj, loc.w)
        PlaceObjectOnGroundProperly(obj)
        FreezeEntityPosition(obj, true)
        SetEntityInvincible(obj, true)
        spawned[#spawned + 1] = obj
    end
    SetModelAsNoLongerNeeded(model)
end

-- mode d'interaction : 'world_prompt' (pastille [E] 3D), 'ox_target' ou 'key'
local function interactionMode()
    local t = Config.Target
    if t == 'auto' then
        if GetResourceState('cfx_world_prompt') == 'started' then return 'world_prompt' end
        if GetResourceState('cfx_world_prompt') == 'started' then
        for _, id in pairs(prompts) do pcall(function() exports['cfx_world_prompt']:remove(id) end) end
    end
    if GetResourceState('ox_target') == 'started' then return 'ox_target' end
        return 'key'
    end
    return t
end

-- cfx_world_prompt : une pastille par distributeur, ancree sur la fente de carte
local prompts = {}   -- entite -> id du prompt

local function registerPrompt(obj)
    if prompts[obj] then return end
    local card = Layout.Local('console', 0.185, 0.015, 0.04)
    prompts[obj] = exports['cfx_world_prompt']:register({
        id = ('cfx_atm_test_%d'):format(obj),
        entity = obj,
        offset = vector3(card.x, card.y, card.z),
        dist = Config.InteractDistance,
        canInteract = function() return session == nil end,
        options = {
            { key = 'E', label = 'Utiliser le distributeur', onSelect = function() startSession(obj) end },
        },
    })
end

local function setupWorldPrompt()
    for _, obj in ipairs(spawned) do registerPrompt(obj) end
    -- instances du modele deja placees dans le monde (ymap), enregistrees a l'approche
    while Config.ScanWorldProps do
        local pos = GetEntityCoords(PlayerPedId())
        for _, obj in ipairs(GetGamePool('CObject')) do
            if not prompts[obj] and GetEntityModel(obj) == model and #(pos - GetEntityCoords(obj)) < 50.0 then
                registerPrompt(obj)
            end
        end
        for obj, id in pairs(prompts) do
            if not DoesEntityExist(obj) then
                exports['cfx_world_prompt']:remove(id)
                prompts[obj] = nil
            end
        end
        Wait(2000)
    end
end

local function setupTarget()
    exports.ox_target:addModel(Config.Model, {
        {
            name = 'cfx_atm_test:use',
            icon = 'fa-solid fa-credit-card',
            label = 'Utiliser le distributeur',
            distance = Config.InteractDistance,
            canInteract = function() return session == nil end,
            onSelect = function(data) startSession(data.entity) end,
        },
    })
end

local function closestAtm()
    local pos = GetEntityCoords(PlayerPedId())
    local best, bestDist = nil, Config.InteractDistance
    for _, obj in ipairs(spawned) do
        if DoesEntityExist(obj) then
            local d = #(pos - GetEntityCoords(obj))
            if d < bestDist then best, bestDist = obj, d end
        end
    end
    if Config.ScanWorldProps and not best then
        local obj = GetClosestObjectOfType(pos.x, pos.y, pos.z, Config.InteractDistance, model, false, false, false)
        if obj ~= 0 then best = obj end
    end
    return best
end

local function keyLoop()
    while true do
        local sleep = 500
        if not session then
            local atm = closestAtm()
            if atm then
                sleep = 0
                BeginTextCommandDisplayHelp('STRING')
                AddTextComponentSubstringPlayerName('Appuyez sur ~INPUT_CONTEXT~ pour utiliser le distributeur')
                EndTextCommandDisplayHelp(0, false, false, -1)
                if IsControlJustReleased(0, Config.InteractKey) then startSession(atm) end
            end
        end
        Wait(sleep)
    end
end

CreateThread(function()
    DUI.Create()
    spawnProps()
    -- cfx_world_prompt installe mais pas encore demarre (meme dossier [jdev]) : on l'attend 10 s max
    local t = GetGameTimer() + 10000
    while GetResourceState('cfx_world_prompt') == 'starting' or
          (GetResourceState('cfx_world_prompt') == 'stopped' and GetGameTimer() < t) do Wait(250) end
    local mode = interactionMode()
    print(('[cfx_atm_test] interaction : %s'):format(mode))
    if mode == 'world_prompt' then setupWorldPrompt()
    elseif mode == 'ox_target' then setupTarget()
    else keyLoop() end
end)

AddEventHandler('onResourceStop', function(res)
    if res ~= GetCurrentResourceName() then return end
    if session then endSession() end
    SetNuiFocus(false, false)
    RenderScriptCams(false, false, 0, true, true)
    DUI.Destroy()
    for _, obj in ipairs(spawned) do
        if DoesEntityExist(obj) then DeleteEntity(obj) end
    end
    if GetResourceState('cfx_world_prompt') == 'started' then
        for _, id in pairs(prompts) do pcall(function() exports['cfx_world_prompt']:remove(id) end) end
    end
    if GetResourceState('ox_target') == 'started' then
        pcall(function() exports.ox_target:removeModel(Config.Model, 'cfx_atm_test:use') end)
    end
end)

---------------------------------------------------------------------------
-- /tpatm [n] : se teleporter devant le distributeur n (1 par defaut)
---------------------------------------------------------------------------
RegisterCommand('tpatm', function(_, args)
    local i = tonumber(args[1]) or 1
    local loc = Config.Locations[i]
    if not loc then
        return print(('^1[cfx_atm_test] Distributeur %d inexistant (1-%d)^0'):format(i, #Config.Locations))
    end
    local ped = PlayerPedId()
    -- 1,4 m devant la facade (la facade regarde -Y local du prop)
    local h = math.rad(loc.w)
    local x, y = loc.x + math.sin(h) * 1.4, loc.y - math.cos(h) * 1.4
    DoScreenFadeOut(250); Wait(300)
    SetEntityCoords(ped, x, y, loc.z, false, false, false, false)
    SetEntityHeading(ped, loc.w)
    Wait(300); DoScreenFadeIn(300)
end, false)
TriggerEvent('chat:addSuggestion', '/tpatm', 'Se teleporter au distributeur de test', { { name = 'n', help = 'numero (1 par defaut)' } })
