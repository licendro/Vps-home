-- Compte société : même règle qu'orion_irs (orn_bank / orn_lib s'ils tournent, sinon esx_addonaccount).
Argent = {}

local function demarre(r) return GetResourceState(r) == 'started' end
local function orn() return demarre('orn_bank') and demarre('orn_lib') end
local function compte()
    if not demarre('esx_addonaccount') then return nil end
    local ok, a = pcall(function() return exports.esx_addonaccount:GetSharedAccount('society_' .. Config.Societe) end)
    return ok and type(a) == 'table' and a or nil
end

function Argent.solde()
    if orn() then
        local ok, v = pcall(function() return exports.orn_lib:Society_getMoney(Config.Societe) end)
        return ok and tonumber(v) or nil
    end
    local a = compte()
    return a and tonumber(a.money) or nil
end

local function mouvement(montant, libelle)
    pcall(function()
        MySQL.insert.await('INSERT INTO orn_bank_society_tx (account, label, amount, by_name, created_at) VALUES (?, ?, ?, ?, ?)',
            { Config.Societe, libelle:sub(1, 100), montant, 'Loterie', os.time() })
    end)
end

--- true si la somme a bien été retirée
function Argent.retirer(montant, libelle)
    local s = Argent.solde()
    if not s or s < montant then return false end
    if orn() then
        local ok, r = pcall(function() return exports.orn_lib:Society_removeMoney(Config.Societe, montant) end)
        if not ok or r == false then return false end
        mouvement(-montant, libelle)
        return true
    end
    local a = compte()
    return a ~= nil and (pcall(a.removeMoney, montant))
end

--- verse une recette sur le compte société
function Argent.ajouter(montant, libelle)
    if orn() then
        local ok, r = pcall(function() return exports.orn_lib:Society_addMoney(Config.Societe, montant) end)
        if not ok or r == false then return false end
        mouvement(montant, libelle)
        return true
    end
    local a = compte()
    return a ~= nil and (pcall(a.addMoney, montant))
end
