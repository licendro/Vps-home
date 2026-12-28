-- Lecture de l'animation : position et orientation de chaque morceau à un instant donné
Pose = {}

local function lire(nom)
    local brut = LoadResourceFile(GetCurrentResourceName(), 'data/' .. nom .. '.json')
    return brut and json.decode(brut)
end

-- data/pont.json contient les morceaux et la chute « piliers » ; les autres explosions ne remplacent que le mouvement
function Pose.charger(explosion)
    local d = lire('pont')
    if not d then return end
    if explosion ~= 'piliers' then
        local v = lire(explosion)
        if not v or #v.pieces ~= #d.pieces then return end
        for i, p in ipairs(d.pieces) do
            local n = v.pieces[i]
            p.t, p.p, p.q, p.h, p.l = n.t, n.p, n.q, n.h, n.l
        end
        for _, k in ipairs({ 'explosions', 'fumees', 'trou', 'impacts', 'cassures' }) do d[k] = v[k] end
    end
    d.fin = 0
    for _, p in ipairs(d.pieces) do
        p.n = #p.t
        p.i = 1
        d.fin = math.max(d.fin, p.t[p.n])
        for k = 1, #p.p do p.p[k] = p.p[k] / 100.0 end
        for k = 1, #p.q do p.q[k] = p.q[k] / 10000.0 end
    end
    return d
end

-- x, y, z, qx, qy, qz, qw à l'instant t (ms)
function Pose.a(p, t)
    local T, P, Q, n, i = p.t, p.p, p.q, p.n, p.i
    if i > n or T[i] > t then i = 1 end
    while i < n and T[i + 1] <= t do i = i + 1 end
    p.i = i
    local a, b = (i - 1) * 3, (i - 1) * 4
    if i == n or t <= T[1] then return P[a + 1], P[a + 2], P[a + 3], Q[b + 1], Q[b + 2], Q[b + 3], Q[b + 4] end
    local u = (t - T[i]) / (T[i + 1] - T[i])
    local v = 1.0 - u
    local x, y, z, w = Q[b + 1] * v + Q[b + 5] * u, Q[b + 2] * v + Q[b + 6] * u, Q[b + 3] * v + Q[b + 7] * u, Q[b + 4] * v + Q[b + 8] * u
    local l = math.sqrt(x * x + y * y + z * z + w * w)
    if l < 1e-6 then x, y, z, w, l = Q[b + 5], Q[b + 6], Q[b + 7], Q[b + 8], 1.0 end
    return P[a + 1] * v + P[a + 4] * u, P[a + 2] * v + P[a + 5] * u, P[a + 3] * v + P[a + 6] * u, x / l, y / l, z / l, w / l
end

local function tourner(x, y, z, w, vx, vy, vz)
    local tx, ty, tz = 2 * (y * vz - z * vy), 2 * (z * vx - x * vz), 2 * (x * vy - y * vx)
    return vx + w * tx + y * tz - z * ty, vy + w * ty + z * tx - x * tz, vz + w * tz + x * ty - y * tx
end

-- point du monde vers le repère du morceau, et retour ; m = { x, y, z, qx, qy, qz, qw }
function Pose.versLocal(m, x, y, z) return tourner(-m[4], -m[5], -m[6], m[7], x - m[1], y - m[2], z - m[3]) end

function Pose.versMonde(m, x, y, z)
    local a, b, c = tourner(m[4], m[5], m[6], m[7], x, y, z)
    return a + m[1], b + m[2], c + m[3]
end

-- cosinus de l'inclinaison : 1 à plat, 0 à la verticale
function Pose.aplomb(m) return 1.0 - 2.0 * (m[4] * m[4] + m[5] * m[5]) end
