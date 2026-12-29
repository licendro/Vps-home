-- Particules du jeu, grondement et tremblements
Effets = {}
local boucles, ancre = {}, nil
local dernier, dernierSon, tremble = 0, 0, false
local ratees = {}

local function pret()
    if HasNamedPtfxAssetLoaded('core') then UseParticleFxAsset('core') return true end
    RequestNamedPtfxAsset('core')
    return false
end

-- effets continus accrochés à la vague : nom, mètres devant le pied, hauteur, écart entre deux, taille
local CONTINUS = {
    { 'ent_amb_waterfall_splash', 1.5, 0.6, 13.0, 3.0 },
    { 'ent_amb_river_mist_gen', 5.0, 0.5, 18.0, 4.0 },
    { 'ent_amb_rapid_dir_splash_wide', -2.0, 8.6, 15.0, 3.0 },
    { 'ent_amb_rapid_area_spray_hvy', -14.0, 7.6, 20.0, 3.5 },
}
-- gerbes tirées au hasard le long du pied et des bords
local GERBES = { 'exp_water', 'water_splash_plane_in', 'water_splash_vehicle', 'wtr_rocks_wall_splash' }

function Effets.preparer() if Config.Effets then pret() end end
function Effets.compte()
    local r = {}
    for n in pairs(ratees) do r[#r + 1] = n end
    return #boucles .. (#r > 0 and ' ratees:' .. table.concat(r, ',') or '')
end

local function accrocher(v)
    local m = joaat('prop_rub_tyre_01')
    RequestModel(m)
    if not HasModelLoaded(m) then return end
    ancre = CreateObjectNoOffset(m, v.x, v.y, v.z - 12.0, false, false, false)
    SetModelAsNoLongerNeeded(m)
    if not ancre or ancre == 0 then ancre = nil return end
    SetEntityCollision(ancre, false, false)
    FreezeEntityPosition(ancre, true)
    SetEntityLodDist(ancre, 1500)
    for _, e in ipairs(CONTINUS) do
        local n = math.max(2, math.floor(v.demi * 2 / e[4]))
        for i = 1, n do
            if not pret() then return end
            local f = StartParticleFxLoopedOnEntity(e[1], ancre, (i - (n + 1) / 2) * e[4], e[2], e[3] + 12.0, 0.0, 0.0, 0.0, e[5], false, false, false)
            if f and f ~= 0 then boucles[#boucles + 1] = f else ratees[e[1]] = true end
        end
    end
end

function Effets.image(v, t)
    local ici = GetFinalRenderedCamCoord()
    local d = #(ici - vector3(v.x, v.y, v.z + 4.0))
    local s, x = Chemin.proche(v.c, ici.x, ici.y, 0.0, v.s)
    -- distance à l'eau, pas seulement au front
    local derriere = t > 2.0 and s < v.s and math.sqrt(math.max(0.0, math.abs(x) - v.demi) ^ 2 + math.max(0.0, -s) ^ 2) + 60.0 or 1e9
    local actif = t > -2.0 and v.bas < 13.0 + Config.Enfoncement
    local proche = actif and d or 1e9

    if Config.Effets and actif and t > 0.0 then
        if not ancre then if pret() then accrocher(v) end end
        if ancre then
            SetEntityCoordsNoOffset(ancre, v.x, v.y, v.z - 12.0 - v.bas, false, false, false)
            SetEntityRotation(ancre, 0.0, 0.0, math.deg(math.atan(-v.fx, v.fy)), 2, false)
        end
        if GetGameTimer() - dernier > 110 and d < 450.0 and pret() then
            dernier = GetGameTimer()
            local bord = math.random() < 0.35
            local l = bord and (math.random() < 0.5 and -1 or 1) * (v.demi - 5.0) or (math.random() - 0.5) * 2 * (v.demi - 6.0)
            local a = bord and -3.0 - math.random() * 8.0 or 1.0 + math.random() * 2.5
            StartParticleFxNonLoopedAtCoord(GERBES[bord and 4 or math.random(3)], v.x + v.fx * a + v.fy * l, v.y + v.fy * a - v.fx * l, v.z - v.bas + (bord and 6.0 or 0.6), 0.0, 0.0, math.random() * 360.0,
                2.0 + math.random() * 2.5, false, false, false)
        end
    elseif ancre and not actif then
        Effets.couper()
    end

    -- grondement : fort près du front, plus sourd au-dessus de l'eau qui reste
    if GetGameTimer() - dernierSon > 120 then
        dernierSon = GetGameTimer()
        local fort = math.max(0.0, 1.0 - proche / Config.PorteeSon) ^ 2.2
        local reste = 0.22 * math.max(0.0, 1.0 - derriere / 300.0) * math.max(0.0, 1.0 - v.basNappe / 7.0)
        local arrive = t < 0.0 and 0.4 * math.max(0.0, 1.0 + t / 3.0) or 1.0
        SendNUIMessage({ t = 'grondement', v = Config.Son * math.max(fort * arrive, reste), p = math.max(0.0, 1.0 - proche / 160.0) })
    end

    local k = Config.Secousse * math.max(0.0, 1.0 - proche / 180.0) ^ 1.5
    if not Cine.camera() and k > 0.03 then
        if not tremble then ShakeGameplayCam('ROAD_VIBRATION_SHAKE', 0.1) tremble = true end
        SetGameplayCamShakeAmplitude(k * 1.6)
    elseif tremble then StopGameplayCamShaking(true) tremble = false end
    v.force = k
end

function Effets.couper()
    for _, f in ipairs(boucles) do StopParticleFxLooped(f, false) end
    boucles = {}
    if ancre and DoesEntityExist(ancre) then DeleteEntity(ancre) end
    ancre = nil
end

-- l'eau frappe la caméra : écran mouillé
function Effets.ecran() SendNUIMessage({ t = 'ecran', v = Config.Son }) end

function Effets.arreter()
    Effets.couper()
    ratees = {}
    if tremble then StopGameplayCamShaking(true) tremble = false end
    RemoveNamedPtfxAsset('core')
    SendNUIMessage({ t = 'silence' })
end
