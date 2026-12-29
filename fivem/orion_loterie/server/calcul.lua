-- Règles pures (aucun appel au jeu) : contrôle d'une commande d'impression, tirage d'un gain, dessin de la grille.
Calcul = {}

local function entier(v, a, b)
    v = tonumber(v)
    if not v or v ~= v or v ~= math.floor(v) or v < a or v > b then return nil end
    return math.tointeger(v)
end
Calcul.entier = entier

function Calcul.jeu(id)
    for _, j in ipairs(Config.Jeux) do if j.id == id then return j end end
end

--- Vérifie ce que l'écran envoie. Renvoie la commande propre, ou nil + message.
function Calcul.commande(d)
    if type(d) ~= 'table' then return nil, 'Commande invalide.' end
    local L, jeu = Config.Limites, Calcul.jeu(d.jeu)
    if not jeu then return nil, 'Choisissez un jeu.' end
    local rouleaux = entier(d.rouleaux, 1, L.rouleaux)
    if not rouleaux then return nil, ('Choisissez entre 1 et %d rouleaux.'):format(L.rouleaux) end
    local par
    for _, n in ipairs(L.parRouleau) do if n == tonumber(d.parRouleau) then par = n end end
    if not par then return nil, 'Nombre de tickets par rouleau invalide.' end
    local prix = entier(d.prix, 1, L.prix)
    if not prix then return nil, ('Le prix doit être entre 1 et %d $.'):format(L.prix) end
    if type(d.gains) ~= 'table' or #d.gains < 1 or #d.gains > L.lignes then return nil, 'Ajoutez au moins un gain.' end
    local total, gains, vus, gagnants, somme = rouleaux * par, {}, {}, 0, 0
    for _, g in ipairs(d.gains) do
        local m, n = entier(type(g) == 'table' and g.montant, 1, L.gain), entier(type(g) == 'table' and g.nombre, 0, total)
        if not m then return nil, ('Un gain doit être entre 1 et %d $.'):format(L.gain) end
        if not n then return nil, 'Il y a plus de gagnants que de tickets.' end
        if vus[m] then return nil, ('Le gain de %d $ est présent deux fois.'):format(m) end
        vus[m] = true
        if n > 0 then gains[#gains + 1] = { montant = m, nombre = n } end
        gagnants, somme = gagnants + n, somme + m * n
    end
    if #gains == 0 then return nil, 'Il faut au moins un ticket gagnant.' end
    if gagnants > total then return nil, 'Il y a plus de gagnants que de tickets.' end
    table.sort(gains, function(a, b) return a.montant > b.montant end)
    return { jeu = jeu, rouleaux = rouleaux, parRouleau = par, prix = prix, total = total, gains = gains, gagnants = gagnants, somme = somme }
end

--- Tire un gain SANS remise : les gains restants sont répartis au hasard entre les tickets encore couverts.
--- gains = { { montant, restant } }, couverts = tickets pas encore grattés (celui-ci compris). hasard(n) → 1..n
function Calcul.tirer(gains, couverts, hasard)
    local r, cumul = hasard(math.max(1, couverts)), 0
    for _, g in ipairs(gains) do
        cumul = cumul + g.restant
        if r <= cumul then return g.montant end
    end
    return 0
end

--- Six cases. Gagnant : trois fois le montant gagné. Perdant : jamais trois fois le même.
function Calcul.grille(gain, montants, hasard)
    local autres, vus = {}, { [gain] = true }
    local function ajoute(m) if m > 0 and not vus[m] then vus[m] = true autres[#autres + 1] = m end end
    for _, m in ipairs(montants) do ajoute(m) end
    for _, m in ipairs({ 10, 25, 75, 150, 500, 750 }) do if #autres < 5 then ajoute(m) end end
    local function melange(t) for i = #t, 2, -1 do local j = hasard(i) t[i], t[j] = t[j], t[i] end return t end
    melange(autres)
    local c
    if gain > 0 then c = { gain, gain, gain, autres[1], autres[2], autres[3] }
    else c = { autres[1], autres[1], autres[2], autres[2], autres[3], autres[4] } end
    return melange(c)
end
