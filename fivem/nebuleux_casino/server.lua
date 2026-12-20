-- /orion_statue [on|off] : deploie / range la statue du croupier pour tous les joueurs
GlobalState.orionStatue = Config.Statue.StartDeployed and true or false

RegisterCommand('orion_statue', function(src, args)
    local a = (args[1] or ''):lower()
    local v
    if a == 'on' then v = true elseif a == 'off' then v = false else v = not GlobalState.orionStatue end
    GlobalState.orionStatue = v
    local msg = v and 'Statue du croupier deployee : le Orion est OUVERT !' or 'Statue du croupier rangee.'
    if src > 0 then TriggerClientEvent('chat:addMessage', src, { args = { 'Orion', msg } }) else print('[orion] ' .. msg) end
end, Config.Statue.AdminOnly)
