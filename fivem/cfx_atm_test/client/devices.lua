-- Moteur des appareils physiques (coffre, digicode mural, distributeur, armoire) :
--   * le corps est un prop, chaque piece mobile (porte, volant, trappe) est un prop attache a son parent et anime
--     en le re-attachant avec un angle interpole ;
--   * chaque touche est un prop separe (prop_cfx_key_<symbole>) attache a sa piece : un clic l'enfonce vraiment ;
--   * l'ecran est une page DUI (web/device.html) plaquee sur la texture <txn> du dictionnaire cfx_devices.
-- Toute la geometrie vient de shared/devices.json, le fichier qu'utilise aussi le script Blender qui a cree les modeles.

local RES = GetCurrentResourceName()
Dev = { defs = json.decode(LoadResourceFile(RES, 'shared/devices.json')), list = {}, duis = {} }
local D = Dev.defs

local function loadModel(name)
    local hash = type(name) == 'number' and name or joaat(name)
    if not IsModelInCdimage(hash) then return nil end
    RequestModel(hash)
    local t = GetGameTimer() + 8000
    while not HasModelLoaded(hash) and GetGameTimer() < t do Wait(0) end
    return HasModelLoaded(hash) and hash or nil
end
Dev.loadModel = loadModel

local function create(model, pos)
    local hash = loadModel(model)
    if not hash then print(('^1[cfx_atm_test] modele %s absent du stream^0'):format(model)) return nil end
    local e = CreateObjectNoOffset(hash, pos.x, pos.y, pos.z, false, false, false)
    SetEntityInvincible(e, true)
    SetModelAsNoLongerNeeded(hash)
    return e
end

local function rotFor(axis, angle)
    if axis == 'x' then return angle, 0.0, 0.0 elseif axis == 'y' then return 0.0, angle, 0.0 end
    return 0.0, 0.0, angle
end

-- (re)attache une piece a son parent avec l'ouverture t (0 = ferme, 1 = ouvert)
local function attachPart(inst, name, t)
    local p = inst.d.parts[name]
    local ent, parent = inst.ents[name], inst.ents[p.parent]
    if not ent or not parent then return end
    local rx, ry, rz = rotFor(p.axis, p.open * t)
    AttachEntityToEntity(ent, parent, 0, p.offset[1], p.offset[2], p.offset[3], rx, ry, rz,
        false, false, name ~= 'wheel' and name ~= 'flap', false, 2, true)
    inst.open[name] = t
end

local function attachKey(inst, label, pressed)
    local k = inst.keys[label]
    if not k then return end
    local y = k.y + (pressed and D.key.press or 0.0)
    AttachEntityToEntity(k.ent, inst.ents[inst.d.keypad.part], 0, k.x, y, k.z, 0.0, 0.0, 0.0,
        false, false, false, false, 2, true)
end

-- coords = vector4 ; ground = poser au sol (false pour un digicode mural)
function Dev.spawn(t, coords, ground)
    local d = D[t]
    local inst = { t = t, d = d, ents = {}, keys = {}, open = {}, anim = {} }
    local body = create(d.body, coords.xyz)
    if not body then return nil end
    SetEntityHeading(body, coords.w)
    if ground ~= false then PlaceObjectOnGroundProperly(body) end
    FreezeEntityPosition(body, true)
    inst.ents.body, inst.body = body, body
    -- pieces : parent avant enfant
    local pending, guard = {}, 0
    for name in pairs(d.parts) do pending[#pending + 1] = name end
    while #pending > 0 and guard < 10 do
        guard = guard + 1
        for i = #pending, 1, -1 do
            local name = pending[i]
            if inst.ents[d.parts[name].parent] then
                inst.ents[name] = create(d.parts[name].model, coords.xyz)
                attachPart(inst, name, 0.0)
                table.remove(pending, i)
            end
        end
    end
    -- touches
    local kp = d.keypad
    for r, row in ipairs(kp.rows) do
        for c, label in ipairs(row) do
            local ent = create('prop_cfx_key_' .. D.keyModels[label], coords.xyz)
            if ent then
                SetEntityCollision(ent, false, false)
                inst.keys[label] = { ent = ent, x = kp.x + (c - 2) * kp.pitch, y = kp.y, z = kp.z - (r - 1) * kp.pitch }
                attachKey(inst, label, false)
            end
        end
    end
    Dev.screen(t)
    Dev.list[#Dev.list + 1] = inst
    return inst
end

function Dev.delete(inst)
    for _, k in pairs(inst.keys) do if DoesEntityExist(k.ent) then DeleteEntity(k.ent) end end
    for _, e in pairs(inst.ents) do if DoesEntityExist(e) then DeleteEntity(e) end end
end

-- anime une piece vers t (0..1) en 'ms' millisecondes, courbe douce
function Dev.animate(inst, name, target, ms)
    local token = (inst.anim[name] or 0) + 1
    inst.anim[name] = token
    local from, start = inst.open[name] or 0.0, GetGameTimer()
    CreateThread(function()
        while inst.anim[name] == token do
            local k = math.min(1.0, (GetGameTimer() - start) / ms)
            local s = k * k * (3 - 2 * k)
            attachPart(inst, name, from + (target - from) * s)
            if k >= 1.0 then break end
            Wait(0)
        end
    end)
end

function Dev.press(inst, label)
    local k = inst.keys[label]
    if not k then return end
    attachKey(inst, label, true)
    Dev.sfx(inst, 'key', 6.0, 0.8)
    SetTimeout(110, function() attachKey(inst, label, false) end)
end

-- contour UV (luminol) sur les touches usees
function Dev.outline(inst, labels)
    for label, k in pairs(inst.keys) do
        local on = labels and labels[label] or false
        SetEntityDrawOutline(k.ent, on)
        if on then SetEntityDrawOutlineColor(170, 60, 255, 255); SetEntityDrawOutlineShader(1) end
    end
end

---------------------------------------------------------------------------
-- ecrans DUI (un par type d'appareil, partage par toutes ses instances)
---------------------------------------------------------------------------
function Dev.screen(t)
    if Dev.duis[t] then return Dev.duis[t] end
    local s = D[t].screen
    local obj = CreateDui(('https://cfx-nui-%s/web/device.html?t=%s'):format(RES, t), s.px[1], s.px[2])
    local deadline = GetGameTimer() + 5000
    while not IsDuiAvailable(obj) and GetGameTimer() < deadline do Wait(0) end
    local txd = CreateRuntimeTxd('cfx_dui_' .. t)
    CreateRuntimeTextureFromDuiHandle(txd, 'scr', GetDuiHandle(obj))
    AddReplaceTexture(D.txd, s.txn, 'cfx_dui_' .. t, 'scr')
    Dev.duis[t] = obj
    return obj
end

-- data = { title, big, sub, dots, max, tone = 'ok'|'err'|'warn', bar = ms, list = {{k,v,tag,sel,dim}}, blink }
-- nil = ecran de veille
function Dev.show(t, data)
    local obj = Dev.duis[t]
    if obj then SendDuiMessage(obj, json.encode({ action = 'state', data = data })) end -- sans data : veille
end

-- son realiste (web/sounds/dev_<name>.ogg) joue par l'ecran DUI, attenue selon la distance a l'appareil
function Dev.sfx(inst, name, range, gain)
    local obj = Dev.duis[inst.t]
    if not obj or not DoesEntityExist(inst.body) then return end
    local d = #(GetFinalRenderedCamCoord() - GetEntityCoords(inst.body))
    range = range or 15.0
    if d > range then return end
    local vol = (1.0 - d / range) ^ 2 * (gain or 1.0)
    SendDuiMessage(obj, json.encode({ action = 'sfx', name = name, vol = vol }))
end

---------------------------------------------------------------------------
-- session : camera sur l'appareil + clic sur les vraies touches
---------------------------------------------------------------------------
local Session = {}
Dev.session = Session

local function project(p)
    local ok, x, y = GetScreenCoordFromWorldCoord(p.x, p.y, p.z)
    if not ok then return nil end
    return { math.floor(x * 10000) / 10000, math.floor(y * 10000) / 10000 }
end

local function keyZones(inst)
    local zones, h, dz = {}, D.key.size / 2, -D.key.depth
    for label, k in pairs(inst.keys) do
        local e = k.ent
        local pts = {
            project(GetOffsetFromEntityInWorldCoords(e, -h, dz, h)), project(GetOffsetFromEntityInWorldCoords(e, h, dz, h)),
            project(GetOffsetFromEntityInWorldCoords(e, h, dz, -h)), project(GetOffsetFromEntityInWorldCoords(e, -h, dz, -h)),
        }
        if pts[1] and pts[2] and pts[3] and pts[4] then
            zones[#zones + 1] = { id = label, kind = 'key', pts = pts, enabled = true }
        end
    end
    return zones
end

-- touches clavier de l'overlay -> symboles de ce pave
local function normalize(inst, id)
    if id == 'ENTER' then return inst.keys['#'] and '#' or 'OK' end
    if id == 'CLEAR' then return inst.keys['*'] and '*' or 'CLR' end
    return id
end

-- onKey(label) recoit les touches (deja enfoncees visuellement) ; 'ESCAPE' ferme sauf si onKey renvoie false
function Session.open(inst, onKey, onClose)
    if Session.inst then Session.close() end
    Session.inst, Session.onClose = inst, onClose
    local c = inst.d.camera
    local pos = GetOffsetFromEntityInWorldCoords(inst.body, c.pos[1], c.pos[2], c.pos[3])
    local tgt = GetOffsetFromEntityInWorldCoords(inst.body, c.target[1], c.target[2], c.target[3])
    Session.cam = CreateCamWithParams('DEFAULT_SCRIPTED_CAMERA', pos.x, pos.y, pos.z, 0.0, 0.0, 0.0, c.fov + 0.0, false, 0)
    PointCamAtCoord(Session.cam, tgt.x, tgt.y, tgt.z)
    SetCamActive(Session.cam, true)
    RenderScriptCams(true, true, 650, true, true)
    FreezeEntityPosition(PlayerPedId(), true)
    Input.Open(inst.body, function(id)
        if id == 'ESCAPE' then
            if onKey('ESCAPE') ~= false then Session.close() end
            return
        end
        id = normalize(inst, id)
        if not inst.keys[id] or Session.locked then return end
        Dev.press(inst, id)
        CreateThread(function() onKey(id) end)
    end, function() return keyZones(inst) end)
end

function Session.close()
    if not Session.inst then return end
    local cb = Session.onClose
    Input.Close()
    RenderScriptCams(false, true, 650, true, true)
    if Session.cam then DestroyCam(Session.cam, false) end
    FreezeEntityPosition(PlayerPedId(), false)
    ClearPedTasks(PlayerPedId())
    Session.inst, Session.cam, Session.onClose, Session.locked = nil, nil, nil, false
    if cb then cb() end
end

AddEventHandler('onResourceStop', function(res)
    if res ~= RES then return end
    Session.close()
    for _, inst in ipairs(Dev.list) do Dev.delete(inst) end
    for t, obj in pairs(Dev.duis) do
        RemoveReplaceTexture(D.txd, D[t].screen.txn)
        DestroyDui(obj)
    end
end)
