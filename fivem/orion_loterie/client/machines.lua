-- ===========================================================================
--  Imprimerie : objets locaux, recréés par chaque client à l'approche. Le serveur dit seulement « rouleau n en cours » ;
--  tout le mouvement est calculé ici. Repère d'une machine : y = sens du papier, x = droite, z = haut.
--  Mêmes cotes que blender/scene.py.
-- ===========================================================================
Machines = { liste = {}, fantome = nil }
local RES, TXD = GetCurrentResourceName(), 'orion_loterie_txd'
local C = Config.Chaine
local H, PAS = 0.95, 0.5                   -- hauteur de la bande, longueur d'une feuille
local RAYONS = { 0.46, 0.38, 0.29, 0.19 }  -- bobine pleine → presque vide
local etat, debut, tour = {}, 0, -1        -- impression en cours
local tMarche, tArret, avance = nil, nil, 0.0
local scans, boule = {}, nil

local function modele(m)
    local h = joaat(m)
    if HasModelLoaded(h) then return h end
    if not IsModelInCdimage(h) then print(('^3[orion_loterie]^7 modèle introuvable : %s'):format(m)) return nil end
    RequestModel(h)
    local t = GetGameTimer() + 8000
    while not HasModelLoaded(h) and GetGameTimer() < t do Wait(10) end
    return HasModelLoaded(h) and h or nil
end

function Machines.repere(o, cap)
    local s, c = math.sin(math.rad(cap)), math.cos(math.rad(cap))
    return function(x, y, z) return vector3(o.x + x * c - y * s, o.y + x * s + y * c, o.z + z) end
end

---------------------------------------------------------------------------- Disposition de la chaîne (l'origine est son milieu)
function Machines.plan()
    local p, y = { fixes = {} }, 0.0
    for i, m in ipairs({ { 'derouleur', 2.3 }, { 'presse', 3.2 }, { 'sechoir', 1.8 }, { 'pelliculeuse', 1.8 }, { 'massicot', 1.5 }, { 'sortie', 2.0 } }) do
        if i > 1 then for _ = 1, C.tapis do p.fixes[#p.fixes + 1] = { 'orl_tapis', y } y = y + 1.0 end end
        p[m[1]] = y
        p.fixes[#p.fixes + 1] = { 'orl_' .. m[1], y }
        y = y + m[2]
    end
    local d = y / 2
    for _, f in ipairs(p.fixes) do f[2] = f[2] - d end
    for _, k in ipairs({ 'derouleur', 'presse', 'sechoir', 'pelliculeuse', 'massicot', 'sortie' }) do p[k] = p[k] - d end
    p.long, p.debut, p.fin = y, p.derouleur + 1.7, p.sortie + 0.6
    return p
end

local function objet(m, pos, cap, solide)
    local h = modele(m)
    if not h then return nil end
    local o = CreateObjectNoOffset(h, pos.x, pos.y, pos.z, false, false, false)
    SetEntityHeading(o, cap)
    FreezeEntityPosition(o, true) SetEntityInvincible(o, true)
    if not solide then SetEntityCollision(o, false, false) end
    return o
end

--- m = { genre, x, y, z, h } ; les objets ne sont créés qu'avec batir
function Machines.creer(m)
    local r = { m = m, fixes = {}, w = Machines.repere(m, m.h) }
    if m.genre == 'ligne' then r.plan = Machines.plan() end
    return r
end
local function listeFixes(r) return r.plan and r.plan.fixes or { { r.m.genre == 'pupitre' and 'orl_pupitre' or 'orl_lecteur', 0.0 } } end
function Machines.batir(r)
    if r.bati then return end
    r.bati = true
    for i, f in ipairs(listeFixes(r)) do
        local o = objet(f[1], r.w(0.0, f[2], 0.0), r.m.h, true)
        if not r.bati then if o then DeleteEntity(o) end return end      -- retirée pendant le chargement
        r.fixes[i] = o or false
    end
end
function Machines.deplacer(r, m)
    r.m, r.w = m, Machines.repere(m, m.h)
    for i, f in ipairs(listeFixes(r)) do
        local o = r.fixes[i]
        if o then local q = r.w(0.0, f[2], 0.0) SetEntityCoordsNoOffset(o, q.x, q.y, q.z, false, false, false) SetEntityHeading(o, m.h) end
    end
end

---------------------------------------------------------------------------- Pièces mobiles : une réserve d'objets par modèle, réutilisés à chaque image
local charges, demandes = {}, {}
local function pretAussi(m)               -- charge en arrière-plan, sans jamais bloquer l'image
    if charges[m] then return true end
    if not demandes[m] then
        demandes[m] = true
        CreateThread(function() charges[m] = modele(m) and true or nil end)
    end
    return false
end
local function piece(r, m, x, y, z, rot)
    if not pretAussi(m) then return end
    r.mob = r.mob or {}
    local l = r.mob[m]
    if not l then l = { n = 0 } r.mob[m] = l end
    l.n = l.n + 1
    local q, o = r.w(x, y, z), l[l.n]
    if not o then
        o = objet(m, q, r.m.h, false)
        if not o then l.n = l.n - 1 return end
        l[l.n] = o
    end
    if l.n > (l.vus or 0) then SetEntityVisible(o, true, false) end
    SetEntityCoordsNoOffset(o, q.x, q.y, q.z, false, false, false)
    if rot then SetEntityRotation(o, rot, 0.0, r.m.h + 0.0, 2, true) end
end
local function debutImage(r) for _, l in pairs(r.mob or {}) do l.n = 0 end end
local function finImage(r)                 -- cache ce qui n'a pas servi
    for _, l in pairs(r.mob or {}) do
        for i = l.n + 1, l.vus or 0 do SetEntityVisible(l[i], false, false) end
        l.vus = l.n
    end
end

function Machines.supprimer(r)
    r.bati = false
    for _, o in ipairs(r.fixes) do if o and DoesEntityExist(o) then DeleteEntity(o) end end
    for _, l in pairs(r.mob or {}) do for _, o in ipairs(l) do if DoesEntityExist(o) then DeleteEntity(o) end end end
    r.fixes, r.mob = {}, nil
end

---------------------------------------------------------------------------- Écrans : la page remplace l'image noire du modèle ; le plus proche de chaque genre seulement
local numero, ecrans = 0, {}
local TEX = { pupitre = 'orl_ecran_p', scanner = 'orl_ecran_s' }
local function fermerEcran(genre)
    local e = ecrans[genre]
    if not e then return end
    ecrans[genre] = nil
    if e.pret then RemoveReplaceTexture(TXD, TEX[genre]) end
    DestroyDui(e.dui)
end
local function ouvrirEcran(genre, r)
    local e = ecrans[genre]
    if e then e.id = r.m.id return end
    numero = numero + 1
    e = { id = r.m.id, dui = CreateDui(('nui://%s/web/ecran.html?genre=%s'):format(RES, genre), 1280, 720) }
    ecrans[genre] = e
    local n = 'orion_loterie_dui' .. numero
    CreateThread(function()
        local t = GetGameTimer() + 8000
        while ecrans[genre] == e and not IsDuiAvailable(e.dui) and GetGameTimer() < t do Wait(50) end
        if ecrans[genre] ~= e then return end
        CreateRuntimeTextureFromDuiHandle(CreateRuntimeTxd(n), 'e', GetDuiHandle(e.dui))
        AddReplaceTexture(TXD, TEX[genre], n, 'e')
        e.pret = true
        Wait(500)
        e.page = true
    end)
end
local revision = 0
local function envoyer(genre)              -- seulement quand quelque chose a changé
    local e = ecrans[genre]
    if not e or not e.page or e.vu == revision .. '/' .. e.id then return end
    e.vu = revision .. '/' .. e.id
    local msg = genre == 'scanner' and { scan = scans[e.id] } or { boule = boule, marche = etat.marche, jeu = etat.jeu, nom = etat.nom, rouleau = etat.rouleau,
        rouleaux = etat.rouleaux, par = etat.parRouleau, dernier = etat.dernier, sortie = etat.sortie, tour = etat.tour, duree = Config.DureeRouleau * 1000, ecoule = GetGameTimer() - debut }
    SendDuiMessage(e.dui, json.encode(msg))
end

---------------------------------------------------------------------------- Son : joué par l'interface, plus faible de loin
local dernierSon = {}
local function son(nom, d, max, delai)
    local t = GetGameTimer()
    if t < (dernierSon[nom] or 0) or d > max then return end
    dernierSon[nom] = t + (delai or 0)
    SendNUIMessage({ action = 'son', nom = nom, volume = Config.Son * (1.0 - d / max) ^ 2 })
end

---------------------------------------------------------------------------- Impression
--- modèle de feuille à cet endroit de la chaîne : blanche → imprimée → pellicule → découpée
function Machines.feuille(p, y, jeu)
    if y < p.presse + 2.92 then return 'orl_f_blanc' end
    if y < p.pelliculeuse + 1.49 then return 'orl_f_' .. jeu .. '_a' end
    if y < p.massicot + 0.89 then return 'orl_f_' .. jeu .. '_b' end
    return 'orl_f_' .. jeu .. '_c'
end
--- coup rapide : descend, remonte, attend (t de 0 à 1)
local function coup(t) return t < 0.12 and t / 0.12 or t < 0.3 and 1.0 - (t - 0.12) / 0.18 or 0.0 end

local function animerLigne(r, moi, dt)
    local p, maintenant = r.plan, GetGameTimer()
    -- le papier avance depuis la bobine ; à la fin, la queue de bande sort de la chaîne
    local tete = tMarche and p.debut + (maintenant - tMarche) / 1000 * C.vitesse or p.debut - 1.0
    local queue = tArret and p.debut + (maintenant - tArret) / 1000 * C.vitesse or p.debut - 1.0
    local bouge = etat.marche or queue < p.fin and tArret ~= nil
    if bouge then avance = avance + dt * C.vitesse end
    local jeu, av = etat.jeu or Config.Jeux[1].id, avance % PAS
    debutImage(r)
    local y = p.debut + av
    while y <= p.fin do
        piece(r, bouge and y <= tete and y >= queue and Machines.feuille(p, y, jeu) or 'orl_f_vide', 0.0, y, H)
        y = y + PAS
    end
    -- bobine : diminue pendant le rouleau, tourne de plus en plus vite
    local k = 1
    if etat.marche then k = math.min(4, 1 + math.floor((maintenant - debut) / (Config.DureeRouleau * 1000) * 4)) end
    piece(r, 'orl_bobine' .. k, 0.0, p.derouleur + 0.64, 0.72, etat.marche and -math.deg(avance / RAYONS[k]) % 360 or 0.0)
    piece(r, 'orl_nappe' .. k, 0.0, p.derouleur, 0.0)
    if C.reserve then
        for i = 0, math.min(3, etat.marche and (etat.rouleaux or 1) - (etat.rouleau or 1) or 3) - 1 do piece(r, 'orl_bobine1', -1.25, p.derouleur + 0.4 + i, 0.46) end
    end
    -- cylindres d'encre et leurs rouleaux d'acier, en sens inverse
    local a, b = math.deg(avance / 0.1) % 360, -math.deg(avance / 0.055) % 360
    for i, c in ipairs({ 'cyan', 'magenta', 'jaune', 'noir' }) do
        piece(r, 'orl_cyl_' .. c, 0.0, p.presse + 0.42 + i * 0.5, 1.06, a)
        piece(r, 'orl_cyl_acier', 0.0, p.presse + 0.42 + i * 0.5, 1.215, b)
    end
    piece(r, 'orl_cyl_argent', 0.0, p.pelliculeuse + 0.67, 1.06, a)
    piece(r, 'orl_cyl_acier', 0.0, p.pelliculeuse + 0.67, 1.215, b)
    -- massicot, puis tampon qui numérote chaque rangée
    local coupe = bouge and coup(av / PAS) or 0.0
    piece(r, 'orl_lame', 0.0, p.massicot + 0.64, H + 0.3 - 0.296 * coupe)
    piece(r, 'orl_tampon', 0.0, p.massicot + 1.12, H + 0.12 - 0.108 * (bouge and coup((av % 0.125) / 0.125) or 0.0))
    -- carnets prêts sur la table
    for i = 0, math.min(etat.sortie or 0, 12) - 1 do
        piece(r, 'orl_c_' .. jeu, (i % 3 - 1) * 0.26, p.sortie + 1.2 + math.floor(i / 3) % 2 * 0.2, 0.86 + math.floor(i / 6) * 0.052)
    end
    finImage(r)
    if bouge then
        son('presse', #(moi - r.w(0.0, p.presse + 1.5, 1.0)), 20.0, 470)
        if coupe > 0.8 then son('lame', #(moi - r.w(0.0, p.massicot + 0.64, 1.0)), 15.0, 300) end
    end
end

---------------------------------------------------------------------------- Contrôle : le ticket entre, la barre rouge le lit, il ressort derrière
local function animerScan(r, moi)
    debutImage(r)
    local s = scans[r.m.id]
    if s and s.duree and s.jeu then
        local t = math.min(1.0, (GetGameTimer() - s.t) / s.duree)
        local y = t < 0.35 and -0.23 + 0.23 * (t / 0.35) or t < 0.72 and 0.0 or 0.23 * ((t - 0.72) / 0.28)
        piece(r, 'orl_t_' .. s.jeu, 0.0, y, 1.057)
        if t >= 0.35 and t < 0.72 then
            local k = ((t - 0.35) / 0.37 * 2) % 1
            piece(r, 'orl_rayon', 0.0, -0.055 + 0.11 * (k < 0.5 and k * 2 or 2 - k * 2), 1.062)
            local c = r.w(0.0, -0.05, 1.15)
            DrawLightWithRange(c.x, c.y, c.z, 255, 40, 60, 0.9, 2.0)
            son('lecture', #(moi - c), 12.0, 350)
        end
    end
    finImage(r)
end

---------------------------------------------------------------------------- États reçus
local function maj(v)
    v = v or {}
    local t = GetGameTimer()
    if v.tour ~= tour then debut = t end
    if v.marche and not etat.marche then tMarche, tArret = t, nil elseif etat.marche and not v.marche then tArret = t end
    etat, tour, revision = v, v.tour or 0, revision + 1
end
AddStateBagChangeHandler('orion_loterie', 'global', function(_, _, v) maj(v) end)
AddStateBagChangeHandler('orion_loterie_machines', 'global', function(_, _, v) Machines.monter(v) end)
RegisterNetEvent('orion_loterie:boule', function(b) boule, revision = b, revision + 1 end)
RegisterNetEvent('orion_loterie:scan', function(id, s)
    if s then s.t = GetGameTimer() end
    scans[id], revision = s, revision + 1
    local r = Machines.liste[id]
    if r and s and s.verdict then son(s.verdict == 'gagnant' and 'gagne' or 'bip', #(GetEntityCoords(PlayerPedId()) - r.w(0.0, 0.0, 1.0)), 15.0) end
end)

function Machines.monter(l)
    local vus = {}
    for _, m in ipairs(l or {}) do
        vus[m.id] = true
        if not Machines.liste[m.id] then
            Machines.liste[m.id] = Machines.creer(m)
            Machines.points(Machines.liste[m.id], true)
        end
    end
    for id, r in pairs(Machines.liste) do
        if not vus[id] then Machines.points(r, false) Machines.supprimer(r) Machines.liste[id] = nil end
    end
end

CreateThread(function()
    while not ESX.PlayerLoaded do Wait(500) end
    maj(GlobalState.orion_loterie)
    local ecoule = lib.callback.await('orion_loterie:avance', false) or 0
    debut = GetGameTimer() - ecoule
    if etat.marche then tMarche = debut - ((etat.rouleau or 1) > 1 and 600000 or 0) end    -- arrivé en cours de route
    Machines.monter(GlobalState.orion_loterie_machines)
    while true do
        local moi, actif, proche = GetEntityCoords(PlayerPedId()), false, {}
        local dt = math.min(0.1, GetFrameTime())
        for _, r in pairs(Machines.liste) do
            local d = #(moi - r.w(0.0, 0.0, 1.0))
            if d < Config.Affichage + 35.0 then
                if not r.bati then CreateThread(function() Machines.batir(r) end) end
            elseif r.bati and d > Config.Affichage + 45.0 then Machines.supprimer(r) end
            if d < Config.Affichage then
                actif = true
                if r.plan then animerLigne(r, moi, dt) else
                    if r.m.genre == 'scanner' then animerScan(r, moi) end
                    if d < 14.0 and (not proche[r.m.genre] or d < proche[r.m.genre].d) then proche[r.m.genre] = { d = d, r = r } end
                end
            end
        end
        for genre in pairs(TEX) do
            if proche[genre] then ouvrirEcran(genre, proche[genre].r) envoyer(genre) else fermerEcran(genre) end
        end
        Wait(actif and 0 or 700)
    end
end)

AddEventHandler('onResourceStop', function(res)
    if res ~= RES then return end
    for genre in pairs(TEX) do fermerEcran(genre) end
    for _, r in pairs(Machines.liste) do Machines.supprimer(r) end
    if Machines.fantome then Machines.supprimer(Machines.fantome) end
end)
