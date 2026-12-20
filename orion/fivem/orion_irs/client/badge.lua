-- ===========================================================================
--  Badge M.C.C.A porté : /badge [ceinture|poitrine|cou|montrer]
-- ===========================================================================
local B = Config.Badge or {}
if B.enabled == false then return end

local obj, spot = nil, nil

local function LoadModel(name)
    local h = joaat(name)
    if not IsModelInCdimage(h) then return nil end
    RequestModel(h)
    local t = GetGameTimer() + 5000
    while not HasModelLoaded(h) and GetGameTimer() < t do Wait(0) end
    return HasModelLoaded(h) and h or nil
end

local function Remove()
    if obj and DoesEntityExist(obj) then DeleteEntity(obj) end
    obj, spot = nil, nil
end

local function Wear(where)
    local s = (B.spots or {})[where]
    if not s then return end
    Remove()
    local h = LoadModel(B.model) or LoadModel(B.fallback or 'prop_fib_badge')
    if not h then return end
    local ped = PlayerPedId()
    local c = GetEntityCoords(ped)
    obj = CreateObject(h, c.x, c.y, c.z + 0.2, true, true, false)
    SetEntityCollision(obj, false, false)
    AttachEntityToEntity(obj, ped, GetPedBoneIndex(ped, s.bone), s.pos.x, s.pos.y, s.pos.z, s.rot.x, s.rot.y, s.rot.z, true, true, false, true, 1, true)
    SetModelAsNoLongerNeeded(h)
    spot = where
end

local function Show()
    local a = B.show or {}
    local h = LoadModel(B.model) or LoadModel(B.fallback or 'prop_fib_badge')
    if not h or not a.dict then return end
    RequestAnimDict(a.dict)
    local t = GetGameTimer() + 3000
    while not HasAnimDictLoaded(a.dict) and GetGameTimer() < t do Wait(0) end
    local ped = PlayerPedId()
    local prev = spot
    Remove()
    local c = GetEntityCoords(ped)
    local hand = CreateObject(h, c.x, c.y, c.z + 0.2, true, true, false)
    SetEntityCollision(hand, false, false)
    AttachEntityToEntity(hand, ped, GetPedBoneIndex(ped, 28422), 0.07, 0.03, -0.02, -90.0, 0.0, 0.0, true, true, false, true, 1, true)
    TaskPlayAnim(ped, a.dict, a.anim, 8.0, -8.0, a.ms or 2500, 49, 0, false, false, false)
    Wait(a.ms or 2500)
    ClearPedSecondaryTask(ped)
    if DoesEntityExist(hand) then DeleteEntity(hand) end
    SetModelAsNoLongerNeeded(h)
    if prev then Wear(prev) end
end

RegisterCommand(B.command or 'badge', function(_, args)
    local a = args[1] and args[1]:lower() or nil
    if not lib.callback.await('orion_irs:badge:allowed', false) then
        lib.notify({ type = 'error', description = 'Badge réservé aux agents du M.C.C.A.' })
        return
    end
    if a == 'montrer' then Show() return end
    if not a and obj then Remove() return end
    Wear(a or B.default or 'ceinture')
end, false)
TriggerEvent('chat:addSuggestion', '/' .. (B.command or 'badge'), 'Badge M.C.C.A', { { name = 'emplacement', help = 'ceinture | poitrine | cou | montrer (vide = porter / ranger)' } })

-- Retiré si le joueur perd son poste au M.C.C.A
RegisterNetEvent('esx:setJob', function()
    if obj then SetTimeout(1500, function()
        if not lib.callback.await('orion_irs:badge:allowed', false) then Remove() end
    end) end
end)
AddEventHandler('onResourceStop', function(r) if r == GetCurrentResourceName() then Remove() end end)
