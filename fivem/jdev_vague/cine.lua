-- Mode cinématique : six plans calés sur la position réelle de la vague
Cine = {}
local cam, session, gele = nil, 0, nil

function Cine.camera() return cam end

-- Un point : r = 'front' (se déplace avec la vague) ou 'fixe' (part du trajet, 0 à 1)
--   s = mètres devant le front (négatif = derrière) ou part du trajet ; x = écart à droite, en mètres (en part de la demi-largeur si large = true) ; z = hauteur au-dessus du sol
local function F(s, x, z, large) return { r = 'front', s = s, x = x, z = z, large = large } end
local function X(s, x, z, plus) return { r = 'fixe', s = s, x = x, z = z, plus = plus or 0.0 } end

-- fin en part du trajet parcouru (0 à 1), ou en secondes après l'arrivée quand c'est « apres »
local PLANS = {
    { nom = 'calme', debut = -3.5, fin = 0.11, c1 = X(0.0, 5.0, 1.5, 62.0), c2 = X(0.0, 4.0, 1.7, 58.0), v1 = X(0.0, 0.0, 5.0, -4.0), v2 = X(0.0, 0.0, 6.0, 6.0), f1 = 52.0, f2 = 40.0, trem = 0.25 },
    { nom = 'face', fin = 0.33, c1 = F(34.0, 6.0, 1.6), c2 = F(15.0, 2.0, 1.9), v1 = F(-2.0, 0.0, 5.5), v2 = F(-2.0, -1.0, 7.0), f1 = 50.0, f2 = 60.0, trem = 0.9 },
    { nom = 'flanc', fin = 0.52, c1 = F(26.0, 0.62, 9.0, true), c2 = F(8.0, 0.5, 6.5, true), v1 = F(-3.0, -0.3, 5.0, true), v2 = F(-2.0, -0.55, 6.0, true), f1 = 48.0, f2 = 56.0, trem = 0.7 },
    { nom = 'poursuite', fin = 0.72, c1 = F(-62.0, -8.0, 34.0), c2 = F(-30.0, 8.0, 25.0), v1 = F(20.0, 0.0, 2.0), v2 = F(38.0, 0.0, 0.0), f1 = 55.0, f2 = 62.0, trem = 0.35 },
    { nom = 'impact', fin = 'choc', c1 = X(0.92, 2.5, 1.3), c2 = X(0.92, 2.0, 1.6), v1 = F(-2.0, 0.0, 5.0), v2 = F(-2.0, 0.0, 6.0), f1 = 34.0, f2 = 52.0, trem = 1.4 },
    { nom = 'bilan', fin = 'apres', apres = 7.0, c1 = X(1.0, -12.0, 30.0, 25.0), c2 = X(1.0, 14.0, 46.0, 60.0), v1 = X(0.78, 0.0, 3.0), v2 = X(0.55, 0.0, 2.0), f1 = 50.0, f2 = 54.0, trem = 0.15 },
}
Cine.plans = PLANS

-- secondes où chaque plan commence et finit
function Cine.horaire(v)
    local T, l, d = v.c.l / v.v, {}, nil
    for _, p in ipairs(PLANS) do
        local fin = p.fin == 'choc' and (p.c1.s * v.c.l - 1.5) / v.v or p.fin == 'apres' and T + p.apres or p.fin * T
        l[#l + 1] = { p = p, a = d or p.debut, b = fin }
        d = fin
    end
    return l
end

local function point(v, q)
    local s = q.r == 'front' and (v.s or 0.0) + q.s or q.s * v.c.l + q.plus
    local x, y, z, fx, fy = Chemin.a(v.c, s, 60.0)
    local l = q.large and v.demi * q.x or q.x
    return vector3(x + fy * l, y - fx * l, z + q.z), z
end

-- la caméra ne passe ni sous le sol, ni dans l'eau
local function degager(v, c)
    local ok, h = GetGroundZFor_3dCoord(c.x, c.y, c.z + 25.0, false)
    local mini = ok and h < c.z + 12.0 and h + 1.1 or -1e9
    local s, x, z = Chemin.proche(v.c, c.x, c.y, math.max(0.0, (v.s or 0.0) - 200.0), (v.s or 0.0) + 4.0)
    local a = s - (v.s or 0.0)
    if a < 3.0 and s > 0.0 and math.abs(x) < v.demi then mini = math.max(mini, z + Chemin.hauteur(a) - (a > -60.0 and v.bas or v.basNappe or 0.0) + 2.2) end
    return vector3(c.x, c.y, math.max(c.z, mini))
end

local function rendre()
    if cam then
        RenderScriptCams(false, false, 0, true, true)
        DestroyCam(cam, false)
    end
    cam = nil
    ClearFocus()
end

local function liberer(attendre)
    local e = gele
    gele = nil
    if not e or not DoesEntityExist(e) then return end
    if attendre then
        local limite = GetGameTimer() + 6000
        while DoesEntityExist(e) and not HasCollisionLoadedAroundEntity(e) and GetGameTimer() < limite do Wait(50) end
    end
    if DoesEntityExist(e) then FreezeEntityPosition(e, false) end
end

-- le joueur ne bouge plus pendant le film : ni emporté par l'eau, ni perdu si la carte se décharge autour de lui
local function geler()
    local ped = PlayerPedId()
    local v = GetVehiclePedIsIn(ped, false)
    local e = v ~= 0 and v or ped
    if v ~= 0 and not NetworkHasControlOfEntity(v) or IsEntityPositionFrozen(e) then return end
    FreezeEntityPosition(e, true)
    gele = e
end

function Cine.arreter(immediat)
    session = session + 1
    if immediat then rendre() liberer(false) end        -- arrêt de la ressource : plus aucune attente possible
end

local function texteQuitter()
    SetTextFont(4) SetTextScale(0.0, 0.32) SetTextColour(255, 255, 255, 170) SetTextCentre(true)
    BeginTextCommandDisplayText('STRING')
    AddTextComponentSubstringPlayerName(Config.Textes.quitter)
    EndTextCommandDisplayText(0.5, 0.945)
end

function Cine.jouer(v, temps)
    local h = Cine.horaire(v)
    if cam or gele or temps() > h[#h].b then return end
    session = session + 1
    local mien = session
    CreateThread(function()
        while mien == session and temps() < h[1].a do Wait(0) end
        if mien ~= session then return end
        geler()
        cam = CreateCam('DEFAULT_SCRIPTED_CAMERA', true)
        local n = 0
        while mien == session do
            local t = temps()
            local change = false
            while n == 0 or h[n] and t >= h[n].b do
                n, change = n + 1, true
                if h[n - 1] and h[n - 1].p.nom == 'impact' then Effets.ecran() end
            end
            local q = h[n]
            if not q or IsEntityDead(PlayerPedId()) or IsDisabledControlJustPressed(0, 177) then break end
            local p = q.p
            local u = math.max(0.0, math.min(1.0, (t - q.a) / (q.b - q.a)))
            u = u * 0.5 + u * u * (3.0 - 2.0 * u) * 0.5
            local c1, c2 = point(v, p.c1), point(v, p.c2)
            local v1, v2 = point(v, p.v1), point(v, p.v2)
            local c, w = degager(v, c1 + (c2 - c1) * u), v1 + (v2 - v1) * u
            SetCamCoord(cam, c.x, c.y, c.z)
            PointCamAtCoord(cam, w.x, w.y, w.z)
            SetCamFov(cam, p.f1 + (p.f2 - p.f1) * u)
            SetFocusPosAndVel(c.x, c.y, c.z, 0.0, 0.0, 0.0)
            if change then
                StopCamShaking(cam, true)
                ShakeCam(cam, 'HAND_SHAKE', 0.2)
                if n == 1 then RenderScriptCams(true, false, 0, true, true) end
            end
            SetCamShakeAmplitude(cam, 0.2 + p.trem * (v.force or 0.0) * 1.8)
            DisableAllControlActions(0)
            HideHudAndRadarThisFrame()
            DrawRect(0.5, 0.055, 1.0, 0.11, 0, 0, 0, 255)
            DrawRect(0.5, 0.945, 1.0, 0.11, 0, 0, 0, 255)
            if t < 0.0 then texteQuitter() end
            Wait(0)
        end
        if cam then rendre() liberer(true) end
    end)
end
