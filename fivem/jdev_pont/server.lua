local depart                    -- instant (GetGameTimer) du début de la chute, nil quand le pont est intact
local explosion                 -- nom de l'explosion en cours, voir Config.Explosions
local demandes, diags = {}, {}

local function repondre(src, texte)
    if src == 0 then print('[jdev_pont] ' .. texte)
    elseif GetResourceState('ox_lib') == 'started' then TriggerClientEvent('ox_lib:notify', src, { title = 'Pont', description = texte, duration = 7000 })
    else TriggerClientEvent('chat:addMessage', src, { args = { 'Pont', texte } }) end
end

local function ecoule() return depart and GetGameTimer() - depart or false end

local function choix()
    local l = {}
    for nom in pairs(Config.Explosions) do l[#l + 1] = nom end
    table.sort(l)
    return table.concat(l, ', ')
end

-- filmer : nil, 'moi' ou 'tous'
local function lancer(src, nom, filmer)
    nom = (nom or Config.Defaut):lower()
    if not Config.Explosions[nom] then return repondre(src, Config.Textes.inconnue:format(choix())) end
    if depart then return repondre(src, Config.Textes.dejaDetruit:format(Config.CommandeReparer)) end
    depart, explosion = GetGameTimer() + math.floor(Config.Preparation * 1000), nom
    for _, id in ipairs(GetPlayers()) do
        id = tonumber(id)
        TriggerClientEvent('jdev_pont:etat', id, ecoule(), explosion, filmer == 'tous' or (filmer == 'moi' and id == src))
    end
    repondre(src, Config.Textes.lance:format(Config.Preparation))
end

RegisterCommand(Config.CommandeExploser, function(src, args) lancer(src, args[1]) end, true)

-- /pont_cine milieu        : filmé pour celui qui tape la commande
-- /pont_cine milieu tous   : filmé pour tous les joueurs
RegisterCommand(Config.CommandeCine, function(src, args)
    local nom, tous = args[1], args[2] == 'tous'
    if nom == 'tous' then nom, tous = nil, true end
    lancer(src, nom, (tous or src == 0) and 'tous' or 'moi')
end, true)

RegisterCommand(Config.CommandeReparer, function(src)
    if not depart then return repondre(src, Config.Textes.dejaIntact) end
    depart, explosion = nil, nil
    TriggerClientEvent('jdev_pont:etat', -1, false)
    repondre(src, Config.Textes.repare)
end, true)

RegisterCommand(Config.CommandeAller, function(src)
    if src == 0 then return end
    local ped = GetPlayerPed(src)
    if ped and ped ~= 0 then SetEntityCoords(ped, -405.4, -2323.7, 63.6, false, false, false, false) end
end, true)

RegisterCommand(Config.CommandeLointain, function(src)
    if src ~= 0 then TriggerClientEvent('jdev_pont:lointain', src) end
end, true)

-- depuis la console : interroge tous les joueurs
RegisterCommand(Config.CommandeDiag, function(src)
    for _, id in ipairs(src == 0 and GetPlayers() or { src }) do
        diags[tonumber(id)] = true
        TriggerClientEvent('jdev_pont:diag', tonumber(id))
    end
    repondre(src, Config.Textes.diag)
end, true)

RegisterNetEvent('jdev_pont:diag', function(texte)
    local src = source
    if not diags[src] or type(texte) ~= 'string' then return end
    diags[src] = nil
    local avant = LoadResourceFile(GetCurrentResourceName(), 'journal.txt') or ''
    local ligne = ('%s joueur %d : %s\n'):format(os.date('%d/%m %H:%M:%S'), src, texte:sub(1, 900):gsub('%c', ' '))
    SaveResourceFile(GetCurrentResourceName(), 'journal.txt', (avant .. ligne):sub(-20000), -1)
end)

-- un joueur qui arrive demande l'état : une réponse toutes les 2 secondes au plus
RegisterNetEvent('jdev_pont:demande', function()
    local src = source
    local t = GetGameTimer()
    if demandes[src] and t - demandes[src] < 2000 then return end
    demandes[src] = t
    TriggerClientEvent('jdev_pont:etat', src, ecoule(), explosion)
end)

AddEventHandler('playerDropped', function() demandes[source], diags[source] = nil, nil end)
