-- Coffres / portes a code, distributeurs, armurerie : toute la logique d'autorite est ici.
-- Le client n'envoie que des intentions ; codes, stocks, argent et armes sont verifies cote serveur.

local ESX = GetResourceState('es_extended') ~= 'missing' and exports.es_extended:getSharedObject() or nil
local inv = exports.ox_inventory

---------------------------------------------------------------------------
-- utilitaires
---------------------------------------------------------------------------
local function xp(src) return ESX and ESX.GetPlayerFromId(src) or nil end

local function identifier(src)
    local x = xp(src)
    return (x and x.identifier) or GetPlayerIdentifierByType(src, 'license') or ('src:' .. src)
end

local function charName(src)
    local x = xp(src)
    return (x and x.getName and x.getName()) or GetPlayerName(src)
end

local function isAdmin(src)
    local x = xp(src)
    return x ~= nil and Config.AdminGroups[x.getGroup()] == true
end

-- jobs = { metier = grade_min } ; nil ou vide = refuse (sauf admin)
local function hasJob(src, jobs)
    if isAdmin(src) then return true end
    local x = xp(src)
    if not x or not jobs then return false end
    local min = jobs[x.job.name]
    return min ~= nil and (x.job.grade or 0) >= min
end

local function notify(src, msg, typ)
    TriggerClientEvent('ox_lib:notify', src, { title = 'Distributeur / securite', description = msg, type = typ or 'inform' })
end

local function isNear(src, coords, dist)
    return #(GetEntityCoords(GetPlayerPed(src)) - vector3(coords.x, coords.y, coords.z)) <= (dist or 3.0)
end

local function count(src, item) return inv:Search(src, 'count', item) or 0 end

local function now() return os.time() end

---------------------------------------------------------------------------
-- base de donnees
---------------------------------------------------------------------------
MySQL.ready(function()
    MySQL.query.await([[CREATE TABLE IF NOT EXISTS cfx_coded_doors (
        id VARCHAR(64) PRIMARY KEY, code_hash VARCHAR(255) NOT NULL, digits VARCHAR(16) NOT NULL,
        updated_by VARCHAR(64) NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)]])
    MySQL.query.await([[CREATE TABLE IF NOT EXISTS cfx_vending (
        id VARCHAR(96) PRIMARY KEY, cash INT NOT NULL DEFAULT 0, stock LONGTEXT NOT NULL, forced_until INT NOT NULL DEFAULT 0)]])
    MySQL.query.await([[CREATE TABLE IF NOT EXISTS cfx_armory_slots (
        rack_id VARCHAR(64) NOT NULL, slot INT NOT NULL, weapon VARCHAR(64) NOT NULL, metadata LONGTEXT NULL,
        PRIMARY KEY (rack_id, slot))]])
    MySQL.query.await([[CREATE TABLE IF NOT EXISTS cfx_armory_log (
        id INT AUTO_INCREMENT PRIMARY KEY, rack_id VARCHAR(64) NOT NULL, slot INT NOT NULL, action VARCHAR(16) NOT NULL,
        weapon VARCHAR(64) NULL, serial VARCHAR(64) NULL, identifier VARCHAR(64) NULL, name VARCHAR(128) NULL,
        at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX (serial))]])

    -- codes par defaut (haches bcrypt) pour les coffres/portes jamais configures
    for _, s in ipairs(Config.Safes) do
        local row = MySQL.single.await('SELECT id FROM cfx_coded_doors WHERE id = ?', { s.id })
        if not row then
            MySQL.insert.await('INSERT INTO cfx_coded_doors (id, code_hash, digits) VALUES (?, ?, ?)',
                { s.id, GetPasswordHash(s.defaultCode), s.defaultCode })
        end
    end
    for _, a in ipairs(Config.Armories) do RefreshRack(a.id) end
    print('[cfx_atm_test] modules prets : ' .. #Config.Safes .. ' coffre(s)/porte(s), ' .. #Config.Armories .. ' armurerie(s)')
end)

---------------------------------------------------------------------------
-- COFFRES / PORTES A CODE
---------------------------------------------------------------------------
local safes = {}
for _, s in ipairs(Config.Safes) do safes[s.id] = s end
local attempts, lockedUntil, challenges, stashAuth = {}, {}, {}, {}

for _, s in ipairs(Config.Safes) do
    if s.kind == 'safe' then
        inv:RegisterStash('cfx_safe_' .. s.id, s.label, Config.Safe.StashSlots, Config.Safe.StashWeight, false, nil, s.coords.xyz)
    end
    GlobalState['cfx_door_' .. s.id] = false
end

-- le coffre ox_inventory ne s'ouvre que juste apres un bon code
inv:registerHook('openInventory', function(payload)
    local id = payload.inventoryId
    if type(id) ~= 'string' or not id:find('^cfx_safe_') then return end
    local auth = stashAuth[payload.source]
    return auth ~= nil and auth[id] ~= nil and auth[id] > now()
end, { inventoryFilter = { '^cfx_safe_' } })

local function codeOk(code)
    return type(code) == 'string' and code:match('^%d+$') and #code >= Config.Safe.CodeLength.min and #code <= Config.Safe.CodeLength.max
end

local function distinctDigits(code)
    local seen, out = {}, {}
    for d in code:gmatch('%d') do if not seen[d] then seen[d] = true; out[#out + 1] = d end end
    table.sort(out)
    return table.concat(out)
end

local function unlock(src, s)
    attempts[s.id] = 0
    if s.kind == 'door' then
        GlobalState['cfx_door_' .. s.id] = true
        SetTimeout(Config.Safe.DoorOpenSeconds * 1000, function() GlobalState['cfx_door_' .. s.id] = false end)
        return { ok = true, kind = 'door' }
    end
    stashAuth[src] = stashAuth[src] or {}
    stashAuth[src]['cfx_safe_' .. s.id] = now() + 15
    -- porte du coffre ouverte pour tout le monde (animation synchronisee), refermee apres le delai
    local token = math.abs(GlobalState['cfx_safe_open_' .. s.id] or 0) + 1
    GlobalState['cfx_safe_open_' .. s.id] = token
    SetTimeout((Config.Safe.DoorOpenSeconds + 12) * 1000, function()
        if GlobalState['cfx_safe_open_' .. s.id] == token then GlobalState['cfx_safe_open_' .. s.id] = -token end
    end)
    return { ok = true, kind = 'safe', stash = 'cfx_safe_' .. s.id }
end

lib.callback.register('cfx:safe:info', function(src, id)
    local s = safes[id]
    if not s or not isNear(src, s.coords) then return nil end
    local info = { label = s.label, kind = s.kind, canManage = hasJob(src, s.managers), lockedFor = math.max(0, (lockedUntil[id] or 0) - now()) }
    if count(src, Config.Safe.UvItem) > 0 then   -- usure visible a la lampe UV / luminol
        local row = MySQL.single.await('SELECT digits FROM cfx_coded_doors WHERE id = ?', { id })
        info.worn = row and distinctDigits(row.digits) or nil
    end
    return info
end)

lib.callback.register('cfx:safe:try', function(src, id, code)
    local s = safes[id]
    if not s or not isNear(src, s.coords) or not codeOk(code) then return { ok = false } end
    if (lockedUntil[id] or 0) > now() then return { ok = false, locked = lockedUntil[id] - now() } end
    local row = MySQL.single.await('SELECT code_hash FROM cfx_coded_doors WHERE id = ?', { id })
    if row and VerifyPasswordHash(code, row.code_hash) then return unlock(src, s) end
    attempts[id] = (attempts[id] or 0) + 1
    if attempts[id] >= Config.Safe.MaxAttempts then
        attempts[id] = 0
        lockedUntil[id] = now() + Config.Safe.LockoutSeconds
        return { ok = false, locked = Config.Safe.LockoutSeconds }
    end
    return { ok = false, left = Config.Safe.MaxAttempts - attempts[id] }
end)

lib.callback.register('cfx:safe:change', function(src, id, newCode)
    local s = safes[id]
    if not s or not isNear(src, s.coords) or not hasJob(src, s.managers) then return false end
    if not codeOk(newCode) then return false end
    MySQL.update.await('UPDATE cfx_coded_doors SET code_hash = ?, digits = ?, updated_by = ? WHERE id = ?',
        { GetPasswordHash(newCode), newCode, identifier(src), id })
    return true
end)

-- crochetage : le serveur tire la sequence, le client doit la retaper avant la fin du temps
lib.callback.register('cfx:safe:crackStart', function(src, id)
    local s = safes[id]
    if not s or not isNear(src, s.coords) then return nil end
    if count(src, Config.Safe.CrackItem) < 1 then return { error = 'item' } end
    local seq = {}
    for i = 1, 6 do seq[i] = tostring(math.random(0, 9)) end
    challenges[src] = { id = id, seq = table.concat(seq), deadline = now() + 12 }
    return { seq = challenges[src].seq, show = 2500, time = 10000 }
end)

lib.callback.register('cfx:safe:crackEnd', function(src, answer)
    local c = challenges[src]
    challenges[src] = nil
    local s = c and safes[c.id]
    if not s or not isNear(src, s.coords) then return { ok = false } end
    if answer == c.seq and now() <= c.deadline then return unlock(src, s) end
    if math.random(100) <= Config.Safe.CrackBreakChance then
        inv:RemoveItem(src, Config.Safe.CrackItem, 1)
        return { ok = false, broke = true }
    end
    return { ok = false }
end)

---------------------------------------------------------------------------
-- DISTRIBUTEURS DE BOISSONS
---------------------------------------------------------------------------
local productByCode = {}
for _, p in ipairs(Config.Vending.Products) do productByCode[p.code] = p end
local forcing = {}

local function vendId(coords)
    return ('vend_%d_%d_%d'):format(math.floor(coords.x * 10 + .5), math.floor(coords.y * 10 + .5), math.floor(coords.z * 10 + .5))
end

local function loadMachine(coords)
    local id = vendId(coords)
    local row = MySQL.single.await('SELECT cash, stock, forced_until FROM cfx_vending WHERE id = ?', { id })
    if not row then
        local stock = {}
        for _, p in ipairs(Config.Vending.Products) do stock[p.code] = p.max end
        MySQL.insert.await('INSERT INTO cfx_vending (id, cash, stock) VALUES (?, 0, ?)', { id, json.encode(stock) })
        return { id = id, cash = 0, stock = stock, forced_until = 0 }
    end
    return { id = id, cash = row.cash, stock = json.decode(row.stock) or {}, forced_until = row.forced_until }
end

local function saveMachine(m)
    MySQL.update.await('UPDATE cfx_vending SET cash = ?, stock = ?, forced_until = ? WHERE id = ?',
        { m.cash, json.encode(m.stock), m.forced_until, m.id })
end

local function machineView(src, m)
    local canManage = hasJob(src, Config.Vending.Managers)
    local products = {}
    for _, p in ipairs(Config.Vending.Products) do
        products[#products + 1] = { code = p.code, label = p.label, price = p.price, stock = m.stock[p.code] or 0, max = p.max }
    end
    return { products = products, canManage = canManage, cash = canManage and m.cash or nil, money = count(src, 'money') }
end

lib.callback.register('cfx:vend:get', function(src, coords)
    if type(coords) ~= 'vector3' or not isNear(src, coords) then return nil end
    return machineView(src, loadMachine(coords))
end)

lib.callback.register('cfx:vend:buy', function(src, coords, code)
    if type(coords) ~= 'vector3' or not isNear(src, coords) then return { error = 'Trop loin' } end
    local p = productByCode[code]
    if not p then return { error = 'CODE INCONNU' } end
    local m = loadMachine(coords)
    if (m.stock[code] or 0) < 1 then return { error = 'OUT OF STOCK' } end
    if count(src, 'money') < p.price then return { error = 'FONDS INSUFFISANTS' } end
    if not inv:CanCarryItem(src, p.item, 1) then return { error = 'INVENTAIRE PLEIN' } end
    if not inv:RemoveItem(src, 'money', p.price) then return { error = 'PAIEMENT REFUSE' } end
    inv:AddItem(src, p.item, 1)
    m.stock[code] = m.stock[code] - 1
    m.cash = m.cash + p.price
    saveMachine(m)
    local view = machineView(src, m)
    view.bought = p.label
    return view
end)

lib.callback.register('cfx:vend:restock', function(src, coords)
    if type(coords) ~= 'vector3' or not isNear(src, coords) or not hasJob(src, Config.Vending.Managers) then return nil end
    local m = loadMachine(coords)
    local added = 0
    for _, p in ipairs(Config.Vending.Products) do
        local need = p.max - (m.stock[p.code] or 0)
        local have = count(src, p.item)
        local n = math.min(need, have)
        if n > 0 and inv:RemoveItem(src, p.item, n) then
            m.stock[p.code] = (m.stock[p.code] or 0) + n
            added = added + n
        end
    end
    saveMachine(m)
    local view = machineView(src, m)
    view.info = added > 0 and (added .. ' article(s) recharge(s)') or 'Rien a recharger depuis ton inventaire'
    return view
end)

lib.callback.register('cfx:vend:collect', function(src, coords)
    if type(coords) ~= 'vector3' or not isNear(src, coords) or not hasJob(src, Config.Vending.Managers) then return nil end
    local m = loadMachine(coords)
    if m.cash > 0 then
        inv:AddItem(src, 'money', m.cash)
        m.cash = 0
        saveMachine(m)
    end
    local view = machineView(src, m)
    view.info = 'Caisse videe'
    return view
end)

lib.callback.register('cfx:vend:forceStart', function(src, coords)
    if type(coords) ~= 'vector3' or not isNear(src, coords) then return { error = 'Trop loin' } end
    if count(src, Config.Vending.ForceItem) < 1 then return { error = 'Il te faut : ' .. Config.Vending.ForceItem } end
    local m = loadMachine(coords)
    if m.forced_until > now() then return { error = 'La trappe a deja ete forcee, la caisse est vide' } end
    forcing[src] = { coords = coords, started = now() }
    -- alerte police
    for _, pid in ipairs(GetPlayers()) do
        local x = xp(tonumber(pid))
        if x and Config.Vending.PoliceJobs[x.job.name] then
            TriggerClientEvent('cfx:vend:alert', tonumber(pid), coords)
        end
    end
    return { ok = true, seconds = Config.Vending.ForceSeconds }
end)

lib.callback.register('cfx:vend:forceEnd', function(src)
    local f = forcing[src]
    forcing[src] = nil
    if not f or not isNear(src, f.coords) or now() - f.started < Config.Vending.ForceSeconds - 1 then return { error = 'Interrompu' } end
    local m = loadMachine(f.coords)
    local loot = math.floor(m.cash * Config.Vending.ForceLootPercent / 100)
    m.cash = m.cash - loot
    m.forced_until = now() + Config.Vending.ForceCooldownMinutes * 60
    saveMachine(m)
    if loot > 0 then inv:AddItem(src, 'money', loot) end
    return { ok = true, loot = loot }
end)

---------------------------------------------------------------------------
-- ARMURERIE
---------------------------------------------------------------------------
local racks = {}
for _, a in ipairs(Config.Armories) do racks[a.id] = a end

local function weaponLabel(name)
    local item = inv:Items(name)
    return item and item.label or name
end

function RefreshRack(id)
    local rows = MySQL.query.await('SELECT slot, weapon FROM cfx_armory_slots WHERE rack_id = ?', { id }) or {}
    local display = {}
    for _, r in ipairs(rows) do display[tostring(r.slot)] = r.weapon end
    GlobalState['cfx_rack_' .. id] = display   -- les clients affichent les armes posees
    return rows
end

local function rackView(id)
    local a = racks[id]
    local rows = MySQL.query.await('SELECT slot, weapon, metadata FROM cfx_armory_slots WHERE rack_id = ?', { id }) or {}
    local bySlot = {}
    for _, r in ipairs(rows) do bySlot[r.slot] = r end
    local slots = {}
    for i = 1, a.slots do
        local r = bySlot[i]
        local meta = r and json.decode(r.metadata or '{}') or {}
        slots[i] = r and { slot = i, weapon = r.weapon, label = weaponLabel(r.weapon), serial = meta.serial or 'LIME', ammo = meta.ammo or 0 }
                     or { slot = i }
    end
    local log = MySQL.query.await([[SELECT action, weapon, serial, name, DATE_FORMAT(at, '%d/%m %H:%i') AS at
        FROM cfx_armory_log WHERE rack_id = ? ORDER BY id DESC LIMIT 6]], { id }) or {}
    for _, l in ipairs(log) do l.label = l.weapon and weaponLabel(l.weapon) or '' end
    return { label = a.label, slots = slots, log = log }
end

local function log(id, slot, action, weapon, serial, src)
    MySQL.insert('INSERT INTO cfx_armory_log (rack_id, slot, action, weapon, serial, identifier, name) VALUES (?, ?, ?, ?, ?, ?, ?)',
        { id, slot, action, weapon, serial, identifier(src), charName(src) })
end

lib.callback.register('cfx:arm:get', function(src, id)
    local a = racks[id]
    if not a or not isNear(src, a.coords) then return nil end
    if not hasJob(src, a.jobs) then return { denied = true } end
    return rackView(id)
end)

lib.callback.register('cfx:arm:deposit', function(src, id, slot, invSlot)
    local a = racks[id]
    if not a or not isNear(src, a.coords) or not hasJob(src, a.jobs) then return nil end
    slot = tonumber(slot)
    if not slot or slot < 1 or slot > a.slots then return nil end
    if MySQL.scalar.await('SELECT 1 FROM cfx_armory_slots WHERE rack_id = ? AND slot = ?', { id, slot }) then
        local v = rackView(id); v.error = 'Emplacement occupe'; return v
    end
    local item = invSlot and inv:GetSlot(src, invSlot)
    if not item or not item.name:find('^WEAPON_') then
        local v = rackView(id); v.error = 'Prends l\'arme en main pour la deposer'; return v
    end
    if not inv:RemoveItem(src, item.name, 1, nil, invSlot) then return rackView(id) end
    MySQL.insert.await('INSERT INTO cfx_armory_slots (rack_id, slot, weapon, metadata) VALUES (?, ?, ?, ?)',
        { id, slot, item.name, json.encode(item.metadata or {}) })
    log(id, slot, 'depot', item.name, item.metadata and item.metadata.serial, src)
    RefreshRack(id)
    return rackView(id)
end)

lib.callback.register('cfx:arm:withdraw', function(src, id, slot)
    local a = racks[id]
    if not a or not isNear(src, a.coords) or not hasJob(src, a.jobs) then return nil end
    local row = MySQL.single.await('SELECT weapon, metadata FROM cfx_armory_slots WHERE rack_id = ? AND slot = ?', { id, tonumber(slot) })
    if not row then return rackView(id) end
    if not inv:CanCarryItem(src, row.weapon, 1) then local v = rackView(id); v.error = 'Inventaire plein'; return v end
    local affected = MySQL.update.await('DELETE FROM cfx_armory_slots WHERE rack_id = ? AND slot = ?', { id, tonumber(slot) })
    if affected ~= 1 then return rackView(id) end      -- deja pris par quelqu'un d'autre
    local meta = json.decode(row.metadata or '{}') or {}
    inv:AddItem(src, row.weapon, 1, meta)
    log(id, tonumber(slot), 'sortie', row.weapon, meta.serial, src)
    RefreshRack(id)
    return rackView(id)
end)

-- banc de verification : etat de l'arme en main
lib.callback.register('cfx:arm:scan', function(src, id, invSlot)
    local a = racks[id]
    if not a or not isNear(src, a.coords) then return nil end
    local item = invSlot and inv:GetSlot(src, invSlot)
    if not item or not item.name:find('^WEAPON_') then return { status = 'none' } end
    local serial = item.metadata and item.metadata.serial
    local res = { label = weaponLabel(item.name), serial = serial }
    if not serial or serial == '' then
        res.status = 'filed'
    else
        local last = MySQL.single.await([[SELECT rack_id, action, name, DATE_FORMAT(at, '%d/%m %H:%i') AS at
            FROM cfx_armory_log WHERE serial = ? ORDER BY id DESC LIMIT 1]], { serial })
        res.status = last and 'declared' or 'unknown'
        res.last = last
    end
    return res
end)

AddEventHandler('playerDropped', function()
    stashAuth[source], challenges[source], forcing[source] = nil, nil, nil
end)
