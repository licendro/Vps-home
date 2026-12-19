local prompts = {}
local nextId = 1

-- Mapping touches lisibles -> Control Index GTA V
local KEY_MAP = {
    E = 38,
    G = 47,
    F = 23,
    H = 74,
    R = 45,
    X = 73,
    K = 311,
    L = 182
}

-- Enregistre un point d'interaction 3D
-- exports['cfx_world_prompt']:register({ coords = vector3(...), dist = 2.2, options = { { key='E', label='Utiliser', onSelect=function() end } } })
local function registerPrompt(data)
    local id = data.id or ('prompt_' .. nextId)
    nextId = nextId + 1
    prompts[id] = {
        id = id,
        coords = data.coords,
        entity = data.entity,
        offset = data.offset or vector3(0.0, 0.0, 0.0),
        dist = data.dist or 2.0,
        lookCheck = data.lookCheck ~= false,
        canInteract = data.canInteract,
        options = data.options or {}
    }
    return id
end

local function removePrompt(id)
    prompts[id] = nil
end

exports('register', registerPrompt)
exports('remove', removePrompt)

-- Vérifie si le joueur regarde globalement vers l'objet (produit scalaire)
local function isLookingAt(camCoords, camRot, targetCoords, minDot)
    local radZ = math.rad(camRot.z)
    local radX = math.rad(camRot.x)
    local forward = vector3(
        -math.sin(radZ) * math.abs(math.cos(radX)),
         math.cos(radZ) * math.abs(math.cos(radX)),
         math.sin(radX)
    )
    local dir = targetCoords - camCoords
    local len = #dir
    if len == 0.0 then return true end
    dir = dir / len
    local dot = (forward.x * dir.x) + (forward.y * dir.y) + (forward.z * dir.z)
    return dot >= (minDot or 0.65)
end

local wasShowing = false

CreateThread(function()
    while true do
        local ped = PlayerPedId()
        local pCoords = GetEntityCoords(ped)
        local camCoords = GetGameplayCamCoord()
        local camRot = GetGameplayCamRot(2)

        local closest, closestDist = nil, 999.0

        for _, p in pairs(prompts) do
            local target = p.coords
            if p.entity and DoesEntityExist(p.entity) then
                target = GetOffsetFromEntityInWorldCoords(p.entity, p.offset.x, p.offset.y, p.offset.z)
            end

            local d = #(pCoords - target)
            if d <= p.dist and d < closestDist then
                if (not p.canInteract or p.canInteract()) and (not p.lookCheck or isLookingAt(camCoords, camRot, target, 0.55)) then
                    closest = { data = p, world = target }
                    closestDist = d
                end
            end
        end

        if closest then
            local onScreen, sx, sy = GetScreenCoordFromWorldCoord(closest.world.x, closest.world.y, closest.world.z)
            if onScreen then
                local visibleOptions = {}
                for _, opt in ipairs(closest.data.options) do
                    if not opt.canInteract or opt.canInteract() then
                        visibleOptions[#visibleOptions + 1] = {
                            key = string.upper(opt.key),
                            label = opt.label
                        }
                        local ctrl = KEY_MAP[string.upper(opt.key)]
                        if ctrl and IsControlJustReleased(0, ctrl) then
                            if opt.onSelect then
                                opt.onSelect(closest.data)
                            end
                        end
                    end
                end

                if #visibleOptions > 0 then
                    SendNUIMessage({
                        action = 'show',
                        x = sx * 100.0,
                        y = sy * 100.0,
                        options = visibleOptions
                    })
                    wasShowing = true
                elseif wasShowing then
                    SendNUIMessage({ action = 'hide' })
                    wasShowing = false
                end
            elseif wasShowing then
                SendNUIMessage({ action = 'hide' })
                wasShowing = false
            end
            Wait(0)
        else
            if wasShowing then
                SendNUIMessage({ action = 'hide' })
                wasShowing = false
            end
            Wait(350)
        end
    end
end)
