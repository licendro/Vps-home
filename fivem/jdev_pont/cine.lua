-- Mode cinématique : une suite de plans de caméra calés sur le moment de l'explosion
Cine = {}
local cam, position, session = nil, nil, 0

-- repère du pont : s le long de la route (0 = pilier aéroport, 339 = pilier port), t en travers, z la hauteur
local function monde(p) return vector3(-548.0 + p[1] * 0.81857 + p[2] * 0.57441, -2231.0 - p[1] * 0.57441 + p[2] * 0.81857, p[3] + 0.0) end

-- plan : fin (ms après le départ), caméra au début et à la fin, point visé au début et à la fin, zoom au début et à la fin
local function plan(fin, c1, c2, v1, v2, f1, f2) return { fin = fin, c1 = monde(c1), c2 = monde(c2), v1 = monde(v1), v2 = monde(v2), f1 = f1, f2 = f2 or f1 } end
local function ouverture(s)
    local x = 170 + (s - 170) * 0.55 - (s == 170 and 75 or 0)       -- toujours de biais par rapport à la cible
    return plan(-3800, { 60, -300, 28 }, { 120, -240, 48 }, { 170, 0, 62 }, { 170, 0, 66 }, 46.0, 42.0),
    plan(700, { x, -62, 34 }, { x + (s - x) * 0.15, -48, 40 }, { s, 0, 58 }, { s, 0, 62 }, 48.0, 36.0)
end
local function suite(s, ...)
    local a, b = ouverture(s)
    return { a, b, ... }
end

local PLANS = {
    piliers = suite(0,
        plan(3000, { 115, -120, 40 }, { 125, -135, 46 }, { 0, 0, 65 }, { 15, 0, 75 }, 50.0),
        plan(6200, { 170, -250, 52 }, { 170, -230, 62 }, { 170, 0, 62 }, { 170, 0, 55 }, 62.0, 58.0),
        plan(9500, { 215, 110, 24 }, { 205, 125, 18 }, { 300, 0, 70 }, { 240, 0, 25 }, 56.0),
        plan(14500, { 40, -190, 85 }, { 150, -240, 105 }, { 130, 0, 30 }, { 175, 0, 15 }, 52.0),
        plan(22000, { 170, 230, 60 }, { 250, 210, 45 }, { 165, 0, 15 }, { 175, 0, 15 }, 48.0, 40.0)),
    milieu = suite(170,
        plan(3400, { 95, -95, 72 }, { 105, -110, 78 }, { 170, 0, 62 }, { 170, 0, 58 }, 52.0),
        plan(6600, { 215, 85, 12 }, { 225, 95, 10 }, { 165, 0, 55 }, { 150, 0, 18 }, 60.0),
        plan(10500, { 170, -210, 90 }, { 140, -190, 70 }, { 165, 0, 45 }, { 140, 0, 28 }, 50.0),
        plan(19000, { 100, 160, 40 }, { 240, 170, 75 }, { 165, 0, 40 }, { 170, 0, 35 }, 50.0)),
    cables = suite(170,
        plan(2900, { 130, -58, 78 }, { 122, -72, 84 }, { 172, -10, 68 }, { 165, 0, 62 }, 50.0),
        plan(6800, { 170, -230, 58 }, { 170, -205, 50 }, { 170, 0, 62 }, { 170, 0, 32 }, 66.0, 62.0),
        plan(11000, { 110, 95, 16 }, { 100, 110, 22 }, { 25, 0, 50 }, { 40, 0, 20 }, 58.0),
        plan(20000, { 280, -200, 95 }, { 150, -250, 70 }, { 175, 0, 35 }, { 165, 0, 35 }, 52.0)),
    ouest = suite(0,
        plan(3600, { 115, -120, 40 }, { 125, -135, 46 }, { 0, 0, 65 }, { 20, 0, 80 }, 50.0),
        plan(7600, { 185, 95, 20 }, { 200, 110, 15 }, { 40, 0, 75 }, { 85, 0, 18 }, 58.0),
        plan(12000, { 170, -240, 80 }, { 130, -210, 60 }, { 140, 0, 40 }, { 120, 0, 18 }, 56.0),
        plan(20000, { 90, 200, 60 }, { 210, 220, 85 }, { 110, 0, 25 }, { 150, 0, 25 }, 50.0)),
    est = suite(339,
        plan(3600, { 224, -120, 40 }, { 214, -135, 46 }, { 339, 0, 65 }, { 319, 0, 80 }, 50.0),
        plan(7600, { 154, 95, 20 }, { 139, 110, 15 }, { 299, 0, 75 }, { 254, 0, 18 }, 58.0),
        plan(12000, { 169, -240, 80 }, { 209, -210, 60 }, { 199, 0, 40 }, { 219, 0, 18 }, 56.0),
        plan(20000, { 249, 200, 60 }, { 129, 220, 85 }, { 229, 0, 25 }, { 189, 0, 25 }, 50.0)),
    chaine = suite(40,
        plan(5400, { 70, -120, 80 }, { 280, -130, 84 }, { 0, 0, 58 }, { 330, 0, 52 }, 56.0),
        plan(9800, { 170, -260, 55 }, { 170, -235, 65 }, { 170, 0, 70 }, { 170, 0, 45 }, 66.0, 60.0),
        plan(15000, { 170, 130, 14 }, { 185, 145, 20 }, { 60, 0, 50 }, { 130, 0, 15 }, 60.0),
        plan(25000, { 60, -220, 100 }, { 270, -230, 85 }, { 170, 0, 20 }, { 170, 0, 20 }, 52.0)),
}
Cine.plans = PLANS

function Cine.camera() return cam end
function Cine.position() return position end

local function texteQuitter()
    SetTextFont(4) SetTextScale(0.0, 0.32) SetTextColour(255, 255, 255, 170) SetTextCentre(true)
    BeginTextCommandDisplayText('STRING')
    AddTextComponentSubstringPlayerName(Config.Textes.quitter)
    EndTextCommandDisplayText(0.5, 0.945)
end

-- gèle le joueur s'il est loin : la carte se charge autour de la caméra, plus autour de lui
local function geler()
    local ped = PlayerPedId()
    if #(GetEntityCoords(ped).xy - vector2(-409.2, -2328.4)) < 450.0 then return end
    local v = GetVehiclePedIsIn(ped, false)
    local e = v ~= 0 and v or ped
    if v ~= 0 and not NetworkHasControlOfEntity(v) or IsEntityPositionFrozen(e) then return end
    FreezeEntityPosition(e, true)
    return e
end

local function rendre(gele)
    if cam then
        RenderScriptCams(false, false, 0, true, true)
        DestroyCam(cam, false)
    end
    cam, position = nil, nil
    ClearFocus()
    if gele and DoesEntityExist(gele) then
        local limite = GetGameTimer() + 6000
        while DoesEntityExist(gele) and not HasCollisionLoadedAroundEntity(gele) and GetGameTimer() < limite do Wait(50) end
        if DoesEntityExist(gele) then FreezeEntityPosition(gele, false) end
    end
end

local gelActuel
function Cine.arreter(immediat)
    session = session + 1
    if immediat then        -- arrêt de la ressource : plus aucune attente possible
        if cam then RenderScriptCams(false, false, 0, true, true) DestroyCam(cam, false) ClearFocus() end
        if gelActuel and DoesEntityExist(gelActuel) then FreezeEntityPosition(gelActuel, false) end
        cam, position, gelActuel = nil, nil, nil
    end
end

function Cine.jouer(explosion, temps)
    local plans = PLANS[explosion]
    if not plans or cam or gelActuel or temps() > plans[#plans].fin then return end
    session = session + 1
    local mien = session
    CreateThread(function()
        local n, debut = 0, temps()
        gelActuel = geler()
        cam = CreateCam('DEFAULT_SCRIPTED_CAMERA', true)
        while mien == session do
            local t = temps()
            local change = n == 0
            if change then n = 1 end
            while plans[n] and t >= plans[n].fin do debut, n, change = plans[n].fin, n + 1, true end
            local p = plans[n]
            if not p or IsEntityDead(PlayerPedId()) or IsDisabledControlJustPressed(0, 177) then break end
            local u = math.max(0.0, math.min(1.0, (t - debut) / (p.fin - debut)))
            u = u * 0.5 + u * u * (3.0 - 2.0 * u) * 0.5
            local c, v = p.c1 + (p.c2 - p.c1) * u, p.v1 + (p.v2 - p.v1) * u
            position = c
            SetCamCoord(cam, c.x, c.y, c.z)
            PointCamAtCoord(cam, v.x, v.y, v.z)
            SetCamFov(cam, p.f1 + (p.f2 - p.f1) * u)
            SetFocusPosAndVel(c.x, c.y, c.z, 0.0, 0.0, 0.0)
            if change then
                StopCamShaking(cam, true)
                ShakeCam(cam, 'HAND_SHAKE', 0.25)
                if n == 1 then RenderScriptCams(true, false, 0, true, true) end
            end
            DisableAllControlActions(0)
            HideHudAndRadarThisFrame()
            DrawRect(0.5, 0.055, 1.0, 0.11, 0, 0, 0, 255)
            DrawRect(0.5, 0.945, 1.0, 0.11, 0, 0, 0, 255)
            if t < -3000 then texteQuitter() end
            Wait(0)
        end
        if cam then
            rendre(gelActuel)
            gelActuel = nil
        end
    end)
end
