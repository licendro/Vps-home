if GetCurrentResourceName() ~= 'orion_irs' then return end

-- ===========================================================================
--  Postes Orion OS (props locaux + ox_target / touche E), placement au gizmo, écrans DUI
--  (écran du PC et 2ᵉ écran visiteur), vue plein écran du 2ᵉ écran (touche E, lecture seule).
--
--  Choix techniques :
--   * Props LOCAUX recréés par chaque client depuis GlobalState.orion_irs_devices (persistés en base par le
--     cœur) : pas de migration de propriétaire ni de doublon réseau, et la texture DUI s'applique sans réseau.
--   * DUI : un seul écran actif par cible (cible de rendu nommée ou texture remplacée), le plus proche,
--     et seulement à moins de DuiDistance mètres ; au-delà le DUI est détruit (veille).
-- ===========================================================================
local RES = GetCurrentResourceName()
local PC = Config.PC or {}
local SCR = Config.Screen or {}

local state = { posts = {}, screens = {} }
local use = {}                -- postId -> nom de l'agent en session
local props = {}              -- clé ('pc:<id>' | 'scr:<id>') -> { entity, sig, kind, data, cfg }
local useTarget = false
local viewing = nil           -- clé de l'écran visiteur regardé en plein écran

local function notify(text, kind) lib.notify({ title = 'Orion OS', description = text, type = kind or 'inform' }) end

local function LoadModel(model)
    local hash = type(model) == 'number' and model or joaat(model)
    if not IsModelInCdimage(hash) then return nil end
    RequestModel(hash)
    local t = GetGameTimer() + 5000
    while not HasModelLoaded(hash) and GetGameTimer() < t do Wait(20) end
    return HasModelLoaded(hash) and hash or nil
end

local function SlotCfg(list, slot) list = list or {} return list[slot or 1] or list[1] or {} end
local function PcCfg(p) return SlotCfg(PC.slots, p.slot) end
local function ScreenCfg(s) return SlotCfg(SCR.slots, s.slot) end

---------------------------------------------------------------------------
-- Ouverture du poste
---------------------------------------------------------------------------
local function OpenPc(postId)
    if OrionUI.current or OrionUI.busy then return end
    OrionUI.busy = true
    local ok, res, msg = pcall(lib.callback.await, 'orion_irs:pc:open', false, postId)
    OrionUI.busy = false
    if not ok then return end
    if type(res) ~= 'table' or not res.ok then
        if msg then notify(msg, 'error') end
        return
    end
    OrionUI.PcAnim()
    OrionUI.Show('os', nil)
end
exports('openPc', OpenPc)

---------------------------------------------------------------------------
-- Props
---------------------------------------------------------------------------
local DUI -- déclaré plus bas

local function RemoveProp(key)
    local p = props[key]
    if not p then return end
    if DUI then DUI.Release(key) end
    if p.entity and DoesEntityExist(p.entity) then
        if p.targeted then pcall(function() exports.ox_target:removeLocalEntity(p.entity) end) end
        DeleteEntity(p.entity)
    end
    props[key] = nil
end

local function SpawnProp(model, d)
    local hash = LoadModel(model)
    if not hash then print(('^3[orion_irs]^7 modèle introuvable : %s'):format(tostring(model))) return nil end
    local o = CreateObjectNoOffset(hash, d.x + 0.0, d.y + 0.0, d.z + 0.0, false, false, false)
    SetEntityRotation(o, (d.rx or 0) + 0.0, (d.ry or 0) + 0.0, (d.rz or 0) + 0.0, 2, true)
    FreezeEntityPosition(o, true)
    SetEntityInvincible(o, true)
    SetModelAsNoLongerNeeded(hash)
    return o
end

local function Sig(d, model) return ('%s|%.3f|%.3f|%.3f|%.2f|%.2f|%.2f'):format(model, d.x, d.y, d.z, d.rx or 0, d.ry or 0, d.rz or 0) end

local function AddTarget(key, entity, post)
    if not useTarget then return false end
    local ok = pcall(function()
        exports.ox_target:addLocalEntity(entity, { {
            name = 'orion_pc_' .. post.id,
            label = 'Utiliser le poste Orion OS',
            icon = 'fa-solid fa-desktop',
            distance = PC.useDistance or 1.8,
            canInteract = function() return OrionAccess.pc == true and not OrionUI.current end,
            onSelect = function() OpenPc(post.id) end,
        } })
    end)
    return ok
end

local function Build()
    useTarget = PC.useTarget ~= false and GetResourceState('ox_target') == 'started'
    local keep = {}
    for _, p in ipairs(state.posts or {}) do
        local key = 'pc:' .. p.id
        local model = (p.model and p.model ~= '') and p.model or PcCfg(p).model or 'prop_tv_flat_03'
        local sig = Sig(p, model)
        keep[key] = true
        local cur = props[key]
        if cur and cur.sig ~= sig then RemoveProp(key) cur = nil end
        if not cur then
            local e = SpawnProp(model, p)
            if e then props[key] = { entity = e, sig = sig, kind = 'pc', data = p, cfg = PcCfg(p), model = model, targeted = AddTarget(key, e, p) } end
        else
            cur.data = p cur.pos = nil
        end
    end
    for _, s in ipairs(state.screens or {}) do
        local key = 'scr:' .. s.id
        local model = (s.model and s.model ~= '') and s.model or ScreenCfg(s).model or 'ex_prop_ex_tv_flat_01'
        local sig = Sig(s, model)
        keep[key] = true
        local cur = props[key]
        if cur and cur.sig ~= sig then RemoveProp(key) cur = nil end
        if not cur then
            local e = SpawnProp(model, s)
            if e then props[key] = { entity = e, sig = sig, kind = 'mirror', data = s, cfg = ScreenCfg(s), model = model } end
        else
            cur.data = s cur.pos = nil
            if DUI then DUI.Push(key) end
        end
    end
    for key in pairs(props) do if not keep[key] then RemoveProp(key) end end
end

AddStateBagChangeHandler('orion_irs_devices', 'global', function(_, _, value)
    SetTimeout(0, function()
        state = type(value) == 'table' and value or { posts = {}, screens = {} }
        Build()
    end)
end)

AddStateBagChangeHandler('orion_irs_pc_use', 'global', function(_, _, value)
    use = type(value) == 'table' and value or {}
    SetTimeout(0, function() if DUI then for key, p in pairs(props) do if p.kind == 'pc' then DUI.Push(key) end end end end)
end)

AddEventHandler('onClientResourceStart', function(res)
    if res == 'ox_target' then
        SetTimeout(500, function() for key in pairs(props) do RemoveProp(key) end Build() end)
    end
end)

---------------------------------------------------------------------------
-- DUI : écran du PC (?mode=screen) et 2ᵉ écran (?mode=mirror)
---------------------------------------------------------------------------
DUI = { active = {} } -- clé -> { dui, txd, tex, group, cfg, rt, registered }
local duiCount = 0

local function GroupOf(cfg)
    local s = cfg.screen or {}
    if s.mode == 'replace' then return 'tex:' .. tostring(s.txd) .. '/' .. tostring(s.tex) end
    return 'rt:' .. tostring(s.name or 'tvscreen')
end

local function MessageFor(p)
    if p.kind == 'pc' then
        local agent = use[p.data.id]
        return { type = 'state', active = agent ~= nil, agent = agent or '', label = p.data.label or '' }
    end
    local s = p.data
    local c = s.content
    return { type = 'mirror', hidden = s.hidden == true, kind = c and c.kind or nil, data = c and c.data or nil }
end

function DUI.Push(key)
    local a, p = DUI.active[key], props[key]
    if not a or not p or not a.ready then return end
    SendDuiMessage(a.dui, json.encode(MessageFor(p)))
end

function DUI.Release(key)
    local a = DUI.active[key]
    if not a then return end
    DUI.active[key] = nil
    local s = a.cfg.screen or {}
    if s.mode == 'replace' then
        pcall(RemoveReplaceTexture, s.txd, s.tex)
    elseif a.registered and IsNamedRendertargetRegistered(s.name) then
        pcall(ReleaseNamedRendertarget, s.name)
    end
    if a.dui then DestroyDui(a.dui) end
end

local function Url(p)
    if p.kind == 'pc' then
        return ('nui://%s/web/dist/index.html?mode=screen&post=%s'):format(RES, p.data.id)
    end
    return ('nui://%s/web/dist/index.html?mode=mirror&screen=%s'):format(RES, p.data.id)
end

local function Acquire(key)
    if DUI.active[key] then return end
    local p = props[key]
    if not p then return end
    local res = p.kind == 'pc' and (PC.DuiResolution or { 1280, 720 }) or (SCR.DuiResolution or { 1280, 720 })
    duiCount = duiCount + 1
    local a = { dui = CreateDui(Url(p), res[1], res[2]), txd = 'orion_dui_' .. duiCount, tex = 'screen', cfg = p.cfg, group = GroupOf(p.cfg), ready = false }
    DUI.active[key] = a
    CreateThread(function()
        local t = GetGameTimer() + 8000
        while DUI.active[key] == a and not IsDuiAvailable(a.dui) and GetGameTimer() < t do Wait(50) end
        if DUI.active[key] ~= a then return end
        local txd = CreateRuntimeTxd(a.txd)
        CreateRuntimeTextureFromDuiHandle(txd, a.tex, GetDuiHandle(a.dui))
        local s = a.cfg.screen or {}
        if s.mode == 'replace' then
            AddReplaceTexture(s.txd, s.tex, a.txd, a.tex)
        else
            local name = s.name or 'tvscreen'
            if not IsNamedRendertargetRegistered(name) then RegisterNamedRendertarget(name, false) a.registered = true end
            local hash = joaat(p.model)
            if not IsNamedRendertargetLinked(hash) then LinkNamedRendertarget(hash) end
            a.rt = GetNamedRendertargetRenderId(name)
        end
        Wait(300) -- laisser la page s'initialiser avant le premier message
        a.ready = true
        DUI.Push(key)
    end)
end

-- Choix des écrans actifs : le plus proche par cible de rendu / texture, à moins de DuiDistance.
CreateThread(function()
    while true do
        local c = GetEntityCoords(PlayerPedId())
        local best = {}
        local nearest = 1e9
        for key, p in pairs(props) do
            local max = p.kind == 'pc' and (PC.DuiDistance or 14.0) or (SCR.DuiDistance or 14.0)
            p.pos = p.pos or vector3(p.data.x, p.data.y, p.data.z)
            local d = #(c - p.pos)
            if d < nearest then nearest = d end
            if viewing == key then d = -1 end
            if d <= max then
                local g = GroupOf(p.cfg)
                if not best[g] or d < best[g].d then best[g] = { key = key, d = d } end
            end
        end
        local want = {}
        for _, b in pairs(best) do want[b.key] = true end
        for key in pairs(DUI.active) do if not want[key] then DUI.Release(key) end end
        for key in pairs(want) do Acquire(key) end
        -- Loin de tout poste : on vérifie beaucoup moins souvent (aucun coût en ville)
        Wait(nearest > 80.0 and 2500 or nearest > 30.0 and 1000 or 500)
    end
end)

-- Dessin dans les cibles de rendu nommées (chaque image, uniquement si un écran est actif).
CreateThread(function()
    while true do
        local any = false
        for _, a in pairs(DUI.active) do
            if a.ready and a.rt then
                any = true
                SetTextRenderId(a.rt)
                SetScriptGfxDrawOrder(4)
                SetScriptGfxDrawBehindPausemenu(true)
                DrawSprite(a.txd, a.tex, 0.5, 0.5, 1.0, 1.0, 0.0, 255, 255, 255, 255)
                SetTextRenderId(GetDefaultScriptRendertargetRenderId())
            end
        end
        Wait(any and 0 or 500)
    end
end)

---------------------------------------------------------------------------
-- Touche E : poste (sans ox_target) et vue plein écran du 2ᵉ écran (lecture seule)
---------------------------------------------------------------------------
local function ViewScreen(key)
    viewing = key
    CreateThread(function()
        local t = GetGameTimer() + 3000
        while viewing == key and not (DUI.active[key] and DUI.active[key].ready) and GetGameTimer() < t do Wait(50) end
        while viewing == key do
            Wait(0)
            local a, p = DUI.active[key], props[key]
            if not a or not p or p.data.hidden or IsEntityDead(PlayerPedId()) then break end
            DisableAllControlActions(0)
            EnableControlAction(0, 1, true) EnableControlAction(0, 2, true) EnableControlAction(0, 249, true)
            local w = 0.86
            local h = w * GetAspectRatio(false) / (16 / 9)
            if h > 0.9 then h = 0.9 w = h * (16 / 9) / GetAspectRatio(false) end
            DrawRect(0.5, 0.5, 1.0, 1.0, 0, 0, 0, 170)
            DrawSprite(a.txd, a.tex, 0.5, 0.5, w, h, 0.0, 255, 255, 255, 255)
            if IsDisabledControlJustReleased(0, SCR.viewKey or 38) or IsDisabledControlJustReleased(0, 177) or IsDisabledControlJustReleased(0, 200) then break end
        end
        viewing = nil
    end)
end

CreateThread(function()
    local shown = nil
    while true do
        local sleep = 750
        local text, action
        if not OrionUI.current and not viewing then
            local c = GetEntityCoords(PlayerPedId())
            local bestD, nearest = nil, 1e9
            for key, p in pairs(props) do
                p.pos = p.pos or vector3(p.data.x, p.data.y, p.data.z)
                local d = #(c - p.pos)
                if d < nearest then nearest = d end
                if d < 10.0 then sleep = 200 end
                if p.kind == 'pc' and not useTarget and OrionAccess.pc and d <= (PC.useDistance or 1.8) and (not bestD or d < bestD) then
                    bestD, text, action = d, '[E] Utiliser le poste Orion OS', function() OpenPc(p.data.id) end
                elseif p.kind == 'mirror' and not p.data.hidden and p.data.content and d <= (SCR.viewDistance or 3.5) and not text then
                    text, action = "[E] Regarder l'écran visiteur", function() ViewScreen(key) end
                end
            end
            if text then sleep = 0 elseif nearest > 60.0 then sleep = 2000 end
        end
        if text ~= shown then
            if shown then lib.hideTextUI() end
            if text then lib.showTextUI(text) end
            shown = text
        end
        if text and IsControlJustReleased(0, 38) then
            lib.hideTextUI() shown = nil
            action()
            Wait(500)
        end
        Wait(sleep)
    end
end)

---------------------------------------------------------------------------
-- Placement au gizmo (poste et écran visiteur)
---------------------------------------------------------------------------
--- Fantôme + gizmo + validation. Renvoie { x, y, z, rx, ry, rz } ou nil (annulé).
local function PlaceGhost(model, title)
    local hash = LoadModel(model)
    if not hash then notify(('Modèle introuvable : %s'):format(tostring(model)), 'error') return nil end
    local ped = PlayerPedId()
    local pos = GetEntityCoords(ped) + GetEntityForwardVector(ped) * 1.5
    local ghost = CreateObjectNoOffset(hash, pos.x, pos.y, pos.z, false, false, false)
    SetEntityHeading(ghost, GetEntityHeading(ped) + 180.0)
    SetEntityAlpha(ghost, 190, false)
    SetEntityCollision(ghost, false, false)
    FreezeEntityPosition(ghost, true)
    PlaceObjectOnGroundProperly(ghost)
    SetModelAsNoLongerNeeded(hash)

    local result
    if GetResourceState('object_gizmo') == 'started' then
        notify('Placez l\'objet : [W] déplacer, [R] tourner, [Alt] au sol, [Entrée] terminer.')
        local ok, r = pcall(function() return exports.object_gizmo:useGizmo(ghost) end)
        if ok and type(r) == 'table' and r.position then result = r end
    else
        notify('object_gizmo absent : l\'objet est placé devant vous.', 'warning')
    end
    if not DoesEntityExist(ghost) then return nil end
    local p = result and result.position or GetEntityCoords(ghost)
    local r = result and result.rotation or GetEntityRotation(ghost, 2)
    local choice = lib.alertDialog({ header = title, content = 'Valider cet emplacement ?', centered = true, cancel = true,
        labels = { confirm = 'Valider', cancel = 'Annuler' } })
    DeleteEntity(ghost)
    if choice ~= 'confirm' then notify('Placement annulé.') return nil end
    if #(GetEntityCoords(PlayerPedId()) - vector3(p.x, p.y, p.z)) > (PC.placeMaxDistance or 10.0) then
        notify('Emplacement trop éloigné.', 'error')
        return nil
    end
    return { x = p.x, y = p.y, z = p.z, rx = r.x, ry = r.y, rz = r.z }
end

RegisterNetEvent('orion_irs:pc:startPlacement', function(d)
    d = type(d) == 'table' and d or {}
    if OrionUI.current then OrionUI.Close(true) end
    local model = SlotCfg(PC.slots, d.slot).model or 'prop_tv_flat_03'
    local pos = PlaceGhost(model, 'Poste Orion OS')
    if not pos then TriggerServerEvent('orion_irs:pc:cancelPlacement') return end
    local label = d.label
    if not label or label == '' then
        local input = lib.inputDialog('Poste Orion OS', { { type = 'input', label = 'Nom du poste', default = PC.defaultLabel or 'Poste Orion OS', max = 80 } })
        label = input and input[1] or PC.defaultLabel or 'Poste Orion OS'
    end
    pos.label = label
    pos.model = model
    local res, msg = lib.callback.await('orion_irs:pc:place', false, pos)
    if type(res) == 'table' and res.ok then notify(('Poste « %s » posé.'):format(res.label or label), 'success')
    else notify(msg or 'Placement refusé.', 'error') end
end)

-- Appelé par l'app « Affichage externe » d'Orion OS (web/src/apps/devices) : nui('placeScreen').
RegisterNUICallback('placeScreen', function(_, cb)
    cb({ ok = true })
    CreateThread(function()
        local info, msg = lib.callback.await('orion_irs:screen:begin', false)
        if type(info) ~= 'table' then notify(msg or 'Session de poste requise.', 'error') return end
        OrionUI.Close(false) -- la session « pc » reste ouverte côté serveur
        local pos = PlaceGhost(info.model or 'ex_prop_ex_tv_flat_01', 'Écran visiteur')
        if pos then
            local res, e = lib.callback.await('orion_irs:screen:place', false, pos)
            if type(res) == 'table' and res.ok then notify('Écran visiteur posé (écran noir par défaut).', 'success')
            else notify(e or 'Placement refusé.', 'error') end
        end
        OrionUI.PcAnim()
        OrionUI.Show('os', 'system.display')
    end)
end)

---------------------------------------------------------------------------
-- Démarrage / arrêt
---------------------------------------------------------------------------
CreateThread(function()
    while not ESX.PlayerLoaded do Wait(500) end
    state = GlobalState.orion_irs_devices or { posts = {}, screens = {} }
    use = GlobalState.orion_irs_pc_use or {}
    Build()
end)

AddEventHandler('onResourceStop', function(res)
    if res ~= RES then return end
    for key in pairs(props) do RemoveProp(key) end
    lib.hideTextUI()
end)
