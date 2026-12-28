-- Explosions, éclaboussures, poussière, fumée, sons et tremblements
Effets = {}
local lueurs, fumees = {}, {}

local function pret()
    if HasNamedPtfxAssetLoaded('core') then UseParticleFxAsset('core') return true end
    RequestNamedPtfxAsset('core')
    return false
end

local function particule(nom, x, y, z, k)
    if pret() then StartParticleFxNonLoopedAtCoord(nom, x, y, z, 0.0, 0.0, math.random() * 360.0, k, false, false, false) end
end

local function son(type, x, y, z, force)
    local d = #(GetFinalRenderedCamCoord() - vector3(x, y, z))
    local v = Config.Son * force * math.max(0.0, 1.0 - d / Config.PorteeSon) ^ 1.6
    if v > 0.004 then SendNUIMessage({ t = type, v = math.min(1.0, v), d = d / 340.0 }) end
end

local function secousse(nom, x, y, z, portee, force)
    local cam = Cine.camera()
    local ici = cam and GetFinalRenderedCamCoord() or GetEntityCoords(PlayerPedId())
    local k = Config.Secousse * force * (1.0 - #(ici - vector3(x, y, z)) / portee)
    if k <= 0.02 then return end
    if cam then ShakeCam(cam, nom, k * 0.6) else ShakeGameplayCam(nom, k + 0.0) end
end

-- genre 1 : charge d'un pilier ; genre 2 : explosion plus petite sous la route
local function explosion(x, y, z, genre)
    local k = genre == 1 and 6.0 or 3.0
    particule('exp_grd_plane', x, y, z, k)
    particule('exp_air_rpg', x, y, z, k)
    particule('exp_grd_petrol_pump', x, y, z, k * 0.7)
    particule('ent_dst_concrete_large', x, y, z, k)
    particule('ent_dst_metal_frag', x, y, z, k)
    lueurs[#lueurs + 1] = { x = x, y = y, z = z, k = genre == 1 and 1.0 or 0.5, t = GetGameTimer() }
    son('boom', x, y, z, genre == 1 and 1.0 or 0.6)
    secousse('LARGE_EXPLOSION_SHAKE', x, y, z, 700.0, genre == 1 and 0.9 or 0.45)
end

local function cassure(x, y, z)
    particule('ent_dst_concrete_large', x, y, z, 3.5)
    particule('ent_dst_rocks', x, y, z, 3.0)
    particule('ent_dst_dust', x, y, z, 5.0)
    particule('ent_brk_sparking_wires', x, y, z - 1.0, 3.0)
    son('casse', x, y, z, 0.8)
    secousse('SMALL_EXPLOSION_SHAKE', x, y, z, 120.0, 0.35)
end

local function impact(eau, x, y, z, vitesse)
    local k = math.min(1.0, vitesse / 28.0)
    if eau then
        particule('exp_water', x, y, 0.3, 3.0 + 5.0 * k)
        particule('water_splash_plane_in', x, y, 0.3, 2.0 + 4.0 * k)
        particule('water_splash_vehicle', x, y, 0.3, 2.0 + 3.0 * k)
        son('eau', x, y, 0.0, 0.4 + 0.6 * k)
    else
        particule('ent_dst_concrete_large', x, y, z, 2.0 + 3.0 * k)
        particule('ent_dst_dust', x, y, z, 3.0 + 4.0 * k)
        son('casse', x, y, z, 0.5 + 0.5 * k)
    end
    secousse('SMALL_EXPLOSION_SHAKE', x, y, z, 160.0, 0.4 * k)
end

-- liste triée de tout ce qui arrive pendant la chute
function Effets.programme(d)
    local l = {}
    local function ajouter(t, f, ...) local a = table.pack(...) l[#l + 1] = { t = t, f = function() f(table.unpack(a, 1, a.n)) end } end
    for _, e in ipairs(d.explosions) do ajouter(e[1], explosion, e[2], e[3], e[4], e[5]) end
    for _, e in ipairs(d.cassures) do ajouter(e[1], cassure, e[2], e[3], e[4]) end
    for _, e in ipairs(d.impacts) do ajouter(e[2], impact, e[1] == 'eau', e[3], e[4], e[5], e[6]) end
    local a, b = d.explosions[1], d.explosions[math.min(7, #d.explosions)]
    ajouter(a[1] + 1300, son, 'croule', d.centre.x, d.centre.y, 55.0, 1.0)
    ajouter(a[1] + 100, son, 'cable', a[2], a[3], 80.0, 0.9)
    ajouter(math.max(b[1] + 200, a[1] + 1800), son, 'cable', b[2], b[3], 80.0, 0.9)
    table.sort(l, function(a, b) return a.t < b.t end)
    return l
end

-- à appeler à chaque image pendant la chute
function Effets.lueurs()
    for i = #lueurs, 1, -1 do
        local l = lueurs[i]
        local u = (GetGameTimer() - l.t) / 900.0
        if u >= 1.0 then table.remove(lueurs, i)
        else DrawLightWithRange(l.x, l.y, l.z, 255, 150, 60, 140.0 * l.k, 60.0 * l.k * (1.0 - u) ^ 2) end
    end
end

function Effets.fumer(d)
    if not Config.Fumee or #fumees > 0 or not pret() then return end
    for _, p in ipairs(d.fumees) do
        UseParticleFxAsset('core')
        local f = StartParticleFxLoopedAtCoord('ent_amb_smoke_foundry', p[1], p[2], p[3], 0.0, 0.0, 0.0, 2.5, false, false, false, false)
        if f and f ~= 0 then
            SetParticleFxLoopedColour(f, 0.35, 0.35, 0.35, false)
            SetParticleFxLoopedAlpha(f, 0.45)
            fumees[#fumees + 1] = f
        end
    end
end

function Effets.arreter()
    for _, f in ipairs(fumees) do StopParticleFxLooped(f, false) end
    fumees, lueurs = {}, {}
    RemoveNamedPtfxAsset('core')
    SendNUIMessage({ t = 'silence' })
end

function Effets.preparer() pret() end
