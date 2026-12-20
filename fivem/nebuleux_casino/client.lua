local objs = {}

local function despawn()
    for _, o in ipairs(objs) do if DoesEntityExist(o) then DeleteObject(o) end end
    objs = {}
end

local curC, curH = Config.Coords, Config.Heading

local function spawn(c, h)
    despawn(); curC, curH = c, h
    for _, name in ipairs(Config.Models) do
        local m = joaat(name)
        RequestModel(m)
        local t = GetGameTimer() + 10000
        while not HasModelLoaded(m) and GetGameTimer() < t do Wait(0) end
        if not HasModelLoaded(m) then print('^1[nebuleux] modele introuvable: ' .. name) goto continue end
        local o = CreateObjectNoOffset(m, c.x, c.y, c.z, false, false, false)
        SetEntityHeading(o, h); FreezeEntityPosition(o, true); SetEntityLodDist(o, 600)
        objs[#objs + 1] = o
        SetModelAsNoLongerNeeded(m)
        ::continue::
    end
end

CreateThread(function() spawn(Config.Coords, Config.Heading) end)
AddEventHandler('onResourceStop', function(r) if r == GetCurrentResourceName() then despawn() end end)

-- /tpcasino : sur la plateforme d'entree
RegisterCommand('tpcasino', function()
    local h = math.rad(Config.Heading)
    local lx, ly = -40.0, -24.0                      -- coin sud-ouest de la plateforme (repere local)
    local x = Config.Coords.x + lx * math.cos(h) - ly * math.sin(h)
    local y = Config.Coords.y + lx * math.sin(h) + ly * math.cos(h)
    SetEntityCoords(PlayerPedId(), x, y, Config.Coords.z + 5.3)
end)

-- /casino_ici : place le casino a 80 m devant toi (essai de placement), au niveau de la mer
RegisterCommand('casino_ici', function()
    local p = PlayerPedId(); local pos = GetEntityCoords(p); local f = GetEntityForwardVector(p)
    local c = vector3(pos.x + f.x * 80.0, pos.y + f.y * 80.0, 0.0); local h = GetEntityHeading(p) - 90.0
    spawn(c, h)
    print(('Config.Coords  = vector3(%.1f, %.1f, 0.0)\nConfig.Heading = %.1f'):format(c.x, c.y, h))
end)

-- ===== Statue geante du croupier "OUVERT" sur le toit (deployable) =====
-- Etat partage : GlobalState.orionStatue (true = deployee), change par /orion_statue cote serveur.
local statue, prog, target = nil, 0.0, false

local function statueMatrix(k)
    local h = math.rad(curH); local s = Config.Statue
    local ox, oy = s.Offset.x, s.Offset.y
    local x = curC.x + ox * math.cos(h) - oy * math.sin(h)
    local y = curC.y + ox * math.sin(h) + oy * math.cos(h)
    local e = k * k * (3 - 2 * k)                      -- smoothstep
    local sc = math.max(0.02, e)
    local z = curC.z + s.Offset.z - (1 - e) * s.Sink    -- sort du socle en montant
    local sp = (1 - e) * math.pi * 2                    -- un tour sur lui-meme pendant la sortie
    local a = h + sp
    -- SetEntityMatrix(ent, fwd, right, up, pos) : axes mis a l'echelle
    return vector3(-math.sin(a) * sc, math.cos(a) * sc, 0.0), vector3(math.cos(a) * sc, math.sin(a) * sc, 0.0), vector3(0.0, 0.0, sc), vector3(x, y, z)
end

local function ensureStatue()
    if statue and DoesEntityExist(statue) then return statue end
    local m = joaat('orion_croupier'); RequestModel(m)
    local t = GetGameTimer() + 10000
    while not HasModelLoaded(m) and GetGameTimer() < t do Wait(0) end
    if not HasModelLoaded(m) then print('^1[orion] modele orion_croupier introuvable') return nil end
    statue = CreateObjectNoOffset(m, curC.x, curC.y, curC.z + 40.0, false, false, false)
    FreezeEntityPosition(statue, true); SetEntityCollision(statue, false, false); SetEntityLodDist(statue, 800)
    SetModelAsNoLongerNeeded(m); return statue
end

local function animate()
    local dir = target and 1 or -1
    if target then ensureStatue() end
    if not statue then return end
    local last = GetGameTimer()
    while (dir > 0 and prog < 1.0) or (dir < 0 and prog > 0.0) do
        if (target and 1 or -1) ~= dir then return animate() end
        local now = GetGameTimer(); prog = math.min(1.0, math.max(0.0, prog + dir * (now - last) / (Config.Statue.Duration * 1000))); last = now
        local f, r, u, p = statueMatrix(prog); SetEntityMatrix(statue, f, r, u, p)
        if prog > 0.98 and dir > 0 then SetEntityCollision(statue, true, true) end
        Wait(0)
    end
    if prog <= 0.0 and statue then DeleteObject(statue); statue = nil end
end

local function setStatue(on)
    target = on and true or false
    CreateThread(animate)
end

AddStateBagChangeHandler('orionStatue', 'global', function(_, _, value) setStatue(value) end)
CreateThread(function()
    Wait(2000)
    if GlobalState.orionStatue then prog = 0.999; setStatue(true) end
end)
AddEventHandler('onResourceStop', function(r) if r == GetCurrentResourceName() and statue then DeleteObject(statue) end end)

-- ===== Props GTA V d'origine (mobilier, decoration, eclairage) =====
local vprops, vshown = {}, false
local function localToWorld(x, y, z)
    local h = math.rad(curH)
    return curC.x + x * math.cos(h) - y * math.sin(h), curC.y + x * math.sin(h) + y * math.cos(h), curC.z + z
end
local function despawnProps()
    for _, o in ipairs(vprops) do if DoesEntityExist(o) then DeleteObject(o) end end
    vprops = {}; vshown = false
end
local function spawnProps()
    despawnProps(); vshown = true
    local loaded = {}
    for i, p in ipairs(Props) do
        local m = joaat(p[1])
        if IsModelInCdimage(m) then
            if not loaded[m] then
                RequestModel(m); local t = GetGameTimer() + 5000
                while not HasModelLoaded(m) and GetGameTimer() < t do Wait(0) end
                loaded[m] = true
            end
            local x, y, z = localToWorld(p[2], p[3], p[4])
            local o = CreateObjectNoOffset(m, x, y, z, false, false, false)
            SetEntityHeading(o, (curH + p[5] + (Config.PropHeadingFix[p[1]] or 0.0)) % 360.0)
            FreezeEntityPosition(o, true)
            vprops[#vprops + 1] = o
        elseif not loaded[m] then loaded[m] = true; print('^3[orion] prop absent de ce build du jeu : ' .. p[1]) end
        if i % 40 == 0 then Wait(0) end
    end
    for m in pairs(loaded) do SetModelAsNoLongerNeeded(m) end
end
CreateThread(function()
    while true do
        local d = #(GetEntityCoords(PlayerPedId()) - curC)
        if d < Config.PropsDistance and not vshown then spawnProps()
        elseif d > Config.PropsDistance + 60.0 and vshown then despawnProps() end
        Wait(1500)
    end
end)
AddEventHandler('onResourceStop', function(r) if r == GetCurrentResourceName() then despawnProps() end end)
RegisterCommand('orion_props', function() spawnProps() end)   -- recharge les props (apres /casino_ici)
