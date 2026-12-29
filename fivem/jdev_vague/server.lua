local FICHIER = 'chemins.json'
local trajets = json.decode(LoadResourceFile(GetCurrentResourceName(), FICHIER) or '{}') or {}
local vague                                 -- { pts, depart, vitesse, tranches, reste, duree }
local attente, demandes, diags = {}, {}, {} -- joueurs dont on attend une réponse
local serie = 0

local function repondre(src, texte)
    if not src or src == 0 then print('[jdev_vague] ' .. texte)
    elseif GetResourceState('ox_lib') == 'started' then TriggerClientEvent('ox_lib:notify', src, { title = 'Vague', description = texte, duration = 7000 })
    else TriggerClientEvent('chat:addMessage', src, { args = { 'Vague', texte } }) end
end

local function liste()
    local l = {}
    for nom in pairs(trajets) do l[#l + 1] = nom end
    table.sort(l)
    return #l > 0 and table.concat(l, ', ') or Config.Textes.aucun
end

-- n'accepte que des suites de points plausibles
local function verifier(pts)
    if type(pts) ~= 'table' or #pts < 2 or #pts > 600 then return end
    local r, l = {}, 0.0
    for i, p in ipairs(pts) do
        if type(p) ~= 'table' then return end
        local q = {}
        for k = 1, 3 do
            local v = tonumber(p[k])
            if not v or v ~= v or math.abs(v) > 20000 then return end
            q[k] = math.floor(v * 100 + 0.5) / 100
        end
        if i > 1 then
            local d = math.sqrt((q[1] - r[#r][1]) ^ 2 + (q[2] - r[#r][2]) ^ 2)
            if d > 400 then return end
            l = l + d
        end
        if i == 1 or q[1] ~= r[#r][1] or q[2] ~= r[#r][2] then r[#r + 1] = q end
    end
    if l < 80 then return nil, true end
    return r, l
end

local function etat(filmer)
    if not vague then return false end
    return { pts = vague.pts, t = GetGameTimer() - vague.depart, v = vague.vitesse, n = vague.tranches, r = vague.reste, cine = filmer }
end

local function arreter()
    if not vague then return false end
    vague, serie = nil, serie + 1
    TriggerClientEvent('jdev_vague:etat', -1, false)
    TriggerEvent('jdev_vague:finie')
    return true
end

-- filmer : nil, 'tous' ou l'identifiant d'un joueur
local function demarrer(pts, filmer, o)
    o = o or {}
    serie = serie + 1
    local mien = serie
    vague = { pts = pts, vitesse = (o.vitesse or Config.Vitesse) + 0.0, tranches = o.tranches or Config.Tranches, reste = (o.reste or Config.Reste) + 0.0,
        depart = GetGameTimer() + math.floor((o.preparation or Config.Preparation) * 1000) }
    for _, id in ipairs(GetPlayers()) do
        id = tonumber(id)
        TriggerClientEvent('jdev_vague:etat', id, etat(filmer == 'tous' or filmer == id))
    end
    local c = Chemin.nouveau(pts)
    local fin = vague.depart - GetGameTimer() + math.floor(Chemin.duree(c, vague.vitesse, vague.reste) * 1000)
    SetTimeout(math.floor(vague.depart - GetGameTimer() + c.l / vague.vitesse * 1000), function() if serie == mien then TriggerEvent('jdev_vague:arrivee') end end)
    SetTimeout(fin + 500, function() if serie == mien then arreter() end end)
end

-- Pour une autre ressource, côté serveur :
--   exports.jdev_vague:lancer('canal', { cine = 'tous', vitesse = 24, tranches = 3, preparation = 4 })
--   exports.jdev_vague:lancer({ { x, y, z }, { x, y, z }, ... })
-- Renvoie true si la vague part. Événements serveur : jdev_vague:arrivee (bout du trajet), jdev_vague:finie (eau retirée).
function lancer(trajet, options)
    if vague then return false, 'en cours' end
    local pts = verifier(type(trajet) == 'string' and trajets[trajet:lower()] or trajet)
    if not pts then return false, 'trajet' end
    demarrer(pts, options and options.cine, options)
    return true
end
_G.arreter = arreter

local function commande(src, nom, filmer)
    if vague then return repondre(src, Config.Textes.enCours:format(Config.CommandeStop)) end
    if nom then
        local ok = lancer(nom, { cine = filmer })
        return repondre(src, ok and Config.Textes.lance:format(Config.Preparation) or Config.Textes.inconnu:format(liste()))
    end
    if src == 0 then return repondre(src, Config.Textes.inconnu:format(liste())) end
    attente[src] = { quoi = 'ici', filmer = filmer }
    TriggerClientEvent('jdev_vague:ici', src)
end

RegisterCommand(Config.CommandeVague, function(src, args) commande(src, args[1]) end, true)

RegisterCommand(Config.CommandeCine, function(src, args)
    local nom, tous = args[1], args[2] == 'tous'
    if nom == 'tous' then nom, tous = nil, true end
    commande(src, nom, (tous or src == 0) and 'tous' or src)
end, true)

RegisterCommand(Config.CommandeStop, function(src) repondre(src, arreter() and Config.Textes.arretee or Config.Textes.rien) end, true)
RegisterCommand(Config.CommandeListe, function(src) repondre(src, liste()) end, true)

RegisterCommand(Config.CommandeTracer, function(src, args)
    if src == 0 then return end
    local a = attente[src]
    if a and a.quoi == 'trace' then return TriggerClientEvent('jdev_vague:tracer', src, false) end
    local nom = args[1] and args[1]:lower():gsub('[^%w_%-]', ''):sub(1, 30)
    if not nom or nom == '' or nom == 'tous' then return repondre(src, Config.Textes.nom:format(Config.CommandeTracer)) end
    attente[src] = { quoi = 'trace', nom = nom }
    TriggerClientEvent('jdev_vague:tracer', src, true)
    repondre(src, Config.Textes.trace:format(nom, Config.CommandeTracer))
end, true)

RegisterNetEvent('jdev_vague:chemin', function(pts)
    local src = source
    local a = attente[src]
    if not a then return end                -- seulement en réponse à une commande autorisée
    attente[src] = nil
    local r, l = verifier(pts)
    if not r then return repondre(src, Config.Textes.tropCourt) end
    if a.quoi == 'trace' then
        trajets[a.nom] = r
        SaveResourceFile(GetCurrentResourceName(), FICHIER, json.encode(trajets), -1)
        repondre(src, Config.Textes.sauve:format(a.nom, math.floor(l)))
    elseif not vague then
        demarrer(r, a.filmer)
        repondre(src, Config.Textes.lance:format(Config.Preparation))
    end
end)

RegisterCommand(Config.CommandeDiag, function(src)
    for _, id in ipairs(src == 0 and GetPlayers() or { src }) do
        diags[tonumber(id)] = true
        TriggerClientEvent('jdev_vague:diag', tonumber(id))
    end
    repondre(src, Config.Textes.diag)
end, true)

RegisterNetEvent('jdev_vague:diag', function(texte)
    local src = source
    if not diags[src] or type(texte) ~= 'string' then return end
    diags[src] = nil
    local avant = LoadResourceFile(GetCurrentResourceName(), 'journal.txt') or ''
    local ligne = ('%s joueur %d : %s\n'):format(os.date('%d/%m %H:%M:%S'), src, texte:sub(1, 900):gsub('%c', ' '))
    SaveResourceFile(GetCurrentResourceName(), 'journal.txt', (avant .. ligne):sub(-20000), -1)
end)

-- un joueur qui arrive demande l'état : une réponse toutes les 2 secondes au plus
RegisterNetEvent('jdev_vague:demande', function()
    local src = source
    local t = GetGameTimer()
    if demandes[src] and t - demandes[src] < 2000 then return end
    demandes[src] = t
    TriggerClientEvent('jdev_vague:etat', src, etat(false))
end)

AddEventHandler('playerDropped', function() demandes[source], diags[source], attente[source] = nil, nil, nil end)
