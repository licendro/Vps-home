local objs = {}

local function despawn()
    for _, o in ipairs(objs) do if DoesEntityExist(o) then DeleteObject(o) end end
    objs = {}
end

local function spawn(c, h)
    despawn()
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
