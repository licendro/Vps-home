-- Coffres / portes a code, distributeurs de boissons, armoires d'armurerie : vrais props animes (client/devices.lua).
-- Pas de panneau d'interface : on clique sur les touches 3D, l'ecran DUI de l'appareil affiche tout,
-- les portes / volants / trappes bougent et sont synchronises entre joueurs (GlobalState).

local inv = exports.ox_inventory
local Mods = { prompts = {}, busy = false, safes = {}, vends = {}, racks = {} }

local function notify(msg, typ) lib.notify({ title = 'Securite / distributeurs', description = msg, type = typ or 'inform' }) end
local function usePrompt() return GetResourceState('cfx_world_prompt') == 'started' end
local function vec(t) return vector3(t[1], t[2], t[3]) end

local function addPrompt(key, obj, offset, options, dist)
    if usePrompt() then
        Mods.prompts[key] = exports['cfx_world_prompt']:register({
            id = key, entity = obj, offset = offset, dist = dist or 1.8,
            canInteract = function() return not Mods.busy end, options = options,
        })
    elseif GetResourceState('ox_target') == 'started' then
        local opts = {}
        for i, o in ipairs(options) do
            opts[i] = { name = key .. '_' .. i, label = o.label, icon = 'fa-solid fa-hand', distance = dist or 1.8,
                canInteract = function() return not Mods.busy and (not o.canInteract or o.canInteract()) end,
                onSelect = function() o.onSelect() end }
        end
        exports.ox_target:addLocalEntity(obj, opts)
        Mods.prompts[key] = obj
    end
end

local function anim(dict, name, flag, dur)
    lib.requestAnimDict(dict)
    TaskPlayAnim(PlayerPedId(), dict, name, 4.0, -4.0, dur or -1, flag or 49, 0.0, false, false, false)
end

local function face(obj)
    TaskTurnPedToFaceEntity(PlayerPedId(), obj, 500); Wait(500)
end

local function merge(d, extra)
    if extra then for k, v in pairs(extra) do d[k] = v end end
    return d
end

-- session commune : occupe le joueur, a la fermeture l'ecran repasse en veille
local function startSession(inst, onKey, onClose)
    Mods.busy = true
    Dev.session.open(inst, onKey, function()
        Mods.busy = false
        Dev.outline(inst, nil)
        SetTimeout(1500, function() if not Dev.session.inst then Dev.show(inst.t, nil) end end)
        if onClose then onClose() end
    end)
end

---------------------------------------------------------------------------
-- COFFRES / DIGICODES
---------------------------------------------------------------------------
local function lockedScreen(inst, s, seconds)
    CreateThread(function()
        for left = seconds, 1, -1 do
            if Dev.session.inst ~= inst then return end
            Dev.show(inst.t, { title = s.label, big = 'BLOQUE', sub = left .. ' s', tone = 'err', blink = true })
            Wait(1000)
        end
        if Dev.session.inst == inst then
            Dev.show(inst.t, { title = s.label, dots = 0, max = Config.Safe.CodeLength.max, sub = 'CODE + #' })
        end
    end)
end

local function codeSession(s, inst, mode)
    local info = lib.callback.await('cfx:safe:info', false, s.id)
    if not info then return end
    local min, max = Config.Safe.CodeLength.min, Config.Safe.CodeLength.max
    local code, step, first = '', mode == 'change' and 'new' or 'enter', nil
    local SUB = { enter = 'CODE + #', new = 'NOUVEAU CODE + #', confirm = 'CONFIRMER + #' }
    local function screen(extra)
        Dev.show(inst.t, merge({ title = s.label, dots = #code, max = max, sub = SUB[step] }, extra))
    end
    face(inst.body)
    anim('anim@heists@keypad@', 'idle_a', 49)
    if info.worn then                              -- luminol : les touches usees ressortent en violet
        local w = {}
        for dgt in info.worn:gmatch('%d') do w[dgt] = true end
        Dev.outline(inst, w)
    end
    startSession(inst, function(k)
        if k == 'ESCAPE' then return end
        if k:match('^%d$') then
            if #code < max then code = code .. k end
            return screen()
        elseif k == '*' then
            code = ''
            return screen()
        elseif k ~= '#' then return end

        if #code < min then
            Dev.sfx(inst, 'err')
            return screen({ big = 'TROP COURT', tone = 'warn' })
        end
        if step == 'new' then first, code, step = code, '', 'confirm'; return screen() end
        if step == 'confirm' then
            if code ~= first then
                code, step = '', 'new'
                Dev.sfx(inst, 'err')
                return screen({ big = 'DIFFERENT', tone = 'err' })
            end
            local ok = lib.callback.await('cfx:safe:change', false, s.id, code)
            code = ''
            Dev.show(inst.t, { title = s.label, big = ok and 'ENREGISTRE' or 'REFUSE', tone = ok and 'ok' or 'err' })
            Dev.sfx(inst, ok and 'ok' or 'err')
            Wait(1300)
            return Dev.session.close()
        end

        Dev.session.locked = true
        Dev.show(inst.t, { title = s.label, big = '. . .' })
        local r = lib.callback.await('cfx:safe:try', false, s.id, code)
        code = ''
        Dev.session.locked = false
        if r.ok then
            Dev.sfx(inst, 'ok')
            Dev.show(inst.t, { title = s.label, big = 'OUVERT', tone = 'ok' })
            Wait(900)
            Dev.session.close()
            if r.kind == 'safe' then
                Wait(2600)                          -- le volant tourne puis la porte s'ouvre (state bag)
                inv:openInventory('stash', r.stash)
            else
                notify('Porte deverrouillee', 'success')
            end
        elseif r.locked then
            Dev.sfx(inst, 'err')
            lockedScreen(inst, s, r.locked)
        else
            Dev.sfx(inst, 'err')
            ShakeGameplayCam('SMALL_EXPLOSION_SHAKE', 0.04)
            screen({ big = 'REFUSE', sub = r.left and (r.left .. ' ESSAI(S)') or SUB[step], tone = 'err' })
        end
    end)
    if info.lockedFor and info.lockedFor > 0 then lockedScreen(inst, s, info.lockedFor) else screen() end
end

local function crackSession(s, inst)
    local c = lib.callback.await('cfx:safe:crackStart', false, s.id)
    if not c then return end
    if c.error == 'item' then return notify('Il te faut : ' .. Config.Safe.CrackItem, 'error') end
    face(inst.body)
    anim('mini@safe_cracking', 'dial_turn_anti_fast_1', 49)
    local code, phase, done = '', 'show', false
    local function finish()
        if done then return end
        done = true
        Dev.session.locked = true
        local r = lib.callback.await('cfx:safe:crackEnd', false, code)
        Dev.session.locked = false
        Dev.show(inst.t, { title = 'CROCHETAGE', big = r.ok and 'OUVERT' or (r.broke and 'OUTIL CASSE' or 'ECHEC'),
                           tone = r.ok and 'ok' or 'err' })
        Dev.sfx(inst, r.ok and 'ok' or 'err')
        Wait(1200)
        Dev.session.close()
        if r.ok and r.kind == 'safe' then Wait(2600); inv:openInventory('stash', r.stash)
        elseif r.ok then notify('Porte forcee', 'success') end
    end
    startSession(inst, function(k)
        if k == 'ESCAPE' or phase ~= 'type' or done then return end
        if k:match('^%d$') then code = code .. k elseif k == '*' then code = '' elseif k == '#' then return finish() end
        Dev.show(inst.t, { title = 'CROCHETAGE', dots = #code, max = #c.seq, sub = 'RETAPEZ LA SEQUENCE' })
        if #code >= #c.seq then finish() end
    end)
    local spaced = c.seq:gsub('.', '%0 ')
    Dev.show(inst.t, { title = 'CROCHETAGE', big = spaced, sub = 'MEMORISEZ', bar = c.show, tone = 'warn' })
    Wait(c.show)
    if Dev.session.inst ~= inst then return end
    phase = 'type'
    Dev.show(inst.t, { title = 'CROCHETAGE', dots = 0, max = #c.seq, sub = 'RETAPEZ LA SEQUENCE', bar = c.time })
    SetTimeout(c.time, function() if not done and Dev.session.inst == inst then CreateThread(finish) end end)
end

-- porte du coffre : le volant tourne, puis la porte pivote (et l'inverse a la fermeture)
local function applySafeOpen(inst, value)
    local open = (value or 0) > 0
    CreateThread(function()
        if open then
            Dev.sfx(inst, 'safe_wheel', 12.0)
            Dev.animate(inst, 'wheel', 1.0, 900); Wait(950)
            Dev.sfx(inst, 'safe_unlock', 15.0); Wait(600)        -- servomoteur + 3 pennes
            Dev.sfx(inst, 'safe_open', 15.0)
            Dev.animate(inst, 'door', 1.0, 1600)
        else
            Dev.sfx(inst, 'safe_close', 20.0)
            Dev.animate(inst, 'door', 0.0, 1250); Wait(1450)
            Dev.sfx(inst, 'safe_wheel', 12.0, 0.7)
            Dev.animate(inst, 'wheel', 0.0, 700)
        end
    end)
end

local doors = {}
local function applyDoor(id, open)
    if doors[id] then DoorSystemSetDoorState(doors[id], open and 0 or 1, false, true) end
end

local function setupSafes()
    for _, s in ipairs(Config.Safes) do
        local t = s.kind == 'door' and 'keypad' or 'safe'
        local inst = s.spawn ~= false and Dev.spawn(t, s.coords, t == 'safe')
        if inst then
            Mods.safes[s.id] = inst
            addPrompt('cfx_safe_' .. s.id, inst.body, vec(inst.d.prompt), {
                { key = 'E', label = 'Taper le code', onSelect = function() codeSession(s, inst, 'enter') end },
                { key = 'G', label = 'Changer le code', onSelect = function() codeSession(s, inst, 'change') end },
                { key = 'H', label = 'Crocheter', onSelect = function() crackSession(s, inst) end,
                  canInteract = function() return inv:Search('count', Config.Safe.CrackItem) > 0 end },
            }, t == 'keypad' and 1.2 or 1.8)
            if t == 'safe' then
                if (GlobalState['cfx_safe_open_' .. s.id] or 0) > 0 then applySafeOpen(inst, 1) end
                AddStateBagChangeHandler('cfx_safe_open_' .. s.id, 'global', function(_, _, v) applySafeOpen(inst, v) end)
            end
        end
        if s.kind == 'door' and s.door then
            local h = joaat('cfx_door_' .. s.id)
            AddDoorToSystem(h, s.door.model, s.door.coords.x, s.door.coords.y, s.door.coords.z, false, false, false)
            doors[s.id] = h
            applyDoor(s.id, GlobalState['cfx_door_' .. s.id])
            AddStateBagChangeHandler('cfx_door_' .. s.id, 'global', function(_, _, v) applyDoor(s.id, v) end)
        end
    end
end

---------------------------------------------------------------------------
-- DISTRIBUTEURS
---------------------------------------------------------------------------
local function productList(view, sel)
    local list = {}
    for _, p in ipairs(view.products or {}) do
        list[#list + 1] = { k = p.code, v = p.label, tag = p.stock > 0 and ('$' .. p.price) or 'EPUISE',
                            dim = p.stock <= 0, sel = p.code == sel }
    end
    return list
end

-- la canette avance sur sa spirale, tombe dans la baie, la trappe s'ouvre et on la recupere
local function dropCan(inst, code)
    local sh, tray = inst.d.shelves, inst.d.tray
    local row, col = 1, tonumber(code:sub(2, 2)) or 1
    for i, r in ipairs(sh.rows) do if r == code:sub(1, 1) then row = i end end
    local x, z0 = sh.x[math.min(col, #sh.x)], sh.z[row] + 0.065
    local model = Dev.loadModel('prop_ld_can_01')
    if not model then return end
    local can = CreateObjectNoOffset(model, 0.0, 0.0, 0.0, false, false, false)
    SetEntityCollision(can, false, false)
    local function at(y, z, rx)
        AttachEntityToEntity(can, inst.body, 0, x, y, z, rx, 0.0, 0.0, false, false, false, false, 2, true)
    end
    Dev.sfx(inst, 'vend_motor', 12.0)
    local t0 = GetGameTimer()
    while GetGameTimer() - t0 < 700 do                -- la spirale pousse la canette
        at(sh.y - (GetGameTimer() - t0) / 700 * 0.07, z0, 0.0); Wait(0)
    end
    t0 = GetGameTimer()
    local y0, fall = sh.y - 0.07, z0 - tray[3]
    while true do                                    -- chute (acceleree) + bascule
        local k = math.min(1.0, (GetGameTimer() - t0) / 420)
        at(y0 + (tray[2] - y0) * k, z0 - fall * k * k, 90.0 * k)
        if k >= 1.0 then break end
        Wait(0)
    end
    Dev.sfx(inst, 'can_drop', 15.0)
    Wait(450)
    Dev.sfx(inst, 'flap', 8.0)
    Dev.animate(inst, 'flap', 1.0, 450); Wait(700)
    DeleteEntity(can)
    Dev.animate(inst, 'flap', 0.0, 450)
    Wait(300); Dev.sfx(inst, 'flap', 8.0, 0.6)
end

local function vendSession(v, inst)
    local view = lib.callback.await('cfx:vend:get', false, v.coords)
    if not view then return end
    local sel = ''
    local function screen(extra)
        Dev.show('vend', merge({ title = 'Boissons fraiches', big = sel ~= '' and sel or 'CHOISIR',
                                 sub = 'Lettre + chiffre puis OK  -  $' .. (view.money or 0), list = productList(view, sel) }, extra))
    end
    face(inst.body)
    startSession(inst, function(k)
        if k == 'ESCAPE' then return end
        if k:match('^%u$') then sel = k
        elseif k:match('^%d$') then if #sel == 1 then sel = sel .. k end
        elseif k == 'CLR' then sel = ''
        elseif k == 'OK' then
            if #sel ~= 2 then return screen({ big = 'CODE ?', tone = 'warn' }) end
            Dev.session.locked = true
            local r = lib.callback.await('cfx:vend:buy', false, v.coords, sel)
            Dev.session.locked = false
            if not r or r.error then
                Dev.sfx(inst, 'err')
                return screen({ big = r and r.error or 'ERREUR', tone = 'err' })
            end
            view = r
            local code = sel
            sel = ''
            screen({ big = 'MERCI !', sub = (r.bought or '') .. ' - servez-vous', tone = 'ok' })
            anim('mini@sprunk', 'plyr_buy_drink_pt1', 48, 2200)
            return dropCan(inst, code)
        end
        screen()
    end)
    screen()
end

local function serviceSession(v, inst)
    local view = lib.callback.await('cfx:vend:get', false, v.coords)
    if not view then return end
    face(inst.body)
    local function screen(extra)
        Dev.show('vend', merge({ title = 'Mode service', big = 'Caisse $' .. (view.cash or 0),
                                 sub = '1 Recharger  -  2 Vider la caisse', list = productList(view) }, extra))
    end
    startSession(inst, function(k)
        if k == 'ESCAPE' or not view.canManage then return end
        local cb = (k == '1' and 'cfx:vend:restock') or (k == '2' and 'cfx:vend:collect')
        if not cb then return end
        local r = lib.callback.await(cb, false, v.coords)
        if r and not r.error then view = r end
        screen({ sub = r and (r.error or r.info) or 'ERREUR', tone = (not r or r.error) and 'err' or 'ok' })
    end)
    if not view.canManage then
        screen({ big = 'ACCES REFUSE', sub = 'Reserve au gerant', tone = 'err' })
        Wait(1500)
        return Dev.session.close()
    end
    screen()
end

local function forceVend(v, inst)
    local r = lib.callback.await('cfx:vend:forceStart', false, v.coords)
    if r.error then return notify(r.error, 'error') end
    Mods.busy = true
    face(inst.body)
    local rattle = true
    CreateThread(function()                         -- la trappe force et claque
        while rattle do
            Dev.sfx(inst, 'force_hit', 25.0)
            Dev.animate(inst, 'flap', 0.25 + math.random() * 0.25, 160); Wait(220)
            Dev.animate(inst, 'flap', 0.05, 160); Wait(260)
        end
    end)
    Dev.show('vend', { title = 'ALARME', big = 'EFFRACTION', tone = 'err', blink = true })
    Dev.sfx(inst, 'alarm', 60.0)
    local done = lib.progressCircle({
        duration = r.seconds * 1000, label = 'Forcer la trappe...', position = 'bottom', useWhileDead = false,
        canCancel = true, disable = { move = true, car = true, combat = true },
        anim = { dict = 'missheistfbi3b_ig7', clip = 'lift_fibagent_loop' },
    })
    rattle = false
    Mods.busy = false
    Wait(500)
    if not done then
        Dev.animate(inst, 'flap', 0.0, 300); Dev.show('vend', nil)
        return notify('Interrompu', 'error')
    end
    Dev.animate(inst, 'flap', 1.0, 250)
    local e = lib.callback.await('cfx:vend:forceEnd', false)
    SetTimeout(4000, function() Dev.animate(inst, 'flap', 0.0, 500); Dev.show('vend', nil) end)
    if e.error then return notify(e.error, 'error') end
    notify(e.loot > 0 and ('Tu recuperes $' .. e.loot) or 'La caisse etait vide...', e.loot > 0 and 'success' or 'warning')
end

RegisterNetEvent('cfx:vend:alert', function(coords)
    notify('Effraction en cours sur un distributeur', 'warning')
    local blip = AddBlipForCoord(coords.x, coords.y, coords.z)
    SetBlipSprite(blip, 161); SetBlipColour(blip, 1); SetBlipScale(blip, 1.2)
    SetTimeout(90000, function() RemoveBlip(blip) end)
end)

local function setupVending()
    for i, c in ipairs(Config.Vending.Spawn) do
        local inst = Dev.spawn('vend', c, true)
        if inst then
            local v = { coords = c.xyz }               -- coordonnees de config : meme identifiant pour tous les joueurs
            Mods.vends[i] = inst
            addPrompt('cfx_vend_' .. i, inst.body, vec(inst.d.prompt), {
                { key = 'E', label = 'Acheter', onSelect = function() vendSession(v, inst) end },
                { key = 'G', label = 'Service', onSelect = function() serviceSession(v, inst) end },
                { key = 'H', label = 'Forcer la trappe', onSelect = function() forceVend(v, inst) end,
                  canInteract = function() return inv:Search('count', Config.Vending.ForceItem) > 0 end },
            })
        end
    end
end

---------------------------------------------------------------------------
-- ARMURERIE : la porte s'ouvre, on VISE l'arme qu'on veut (contour), E pour la prendre,
-- E sur un logement vide pour y deposer l'arme en main, G pour scanner, Retour pour fermer.
---------------------------------------------------------------------------
local rackWeapons = {}

local function currentWeaponSlot()
    local w = inv:getCurrentWeapon()
    return w and w.slot or nil
end

-- armes rangees debout dans leurs logements
local function drawRack(a, inst)
    for _, w in pairs(rackWeapons[a.id] or {}) do if DoesEntityExist(w) then DeleteObject(w) end end
    rackWeapons[a.id] = {}
    local state = GlobalState['cfx_rack_' .. a.id] or {}
    local sl, rot = inst.d.slots, inst.d.weaponRot
    for i = 1, math.min(a.slots, #sl.x) do
        local weapon = state[tostring(i)]
        if weapon then
            local hash = joaat(weapon)
            RequestWeaponAsset(hash, 31, 0)
            local t = GetGameTimer() + 3000
            while not HasWeaponAssetLoaded(hash) and GetGameTimer() < t do Wait(0) end
            local p = GetEntityCoords(inst.body)
            local w = CreateWeaponObject(hash, 0, p.x, p.y, p.z, true, 1.0, 0)
            if w ~= 0 then
                SetEntityCollision(w, false, false)
                AttachEntityToEntity(w, inst.body, 0, sl.x[i], sl.y, sl.z, rot[1], rot[2], rot[3],
                    false, false, false, false, 2, true)
                rackWeapons[a.id][i] = w
            end
        end
    end
end

local function rotToDir(r)
    local x, z = math.rad(r.x), math.rad(r.z)
    return vector3(-math.sin(z) * math.abs(math.cos(x)), math.cos(z) * math.abs(math.cos(x)), math.sin(x))
end

-- logement vise : rayon camera -> plan des logements (repere local de l'armoire)
local function aimedSlot(a, inst)
    local sl = inst.d.slots
    local cam = GetFinalRenderedCamCoord()
    local dir = rotToDir(GetFinalRenderedCamRot(2))
    local lo = GetOffsetFromEntityGivenWorldCoords(inst.body, cam.x, cam.y, cam.z)
    local p1 = cam + dir
    local l1 = GetOffsetFromEntityGivenWorldCoords(inst.body, p1.x, p1.y, p1.z)
    local ld = l1 - lo
    if ld.y <= 0.01 then return nil end
    local t = (sl.y - lo.y) / ld.y
    if t <= 0 or t > 3.0 then return nil end
    local hx, hz = lo.x + ld.x * t, lo.z + ld.z * t
    if hz < 0.12 or hz > 1.45 then return nil end
    for i = 1, math.min(a.slots, #sl.x) do
        if math.abs(hx - sl.x[i]) < 0.065 then return i end
    end
end

local function slotInfo(view, i)
    for _, s in ipairs(view.slots or {}) do if s.slot == i then return s end end
end

local function outlineSlot(a, i, on)
    local w = rackWeapons[a.id] and rackWeapons[a.id][i]
    if w and DoesEntityExist(w) then
        SetEntityDrawOutline(w, on)
        if on then SetEntityDrawOutlineColor(255, 255, 255, 255); SetEntityDrawOutlineShader(1) end
    end
end

local function drawEmptySlot(inst, i)
    local sl = inst.d.slots
    local c = {}
    for n, xz in ipairs({ { -0.05, 0.18 }, { 0.05, 0.18 }, { 0.05, 1.32 }, { -0.05, 1.32 } }) do
        c[n] = GetOffsetFromEntityInWorldCoords(inst.body, sl.x[i] + xz[1], sl.y - 0.04, xz[2])
    end
    for n = 1, 4 do
        local p, q = c[n], c[n % 4 + 1]
        DrawLine(p.x, p.y, p.z, q.x, q.y, q.z, 80, 220, 120, 200)
    end
end

local function help(text)
    AddTextEntry('CFX_RACK_HELP', text)
    BeginTextCommandDisplayHelp('CFX_RACK_HELP')
    EndTextCommandDisplayHelp(0, false, false, -1)
end

local function rackScreen(a, view, i, extra)
    local s = i and slotInfo(view, i)
    local d = { title = a.label,
                big = s and s.weapon and s.label or (i and ('Logement ' .. i .. ' libre') or 'Visez une arme'),
                sub = s and s.weapon and ('N° ' .. (s.serial or 'LIME') .. ' - ' .. (s.ammo or 0) .. ' mun.') or 'E prendre / deposer - G scanner' }
    Dev.show('rack', merge(d, extra))
end

local function rackSession(a, inst)
    if Mods.busy then return end
    local view = lib.callback.await('cfx:arm:get', false, a.id)
    if not view then return end
    face(inst.body)
    anim('anim@heists@keypad@', 'idle_a', 49, 1200)
    Wait(600)
    if view.denied then
        Dev.sfx(inst, 'err')
        Dev.show('rack', { title = a.label, big = 'ACCES REFUSE', sub = 'Badge non autorise', tone = 'err' })
        SetTimeout(2500, function() Dev.show('rack', nil) end)
        return
    end
    Mods.busy = true
    Dev.sfx(inst, 'rack_unlock')
    Dev.show('rack', { title = a.label, big = 'ACCES AUTORISE', tone = 'ok' })
    Wait(350)
    Dev.sfx(inst, 'rack_open')
    Dev.animate(inst, 'door', 1.0, 1500)
    Wait(900)
    ClearPedTasks(PlayerPedId())

    local hovered, busy, msgUntil, lastEnt = nil, false, 0, nil
    local ped = PlayerPedId()
    while true do
        if IsControlJustReleased(0, 177) or IsEntityDead(ped)
           or #(GetEntityCoords(ped) - GetEntityCoords(inst.body)) > 2.6 then break end
        DisableControlAction(0, 24, true); DisableControlAction(0, 25, true); DisableControlAction(0, 37, true)
        DisableControlAction(0, 140, true); DisableControlAction(0, 141, true); DisableControlAction(0, 142, true)
        DisableControlAction(0, 257, true); DisableControlAction(0, 263, true)

        local i = aimedSlot(a, inst)
        if i ~= hovered then
            if hovered then outlineSlot(a, hovered, false) end
            hovered = i
            if i then outlineSlot(a, i, true) end
            if GetGameTimer() > msgUntil then rackScreen(a, view, i) end
        end
        local ent = hovered and rackWeapons[a.id] and rackWeapons[a.id][hovered]
        if ent ~= lastEnt then                      -- arme recreee apres un depot / retrait
            if ent then outlineSlot(a, hovered, true) end
            lastEnt = ent
        end
        local s = hovered and slotInfo(view, hovered)
        if hovered and not (s and s.weapon) then drawEmptySlot(inst, hovered) end

        local lines = {}
        if s and s.weapon then lines[#lines + 1] = ('~INPUT_CONTEXT~ Prendre ~b~%s~s~ (%s)'):format(s.label, s.serial or 'lime')
        elseif hovered then lines[#lines + 1] = ('~INPUT_CONTEXT~ Deposer l\'arme en main (logement %d)'):format(hovered)
        else lines[#lines + 1] = 'Visez une arme ou un logement' end
        lines[#lines + 1] = '~INPUT_DETONATE~ Scanner l\'arme en main'
        lines[#lines + 1] = '~INPUT_CELLPHONE_CANCEL~ Fermer l\'armoire'
        help(table.concat(lines, '~n~'))

        if not busy and hovered and IsControlJustReleased(0, 38) then
            busy = true
            local slot, filled = hovered, s and s.weapon
            CreateThread(function()
                anim('mp_common', 'givetake1_a', 48, 1000)
                local r
                if filled then r = lib.callback.await('cfx:arm:withdraw', false, a.id, slot)
                else r = lib.callback.await('cfx:arm:deposit', false, a.id, slot, currentWeaponSlot()) end
                if r and not r.error then
                    view = r
                    Dev.sfx(inst, filled and 'weapon_take' or 'weapon_place', 8.0)
                    rackScreen(a, view, slot, { tone = 'ok' })
                else
                    Dev.sfx(inst, 'err')
                    rackScreen(a, view, slot, { big = r and r.error or 'ERREUR', tone = 'err' })
                end
                msgUntil = GetGameTimer() + 1500
                hovered = nil                       -- force le rafraichissement (l'arme a ete recreee)
                busy = false
            end)
        end
        if not busy and IsControlJustReleased(0, 47) then
            busy = true
            CreateThread(function()
                Dev.sfx(inst, 'scan', 8.0)
                local r = lib.callback.await('cfx:arm:scan', false, a.id, currentWeaponSlot())
                Wait(600)
                if not r or r.status == 'none' then
                    rackScreen(a, view, nil, { big = 'AUCUNE ARME EN MAIN', tone = 'warn' })
                else
                    local txt = ({ filed = 'NUMERO LIME', declared = 'DECLAREE', unknown = 'NON DECLAREE' })[r.status]
                    Dev.sfx(inst, r.status == 'declared' and 'ok' or 'err', 8.0)
                    rackScreen(a, view, nil, { big = txt, sub = (r.label or '') .. ' ' .. (r.serial or ''),
                                               tone = r.status == 'declared' and 'ok' or 'err' })
                end
                msgUntil = GetGameTimer() + 3000
                busy = false
            end)
        end
        Wait(0)
    end
    if hovered then outlineSlot(a, hovered, false) end
    Dev.sfx(inst, 'rack_close')
    Dev.animate(inst, 'door', 0.0, 900)
    SetTimeout(2000, function() Dev.show('rack', nil) end)
    Mods.busy = false
end

local function setupArmories()
    for _, a in ipairs(Config.Armories) do
        local inst = Dev.spawn('rack', a.coords, true)
        if inst then
            Mods.racks[a.id] = inst
            addPrompt('cfx_arm_' .. a.id, inst.body, vec(inst.d.prompt), {
                { key = 'E', label = 'Ouvrir l\'armoire (badge)', onSelect = function() CreateThread(function() rackSession(a, inst) end) end },
            }, 2.0)
            CreateThread(function() drawRack(a, inst) end)
            AddStateBagChangeHandler('cfx_rack_' .. a.id, 'global', function()
                SetTimeout(0, function() drawRack(a, inst) end)
            end)
        end
    end
end

---------------------------------------------------------------------------
-- demarrage / arret / teleportation
---------------------------------------------------------------------------
CreateThread(function()
    if GetResourceState('ox_lib') ~= 'started' or GetResourceState('ox_inventory') ~= 'started' then
        return print('^1[cfx_atm_test] appareils desactives : ox_lib et ox_inventory requis^0')
    end
    local t = GetGameTimer() + 10000
    while GetResourceState('cfx_world_prompt') == 'starting' or
          (GetResourceState('cfx_world_prompt') == 'stopped' and GetGameTimer() < t) do Wait(250) end
    setupSafes()
    setupVending()
    setupArmories()
end)

local TP = {
    coffre = Config.Safes[1] and Config.Safes[1].coords,
    boissons = Config.Vending.Spawn[1],
    armurerie = Config.Armories[1] and Config.Armories[1].coords,
}
RegisterCommand('tpcfx', function(_, args)
    local c = TP[args[1] or '']
    if not c then return notify('Usage : /tpcfx coffre | boissons | armurerie (et /tpatm pour l\'ATM)', 'inform') end
    local h = math.rad(c.w)
    DoScreenFadeOut(250); Wait(300)
    SetEntityCoords(PlayerPedId(), c.x + math.sin(h) * 1.6, c.y - math.cos(h) * 1.6, c.z, false, false, false, false)
    SetEntityHeading(PlayerPedId(), c.w)
    Wait(300); DoScreenFadeIn(300)
end, false)

AddEventHandler('onResourceStop', function(res)
    if res ~= GetCurrentResourceName() then return end
    for _, list in pairs(rackWeapons) do for _, w in pairs(list) do if DoesEntityExist(w) then DeleteObject(w) end end end
    if usePrompt() then
        for _, id in pairs(Mods.prompts) do pcall(function() exports['cfx_world_prompt']:remove(id) end) end
    end
end)
