local function Notify(msg, kind)
    if GetResourceState('ox_lib') == 'started' then
        TriggerEvent('ox_lib:notify', { title = 'M.C.C.A', description = msg, type = kind or 'inform' })
    else
        BeginTextCommandThefeedPost('STRING'); AddTextComponentSubstringPlayerName(msg); EndTextCommandThefeedPostTicker(false, false)
    end
end
RegisterNetEvent('orion_vehicle:notify', Notify)

--- Applique la configuration M.C.C.A à un véhicule (utilisable par un script de garage).
--- @param veh number   entité
--- @param kind string  'mcca' | 'banalisee'
--- @param unit number  numéro d'unité (plaque, indicatif)
local function Prepare(veh, kind, unit)
    if not DoesEntityExist(veh) then return false end
    unit = math.max(0, math.min(99, tonumber(unit) or 1))
    SetVehicleModKit(veh, 0)
    local p = Config.Paint
    if p.metallic then SetVehicleModColor_1(veh, 1, 0, 0) end
    SetVehicleCustomPrimaryColour(veh, p.primary[1], p.primary[2], p.primary[3])
    SetVehicleCustomSecondaryColour(veh, p.secondary[1], p.secondary[2], p.secondary[3])
    SetVehicleExtraColours(veh, p.pearl, p.wheels)
    for id, on in pairs(Config.Extras) do
        if DoesExtraExist(veh, id) then SetVehicleExtra(veh, id, not on) end
    end
    local livery = Config.Liveries[kind] or 0
    if GetVehicleLiveryCount(veh) > livery then SetVehicleLivery(veh, livery) end
    SetVehicleNumberPlateText(veh, Config.Plate.format:format(unit))
    SetVehicleNumberPlateTextIndex(veh, Config.Plate.style)
    SetVehicleWindowTint(veh, Config.WindowTint)
    SetVehicleDirtLevel(veh, 0.0)
    SetVehicleFixed(veh)
    return true
end
exports('Prepare', Prepare)

RegisterNetEvent('orion_vehicle:spawn', function(kind, unit)
    local model = joaat(Config.Model)
    if not IsModelInCdimage(model) or not IsModelAVehicle(model) then
        return Notify(('Modèle %s introuvable : la ressource est-elle bien démarrée ?'):format(Config.Model), 'error')
    end
    RequestModel(model)
    local t = GetGameTimer() + 10000
    while not HasModelLoaded(model) do
        if GetGameTimer() > t then return Notify('Chargement du véhicule trop long, réessaie.', 'error') end
        Wait(50)
    end
    local ped = PlayerPedId()
    local pos = GetOffsetFromEntityInWorldCoords(ped, 0.0, 4.0, 0.5)
    local veh = CreateVehicle(model, pos.x, pos.y, pos.z, GetEntityHeading(ped) + 90.0, true, false)
    SetModelAsNoLongerNeeded(model)
    if veh == 0 then return Notify('Impossible de sortir le véhicule ici.', 'error') end
    SetVehicleOnGroundProperly(veh)
    SetEntityAsMissionEntity(veh, true, true)
    SetVehicleHasBeenOwnedByPlayer(veh, true)
    SetVehicleNeedsToBeHotwired(veh, false)
    Prepare(veh, kind, unit)
    TaskWarpPedIntoVehicle(ped, veh, -1)
    TriggerServerEvent('orion_vehicle:spawned', NetworkGetNetworkIdFromEntity(veh))
    Notify(('%s sortie (unité %02d).'):format(Config.Label, unit), 'success')
end)

-- Rangement : véhicule occupé, sinon le plus proche à moins de 8 m
RegisterNetEvent('orion_vehicle:store', function()
    local ped = PlayerPedId()
    local veh = GetVehiclePedIsIn(ped, false)
    if veh == 0 then
        local best, dist = 0, 8.0
        local me = GetEntityCoords(ped)
        for _, v in ipairs(GetGamePool('CVehicle')) do
            if GetEntityModel(v) == joaat(Config.Model) then
                local d = #(GetEntityCoords(v) - me)
                if d < dist then best, dist = v, d end
            end
        end
        veh = best
    end
    if veh == 0 or GetEntityModel(veh) ~= joaat(Config.Model) then return Notify('Aucun véhicule de service à proximité.', 'error') end
    TriggerServerEvent('orion_vehicle:stored', NetworkGetNetworkIdFromEntity(veh))
end)
