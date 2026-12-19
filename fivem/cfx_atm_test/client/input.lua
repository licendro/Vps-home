-- Geometrie partagee (shared/layout.json) + hitboxes souris alignees sur le modele.
-- Principe : chaque bouton physique est un rectangle dans le repere du prop. Ses 4 coins sont
-- projetes a l'ecran (GetScreenCoordFromWorldCoord) et envoyes a l'overlay NUI qui dessine des
-- polygones SVG cliquables exactement par-dessus la touche, quelle que soit la resolution.

Layout = { data = json.decode(LoadResourceFile(GetCurrentResourceName(), 'shared/layout.json')) }
Input = { open = false, entity = nil, enabled = {}, onClick = nil, lastPayload = nil, zonesFn = nil }

local rad, sin, cos = math.rad, math.sin, math.cos

-- point (u, v) du plan 'planeName', decale de 'lift' le long de la normale, en coordonnees locales
function Layout.Local(planeName, u, v, lift)
    local p = Layout.data.planes[planeName]
    local t = rad(p.tilt)
    local upY, upZ = sin(t), cos(t)
    local nY, nZ = -cos(t), sin(t)
    lift = lift or 0.0
    return vector3(
        p.origin[1] + u,
        p.origin[2] + v * upY + lift * nY,
        p.origin[3] + v * upZ + lift * nZ
    )
end

function Layout.World(entity, planeName, u, v, lift)
    local l = Layout.Local(planeName, u, v, lift)
    return GetOffsetFromEntityInWorldCoords(entity, l.x, l.y, l.z)
end

function Layout.Offset(entity, arr)
    return GetOffsetFromEntityInWorldCoords(entity, arr[1], arr[2], arr[3])
end

local function project(pos)
    local ok, x, y = GetScreenCoordFromWorldCoord(pos.x, pos.y, pos.z)
    if not ok then return nil end
    return { math.floor(x * 10000) / 10000, math.floor(y * 10000) / 10000 }
end

local function buildPayload(entity)
    if Input.zonesFn then return Input.zonesFn() end -- appareils (client/devices.lua) : zones fournies par l'appelant
    local zones = {}
    for _, b in ipairs(Layout.data.buttons) do
        if b.kind ~= 'blank' then
            local hw, hh = b.w / 2, b.h / 2
            local lift = (b.kind == 'card') and 0.030 or 0.010 -- sommet de la touche / du lecteur
            local pts = {
                project(Layout.World(entity, b.plane, b.u - hw, b.v + hh, lift)),
                project(Layout.World(entity, b.plane, b.u + hw, b.v + hh, lift)),
                project(Layout.World(entity, b.plane, b.u + hw, b.v - hh, lift)),
                project(Layout.World(entity, b.plane, b.u - hw, b.v - hh, lift)),
            }
            if pts[1] and pts[2] and pts[3] and pts[4] then
                zones[#zones + 1] = { id = b.id, kind = b.kind, pts = pts, enabled = Input.enabled[b.id] == true }
            end
        end
    end
    return zones
end

function Input.SetEnabled(ids)
    Input.enabled = {}
    for _, id in ipairs(ids) do Input.enabled[id] = true end
    Input.lastPayload = nil -- force le renvoi
end

function Input.Open(entity, onClick, zonesFn)
    Input.open, Input.entity, Input.onClick, Input.zonesFn = true, entity, onClick, zonesFn
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'open' })

    CreateThread(function()
        while Input.open do
            local zones = buildPayload(Input.entity)
            local encoded = json.encode(zones)
            if encoded ~= Input.lastPayload then
                Input.lastPayload = encoded
                SendNUIMessage({ action = 'zones', zones = zones })
            end
            Wait(120)
        end
    end)
end

function Input.Close()
    if not Input.open then return end
    Input.open, Input.entity, Input.onClick, Input.lastPayload, Input.zonesFn = false, nil, nil, nil, nil
    SendNUIMessage({ action = 'close' })
    SetNuiFocus(false, false)
end

function Input.Overlay(action, data)
    data = data or {}
    data.action = action
    SendNUIMessage(data)
end

RegisterNUICallback('atm_click', function(data, cb)
    cb('ok')
    if Input.open and Input.onClick and type(data) == 'table' and type(data.id) == 'string' then
        Input.onClick(data.id)
    end
end)

-- Echap dans l'overlay = CANCEL
RegisterNUICallback('atm_escape', function(_, cb)
    cb('ok')
    if Input.open and Input.onClick then Input.onClick('ESCAPE') end
end)

-- Dessin des hitboxes en jeu pour calibrer (Config.Debug)
function Input.DrawDebug(entity)
    for _, b in ipairs(Layout.data.buttons) do
        local hw, hh = b.w / 2, b.h / 2
        local c = {
            Layout.World(entity, b.plane, b.u - hw, b.v + hh, 0.01),
            Layout.World(entity, b.plane, b.u + hw, b.v + hh, 0.01),
            Layout.World(entity, b.plane, b.u + hw, b.v - hh, 0.01),
            Layout.World(entity, b.plane, b.u - hw, b.v - hh, 0.01),
        }
        for i = 1, 4 do
            local a, z = c[i], c[i % 4 + 1]
            DrawLine(a.x, a.y, a.z, z.x, z.y, z.z, 34, 197, 94, 255)
        end
    end
end
