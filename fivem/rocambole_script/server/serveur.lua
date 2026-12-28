-- Autorité : qui a quelle arme, à quelle cadence, et jusqu'où portent ses effets.
local ressource = GetCurrentResourceName()
local joueurs = {}      -- [src] = { arme, permis = { [id] = true }, tir = ms, jetons, maj, dernier }

local function J(src)
    if not joueurs[src] then joueurs[src] = { permis = {}, tir = 0, jetons = 40.0, maj = GetGameTimer(), dernier = -100000 } end
    return joueurs[src]
end

local function autorise(src, quoi)
    return Config.AccesLibre and quoi == 'menu' or IsPlayerAceAllowed(tostring(src), 'rocambole.' .. quoi)
end

local function peut(src, id) return Armes[id] and (autorise(src, 'menu') or J(src).permis[id]) or false end

local function ox() return Config.Ox and GetResourceState('ox_inventory') == 'started' end
local parNom = {}
for id, a in pairs(Armes) do parNom[a.arme] = id end

local function dire(src, txt)
    if src == 0 then print('[rocambole] ' .. txt) else TriggerClientEvent('rocambole:avis', src, txt) end
end

-- Armes en main ------------------------------------------------------------------------------------
local function equiper(src, id)
    local st = Player(src).state
    st:set('rwm', false, true)
    st:set('rw', id, true)
    J(src).arme = id
end

-- Journal de mise au point
local lignes = {}
local function journal(txt)
    if not Config.Journal then return end
    lignes[#lignes + 1] = os.date('%d/%m %H:%M:%S ') .. txt
    if #lignes > 300 then table.remove(lignes, 1) end
    SaveResourceFile(ressource, 'journal.txt', table.concat(lignes, '\n') .. '\n', -1)
end

RegisterNetEvent('rocambole:journal', function(txt)
    local j, t = J(source), GetGameTimer()
    if type(txt) ~= 'string' or t - (j.journal or -5000) < 1000 then return end
    j.journal = t
    journal(('joueur %s : %s'):format(source, txt:sub(1, 600):gsub('%c', ' ')))
end)

-- Avec ox_inventory : l'arme est un objet, livrée chargée avec un chargeur de réserve
local function donnerObjet(src, id)
    local a, inv = Armes[id], exports.ox_inventory
    if not inv:Items(a.arme) then
        print(('[rocambole_script] %s absente d\'ox_inventory/data/weapons.lua : colle ox_inventory/armes.lua et munitions.lua (voir README)'):format(a.arme))
        return false
    end
    if not inv:CanCarryItem(src, a.arme, 1) then return false, 'Pas assez de place dans l\'inventaire' end
    local ok, res = inv:AddItem(src, a.arme, 1, a.munition and { ammo = a.mun } or nil)
    journal(('don de %s au joueur %s : %s'):format(a.arme, src, ok and 'ok' or tostring(res)))
    if not ok then return false, 'ox_inventory a refusé l\'arme : ' .. tostring(res) end
    if a.munition and inv:CanCarryItem(src, a.munition, a.mun) then inv:AddItem(src, a.munition, a.mun) end
    return true, nil, type(res) == 'table' and (res.slot or res[1] and res[1].slot) or nil
end

local function donner(src, id)
    src, id = tonumber(src), tonumber(id)
    if not src or not Armes[id] or not GetPlayerName(src) then return false end
    if ox() then return donnerObjet(src, id) end
    J(src).permis[id] = true
    equiper(src, id)
    return true
end

local function retirer(src, id)     -- sans id : tout
    src, id = tonumber(src), tonumber(id)
    if not src or not joueurs[src] then return false end
    if ox() then
        for i, a in pairs(Armes) do
            local n = (not id or i == id) and exports.ox_inventory:GetItemCount(src, a.arme) or 0
            if n > 0 then exports.ox_inventory:RemoveItem(src, a.arme, n) end
        end
        return true
    end
    if id then J(src).permis[id] = nil else J(src).permis = {} end
    if J(src).arme and (not id or J(src).arme == id) then equiper(src, nil) end
    return true
end

exports('Donner', donner)
exports('Retirer', retirer)
exports('Arme', function(src) return joueurs[src] and joueurs[src].arme end)

local function prendre(src, id)
    if not ox() then return equiper(src, id) end
    local a = Armes[id]
    if exports.ox_inventory:GetItemCount(src, a.arme) > 0 then
        dire(src, a.nom .. ' : déjà dans ton inventaire')
        return TriggerClientEvent('rocambole:sortir', src, a.arme)
    end
    local ok, raison, case = donnerObjet(src, id)
    dire(src, ok and a.nom .. ' : dans ton inventaire' or raison or 'Arme absente d\'ox_inventory')
    if ok then TriggerClientEvent('rocambole:sortir', src, a.arme, case) end
end

RegisterNetEvent('rocambole:ox', function()       -- on ne croit que l'inventaire
    local src = source
    if not ox() then return end
    local w = exports.ox_inventory:GetCurrentWeapon(src)
    local id = w and parNom[w.name] or nil
    if J(src).arme ~= id then equiper(src, id) end
end)

-- Munitions et usure sont retirées de l'objet par paquets : une mitrailleuse tire 14 fois par seconde
local function vider(src)
    local j = joueurs[src]
    local d = j and j.du
    if not d then return end
    j.du = nil
    local inv = exports.ox_inventory
    local w = inv:GetSlot(src, d.case)
    if not w or w.name ~= d.nom then return end
    local m = w.metadata
    if d.mun > 0 and m.ammo then m.ammo = math.max(0, m.ammo - d.mun) end
    if m.durability then m.durability = math.max(0, m.durability - d.usure) end
    inv:SetMetadata(src, d.case, m)
end

local function payer(src, j, a, n)      -- faux : pas l'arme en main, plus de munitions, ou arme cassée
    if not ox() then return true end
    local w = exports.ox_inventory:GetCurrentWeapon(src)
    if not w or w.name ~= a.arme then return false end
    if j.du and j.du.case ~= w.slot then vider(src) end
    local d = j.du or { case = w.slot, nom = w.name, mun = 0, usure = 0 }
    if (w.metadata.durability or 100) - d.usure <= 0 then return false end
    if a.munition and not Config.MunitionsInfinies then
        if (w.metadata.ammo or 0) - d.mun < n then return false end
        d.mun = d.mun + n
    end
    d.usure = d.usure + a.usure * n
    if not j.du then
        j.du = d
        SetTimeout(300, function() vider(src) end)
    end
    return true
end

RegisterNetEvent('rocambole:prendre', function(id)
    local src = source
    if type(id) == 'number' and peut(src, id) then prendre(src, id) end
end)

RegisterNetEvent('rocambole:ranger', function()
    if joueurs[source] and joueurs[source].arme and not ox() then equiper(source, nil) end
end)

RegisterNetEvent('rocambole:mode', function(alt)
    local j = joueurs[source]
    if j and j.arme and Armes[j.arme].bascule then Player(source).state:set('rwm', alt == true, true) end
end)

local function menu(src)
    if autorise(src, 'menu') then return TriggerClientEvent('rocambole:menu', src, true) end
    local l, n = {}, 0
    for id in pairs(J(src).permis) do l[tostring(id)] = true n = n + 1 end
    if n > 0 then TriggerClientEvent('rocambole:menu', src, l) else dire(src, 'Tu n\'as aucune arme rocambolesque') end
end
RegisterNetEvent('rocambole:menu', function() menu(source) end)

-- Relais des tirs -----------------------------------------------------------------------------------
local function vec(v)
    return type(v) == 'vector3' and v.x == v.x and v.y == v.y and v.z == v.z and math.abs(v.x) < 20000 and math.abs(v.y) < 20000 and math.abs(v.z) < 5000
end

local function relayer(src, evenement, ...)
    local ici = GetEntityCoords(GetPlayerPed(src))
    for _, p in ipairs(GetPlayers()) do
        local n = tonumber(p)
        if n ~= src then
            local ped = GetPlayerPed(p)
            if ped ~= 0 and #(GetEntityCoords(ped) - ici) < Config.PorteeReseau then TriggerClientEvent(evenement, n, src, ...) end
        end
    end
end

local MODES = { meche = 300, charge = 300, soupape = 500, pose = 400, feu = 110, rappel = 300, rate = false, soi = false }

RegisterNetEvent('rocambole:tir', function(id, t)
    local src = source
    local j = joueurs[src]
    if not j or j.arme ~= id or type(t) ~= 'table' then return end
    if not (vec(t.o) and vec(t.d) and vec(t.p)) or type(t.s) ~= 'number' or #t.d > 1.05 then return end
    if t.m ~= nil and (type(t.m) ~= 'string' or #t.m > 8) then return end
    if t.n ~= nil and type(t.n) ~= 'number' then return end
    local a, maintenant = Armes[id], GetGameTimer()
    if #(t.o - GetEntityCoords(GetPlayerPed(src))) > (t.m == 'feu' and a.portee or 12.0) then return end
    local special = t.m and MODES[t.m]
    local cle = special and t.m or 'tir'
    j.tirs = j.tirs or {}
    -- marge de 40 % : le réseau regroupe parfois deux tirs
    if maintenant - (j.tirs[cle] or -100000) < (special or a.cadence) * 0.6 then return end
    j.tirs[cle] = maintenant
    if (not special or t.m == 'pose') and not payer(src, j, a, tonumber(tostring(t.m):match('^salve([1-8])$')) or 1) then return end
    if t.m ~= 'charge' and t.m ~= 'meche' then j.dernier, j.derniereArme = maintenant, id end
    relayer(src, 'rocambole:tir', id, { o = t.o, d = t.d, p = t.p, n = t.n, m = t.m, s = t.s })
end)

RegisterNetEvent('rocambole:effet', function(id, nom, d)
    local src = source
    local j = joueurs[src]
    local a = Armes[id]
    if not j or not a or type(d) ~= 'table' or type(nom) ~= 'string' then return end
    local p = a.effets[nom]
    if not p or p.type == 'explosion' or not vec(d.p) or (d.d ~= nil and not (vec(d.d) and #d.d <= 1.05)) or (d.n ~= nil and type(d.n) ~= 'number') then return end
    -- un effet suit forcément un tir récent de la même arme
    local maintenant = GetGameTimer()
    if j.derniereArme ~= id or maintenant - j.dernier > 20000 then return end
    if #(d.p - GetEntityCoords(GetPlayerPed(src))) > a.portee + 40.0 then return end
    j.jetons = math.min(40.0, j.jetons + (maintenant - j.maj) * 0.02)
    j.maj = maintenant
    if j.jetons < 1 then return end
    j.jetons = j.jetons - 1
    relayer(src, 'rocambole:effet', id, nom, { p = d.p, d = d.d, n = d.n })
end)

-- Parapluie ouvert : les balles venant de face sont annulées
AddEventHandler('weaponDamageEvent', function(tireur, ev)
    local cibles = ev.hitGlobalIds and #ev.hitGlobalIds > 0 and ev.hitGlobalIds or { ev.hitGlobalId }
    for _, n in ipairs(cibles) do
        local ent = n and n ~= 0 and NetworkGetEntityFromNetworkId(n) or 0
        if ent ~= 0 and DoesEntityExist(ent) then
            for src, j in pairs(joueurs) do
                if j.arme == 43 and GetPlayerPed(src) == ent and Player(src).state.rwm then
                    local v = GetEntityCoords(GetPlayerPed(tireur)) - GetEntityCoords(ent)
                    local h = math.rad(GetEntityHeading(ent))
                    local l = math.sqrt(v.x * v.x + v.y * v.y)
                    if l > 0.1 and (v.x * -math.sin(h) + v.y * math.cos(h)) / l > 0.45 then
                        CancelEvent()
                        TriggerClientEvent('rocambole:pare', -1, src)
                    end
                end
            end
        end
    end
end)

-- Commandes ---------------------------------------------------------------------------------------------
local function admin(src) return src == 0 or IsPlayerAceAllowed(tostring(src), 'rocambole.admin') end

RegisterCommand('rw', function(src, args)
    if src == 0 then return end
    local id = tonumber(args[1])
    if not id then return menu(src) end
    if peut(src, id) then prendre(src, id) else dire(src, 'Arme inconnue ou non autorisée') end
end, false)

RegisterCommand('rwdonner', function(src, args)
    if not admin(src) then return dire(src, 'Réservé aux admins') end
    if donner(args[1], args[2]) then dire(src, ('%s reçoit : %s'):format(GetPlayerName(tonumber(args[1])), Armes[tonumber(args[2])].nom))
    else dire(src, 'Usage : /rwdonner <id joueur> <n° arme>') end
end, false)

RegisterCommand('rwretirer', function(src, args)
    if not admin(src) then return dire(src, 'Réservé aux admins') end
    if not retirer(args[1], args[2]) then dire(src, 'Usage : /rwretirer <id joueur> [n° arme]') end
end, false)

-- Réglages de position ------------------------------------------------------------------------------------
local ajustements = json.decode(LoadResourceFile(ressource, 'ajustements.json') or '{}') or {}

RegisterCommand('rwajuste', function(src)
    if src ~= 0 and admin(src) then TriggerClientEvent('rocambole:ajuster', src) end
end, false)

RegisterNetEvent('rocambole:ajustement', function(id, v)
    if not admin(source) or not Armes[id] or type(v) ~= 'table' then return end
    local r = {}
    for i = 1, 6 do r[i] = math.max(-360.0, math.min(360.0, tonumber(v[i]) or 0.0)) end
    ajustements[tostring(id)] = r
    SaveResourceFile(ressource, 'ajustements.json', json.encode(ajustements), -1)
    TriggerClientEvent('rocambole:ajustements', -1, ajustements)
end)

RegisterNetEvent('rocambole:pret', function()
    J(source)
    TriggerClientEvent('rocambole:ajustements', source, ajustements)
end)

AddEventHandler('playerDropped', function()
    joueurs[source] = nil
    TriggerClientEvent('rocambole:parti', -1, source)
end)

AddEventHandler('onResourceStop', function(r)
    if r ~= ressource then return end
    for src, j in pairs(joueurs) do
        if j.arme then
            Player(src).state:set('rw', nil, true)
            Player(src).state:set('rwm', false, true)
        end
    end
end)

CreateThread(function()
    Wait(5000)
    local n = 0
    if ox() then for _, a in pairs(Armes) do if exports.ox_inventory:Items(a.arme) then n = n + 1 end end end
    journal(('démarrage : ox_inventory %s, %d armes déclarées'):format(GetResourceState('ox_inventory'), n))
end)
