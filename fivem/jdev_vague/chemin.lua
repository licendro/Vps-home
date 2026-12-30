-- Trajet de la vague : une ligne lissée, et la chronologie du passage. Partagé par le serveur et les joueurs.
Chemin = {}

Chemin.LEVEE = 3.0          -- secondes pour que la vague sorte du sol
Chemin.FIN = 5.0            -- secondes pour qu'elle s'affaisse au bout
Chemin.RETRAIT = 8.0        -- secondes pour que l'eau se retire

-- pts : liste de { x, y, z } dans le sens de l'eau
function Chemin.nouveau(pts)
    local fin = {}
    local n = #pts
    local function p(i) return pts[math.max(1, math.min(n, i))] end
    for i = 1, n - 1 do
        local a, b, c, d = p(i - 1), p(i), p(i + 1), p(i + 2)
        local l = math.sqrt((c[1] - b[1]) ^ 2 + (c[2] - b[2]) ^ 2)
        local k = math.max(1, math.floor(l / 5.0 + 0.5))
        for j = 0, k - 1 do
            local t = j / k
            local q = {}
            for m = 1, 3 do
                q[m] = 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)
            end
            fin[#fin + 1] = q
        end
    end
    fin[#fin + 1] = { pts[n][1], pts[n][2], pts[n][3] }
    local c = { p = fin, s = { 0.0 } }
    for i = 2, #fin do
        c.s[i] = c.s[i - 1] + math.max(0.01, math.sqrt((fin[i][1] - fin[i - 1][1]) ^ 2 + (fin[i][2] - fin[i - 1][2]) ^ 2))
    end
    c.l = c.s[#fin]
    return c
end

-- hauteurs du sol relevées tous les « pas » mètres : retire ce qui dépasse (toits, arbres, camions) puis adoucit
function Chemin.lisser(pts, pas)
    local n, k = #pts, math.max(1, math.ceil(24.0 / pas))
    local function filtre(f)
        local l = {}
        for i = 1, n do
            local v = pts[i][3]
            for j = math.max(1, i - k), math.min(n, i + k) do v = f(v, pts[j][3]) end
            l[i] = v
        end
        for i = 1, n do pts[i][3] = l[i] end
    end
    filtre(math.min) filtre(math.max)
    for _ = 1, 2 * k do
        local l = {}
        for i = 1, n do l[i] = ((pts[i - 1] or pts[i])[3] + pts[i][3] * 2 + (pts[i + 1] or pts[i])[3]) / 4 end
        for i = 1, n do pts[i][3] = l[i] end
    end
    return pts
end

local function brut(c, s)
    local n = #c.p
    local i
    if s <= 0 then i = 1
    elseif s >= c.l then i = n - 1
    else
        local a, b = 1, n
        while b - a > 1 do
            local m = (a + b) // 2
            if c.s[m] <= s then a = m else b = m end
        end
        i = a
    end
    local u = (s - c.s[i]) / (c.s[i + 1] - c.s[i])      -- hors du trajet : tout droit
    local a, b = c.p[i], c.p[i + 1]
    local z = a[3] + (b[3] - a[3]) * math.max(0.0, math.min(1.0, u))
    return a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, z
end

-- position à s mètres du départ ; direction (fx, fy) moyenne sur « large » mètres
function Chemin.a(c, s, large)
    large = (large or 20.0) / 2
    local x, y, z = brut(c, s)
    local ax, ay, az = brut(c, s - large)
    local bx, by, bz = brut(c, s + large)
    local dx, dy = bx - ax, by - ay
    local l = math.sqrt(dx * dx + dy * dy)
    if l < 0.01 then return x, y, z, 0.0, 1.0, 0.0 end
    return x, y, z, dx / l, dy / l, (bz - az) / l
end

-- mètre du trajet le plus proche d'un point, entre s0 et s1 ; renvoie s, écart latéral (droite positive), sol, direction
function Chemin.proche(c, x, y, s0, s1)
    local ms, md = s0, 1e18
    local s = s0
    while true do
        local px, py = brut(c, s)
        local d = (px - x) ^ 2 + (py - y) ^ 2
        if d < md then ms, md = s, d end
        if s >= s1 then break end
        s = math.min(s + 6.0, s1)
    end
    local px, py, pz, fx, fy = Chemin.a(c, ms, 12.0)
    local a = (x - px) * fx + (y - py) * fy
    return ms + a, (x - px) * fy - (y - py) * fx, pz, fx, fy
end

local function doux(u) u = math.max(0.0, math.min(1.0, u)) return u * u * (3 - 2 * u) end
Chemin.doux = doux

-- t : secondes depuis le départ. Renvoie la position du front et l'enfoncement (0 = pleine hauteur) de la vague puis de l'eau derrière
-- pose une pièce rigide entre deux points du trajet, pour que les pièces se touchent bout à bout
function Chemin.corde(c, s, long)
    local x, y, z = brut(c, s)
    local bx, by, bz = brut(c, s - long)
    local dx, dy = x - bx, y - by
    local l = math.max(0.01, math.sqrt(dx * dx + dy * dy))
    return x, y, z, dx / l, dy / l, (z - bz) / l
end

function Chemin.etat(c, t, v, reste)
    local T = c.l / v
    local s = v * math.min(math.max(t, 0.0), T)
    if t > T then                                       -- au bout, la vague ralentit et s'affaisse
        local u = math.min(t - T, Chemin.FIN)
        s = s + v * (u - u * u / (2 * Chemin.FIN))
    end
    local vague = 14.0 * (1 - doux(t / Chemin.LEVEE) * (1 - doux((t - T) / Chemin.FIN)))
    local nappe = 7.0 * doux((t - T - reste) / Chemin.RETRAIT)
    return s, vague, nappe
end

function Chemin.duree(c, v, reste) return c.l / v + reste + Chemin.RETRAIT end

-- hauteur de l'eau à « a » mètres du front (négatif = derrière), pleine largeur
local PROFIL = { { 3.4, 0.0 }, { 1.5, 7.0 }, { 0.0, 9.0 }, { -4.5, 9.2 }, { -10, 8.2 }, { -18, 7.1 }, { -28, 6.2 }, { -40, 5.5 }, { -60, 4.9 } }
function Chemin.hauteur(a)
    if a >= 3.4 then return 0.0 end
    for i = 2, #PROFIL do
        local p, q = PROFIL[i - 1], PROFIL[i]
        if a >= q[1] then return p[2] + (q[2] - p[2]) * (p[1] - a) / (p[1] - q[1]) end
    end
    return 4.9
end
