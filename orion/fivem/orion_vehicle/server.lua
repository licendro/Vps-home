local active = {} -- [source] = netId du véhicule sorti

local function Notify(src, msg, kind) TriggerClientEvent('orion_vehicle:notify', src, msg, kind) end

local ESX
local function Allowed(src)
    if GetResourceState('orion_irs') == 'started' then
        local ok, res = pcall(function() return exports.orion_irs:IsMccaAgent(src) end)
        if ok then return res == true end
    end
    ESX = ESX or (GetResourceState('es_extended') == 'started' and exports.es_extended:getSharedObject() or nil)
    local xp = ESX and ESX.GetPlayerFromId(src)
    if not xp or not xp.job or xp.job.name ~= Config.Fallback.job then return false end
    for _, g in ipairs(Config.Fallback.grades) do if xp.job.grade_name == g then return true end end
    return false
end
exports('IsAllowed', Allowed)

local function Remove(netId)
    local ent = netId and NetworkGetEntityFromNetworkId(netId) or 0
    if ent ~= 0 and DoesEntityExist(ent) then DeleteEntity(ent) return true end
    return false
end

RegisterCommand(Config.Command, function(src, args)
    if src == 0 then return print('[orion_vehicle] commande à utiliser en jeu') end
    if not Allowed(src) then return end -- réservé, sans message
    local kind = (args[1] == 'banalisee' or args[1] == 'banalisée') and 'banalisee' or 'mcca'
    local unit = tonumber(args[2]) or (src % 100)
    if Config.MaxPerAgent > 0 and active[src] then Remove(active[src]); active[src] = nil end
    TriggerClientEvent('orion_vehicle:spawn', src, kind, math.floor(unit))
end, false)

RegisterCommand(Config.StoreCommand, function(src)
    if src == 0 or not Allowed(src) then return end
    TriggerClientEvent('orion_vehicle:store', src)
end, false)

RegisterNetEvent('orion_vehicle:spawned', function(netId)
    local src = source
    if not Allowed(src) or type(netId) ~= 'number' then return end
    local ent = NetworkGetEntityFromNetworkId(netId)
    if ent == 0 or GetEntityModel(ent) ~= joaat(Config.Model) then return end
    active[src] = netId
end)

RegisterNetEvent('orion_vehicle:stored', function(netId)
    local src = source
    if not Allowed(src) or type(netId) ~= 'number' then return end
    local ent = NetworkGetEntityFromNetworkId(netId)
    if ent == 0 or GetEntityModel(ent) ~= joaat(Config.Model) then return end
    local ped = GetPlayerPed(src)
    if #(GetEntityCoords(ped) - GetEntityCoords(ent)) > 10.0 then return end
    DeleteEntity(ent)
    for s, n in pairs(active) do if n == netId then active[s] = nil end end
    Notify(src, 'Véhicule de service rangé.', 'success')
end)

AddEventHandler('playerDropped', function()
    local src = source
    if active[src] then Remove(active[src]); active[src] = nil end
end)
