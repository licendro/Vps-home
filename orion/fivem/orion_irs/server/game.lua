if not Guard or not Guard.ok then return end

-- ===========================================================================
--  Données du jeu (ESX 1.12, esx_addonaccount / esx_society, orn_bank s'il tourne, lb-phone) pour le cœur JS
--  et exécution des actions en jeu (argent, séquestres, notifications, SMS).
--
--  Exports appelés par adapters/fivem/game.js (rappel TOUJOURS en dernier argument) :
--    Orion_GetCharacter(identifier, cb)          Orion_ListCharacters(cb)
--    Orion_SearchCharacters(text, limit, cb)     Orion_ListJobs(cb)
--    Orion_ListEmployees(job, cb)                Orion_BankTx(ownerType, ownerId, sinceMs, cb)
--    Orion_BankTxSince(sinceMs, cb)              Orion_IsOnline(identifier, cb)
--    Orion_ExecuteAction({ id, kind, payload }, cb)  -> { ok, result } | { ok = false, error, retry }
--  Un export appelé depuis JS ne peut pas « yield » : tout le travail se fait dans un thread,
--  et le rappel est toujours appelé (même en cas d'erreur).
-- ===========================================================================

local RES = GetCurrentResourceName()
local floor = math.floor

Game = { ready = false, cols = {}, tables = {} }

local function started(res) return GetResourceState(res) == 'started' end
local function warn(msg) print('^3[orion_irs]^7 ' .. msg) end
local function err(msg) print('^1[orion_irs]^7 ' .. msg) end
local function nowMs() return os.time() * 1000 end
local function int(v) v = tonumber(v) return v and floor(v) or 0 end

local function HasColumn(tbl, col)
    return (tonumber(MySQL.scalar.await([[SELECT COUNT(*) FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?]], { tbl, col })) or 0) > 0
end

local function HasTable(tbl)
    return (tonumber(MySQL.scalar.await([[SELECT COUNT(*) FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?]], { tbl })) or 0) > 0
end

---------------------------------------------------------------------------
-- Initialisation : détection des colonnes / tables (elles varient d'un serveur à l'autre)
---------------------------------------------------------------------------
CreateThread(function()
    local ok, e = pcall(function()
        Game.cols.dob = HasColumn('users', 'dateofbirth')
        Game.cols.sex = HasColumn('users', 'sex')
        Game.cols.phone = HasColumn('users', 'phone_number')
        Game.cols.group = HasColumn('users', 'group')
        Game.tables.addon = HasTable('addon_account_data')
        Game.tables.ornTx = HasTable('orn_bank_transactions')
        Game.tables.ornSociety = HasTable('orn_bank_society')
        Game.tables.ornSocietyTx = HasTable('orn_bank_society_tx')
        Game.tables.lbLast = HasTable('phone_last_phone')
        Game.tables.lbPhones = HasTable('phone_phones')
        Game.tables.lbMessages = HasTable('phone_message_messages') and HasTable('phone_message_channels') and HasTable('phone_message_members')
        Game.tables.lbContacts = HasTable('phone_phone_contacts')
        Game.tables.fd = HasTable('fd_advanced_banking_accounts')

        -- Reçus d'exécution des actions (local à ce serveur, jamais répliqué) : idempotence.
        MySQL.query.await([[CREATE TABLE IF NOT EXISTS `orion_action_receipts` (
            `action_id` VARCHAR(64) NOT NULL,
            `kind` VARCHAR(40) NOT NULL,
            `status` VARCHAR(10) NOT NULL,
            `result` LONGTEXT NULL,
            `created_at` BIGINT NOT NULL,
            `updated_at` BIGINT NOT NULL,
            PRIMARY KEY (`action_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci]])
    end)
    if not ok then err('initialisation des données du jeu : ' .. tostring(e)) end
    if not started('orn_bank') then print('[orion_irs] orn_bank non démarré : historique bancaire tenu par Orion (variations de solde ESX).') end
    Game.ready = true
end)

---------------------------------------------------------------------------
-- Exports asynchrones
---------------------------------------------------------------------------
local function Async(name, fn)
    exports(name, function(...)
        local args = table.pack(...)
        local cb = args[args.n]
        CreateThread(function()
            local t = GetGameTimer() + 15000
            while not Game.ready and GetGameTimer() < t do Wait(100) end
            local ok, res = pcall(fn, table.unpack(args, 1, args.n - 1))
            if not ok then
                err(('%s : %s'):format(name, tostring(res)))
                res = nil
            end
            if cb then
                local okCb, e = pcall(cb, res)
                if not okCb then err(('%s (rappel) : %s'):format(name, tostring(e))) end
            end
        end)
    end)
end
Game.Async = Async

---------------------------------------------------------------------------
-- Personnages
---------------------------------------------------------------------------
local function CharSelect()
    local phone = "''"
    if Game.cols.phone then phone = "COALESCE(u.phone_number, '')"
    elseif Game.tables.lbLast then phone = "COALESCE((SELECT l.phone_number FROM phone_last_phone l WHERE l.id = u.identifier LIMIT 1), '')" end
    return ([[SELECT u.identifier, u.firstname, u.lastname, %s AS dob, %s AS sex, %s AS phone,
        u.job, u.job_grade, %s AS group_name, u.accounts, g.name AS grade_name, g.label AS grade_label
        FROM users u LEFT JOIN job_grades g ON g.job_name = u.job AND g.grade = u.job_grade]]):format(
        Game.cols.dob and "COALESCE(u.dateofbirth, '')" or "''",
        Game.cols.sex and "COALESCE(u.sex, '')" or "''",
        phone,
        Game.cols.group and "COALESCE(u.`group`, '')" or "''")
end

local function DecodeAccounts(raw)
    if type(raw) == 'table' then return raw end
    local ok, data = pcall(json.decode, raw or '{}')
    return ok and type(data) == 'table' and data or {}
end

--- Ligne SQL (+ joueur en ligne éventuel) -> personnage au format du cœur.
local function ToCharacter(r, xPlayer)
    local acc = DecodeAccounts(r.accounts)
    local c = {
        identifier = r.identifier,
        firstname = r.firstname or '', lastname = r.lastname or '',
        dob = tostring(r.dob or ''), sex = tostring(r.sex or ''), phone = tostring(r.phone or ''),
        job = r.job or '', grade = int(r.job_grade),
        grade_name = r.grade_name or '', grade_label = r.grade_label or '',
        group_name = r.group_name or '',
        bank = int(acc.bank), cash = int(acc.money),
        online = false,
    }
    if xPlayer then
        c.online = true
        local j = xPlayer.getJob and xPlayer.getJob()
        if j then
            c.job, c.grade = j.name or c.job, int(j.grade)
            c.grade_name, c.grade_label = j.grade_name or c.grade_name, j.grade_label or c.grade_label
        end
        local g = xPlayer.getGroup and xPlayer.getGroup()
        if g then c.group_name = g end
        local b = xPlayer.getAccount and xPlayer.getAccount('bank')
        if b then c.bank = int(b.money) end
        local m = xPlayer.getAccount and xPlayer.getAccount('money')
        if m then c.cash = int(m.money) end
        if c.firstname == '' and xPlayer.get then c.firstname = xPlayer.get('firstName') or '' end
        if c.lastname == '' and xPlayer.get then c.lastname = xPlayer.get('lastName') or '' end
    end
    return c
end

local function PlayerOf(identifier)
    if not identifier then return nil end
    return ESX.GetPlayerFromIdentifier(identifier)
end

-- Cache court des personnages : le rôle est recalculé à chaque appel RPC.
local charCache = {}
local CHAR_TTL = 3000

function Game.GetCharacter(identifier)
    if type(identifier) ~= 'string' or identifier == '' then return nil end
    local c = charCache[identifier]
    if c and GetGameTimer() - c.at < CHAR_TTL then return c.data end
    local row = MySQL.single.await(CharSelect() .. ' WHERE u.identifier = ? LIMIT 1', { identifier })
    if not row then charCache[identifier] = nil return nil end
    local data = ToCharacter(row, PlayerOf(identifier))
    charCache[identifier] = { at = GetGameTimer(), data = data }
    return data
end

function Game.Forget(identifier) if identifier then charCache[identifier] = nil end end

local function OnlineMap()
    local map = {}
    for _, xPlayer in pairs(ESX.GetExtendedPlayers()) do map[xPlayer.identifier] = xPlayer end
    return map
end

local function MapRows(rows)
    local online = OnlineMap()
    local out = {}
    for i, r in ipairs(rows or {}) do out[i] = ToCharacter(r, online[r.identifier]) end
    return out
end

Async('Orion_GetCharacter', function(identifier) return Game.GetCharacter(identifier) end)

Async('Orion_ListCharacters', function()
    return MapRows(MySQL.query.await(CharSelect() .. ' ORDER BY u.lastname, u.firstname'))
end)

Async('Orion_SearchCharacters', function(text, limit)
    text = tostring(text or ''):gsub('[%%_]', ''):sub(1, 60)
    limit = math.max(1, math.min(100, int(limit) > 0 and int(limit) or 25))
    if text == '' then return {} end
    local like = '%' .. text .. '%'
    local where = "CONCAT(u.firstname, ' ', u.lastname) LIKE ? OR CONCAT(u.lastname, ' ', u.firstname) LIKE ? OR u.identifier = ?"
    local params = { like, like, text }
    if Game.cols.phone then where = where .. ' OR u.phone_number LIKE ?' params[#params + 1] = like end
    params[#params + 1] = limit
    return MapRows(MySQL.query.await(CharSelect() .. ' WHERE ' .. where .. ' ORDER BY u.lastname, u.firstname LIMIT ?', params))
end)

Async('Orion_ListEmployees', function(job)
    if type(job) ~= 'string' or job == '' then return {} end
    return MapRows(MySQL.query.await(CharSelect() .. ' WHERE u.job = ? ORDER BY u.job_grade DESC, u.lastname', { job }))
end)

Async('Orion_IsOnline', function(identifier) return PlayerOf(identifier) ~= nil end)

---------------------------------------------------------------------------
-- Comptes société
---------------------------------------------------------------------------
local Society = {}
Game.Society = Society

local function MoneyCfg() return Config.Money or {} end

function Society.Mode()
    local m = MoneyCfg().society or 'auto'
    if m == 'auto' then return started('orn_bank') and 'orn_bank' or 'esx_addonaccount' end
    return m
end

function Society.AddonName(job)
    local o = MoneyCfg().societyAccounts
    return (type(o) == 'table' and o[job]) or ((MoneyCfg().societyPrefix or 'society_') .. job)
end

local function Shared(job)
    if not started('esx_addonaccount') then return nil end
    local ok, acc = pcall(function() return exports.esx_addonaccount:GetSharedAccount(Society.AddonName(job)) end)
    if ok and type(acc) == 'table' then return acc end
    return nil
end

local function OrnLib() return Society.Mode() == 'orn_bank' and started('orn_lib') end

--- Solde du compte société (nil si le métier n'a pas de compte).
function Society.Balance(job)
    if OrnLib() then
        local ok, v = pcall(function() return exports.orn_lib:Society_getMoney(job) end)
        if ok and v ~= nil then return int(v) end
    end
    local acc = Shared(job)
    if acc then return int(acc.money) end
    if Game.tables.addon then
        local v = MySQL.scalar.await("SELECT money FROM addon_account_data WHERE account_name = ? AND (owner IS NULL OR owner = '') LIMIT 1", { Society.AddonName(job) })
        if v ~= nil then return int(v) end
    end
    if Game.tables.ornSociety then
        local v = MySQL.scalar.await('SELECT money FROM orn_bank_society WHERE account = ?', { job })
        if v ~= nil then return int(v) end
    end
    return nil
end

local function SocietyHistory(job, label, amount)
    if Society.Mode() ~= 'orn_bank' or not Game.tables.ornSocietyTx or amount == 0 then return end
    pcall(function()
        MySQL.insert.await('INSERT INTO orn_bank_society_tx (account, label, amount, by_name, created_at) VALUES (?, ?, ?, ?, ?)',
            { job, tostring(label or ''):sub(1, 100), amount, tostring(MoneyCfg().historyName or 'M.C.C.A'):sub(1, 100), os.time() })
    end)
end

--- Ajoute de l'argent. true si réussi.
function Society.Add(job, amount, label)
    if amount <= 0 then return true end
    local done = false
    if OrnLib() then
        local ok, r = pcall(function() return exports.orn_lib:Society_addMoney(job, amount) end)
        done = ok and r ~= false
    end
    if not done then
        local acc = Shared(job)
        if acc then
            local ok = pcall(acc.addMoney, amount)
            done = ok
        elseif Game.tables.addon then
            done = (MySQL.update.await("UPDATE addon_account_data SET money = money + ? WHERE account_name = ? AND (owner IS NULL OR owner = '')",
                { amount, Society.AddonName(job) }) or 0) > 0
        elseif Game.tables.ornSociety then
            done = (MySQL.update.await('INSERT INTO orn_bank_society (account, money) VALUES (?, ?) ON DUPLICATE KEY UPDATE money = money + VALUES(money)',
                { job, amount }) or 0) > 0
        end
    end
    if done then SocietyHistory(job, label, amount) end
    return done
end

--- Retire de l'argent (refus si le solde ne suffit pas). true si réussi.
function Society.Remove(job, amount, label)
    if amount <= 0 then return true end
    local bal = Society.Balance(job)
    if not bal or bal < amount then return false end
    local done = false
    if OrnLib() then
        local ok, r = pcall(function() return exports.orn_lib:Society_removeMoney(job, amount) end)
        done = ok and r ~= false
    else
        local acc = Shared(job)
        if acc then
            done = pcall(acc.removeMoney, amount)
        elseif Game.tables.addon then
            done = (MySQL.update.await("UPDATE addon_account_data SET money = money - ? WHERE account_name = ? AND (owner IS NULL OR owner = '') AND money >= ?",
                { amount, Society.AddonName(job), amount }) or 0) > 0
        elseif Game.tables.ornSociety then
            done = (MySQL.update.await('UPDATE orn_bank_society SET money = money - ? WHERE account = ? AND money >= ?', { amount, job, amount }) or 0) > 0
        end
    end
    if done then SocietyHistory(job, label, -amount) end
    return done
end

Async('Orion_ListJobs', function()
    local jobs = MySQL.query.await('SELECT name, label FROM jobs ORDER BY label') or {}
    local grades = MySQL.query.await('SELECT job_name, grade, name, label FROM job_grades ORDER BY job_name, grade') or {}
    local counts = MySQL.query.await('SELECT job, COUNT(*) AS n FROM users GROUP BY job') or {}
    local byJob, nb = {}, {}
    for _, g in ipairs(grades) do
        byJob[g.job_name] = byJob[g.job_name] or {}
        local list = byJob[g.job_name]
        list[#list + 1] = { grade = int(g.grade), name = g.name or '', label = g.label or '' }
    end
    for _, c in ipairs(counts) do if c.job then nb[c.job] = int(c.n) end end
    local out = {}
    for _, j in ipairs(jobs) do
        local okB, bal = pcall(Society.Balance, j.name)
        out[#out + 1] = {
            name = j.name, label = j.label or j.name, grades = byJob[j.name] or {},
            society_balance = okB and bal or nil, employees = nb[j.name] or 0,
        }
    end
    return out
end)

---------------------------------------------------------------------------
-- Mouvements bancaires (orn_bank) : src_key unique, montants signés, at en ms
---------------------------------------------------------------------------
local function PersonTx(r)
    return { src_key = 'ob:' .. tostring(r.id), owner_type = 'person', owner_id = r.identifier, kind = tostring(r.kind or ''):sub(1, 20),
        label = tostring(r.label or ''):sub(1, 150), amount = int(r.amount), counterparty = nil, at = int(r.created_at) * 1000 }
end

local function BusinessTx(r)
    return { src_key = 'obs:' .. tostring(r.id), owner_type = 'business', owner_id = r.account, kind = r.amount and int(r.amount) >= 0 and 'income' or 'expense',
        label = tostring(r.label or ''):sub(1, 150), amount = int(r.amount), counterparty = r.by_name and tostring(r.by_name):sub(1, 100) or nil,
        at = int(r.created_at) * 1000 }
end

local function OrnActive() return started('orn_bank') and Game.tables.ornTx end

---------------------------------------------------------------------------
-- Sans orn_bank : ESX ne garde aucun historique. Orion relève périodiquement les soldes
-- (compte « bank » des joueurs + comptes société esx_addonaccount) et enregistre chaque variation.
-- Coût : 2 requêtes par relevé, seules les variations sont écrites.
---------------------------------------------------------------------------
local Watch = { last = {}, ready = false }

local function WatchInit()
    MySQL.query.await([[CREATE TABLE IF NOT EXISTS `orion_balance_moves` (
        `id` BIGINT NOT NULL AUTO_INCREMENT,
        `owner_type` VARCHAR(10) NOT NULL,
        `owner_id` VARCHAR(100) NOT NULL,
        `amount` BIGINT NOT NULL,
        `balance` BIGINT NOT NULL,
        `created_at` BIGINT NOT NULL,
        PRIMARY KEY (`id`), KEY `owner` (`owner_type`, `owner_id`, `created_at`), KEY `created` (`created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4]])
    MySQL.query.await([[CREATE TABLE IF NOT EXISTS `orion_balance_last` (
        `owner_type` VARCHAR(10) NOT NULL, `owner_id` VARCHAR(100) NOT NULL, `balance` BIGINT NOT NULL,
        PRIMARY KEY (`owner_type`, `owner_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4]])
    for _, r in ipairs(MySQL.query.await('SELECT owner_type, owner_id, balance FROM orion_balance_last') or {}) do
        Watch.last[r.owner_type .. ':' .. r.owner_id] = int(r.balance)
    end
    Watch.ready = true
end

local function WatchScan()
    local now = os.time() * 1000
    local cur = {}
    for _, r in ipairs(MySQL.query.await([[SELECT identifier, CAST(JSON_UNQUOTE(JSON_EXTRACT(accounts, '$.bank')) AS SIGNED) AS bank FROM users WHERE accounts IS NOT NULL]]) or {}) do
        if r.bank then cur['person:' .. r.identifier] = int(r.bank) end
    end
    -- Joueurs connectés : solde en mémoire (la base n'est sauvegardée que périodiquement par ESX)
    for _, x in pairs(ESX.GetExtendedPlayers()) do
        local a = x.getAccount and x.getAccount('bank')
        if a then cur['person:' .. x.identifier] = int(a.money) end
    end
    if Game.tables.addon then
        local prefix = MoneyCfg().societyPrefix or 'society_'
        for _, r in ipairs(MySQL.query.await('SELECT account_name, money FROM addon_account_data WHERE owner IS NULL AND account_name LIKE ?', { prefix .. '%' }) or {}) do
            cur['business:' .. r.account_name:sub(#prefix + 1)] = int(r.money)
        end
    end
    local moves, lasts = {}, {}
    for k, bal in pairs(cur) do
        local prev = Watch.last[k]
        if prev ~= bal then
            local t, id = k:match('^(%w+):(.+)$')
            if prev ~= nil then moves[#moves + 1] = { t, id, bal - prev, bal, now } end
            lasts[#lasts + 1] = { t, id, bal }
            Watch.last[k] = bal
        end
    end
    for i = 1, #moves, 200 do
        local chunk, ph = {}, {}
        for j = i, math.min(i + 199, #moves) do ph[#ph + 1] = '(?, ?, ?, ?, ?)' for _, v in ipairs(moves[j]) do chunk[#chunk + 1] = v end end
        MySQL.insert.await('INSERT INTO orion_balance_moves (owner_type, owner_id, amount, balance, created_at) VALUES ' .. table.concat(ph, ','), chunk)
    end
    for i = 1, #lasts, 200 do
        local chunk, ph = {}, {}
        for j = i, math.min(i + 199, #lasts) do ph[#ph + 1] = '(?, ?, ?)' for _, v in ipairs(lasts[j]) do chunk[#chunk + 1] = v end end
        MySQL.query.await('INSERT INTO orion_balance_last (owner_type, owner_id, balance) VALUES ' .. table.concat(ph, ',') .. ' ON DUPLICATE KEY UPDATE balance = VALUES(balance)', chunk)
    end
    -- Rétention
    MySQL.query.await('DELETE FROM orion_balance_moves WHERE created_at < ?', { now - int(MoneyCfg().movesKeepDays or 60) * 86400000 })
end

CreateThread(function()
    while not Game.ready do Wait(500) end
    if OrnActive() or MoneyCfg().watchBalances == false then return end
    local ok, e = pcall(WatchInit)
    if not ok then err('historique des soldes : ' .. tostring(e)) return end
    while true do
        if not OrnActive() then
            local ok2, e2 = pcall(WatchScan)
            if not ok2 then err('relevé des soldes : ' .. tostring(e2)) end
        end
        Wait(math.max(30, int(MoneyCfg().watchSec or 120)) * 1000)
    end
end)

local function MoveTx(r)
    local a = int(r.amount)
    return { src_key = 'obm:' .. tostring(r.id), owner_type = r.owner_type, owner_id = r.owner_id, kind = a >= 0 and 'income' or 'expense',
        label = a >= 0 and 'Crédit constaté' or 'Débit constaté', amount = a, counterparty = nil, at = int(r.created_at) }
end

Async('Orion_BankTx', function(ownerType, ownerId, since)
    local s = floor(int(since) / 1000)
    local limit = int(MoneyCfg().bankTxLimit) > 0 and int(MoneyCfg().bankTxLimit) or 5000
    local out = {}
    if not OrnActive() then
        if Watch.ready then
            for _, r in ipairs(MySQL.query.await('SELECT id, owner_type, owner_id, amount, created_at FROM orion_balance_moves WHERE owner_type = ? AND owner_id = ? AND created_at >= ? ORDER BY id LIMIT ?', { ownerType, ownerId, int(since), limit }) or {}) do
                out[#out + 1] = MoveTx(r)
            end
        end
        return out
    end
    if ownerType == 'person' and Game.tables.ornTx then
        for _, r in ipairs(MySQL.query.await('SELECT id, identifier, kind, label, amount, created_at FROM orn_bank_transactions WHERE identifier = ? AND created_at >= ? ORDER BY id LIMIT ?', { ownerId, s, limit }) or {}) do
            out[#out + 1] = PersonTx(r)
        end
    elseif ownerType == 'business' and Game.tables.ornSocietyTx then
        for _, r in ipairs(MySQL.query.await('SELECT id, account, label, amount, by_name, created_at FROM orn_bank_society_tx WHERE account = ? AND created_at >= ? ORDER BY id LIMIT ?', { ownerId, s, limit }) or {}) do
            out[#out + 1] = BusinessTx(r)
        end
    end
    return out
end)

Async('Orion_BankTxSince', function(since)
    local s = floor(int(since) / 1000)
    local limit = int(MoneyCfg().bankTxLimit) > 0 and int(MoneyCfg().bankTxLimit) or 5000
    local out = {}
    if not OrnActive() then
        if Watch.ready then
            for _, r in ipairs(MySQL.query.await('SELECT id, owner_type, owner_id, amount, created_at FROM orion_balance_moves WHERE created_at >= ? ORDER BY created_at, id LIMIT ?', { int(since), limit }) or {}) do
                out[#out + 1] = MoveTx(r)
            end
        end
        return out
    end
    if Game.tables.ornTx then
        for _, r in ipairs(MySQL.query.await('SELECT id, identifier, kind, label, amount, created_at FROM orn_bank_transactions WHERE created_at >= ? ORDER BY created_at, id LIMIT ?', { s, limit }) or {}) do
            out[#out + 1] = PersonTx(r)
        end
    end
    if Game.tables.ornSocietyTx then
        for _, r in ipairs(MySQL.query.await('SELECT id, account, label, amount, by_name, created_at FROM orn_bank_society_tx WHERE created_at >= ? ORDER BY created_at, id LIMIT ?', { s, limit }) or {}) do
            out[#out + 1] = BusinessTx(r)
        end
    end
    return out
end)

---------------------------------------------------------------------------
-- Argent des particuliers (compte « bank » ESX)
---------------------------------------------------------------------------
local Person = {}
Game.Person = Person

local function PersonHistory(identifier, label, amount)
    if MoneyCfg().personHistory == false or not started('orn_bank') then return end
    pcall(function() exports.orn_bank:AddTransaction(identifier, tostring(label or 'Gouvernement'):sub(1, 100), amount, amount >= 0 and 'income' or 'expense') end)
end

function Person.Exists(identifier)
    return type(identifier) == 'string' and identifier ~= '' and MySQL.scalar.await('SELECT 1 FROM users WHERE identifier = ? LIMIT 1', { identifier }) ~= nil
end

function Person.Balance(identifier)
    local x = PlayerOf(identifier)
    if x then local a = x.getAccount('bank') return a and int(a.money) or 0 end
    local v = MySQL.scalar.await("SELECT JSON_EXTRACT(accounts, '$.bank') FROM users WHERE identifier = ?", { identifier })
    return int(v)
end

--- Crédit. En ligne : xPlayer (orn_bank enregistre lui-même l'historique). Hors ligne : JSON atomique + historique.
function Person.Credit(identifier, amount, label)
    if amount <= 0 then return true end
    local x = PlayerOf(identifier)
    if x then
        x.addAccountMoney('bank', amount, label)
        Game.Forget(identifier)
        return true
    end
    local n = MySQL.update.await([[UPDATE users SET accounts = JSON_SET(COALESCE(NULLIF(accounts, ''), '{}'), '$.bank',
        COALESCE(JSON_EXTRACT(NULLIF(accounts, ''), '$.bank'), 0) + ?) WHERE identifier = ?]], { amount, identifier }) or 0
    if n > 0 then PersonHistory(identifier, label, amount) Game.Forget(identifier) end
    return n > 0
end

--- Débit. allowPartial = prend ce qu'il y a. Renvoie le montant pris (0 si refus).
function Person.Debit(identifier, amount, label, allowPartial)
    if amount <= 0 then return 0 end
    local x = PlayerOf(identifier)
    if x then
        local have = int((x.getAccount('bank') or {}).money)
        local take = allowPartial and math.min(have, amount) or amount
        if take <= 0 or have < take then return 0 end
        x.removeAccountMoney('bank', take, label)
        Game.Forget(identifier)
        return take
    end
    for _ = 1, 3 do
        local have = Person.Balance(identifier)
        local take = allowPartial and math.min(have, amount) or amount
        if take <= 0 or have < take then return 0 end
        local n = MySQL.update.await([[UPDATE users SET accounts = JSON_SET(accounts, '$.bank', JSON_EXTRACT(accounts, '$.bank') - ?)
            WHERE identifier = ? AND JSON_EXTRACT(accounts, '$.bank') >= ?]], { take, identifier, take }) or 0
        if n > 0 then PersonHistory(identifier, label, -take) Game.Forget(identifier) return take end
    end
    return 0
end

---------------------------------------------------------------------------
-- Téléphone : SMS du gouvernement, compatible plusieurs scripts (Config.Phone.provider)
--   'auto'  : premier script démarré parmi lb-phone, npwd, puis Config.Phone.custom.resource
--   'lb-phone' | 'npwd' | 'custom' | 'none' (notification en jeu seulement)
--   Tout script peut aussi : exports.orion_irs:SetPhoneHandler(fn) ou écouter l'événement serveur 'orion_irs:sms'.
---------------------------------------------------------------------------
local Phone = {}
Game.Phone = Phone

local function PhoneCfg() return Config.Phone or {} end
function Phone.Sender() return tostring(PhoneCfg().number or '999-9999') end
function Phone.Avatar()
    local a = PhoneCfg().avatar or 'web/img/seal.png'
    if a:match('^https?://') then return a end
    return ('https://cfx-nui-%s/%s'):format(RES, a)
end

local customHandler = nil
exports('SetPhoneHandler', function(fn) customHandler = fn end)

-- Numéro <-> joueur via la colonne users.phone_number (ESX) ou une requête personnalisée
local function SqlNumberOf(identifier)
    local q = (PhoneCfg().custom or {}).numberQuery
    if q then local ok, r = pcall(MySQL.scalar.await, q, { identifier }) if ok and r and r ~= '' then return tostring(r) end end
    if Game.cols.phone then
        local r = MySQL.scalar.await('SELECT phone_number FROM users WHERE identifier = ?', { identifier })
        if r and r ~= '' then return tostring(r) end
    end
    return nil
end
local function SqlOwnerOf(number)
    local q = (PhoneCfg().custom or {}).ownerQuery
    if q then local ok, r = pcall(MySQL.scalar.await, q, { number }) if ok and r then return r end end
    if Game.cols.phone then return MySQL.scalar.await('SELECT identifier FROM users WHERE phone_number = ? LIMIT 1', { number }) end
    return nil
end

-- ---------------- lb-phone (écriture SQL directe, l'export SendMessage étant défaillant) ----------------
local LB = {}
function LB.ok() return Game.tables.lbMessages == true end
function LB.ownerOf(number)
    local identifier
    if Game.tables.lbLast then identifier = MySQL.scalar.await('SELECT id FROM phone_last_phone WHERE phone_number = ?', { number }) end
    if not identifier and Game.tables.lbPhones then identifier = MySQL.scalar.await('SELECT owner_id FROM phone_phones WHERE phone_number = ?', { number }) end
    return identifier
end
function LB.numberOf(identifier)
    if Game.tables.lbLast and Game.tables.lbPhones then
        local n = MySQL.scalar.await([[SELECT p.phone_number FROM phone_last_phone l JOIN phone_phones p ON p.phone_number = l.phone_number WHERE l.id = ?]], { identifier })
        if n then return n end
    end
    if Game.tables.lbPhones then
        return MySQL.scalar.await('SELECT phone_number FROM phone_phones WHERE owner_id = ? ORDER BY last_seen DESC LIMIT 1', { identifier })
    end
    return nil
end
local function EnsureContact(phone, contactNumber, label)
    if not Game.tables.lbContacts then return end
    local count = tonumber(MySQL.scalar.await('SELECT COUNT(*) FROM phone_phone_contacts WHERE phone_number = ? AND contact_phone_number = ?', { phone, contactNumber })) or 0
    if count > 1 then
        MySQL.update.await(('DELETE FROM phone_phone_contacts WHERE phone_number = ? AND contact_phone_number = ? LIMIT %d'):format(count - 1), { phone, contactNumber })
    elseif count == 0 and started('lb-phone') then
        pcall(function() exports['lb-phone']:AddContact(phone, { number = contactNumber, firstname = label, avatar = Phone.Avatar() }) end)
    end
end
function LB.send(toNumber, message, label, from, src)
    pcall(EnsureContact, toNumber, from, label)
    local channelId = MySQL.scalar.await([[SELECT c.id FROM phone_message_channels c WHERE c.is_group = 0
        AND EXISTS(SELECT 1 FROM phone_message_members m WHERE m.channel_id = c.id AND m.phone_number = ?)
        AND EXISTS(SELECT 1 FROM phone_message_members m WHERE m.channel_id = c.id AND m.phone_number = ?) LIMIT 1]], { from, toNumber })
    local isNew = false
    if not channelId then
        isNew = true
        channelId = MySQL.insert.await('INSERT INTO phone_message_channels (is_group) VALUES (0)')
        MySQL.insert.await('INSERT INTO phone_message_members (channel_id, phone_number) VALUES (?, ?), (?, ?)', { channelId, from, channelId, toNumber })
    end
    local messageId = MySQL.insert.await('INSERT INTO phone_message_messages (channel_id, sender, content) VALUES (?, ?, ?)', { channelId, from, message })
    MySQL.update.await('UPDATE phone_message_channels SET last_message = ? WHERE id = ?', { message:sub(1, 50), channelId })
    MySQL.update.await('UPDATE phone_message_members SET unread = unread + 1, deleted = 0 WHERE channel_id = ? AND phone_number != ?', { channelId, from })
    MySQL.update.await('UPDATE phone_message_members SET deleted = 0 WHERE channel_id = ? AND phone_number = ?', { channelId, from })
    if src then
        if isNew then
            TriggerClientEvent('phone:messages:newChannel', src, { id = channelId, lastMessage = message:sub(1, 50), timestamp = os.time() * 1000, number = from, isGroup = false, unread = true })
        end
        TriggerClientEvent('phone:messages:newMessage', src, channelId, messageId, from, message, nil, nil)
        TriggerClientEvent('phone:sendNotification', src, { app = 'Messages', title = label, content = message, avatar = Phone.Avatar(), showAvatar = true })
    end
    return true
end

-- ---------------- npwd ----------------
local NPWD = {}
function NPWD.ok() return started('npwd') end
function NPWD.send(toNumber, message, _, from)
    return pcall(function() exports.npwd:emitMessage({ senderNumber = from, targetNumber = toNumber, message = message }) end)
end

-- ---------------- script personnalisé (Config.Phone.custom) ----------------
local function Fill(v, ctx)
    if type(v) == 'string' then
        local whole = v:match('^{(%w+)}$')
        if whole and ctx[whole] ~= nil then return ctx[whole] end
        return (v:gsub('{(%w+)}', function(k) return ctx[k] ~= nil and tostring(ctx[k]) or '' end))
    elseif type(v) == 'table' then
        local o = {}
        for k, x in pairs(v) do o[k] = Fill(x, ctx) end
        return o
    end
    return v
end
local CUSTOM = {}
function CUSTOM.cfg() return PhoneCfg().custom or {} end
function CUSTOM.ok() local c = CUSTOM.cfg() return c.send ~= nil and (not c.resource or started(c.resource)) end
function CUSTOM.send(toNumber, message, label, from, src, identifier)
    local c = CUSTOM.cfg()
    local s = c.send or {}
    local ctx = { to = toNumber, message = message, label = label, from = from, source = src or -1, identifier = identifier or '', avatar = Phone.Avatar() }
    local args = Fill(s.args or { '{from}', '{to}', '{message}' }, ctx)
    local ok, r = pcall(function()
        if s.kind == 'event' then TriggerEvent(s.name, table.unpack(args)) return true
        elseif s.kind == 'client' then
            if not src then return false end
            TriggerClientEvent(s.name, src, table.unpack(args)) return true
        else local e = exports[c.resource] return e[s.name](e, table.unpack(args)) end
    end)
    if not ok then print(('^3[%s]^7 SMS via %s : %s'):format(RES, tostring(c.resource), tostring(r))) return false end
    return r ~= false
end

local ADAPTERS = { ['lb-phone'] = LB, npwd = NPWD, custom = CUSTOM }
local function Provider()
    local p = PhoneCfg().provider or 'auto'
    if p == 'none' then return nil, 'none' end
    if p ~= 'auto' then local a = ADAPTERS[p] return (a and a.ok()) and a or nil, p end
    if LB.ok() then return LB, 'lb-phone' end
    if NPWD.ok() then return NPWD, 'npwd' end
    if CUSTOM.ok() then return CUSTOM, 'custom' end
    return nil, 'none'
end
Phone.Provider = function() local _, name = Provider() return customHandler and 'handler' or name end

function Phone.Available() return customHandler ~= nil or Provider() ~= nil or PhoneCfg().fallbackNotify ~= false end

function Phone.OwnerOf(number)
    local a = Provider()
    return (a == LB and LB.ownerOf(number)) or SqlOwnerOf(number)
end
function Phone.SourceOf(number)
    local identifier = Phone.OwnerOf(number)
    local x = identifier and PlayerOf(identifier)
    return x and x.source or nil
end
function Phone.NumberOf(identifier)
    local a = Provider()
    if a == NPWD then
        local x = PlayerOf(identifier)
        if x then
            local ok, d = pcall(function() return exports.npwd:getPlayerData({ source = x.source }) end)
            if ok and d and d.phoneNumber then return d.phoneNumber end
        end
    end
    return (a == LB and LB.numberOf(identifier)) or SqlNumberOf(identifier)
end

--- Envoie un SMS depuis le numéro système. true si remis à un téléphone (ou, à défaut, notifié en jeu).
function Phone.Send(toNumber, message, label)
    local from = Phone.Sender()
    label = label or PhoneCfg().label or 'Gouvernement'
    local identifier = Phone.OwnerOf(toNumber)
    local x = identifier and PlayerOf(identifier)
    local src = x and x.source or nil
    TriggerEvent('orion_irs:sms', { to = toNumber, message = message, label = label, from = from, identifier = identifier, source = src })
    local sent = false
    if customHandler then
        local ok, r = pcall(customHandler, toNumber, message, label, from, identifier, src)
        sent = ok and r ~= false
    end
    if not sent then
        local a = Provider()
        if a then sent = a.send(toNumber, message, label, from, src, identifier) == true end
    end
    if not sent and src and PhoneCfg().fallbackNotify ~= false then
        TriggerClientEvent('ox_lib:notify', src, { title = label, description = message, type = 'inform', duration = 10000 })
        sent = true
    end
    if sent and src and PhoneCfg().alertSound ~= false then TriggerClientEvent('orion_irs:alert', src) end
    return sent
end

local function CleanNumber(n)
    n = tostring(n or ''):gsub('[^%d%-]', ''):sub(1, 20)
    if #n:gsub('%D', '') < 3 then return nil end
    return n
end

---------------------------------------------------------------------------
-- Actions en jeu (ARCHITECTURE.md § 5) — idempotentes par action.id
---------------------------------------------------------------------------
local locks = {}
local function WithLock(key, fn)
    local t = GetGameTimer() + 10000
    while locks[key] and GetGameTimer() < t do Wait(10) end
    locks[key] = true
    local ok, a, b, c = pcall(fn)
    locks[key] = nil
    if not ok then error(a, 0) end
    return a, b, c
end

local MAX_AMOUNT = 10000000000

local function Amount(v)
    local n = tonumber(v)
    if not n or n ~= floor(n) or n <= 0 or n > MAX_AMOUNT then return nil end
    return floor(n)
end

local function Target(t, id)
    if t ~= 'person' and t ~= 'business' then return nil, 'Type de cible invalide.' end
    if type(id) ~= 'string' or id == '' or #id > 100 then return nil, 'Cible invalide.' end
    if t == 'person' then
        if not Person.Exists(id) then return nil, 'Personnage introuvable.' end
    elseif not MySQL.scalar.await('SELECT 1 FROM jobs WHERE name = ? LIMIT 1', { id }) then
        return nil, 'Entreprise introuvable.'
    end
    return true
end

local function Reason(p, default) return tostring(p and p.reason or default or 'Gouvernement'):sub(1, 100) end

local function Debit(t, id, amount, label, partial, run)
    return WithLock(t .. ':' .. id, function()
        if t == 'person' then
            local taken = Person.Debit(id, amount, label, partial)
            if taken > 0 then run.moved = true end
            return taken
        end
        local take = amount
        if partial then take = math.min(Society.Balance(id) or 0, amount) end
        if take <= 0 then return 0 end
        if Society.Remove(id, take, label) then run.moved = true return take end
        return 0
    end)
end

local function Credit(t, id, amount, label, run)
    return WithLock(t .. ':' .. id, function()
        local ok
        if t == 'person' then ok = Person.Credit(id, amount, label) else ok = Society.Add(id, amount, label) end
        if ok then run.moved = true end
        return ok
    end)
end

local Exec = {}

Exec['money.debit'] = function(p, run)
    local ok, e = Target(p.targetType, p.targetId)
    if not ok then return false, e end
    local amount = Amount(p.amount)
    if not amount then return false, 'Montant invalide.' end
    local taken = Debit(p.targetType, p.targetId, amount, Reason(p), p.allowPartial == true, run)
    if taken <= 0 and not (p.allowPartial == true) then return false, 'Fonds insuffisants.', false end
    return true, { taken = taken }
end

Exec['money.credit'] = function(p, run)
    local ok, e = Target(p.targetType, p.targetId)
    if not ok then return false, e end
    local amount = Amount(p.amount)
    if not amount then return false, 'Montant invalide.' end
    if not Credit(p.targetType, p.targetId, amount, Reason(p), run) then return false, 'Versement impossible (compte introuvable).', false end
    return true, { given = amount }
end

Exec['money.transfer'] = function(p, run)
    local from, to = type(p.from) == 'table' and p.from or {}, type(p.to) == 'table' and p.to or {}
    local ok, e = Target(from.type, from.id)
    if not ok then return false, 'Émetteur : ' .. e end
    ok, e = Target(to.type, to.id)
    if not ok then return false, 'Destinataire : ' .. e end
    if from.type == to.type and from.id == to.id then return false, 'Émetteur et destinataire identiques.' end
    local amount = Amount(p.amount)
    if not amount then return false, 'Montant invalide.' end
    local label = Reason(p, 'Virement du gouvernement')
    local taken = Debit(from.type, from.id, amount, label, false, run)
    if taken <= 0 then return false, 'Fonds insuffisants.', false end
    if not Credit(to.type, to.id, amount, label, run) then
        -- Remboursement de l'émetteur : jamais d'argent perdu.
        Credit(from.type, from.id, amount, 'Annulation : ' .. label, run)
        return false, 'Versement impossible (compte destinataire introuvable), émetteur remboursé.', false
    end
    return true, { amount = amount }
end

-- Séquestre : vide les « poches » de la cible (porté de l'ancien db.lua).
Exec['seizure.collect'] = function(p, run)
    local ok, e = Target(p.targetType, p.targetId)
    if not ok then return false, e end
    local label = ('Séquestre M.C.C.A%s'):format(p.label and (' — ' .. tostring(p.label):sub(1, 60)) or '')
    local funds = {}
    WithLock(p.targetType .. ':' .. p.targetId, function()
        if p.targetType == 'person' then
            local have = Person.Balance(p.targetId)
            if have > 0 then
                local taken = Person.Debit(p.targetId, have, label, true)
                if taken > 0 then run.moved = true funds[#funds + 1] = { source = 'bank', ref = p.targetId, label = 'Compte bancaire', amount = taken } end
            end
        else
            local have = Society.Balance(p.targetId) or 0
            if have > 0 and Society.Remove(p.targetId, have, label) then
                run.moved = true
                funds[#funds + 1] = { source = 'society', ref = p.targetId, label = 'Compte société', amount = have }
            end
        end
        if Game.tables.fd then
            local rows
            if p.targetType == 'person' then
                rows = MySQL.query.await([[SELECT a.id, a.name, a.balance FROM fd_advanced_banking_accounts a JOIN fd_advanced_banking_accounts_members m ON m.account_id = a.id
                    WHERE m.identifier = ? AND a.is_society = 0]], { p.targetId }) or {}
            else
                rows = MySQL.query.await('SELECT id, name, balance FROM fd_advanced_banking_accounts WHERE is_society = 1 AND business = ?', { p.targetId }) or {}
            end
            for _, a in ipairs(rows) do
                MySQL.update.await('UPDATE fd_advanced_banking_accounts SET is_frozen = 1 WHERE id = ?', { a.id })
                local amount = int(a.balance)
                if amount > 0 and (MySQL.update.await('UPDATE fd_advanced_banking_accounts SET balance = balance - ? WHERE id = ? AND balance >= ?', { amount, a.id, amount }) or 0) > 0 then
                    run.moved = true
                    funds[#funds + 1] = { source = 'fd', ref = tostring(a.id), label = a.name or ('Compte ' .. a.id), amount = amount }
                end
            end
        end
    end)
    return true, { funds = funds }
end

Exec['seizure.release'] = function(p, run)
    local ok, e = Target(p.targetType, p.targetId)
    if not ok then return false, e end
    if type(p.funds) ~= 'table' then return false, 'Fonds invalides.' end
    local label = 'Levée du séquestre M.C.C.A'
    local returned, failed = 0, 0
    for _, f in ipairs(p.funds) do
        local amount = Amount(type(f) == 'table' and f.amount)
        if amount then
            local src = f.source
            local done = false
            if (src == 'bank' or src == 'esx_bank') and p.targetType == 'person' and (f.ref == nil or f.ref == p.targetId) then
                done = Credit('person', p.targetId, amount, label, run)
            elseif src == 'society' and p.targetType == 'business' and (f.ref == nil or f.ref == p.targetId) then
                done = Credit('business', p.targetId, amount, label, run)
            elseif src == 'fd' and Game.tables.fd and tonumber(f.ref) then
                -- Le compte FD doit appartenir à la cible.
                local owns
                if p.targetType == 'person' then
                    owns = MySQL.scalar.await('SELECT 1 FROM fd_advanced_banking_accounts_members WHERE account_id = ? AND identifier = ? LIMIT 1', { tonumber(f.ref), p.targetId })
                else
                    owns = MySQL.scalar.await('SELECT 1 FROM fd_advanced_banking_accounts WHERE id = ? AND business = ? LIMIT 1', { tonumber(f.ref), p.targetId })
                end
                if owns then
                    done = (MySQL.update.await('UPDATE fd_advanced_banking_accounts SET balance = balance + ?, is_frozen = 0 WHERE id = ?', { amount, tonumber(f.ref) }) or 0) > 0
                    if done then run.moved = true end
                end
            end
            if done then returned = returned + amount else failed = failed + amount end
        end
    end
    if failed > 0 then err(('levée de séquestre %s : %d $ non restitués (%s %s)'):format(tostring(p.seizureId), failed, p.targetType, p.targetId)) end
    return true, { returned = returned, failed = failed }
end

Exec['notify'] = function(p)
    if type(p.identifier) ~= 'string' or p.identifier == '' then return false, 'Destinataire invalide.' end
    local title = tostring(p.title or 'Gouvernement'):sub(1, 150)
    local text = tostring(p.text or ''):sub(1, 1000)
    local x = PlayerOf(p.identifier)
    if x then
        TriggerClientEvent('ox_lib:notify', x.source, { title = title, description = text, type = 'inform', duration = 8000 })
    end
    local sms = false
    if PhoneCfg().notifySms ~= false and (Phone.Provider() ~= 'none') then
        local number = Phone.NumberOf(p.identifier)
        if number then sms = Phone.Send(number, text ~= '' and (title .. '\n' .. text) or title) end
    end
    return true, { online = x ~= nil, sms = sms }
end

Exec['phone.broadcast'] = function(p)
    if not Phone.Available() then return false, 'Aucun téléphone compatible (Config.Phone.provider).', false end
    local message = tostring(p.message or ''):sub(1, 1000)
    if #message < 2 then return false, 'Message vide.' end
    if type(p.numbers) ~= 'table' then return false, 'Destinataires invalides.' end
    local label = p.from and tostring(p.from):sub(1, 60) or nil
    local seen, sent = {}, 0
    for i, n in ipairs(p.numbers) do
        if i > 500 then break end
        n = CleanNumber(n)
        if n and not seen[n] then
            seen[n] = true
            local ok, r = pcall(Phone.Send, n, message, label)
            if ok and r then sent = sent + 1 end
        end
    end
    return true, { sent = sent }
end

local function Receipt(id)
    return MySQL.single.await('SELECT status, result FROM orion_action_receipts WHERE action_id = ?', { id })
end

local function Finish(id, status, res)
    MySQL.update.await('UPDATE orion_action_receipts SET status = ?, result = ?, updated_at = ? WHERE action_id = ?', { status, json.encode(res), nowMs(), id })
end

local function ExecuteAction(action)
    if type(action) ~= 'table' or type(action.id) ~= 'string' or action.id == '' or #action.id > 64 then
        return { ok = false, error = 'Action invalide.', retry = false }
    end
    local fn = Exec[action.kind]
    if not fn then return { ok = false, error = 'Type d\'action inconnu : ' .. tostring(action.kind), retry = false } end
    local payload = type(action.payload) == 'table' and action.payload or {}

    -- Idempotence : une action déjà exécutée renvoie le résultat enregistré.
    local inserted = MySQL.update.await("INSERT IGNORE INTO orion_action_receipts (action_id, kind, status, created_at, updated_at) VALUES (?, ?, 'running', ?, ?)",
        { action.id, tostring(action.kind), nowMs(), nowMs() }) or 0
    if inserted == 0 then
        local r = Receipt(action.id)
        if r and r.status ~= 'running' then
            local ok, res = pcall(json.decode, r.result or 'null')
            if ok and type(res) == 'table' then return res end
        end
        return { ok = false, error = 'Exécution précédente interrompue : vérification manuelle requise (action ' .. action.id .. ').', retry = false }
    end

    local run = { moved = false }
    local ok, success, data, retry = pcall(fn, payload, run)
    local res
    if not ok then
        err(('action %s (%s) : %s'):format(action.id, tostring(action.kind), tostring(success)))
        if not run.moved then
            MySQL.update.await('DELETE FROM orion_action_receipts WHERE action_id = ?', { action.id })
            return { ok = false, error = 'Erreur serveur.', retry = true }
        end
        res = { ok = false, error = 'Erreur serveur après un mouvement d\'argent : vérification manuelle requise.', retry = false }
    elseif success then
        res = { ok = true, result = data }
    else
        res = { ok = false, error = tostring(data or 'Échec'), retry = retry == true }
        if res.retry and not run.moved then
            MySQL.update.await('DELETE FROM orion_action_receipts WHERE action_id = ?', { action.id })
            return res
        end
        res.retry = false
    end
    Finish(action.id, res.ok and 'done' or 'failed', res)
    return res
end

Async('Orion_ExecuteAction', function(action)
    return ExecuteAction(action) or { ok = false, error = 'Pas de résultat.', retry = true }
end)

-- Purge des reçus anciens (90 jours).
CreateThread(function()
    Wait(60000)
    while true do
        pcall(function() MySQL.update.await('DELETE FROM orion_action_receipts WHERE created_at < ?', { nowMs() - 90 * 86400000 }) end)
        Wait(6 * 3600000)
    end
end)

---------------------------------------------------------------------------
-- Rafraîchissement immédiat des instantanés (connexion, changement de métier)
---------------------------------------------------------------------------
local function Refresh(identifier)
    if not identifier then return end
    Game.Forget(identifier)
    pcall(function() exports[RES]:Orion_RefreshCharacter(identifier) end)
end

AddEventHandler('esx:playerLoaded', function(_, xPlayer)
    if xPlayer and xPlayer.identifier then SetTimeout(1000, function() Refresh(xPlayer.identifier) end) end
end)

AddEventHandler('esx:setJob', function(src)
    local x = ESX.GetPlayerFromId(tonumber(src))
    if x then SetTimeout(500, function() Refresh(x.identifier) end) end
end)

AddEventHandler('esx:playerDropped', function(src)
    local x = ESX.GetPlayerFromId(tonumber(src))
    if x then Game.Forget(x.identifier) end
end)
