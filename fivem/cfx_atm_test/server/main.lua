-- Validation du PIN cote serveur (meme en test : le client ne connait jamais le bon code).
-- Plus tard : remplacer TEST_PIN par la verification du pin_hash (SQL via oxmysql ou
-- metadonnees de l'item bank_card d'ox_inventory), voir README.

local TEST_PIN = GetConvar('cfx_atm_test_pin', '0000')
local MAX_ATTEMPTS = 3
local MIN_INTERVAL_MS = 700

local attempts, lastTry = {}, {}

RegisterNetEvent('cfx_atm_test:checkPin', function(pin)
    local src = source
    local now = GetGameTimer()

    if type(pin) ~= 'string' or not pin:match('^%d%d%d%d$') then
        return TriggerClientEvent('cfx_atm_test:pinResult', src, 'wrong_pin', { attemptsLeft = MAX_ATTEMPTS - (attempts[src] or 0) })
    end

    -- anti-spam
    if lastTry[src] and now - lastTry[src] < MIN_INTERVAL_MS then return end
    lastTry[src] = now

    if pin == TEST_PIN then
        attempts[src] = 0
        return TriggerClientEvent('cfx_atm_test:pinResult', src, 'unlocked_test', {})
    end

    attempts[src] = (attempts[src] or 0) + 1
    if attempts[src] >= MAX_ATTEMPTS then
        attempts[src] = 0
        return TriggerClientEvent('cfx_atm_test:pinResult', src, 'locked', {})
    end

    TriggerClientEvent('cfx_atm_test:pinResult', src, 'wrong_pin', { attemptsLeft = MAX_ATTEMPTS - attempts[src] })
end)

AddEventHandler('playerDropped', function()
    attempts[source], lastTry[source] = nil, nil
end)
