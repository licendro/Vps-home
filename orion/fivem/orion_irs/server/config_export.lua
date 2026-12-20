if not Guard.ok then return end
-- Exports utilisés par le cœur JS (server/core.js) de la même ressource.

exports('Orion_GetConfig', function(cb) cb(Config) end)
exports('Orion_GetBridgeConfig', function(cb) cb(BridgeConfig) end)

-- Identifiant ESX du personnage connecté (appel synchrone, sans attente).
exports('Orion_GetIdentifier', function(src)
    local xPlayer = ESX.GetPlayerFromId(tonumber(src))
    return xPlayer and xPlayer.identifier or nil
end)
