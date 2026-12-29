-- ===========================================================================
--  Serveur : décide de tout. Un ticket couvert n'a AUCUN résultat, même en base : le gain est tiré
--  au moment du grattage (ou du tirage), parmi les gains restants du lot. Personne ne peut donc le connaître avant.
--  États d'un ticket : neuf (dans un carnet) → sorti → gratte | tire → paye | detruit
-- ===========================================================================
local inv = exports.ox_inventory
local T_CARNET, T_TICKET = 'loterie_carnet', 'loterie_ticket'
local lots, machines = {}, {}       -- lots[id] = { ..., gains = { {montant, nombre, restant} } }
local lignes = {}                   -- lignes[id de la machine] = impression en cours
local scanOccupe, tirageEnCours, pret = {}, false, false

---------------------------------------------------------------------------- Outils
local verrous = {}
--- une seule action à la fois par clé (lot, paiement...) : pas de double gain
local function seul(cle, f, ...)
    while verrous[cle] do Wait(5) end
    verrous[cle] = true
    local r = table.pack(pcall(f, ...))
    verrous[cle] = nil
    if not r[1] then print(('^1[orion_loterie]^7 %s'):format(r[2])) return nil, 'Erreur interne, réessayez.' end
    return table.unpack(r, 2, r.n)
end
local function joueur(src) return ESX.GetPlayerFromId(tonumber(src)) end
local function estAdmin(src)
    local x = joueur(src)
    return x ~= nil and Config.Admins[x.getGroup()] == true
end
local function estAgent(src)
    local x = joueur(src)
    local j = x and x.getJob()
    return j ~= nil and j.name == Config.Agents.job and (Config.Agents.grades == nil or Config.Agents.grades[j.grade_name] == true)
end
local function acces(src) return estAgent(src) or estAdmin(src) end
local function interdit(src) return not Config.AgentsPeuventJouer and estAgent(src) and not estAdmin(src) end
local function position(src) local p = GetPlayerPed(src) return p and p ~= 0 and GetEntityCoords(p) or nil end
local function dire(src, texte, genre) TriggerClientEvent('ox_lib:notify', src, { title = 'Loterie', description = texte, type = genre or 'inform' }) end
local function journal(src, action, detail)
    local x = src and joueur(src)
    MySQL.insert('INSERT INTO orion_loterie_journal (qui, action, detail) VALUES (?, ?, ?)', { x and x.identifier or 'serveur', action, detail or '' })
end
local function ligneDe(id)
    lignes[id] = lignes[id] or { marche = false }
    return lignes[id]
end
local function machine(id) for _, m in ipairs(machines) do if m.id == id then return m end end end
--- machine de ce type à portée du joueur
local function pres(src, genre, marge)
    local p = position(src)
    if not p then return nil end
    for _, m in ipairs(machines) do
        if m.genre == genre and #(p - vector3(m.x, m.y, m.z)) <= Config.Portee + (marge or 1.5) then return m end
    end
end

---------------------------------------------------------------------------- État visible par tous (jamais les gains restants)
local function publier()
    local e = {}
    for _, m in ipairs(machines) do
        if m.genre == 'ligne' then
            local g = ligneDe(m.id)
            local l = g.lot and lots[g.lot]
            e[tostring(m.id)] = { marche = g.marche, jeu = l and l.jeu, nom = l and l.nom, lot = g.lot, rouleau = g.rouleau, rouleaux = l and l.rouleaux,
                parRouleau = l and l.par_rouleau, dernier = g.dernier, sortie = g.sortie or 0, tour = g.tour or 0 }
        end
    end
    GlobalState.orion_loterie = e
end
--- carnets qui attendent au bout de chaque ligne ; ceux d'une ligne retirée se prennent à n'importe quelle autre
local function sortieDe(m, lot)
    local l = lots[lot]
    return l ~= nil and (l.ligne == m.id or not (machine(l.ligne) and machine(l.ligne).genre == 'ligne'))
end
local function compterSorties()
    local n = MySQL.query.await("SELECT lot, COUNT(*) AS n FROM orion_loterie_carnets WHERE etat = 'sortie' GROUP BY lot") or {}
    for _, m in ipairs(machines) do
        if m.genre == 'ligne' then
            local t = 0
            for _, r in ipairs(n) do if sortieDe(m, r.lot) then t = t + r.n end end
            ligneDe(m.id).sortie = t
        end
    end
end
local function publierMachines() GlobalState.orion_loterie_machines = machines end

---------------------------------------------------------------------------- Base
CreateThread(function()
    for _, q in ipairs({
        [[CREATE TABLE IF NOT EXISTS orion_loterie_lots (id INT AUTO_INCREMENT PRIMARY KEY, jeu VARCHAR(32) NOT NULL, type VARCHAR(16) NOT NULL, nom VARCHAR(64) NOT NULL,
            prix INT NOT NULL, rouleaux INT NOT NULL, par_rouleau INT NOT NULL, faits INT NOT NULL DEFAULT 0, couverts INT NOT NULL, etat VARCHAR(16) NOT NULL DEFAULT 'impression',
            bloque TINYINT NOT NULL DEFAULT 0, ligne INT NOT NULL DEFAULT -1, auteur VARCHAR(100), cree_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP)]],
        [[CREATE TABLE IF NOT EXISTS orion_loterie_gains (lot INT NOT NULL, montant INT NOT NULL, nombre INT NOT NULL, restant INT NOT NULL, PRIMARY KEY (lot, montant))]],
        [[CREATE TABLE IF NOT EXISTS orion_loterie_carnets (id INT AUTO_INCREMENT PRIMARY KEY, lot INT NOT NULL, rouleau INT NOT NULL, etat VARCHAR(16) NOT NULL DEFAULT 'sortie', UNIQUE (lot, rouleau))]],
        [[CREATE TABLE IF NOT EXISTS orion_loterie_tickets (numero VARCHAR(24) PRIMARY KEY, lot INT NOT NULL, carnet INT NOT NULL, rang INT NOT NULL, etat VARCHAR(16) NOT NULL DEFAULT 'neuf',
            gain INT NULL, grille VARCHAR(120) NULL, gratte_par VARCHAR(80) NULL, controle TINYINT NOT NULL DEFAULT 0, paye_a VARCHAR(80) NULL, INDEX (carnet, etat, rang), INDEX (lot, etat))]],
        [[CREATE TABLE IF NOT EXISTS orion_loterie_machines (id INT AUTO_INCREMENT PRIMARY KEY, genre VARCHAR(16) NOT NULL, x DOUBLE NOT NULL, y DOUBLE NOT NULL, z DOUBLE NOT NULL, h DOUBLE NOT NULL)]],
        [[CREATE TABLE IF NOT EXISTS orion_loterie_journal (id INT AUTO_INCREMENT PRIMARY KEY, qui VARCHAR(80), action VARCHAR(32), detail VARCHAR(255), a TIMESTAMP DEFAULT CURRENT_TIMESTAMP)]],
    }) do MySQL.query.await(q) end
    for _, l in ipairs(MySQL.query.await('SELECT id, jeu, type, nom, prix, rouleaux, par_rouleau, faits, couverts, etat, bloque, ligne, auteur FROM orion_loterie_lots') or {}) do
        l.bloque = l.bloque == true or l.bloque == 1
        l.gains = {}
        lots[l.id] = l
    end
    for _, g in ipairs(MySQL.query.await('SELECT lot, montant, nombre, restant FROM orion_loterie_gains ORDER BY montant DESC') or {}) do
        if lots[g.lot] then table.insert(lots[g.lot].gains, { montant = g.montant, nombre = g.nombre, restant = g.restant }) end
    end
    for _, m in ipairs(Config.Machines) do machines[#machines + 1] = m end
    for _, m in ipairs(MySQL.query.await('SELECT id, genre, x, y, z, h FROM orion_loterie_machines') or {}) do machines[#machines + 1] = m end
    compterSorties()
    publierMachines() publier()
    pret = true
    for id, l in pairs(lots) do if l.etat == 'impression' then SetTimeout(5000, function() Imprimer(id) end) end end  -- coupure du serveur : on reprend
end)

---------------------------------------------------------------------------- Impression
--- numéros uniques et sans ordre : rien à deviner en regardant un numéro
local function numeros(lot, combien)
    local pris, l = {}, {}
    for _, t in ipairs(MySQL.query.await('SELECT numero FROM orion_loterie_tickets WHERE lot = ?', { lot }) or {}) do pris[t.numero] = true end
    while #l < combien do
        local n = ('%04d-%03d-%03d'):format(lot, math.random(0, 999), math.random(0, 999))
        if not pris[n] then pris[n] = true l[#l + 1] = n end
    end
    return l
end

--- Le rouleau passe à la coupe : c'est ici que chaque ticket reçoit son numéro.
local function couper(l, rouleau)
    local carnet = MySQL.insert.await('INSERT INTO orion_loterie_carnets (lot, rouleau, etat) VALUES (?, ?, ?)', { l.id, rouleau, 'coupe' })
    local liste = numeros(l.id, l.par_rouleau)
    local v, p = {}, {}
    for i, n in ipairs(liste) do
        v[#v + 1] = '(?, ?, ?, ?)'
        p[#p + 1] = n p[#p + 1] = l.id p[#p + 1] = carnet p[#p + 1] = i
    end
    MySQL.query.await('INSERT INTO orion_loterie_tickets (numero, lot, carnet, rang) VALUES ' .. table.concat(v, ','), p)
    MySQL.update.await("UPDATE orion_loterie_carnets SET etat = 'sortie' WHERE id = ?", { carnet })
    l.faits = rouleau
    MySQL.update.await('UPDATE orion_loterie_lots SET faits = ? WHERE id = ?', { rouleau, l.id })
    ligneDe(l.ligne).dernier = liste[#liste]
    compterSorties()
end

function Imprimer(id)
    local l = lots[id]
    local ligne = l and ligneDe(l.ligne)
    if not l or ligne.marche then return end
    ligne.marche, ligne.lot = true, id
    CreateThread(function()
        -- rouleau coupé en deux par un arrêt du serveur : on l'efface et on le refait
        for _, c in ipairs(MySQL.query.await("SELECT id FROM orion_loterie_carnets WHERE lot = ? AND (etat = 'coupe' OR rouleau > ?)", { id, l.faits }) or {}) do
            MySQL.update.await('DELETE FROM orion_loterie_tickets WHERE carnet = ?', { c.id })
            MySQL.update.await('DELETE FROM orion_loterie_carnets WHERE id = ?', { c.id })
        end
        compterSorties()
        for r = l.faits + 1, l.rouleaux do
            ligne.rouleau, ligne.tour, ligne.debut = r, (ligne.tour or 0) + 1, GetGameTimer()
            publier()
            Wait(Config.DureeRouleau * 1000)
            local ok, e = pcall(couper, l, r)
            if not ok then
                print(('^1[orion_loterie]^7 impression arrêtée, elle reprendra au redémarrage : %s'):format(e))
                ligne.marche = false
                return publier()
            end
        end
        l.etat = 'pret'
        MySQL.update.await("UPDATE orion_loterie_lots SET etat = 'pret' WHERE id = ?", { id })
        ligne.marche, ligne.rouleau, ligne.debut = false, nil, nil
        publier()
    end)
end

lib.callback.register('orion_loterie:avance', function()
    local a = {}
    for id, g in pairs(lignes) do if g.debut then a[tostring(id)] = GetGameTimer() - g.debut end end
    return a
end)

lib.callback.register('orion_loterie:imprimer', function(src, d)
    if not pret or not acces(src) then return { erreur = 'Réservé aux agents du pôle.' } end
    if not pres(src, 'pupitre') then return { erreur = 'Approchez-vous du pupitre.' } end
    local m = type(d) == 'table' and machine(tonumber(d.ligne))
    if not m or m.genre ~= 'ligne' then return { erreur = 'Choisissez une ligne.' } end
    local c, e = Calcul.commande(d)
    if not c then return { erreur = e } end
    local r, err = seul('ligne' .. m.id, function()
        if ligneDe(m.id).marche then return { erreur = 'Cette ligne imprime déjà.' } end
        for _, l in pairs(lots) do if l.etat == 'impression' and l.ligne == m.id then return { erreur = 'Une impression attend de reprendre sur cette ligne.' } end end
        local auteur = joueur(src).getName()
        local id = MySQL.insert.await('INSERT INTO orion_loterie_lots (jeu, type, nom, prix, rouleaux, par_rouleau, couverts, ligne, auteur) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            { c.jeu.id, c.jeu.type, c.jeu.nom, c.prix, c.rouleaux, c.parRouleau, c.total, m.id, auteur })
        for _, g in ipairs(c.gains) do
            MySQL.insert.await('INSERT INTO orion_loterie_gains (lot, montant, nombre, restant) VALUES (?, ?, ?, ?)', { id, g.montant, g.nombre, g.nombre })
            g.restant = g.nombre
        end
        lots[id] = { id = id, jeu = c.jeu.id, type = c.jeu.type, nom = c.jeu.nom, prix = c.prix, rouleaux = c.rouleaux, par_rouleau = c.parRouleau,
            faits = 0, couverts = c.total, etat = 'impression', bloque = false, ligne = m.id, auteur = auteur, gains = c.gains }
        journal(src, 'impression', ('ligne %s, lot %d, %s, %d tickets, gains %d $'):format(m.nom or m.id, id, c.jeu.id, c.total, c.somme))
        Imprimer(id)
        return { ok = true, lot = id }
    end)
    return r or { erreur = err }
end)

--- Lots pour l'écran. Les gains restants ne sortent jamais du serveur.
lib.callback.register('orion_loterie:lots', function(src)
    if not pret or not acces(src) then return { erreur = 'Réservé aux agents du pôle.' } end
    local n = {}
    for _, r in ipairs(MySQL.query.await("SELECT lot, SUM(etat <> 'neuf') AS sortis, SUM(etat = 'paye') AS payes, SUM(CASE WHEN etat = 'paye' THEN gain ELSE 0 END) AS verse FROM orion_loterie_tickets GROUP BY lot") or {}) do n[r.lot] = r end
    local l = {}
    for id, x in pairs(lots) do
        local s, g = n[id] or {}, {}
        for i, y in ipairs(x.gains) do g[i] = { montant = y.montant, nombre = y.nombre } end
        l[#l + 1] = { id = id, jeu = x.jeu, type = x.type, nom = x.nom, prix = x.prix, total = x.rouleaux * x.par_rouleau, rouleaux = x.rouleaux, faits = x.faits,
            etat = x.etat, bloque = x.bloque, auteur = x.auteur, gains = g, sortis = tonumber(s.sortis) or 0, payes = tonumber(s.payes) or 0, verse = tonumber(s.verse) or 0 }
    end
    table.sort(l, function(a, b) return a.id > b.id end)
    local dispo = {}
    for _, m in ipairs(machines) do
        if m.genre == 'ligne' then dispo[#dispo + 1] = { id = m.id, nom = m.nom or ('Ligne ' .. #dispo + 1), marche = ligneDe(m.id).marche, sortie = ligneDe(m.id).sortie or 0 } end
    end
    return { lots = l, solde = Argent.solde(), lignes = dispo }
end)

lib.callback.register('orion_loterie:bloquer', function(src, id, oui)
    local l = lots[tonumber(id) or 0]
    if not acces(src) or not l or not (pres(src, 'pupitre') or pres(src, 'sphere')) then return { erreur = 'Action impossible.' } end
    l.bloque = oui == true
    MySQL.update.await('UPDATE orion_loterie_lots SET bloque = ? WHERE id = ?', { l.bloque and 1 or 0, l.id })
    journal(src, l.bloque and 'blocage' or 'deblocage', 'lot ' .. l.id)
    return { ok = true }
end)

---------------------------------------------------------------------------- Sortie de la chaîne : carnets
--- table des carnets, au bout de la chaîne (même calcul que client/machines.lua)
local function tableSortie(m)
    local y, a = (12.6 + 5 * Config.Chaine.tapis) / 2 - 0.55, math.rad(m.h)
    return vector3(m.x - math.sin(a) * y, m.y + math.cos(a) * y, m.z + 0.95)
end
lib.callback.register('orion_loterie:prendre', function(src)
    if not pret then return { erreur = 'Action impossible.' } end
    if not Config.SortieVolable and not acces(src) then return { erreur = 'Réservé aux agents du pôle.' } end
    local p, ici, loin = position(src), nil, 4.0
    for _, m in ipairs(machines) do
        local d = m.genre == 'ligne' and p and #(p - tableSortie(m)) or 99.0
        if d <= loin then ici, loin = m, d end
    end
    if not ici then return { erreur = 'Trop loin.' } end
    local r, err = seul('sortie', function()
        local pris = 0
        for _, c in ipairs(MySQL.query.await("SELECT id, lot FROM orion_loterie_carnets WHERE etat = 'sortie' ORDER BY id") or {}) do
            local l = sortieDe(ici, c.lot) and lots[c.lot]
            if l and not inv:CanCarryItem(src, T_CARNET, 1) then break end
            if l then
            MySQL.update.await("UPDATE orion_loterie_carnets SET etat = 'retire' WHERE id = ?", { c.id })
            local donne = inv:AddItem(src, T_CARNET, 1, { label = 'Carnet ' .. l.nom, carnet = c.id, lot = l.id, reste = l.par_rouleau,
                description = ('%d tickets à %d $ — lot %d'):format(l.par_rouleau, l.prix, l.id), imageurl = ('nui://orion_loterie/web/img/ticket_%s_couvert.png'):format(l.jeu) })
            if not donne then MySQL.update.await("UPDATE orion_loterie_carnets SET etat = 'sortie' WHERE id = ?", { c.id }) break end
            pris = pris + 1
            end
        end
        compterSorties()
        publier()
        if pris == 0 then return { erreur = ligneDe(ici.id).sortie > 0 and 'Votre inventaire est plein.' or "Aucun carnet n'est prêt." } end
        journal(src, acces(src) and 'retrait' or 'vol', pris .. ' carnet(s)')
        return { ok = true, pris = pris }
    end)
    return r or { erreur = err }
end)

local function objet(src, slot, nom)
    local o = inv:GetSlot(src, tonumber(slot) or 0)
    return o and o.name == nom and type(o.metadata) == 'table' and o or nil
end

--- fait passer des tickets neufs dans l'inventaire ; à appeler sous le verrou du lot. Renvoie combien ont été donnés.
local function donner(src, l, liste)
    local faits = 0
    for _, t in ipairs(liste or {}) do
        if not inv:CanCarryItem(src, T_TICKET, 1) then break end
        if (MySQL.update.await("UPDATE orion_loterie_tickets SET etat = 'sorti' WHERE numero = ? AND etat = 'neuf'", { t.numero }) or 0) > 0 then
            if not inv:AddItem(src, T_TICKET, 1, { label = l.nom, numero = t.numero, jeu = l.jeu, description = 'N° ' .. t.numero,
                imageurl = ('nui://orion_loterie/web/img/ticket_%s_couvert.png'):format(l.jeu) }) then
                MySQL.update.await("UPDATE orion_loterie_tickets SET etat = 'neuf' WHERE numero = ?", { t.numero })
                break
            end
            faits = faits + 1
        end
    end
    return faits
end

lib.callback.register('orion_loterie:detacher', function(src, slot, combien)
    combien = Calcul.entier(combien, 1, 20)
    local o = objet(src, slot, T_CARNET)
    if not o or not combien then return { erreur = 'Carnet illisible.' } end
    local id = tonumber(o.metadata.carnet)
    local r, err = seul('lot' .. tostring(o.metadata.lot), function()   -- même verrou que le tirage
        o = objet(src, slot, T_CARNET)
        local l = o and tonumber(o.metadata.carnet) == id and lots[tonumber(o.metadata.lot) or 0]
        if not l then return { erreur = 'Carnet illisible.' } end
        if l.etat == 'tire' then return { erreur = 'Le tirage est passé : ce carnet ne se vend plus.' } end
        local faits = donner(src, l, MySQL.query.await("SELECT numero FROM orion_loterie_tickets WHERE carnet = ? AND etat = 'neuf' ORDER BY rang LIMIT ?", { id, combien }))
        local reste = tonumber(MySQL.scalar.await("SELECT COUNT(*) FROM orion_loterie_tickets WHERE carnet = ? AND etat = 'neuf'", { id })) or 0
        if reste == 0 then inv:RemoveItem(src, T_CARNET, 1, nil, o.slot)
        else
            local m = o.metadata
            m.reste, m.description = reste, ('%d tickets à %d $ — lot %d'):format(reste, l.prix, l.id)
            inv:SetMetadata(src, o.slot, m)
        end
        if faits == 0 then return { erreur = reste == 0 and 'Ce carnet est vide.' or 'Votre inventaire est plein.' } end
        return { ok = true, faits = faits, reste = reste }
    end)
    return r or { erreur = err }
end)

---------------------------------------------------------------------------- Comptoir : les agents remplissent le rayon, les joueurs achètent
lib.callback.register('orion_loterie:garnir', function(src)
    if not pret or not acces(src) or not pres(src, 'comptoir') then return { erreur = 'Action impossible.' } end
    local r, err = seul('comptoir', function()
        local n, refus = 0, false
        for _, o in pairs(inv:Search(src, 'slots', T_CARNET) or {}) do
            local m = o.metadata or {}
            local l = lots[tonumber(m.lot) or 0]
            if not l or l.bloque or l.etat == 'tire' then refus = true
            elseif inv:RemoveItem(src, T_CARNET, 1, nil, o.slot) then
                MySQL.update.await("UPDATE orion_loterie_carnets SET etat = 'rayon' WHERE id = ? AND etat = 'retire'", { tonumber(m.carnet) })
                n = n + 1
            end
        end
        if n == 0 then return { erreur = refus and 'Ces carnets ne peuvent plus être vendus.' or "Vous n'avez aucun carnet sur vous." } end
        journal(src, 'rayon', n .. ' carnet(s)')
        return { ok = true, mis = n }
    end)
    return r or { erreur = err }
end)

lib.callback.register('orion_loterie:rayon', function(src)
    if not pret or not pres(src, 'comptoir') then return { erreur = 'Approchez-vous du comptoir.' } end
    local l, x = {}, joueur(src)
    for _, r in ipairs(MySQL.query.await([[SELECT t.lot, COUNT(*) AS reste FROM orion_loterie_tickets t JOIN orion_loterie_carnets c ON c.id = t.carnet
        WHERE c.etat = 'rayon' AND t.etat = 'neuf' GROUP BY t.lot]]) or {}) do
        local y = lots[r.lot]
        if y and not y.bloque and y.etat ~= 'tire' then l[#l + 1] = { lot = y.id, jeu = y.jeu, type = y.type, nom = y.nom, prix = y.prix, max = y.gains[1] and y.gains[1].montant or 0, reste = r.reste } end
    end
    table.sort(l, function(a, b) return a.lot < b.lot end)
    return { rayon = l, max = Config.AchatMax, especes = x.getAccount('money').money, banque = x.getAccount('bank').money }
end)

lib.callback.register('orion_loterie:acheter', function(src, id, combien, compte)
    combien = Calcul.entier(combien, 1, Config.AchatMax)
    local l, x = lots[tonumber(id) or 0], joueur(src)
    if not pret or not l or not x or not combien or (compte ~= 'money' and compte ~= 'bank') then return { erreur = 'Achat impossible.' } end
    if not pres(src, 'comptoir') then return { erreur = 'Approchez-vous du comptoir.' } end
    if interdit(src) then return { erreur = 'Les agents du pôle ne peuvent pas jouer.' } end
    local r, err = seul('lot' .. l.id, function()   -- même verrou que le tirage
        if l.bloque or l.etat == 'tire' then return { erreur = "Ce jeu n'est plus en vente." } end
        if x.getAccount(compte).money < l.prix * combien then return { erreur = compte == 'money' and "Vous n'avez pas assez d'argent sur vous." or "Vous n'avez pas assez d'argent en banque." } end
        local faits = donner(src, l, MySQL.query.await([[SELECT t.numero FROM orion_loterie_tickets t JOIN orion_loterie_carnets c ON c.id = t.carnet
            WHERE c.etat = 'rayon' AND t.lot = ? AND t.etat = 'neuf' ORDER BY t.carnet, t.rang LIMIT ?]], { l.id, combien }))
        if faits == 0 then return { erreur = inv:CanCarryItem(src, T_TICKET, 1) and 'Ce jeu est épuisé.' or 'Votre inventaire est plein.' } end
        local total = faits * l.prix
        x.removeAccountMoney(compte, total, 'Tickets de loterie')
        if not Argent.ajouter(total, 'Vente de tickets') then print(('^1[orion_loterie]^7 vente de %d $ non versée : compte société introuvable'):format(total)) end
        journal(src, 'vente', ('lot %d, %d ticket(s), %d $'):format(l.id, faits, total))
        return { ok = true, faits = faits, total = total }
    end)
    return r or { erreur = err }
end)

---------------------------------------------------------------------------- Ticket en main : regarder, gratter
local function ticket(numero)
    if type(numero) ~= 'string' then return nil end
    local t = MySQL.single.await('SELECT numero, lot, etat, gain, grille, controle FROM orion_loterie_tickets WHERE numero = ?', { numero })
    return t, t and lots[t.lot]
end

lib.callback.register('orion_loterie:regarder', function(src, slot)
    local o = objet(src, slot, T_TICKET)
    if not o then return { erreur = 'Ticket illisible.' } end
    local t, l = ticket(o.metadata.numero)
    if not t or not l then return { erreur = 'Ticket illisible.' } end
    return { numero = t.numero, jeu = l.jeu, nom = l.nom, type = l.type, prix = l.prix, tire = l.etat == 'tire', max = l.gains[1] and l.gains[1].montant or 0,
        grille = t.grille and json.decode(t.grille) or nil }  -- la grille n'existe qu'une fois le ticket gratté
end)

--- Premier coup de grattoir : le résultat naît ici, pas avant.
lib.callback.register('orion_loterie:gratter', function(src, slot)
    local o = objet(src, slot, T_TICKET)
    if not o then return { erreur = 'Ticket illisible.' } end
    if interdit(src) then return { erreur = 'Les agents du pôle ne peuvent pas jouer.' } end
    local t, l = ticket(o.metadata.numero)
    if not t or not l or l.type ~= 'grattage' then return { erreur = 'Ce ticket ne se gratte pas.' } end
    local r, err = seul('lot' .. l.id, function()
        t = ticket(t.numero)
        if t.grille then return { grille = json.decode(t.grille) } end
        if t.etat ~= 'sorti' then return { erreur = 'Ce ticket ne se gratte plus.' } end
        local gain = Calcul.tirer(l.gains, l.couverts, math.random)
        local montants = {}
        for i, g in ipairs(l.gains) do montants[i] = g.montant end
        local grille = Calcul.grille(gain, montants, math.random)
        local q = {
            { query = "UPDATE orion_loterie_tickets SET etat = 'gratte', gain = ?, grille = ?, gratte_par = ? WHERE numero = ? AND etat = 'sorti'",
              values = { gain, json.encode(grille), joueur(src).identifier, t.numero } },
            { query = 'UPDATE orion_loterie_lots SET couverts = couverts - 1 WHERE id = ?', values = { l.id } },
        }
        if gain > 0 then q[#q + 1] = { query = 'UPDATE orion_loterie_gains SET restant = restant - 1 WHERE lot = ? AND montant = ?', values = { l.id, gain } } end
        if not MySQL.transaction.await(q) then return { erreur = 'Réessayez.' } end
        l.couverts = l.couverts - 1
        for _, g in ipairs(l.gains) do if g.montant == gain then g.restant = g.restant - 1 end end
        local ici = objet(src, slot, T_TICKET)
        if ici and ici.metadata.numero == t.numero then
            local m = ici.metadata
            m.gratte, m.description, m.imageurl = true, 'N° ' .. t.numero .. ' — gratté', ('nui://orion_loterie/web/img/ticket_%s.png'):format(l.jeu)
            inv:SetMetadata(src, ici.slot, m)
        end
        return { grille = grille }
    end)
    return r or { erreur = err }
end)

---------------------------------------------------------------------------- Grand tirage
lib.callback.register('orion_loterie:tirage', function(src, id)
    local l = lots[tonumber(id) or 0]
    if not acces(src) or not (pres(src, 'pupitre') or pres(src, 'sphere')) then return { erreur = 'Action impossible.' } end
    if not l or l.type ~= 'tirage' or l.etat ~= 'pret' then return { erreur = "Ce lot n'est pas prêt pour un tirage." } end
    if l.bloque then return { erreur = 'Ce lot est bloqué.' } end
    if tirageEnCours then return { erreur = 'Un tirage est déjà en cours.' } end
    tirageEnCours = true
    local r, err = seul('lot' .. l.id, function()
        local max = 0
        for _, g in ipairs(l.gains) do max = max + g.nombre end
        local sortis = {}
        for _, t in ipairs(MySQL.query.await("SELECT numero FROM orion_loterie_tickets WHERE lot = ? AND etat = 'sorti'", { l.id }) or {}) do sortis[#sortis + 1] = t.numero end
        if #sortis == 0 then return { erreur = "Aucun ticket de ce lot n'a été vendu." } end
        local gagnants, q = {}, {}
        for _, g in ipairs(l.gains) do
            for _ = 1, g.nombre do
                if #sortis > 0 then
                    local i = math.random(#sortis)
                    gagnants[#gagnants + 1] = { numero = sortis[i], gain = g.montant }
                    sortis[i] = sortis[#sortis] sortis[#sortis] = nil
                end
            end
        end
        q[1] = { query = "UPDATE orion_loterie_tickets SET etat = 'tire', gain = 0 WHERE lot = ? AND etat = 'sorti'", values = { l.id } }
        for _, g in ipairs(gagnants) do q[#q + 1] = { query = 'UPDATE orion_loterie_tickets SET gain = ? WHERE numero = ?', values = { g.gain, g.numero } } end
        q[#q + 1] = { query = "UPDATE orion_loterie_lots SET etat = 'tire' WHERE id = ?", values = { l.id } }
        if not MySQL.transaction.await(q) then return { erreur = 'Réessayez.' } end
        l.etat = 'tire'
        journal(src, 'tirage', ('lot %d, %d gagnant(s)'):format(l.id, #gagnants))
        return { ok = true, gagnants = gagnants }
    end)
    if not r or r.erreur then tirageEnCours = false return r or { erreur = err } end
    -- du plus petit au plus gros ; seuls les 5 plus gros ont droit au suspense
    local montre = {}
    for i = math.min(5, #r.gagnants), 1, -1 do montre[#montre + 1] = r.gagnants[i] end
    CreateThread(function()
        for i, g in ipairs(montre) do
            -- numéro LLLL-ccc-ccc : le lot est connu, les six chiffres sortent un par un de la sphère
            local e = { nom = l.nom, gain = g.gain, rang = #montre - i + 1, lot = g.numero:sub(1, 4), chiffres = '' }
            local c = g.numero:sub(6):gsub('%D', '')
            TriggerClientEvent('orion_loterie:boule', -1, e)
            Wait(3500)
            for k = 1, #c do
                e.chiffres, e.numero = c:sub(1, k), k == #c and g.numero or nil
                TriggerClientEvent('orion_loterie:boule', -1, e)
                Wait(Config.DureeBoule)
            end
            Wait(3500)
        end
        local g = r.gagnants[1]
        if Config.AnnonceTirage then dire(-1, ('%s : le ticket %s gagne %d $.'):format(l.nom, g.numero, g.gain), 'success') end
        TriggerClientEvent('orion_loterie:boule', -1, nil)
        tirageEnCours = false
    end)
    return { ok = true, nombre = #r.gagnants }
end)

---------------------------------------------------------------------------- Machine de contrôle
local function verdict(t, l)
    if not t or not l or t.etat == 'neuf' or t.etat == 'detruit' then return 'faux' end
    if l.bloque then return 'bloque' end
    if t.etat == 'paye' then return 'paye' end
    if t.etat == 'sorti' then return l.type == 'tirage' and 'attente' or 'couvert' end
    return (t.gain or 0) > 0 and 'gagnant' or 'perdant'
end

lib.callback.register('orion_loterie:mestickets', function(src)
    if not pret or not acces(src) then return { erreur = 'Réservé aux agents du pôle.' } end
    if not pres(src, 'scanner') then return { erreur = 'Approchez-vous de la machine.' } end
    local l = {}
    for _, o in pairs(inv:Search(src, 'slots', T_TICKET) or {}) do
        local m = o.metadata or {}
        l[#l + 1] = { slot = o.slot, numero = m.numero, jeu = m.jeu, nom = m.label }
    end
    table.sort(l, function(a, b) return a.slot < b.slot end)
    return { tickets = l }
end)

--- Les tickets passent un par un ; le résultat n'est envoyé à personne avant la fin du passage.
lib.callback.register('orion_loterie:controler', function(src, slots)
    if not acces(src) then return { erreur = 'Réservé aux agents du pôle.' } end
    local m = pres(src, 'scanner')
    if not m then return { erreur = 'Approchez-vous de la machine.' } end
    if type(slots) ~= 'table' or #slots < 1 or #slots > Config.ScanMax then return { erreur = ('%d tickets maximum à la fois.'):format(Config.ScanMax) } end
    if scanOccupe[m.id] then return { erreur = 'La machine est occupée.' } end
    scanOccupe[m.id] = true
    CreateThread(function()
        local res, vus = {}, {}
        local ok, e = pcall(function()
            for _, slot in ipairs(slots) do
                local o = objet(src, slot, T_TICKET)
                if not o or not pres(src, 'scanner', 2.5) then break end
                local num = tostring(o.metadata.numero)
                if not vus[num] then
                    vus[num] = true
                    TriggerClientEvent('orion_loterie:scan', -1, m.id, { agent = src, jeu = o.metadata.jeu, numero = num, duree = Config.DureeScan })
                    Wait(Config.DureeScan)
                    local t, l = ticket(num)
                    local v = verdict(t, l)
                    if v == 'gagnant' or v == 'perdant' then MySQL.update.await('UPDATE orion_loterie_tickets SET controle = 1 WHERE numero = ?', { num }) end
                    local r = { numero = num, jeu = o.metadata.jeu, nom = o.metadata.label, verdict = v, gain = v == 'gagnant' and t.gain or nil }
                    res[#res + 1] = r
                    TriggerClientEvent('orion_loterie:scan', -1, m.id, r)
                    Wait(2200)
                end
            end
        end)
        if not ok then print(('^1[orion_loterie]^7 contrôle : %s'):format(e)) end
        scanOccupe[m.id] = nil
        TriggerClientEvent('orion_loterie:scan', -1, m.id, nil)
        TriggerClientEvent('orion_loterie:resultats', src, res)
    end)
    return { ok = true }
end)

--- Tickets contrôlés encore dans la poche de l'agent
local function enPoche(src, numeros)
    local voulu, l = {}, {}
    if type(numeros) ~= 'table' or #numeros > Config.ScanMax then return l end
    for _, n in ipairs(numeros) do voulu[tostring(n)] = true end
    for _, o in pairs(inv:Search(src, 'slots', T_TICKET) or {}) do
        local n = o.metadata and o.metadata.numero
        if n and voulu[n] then voulu[n] = nil l[#l + 1] = { slot = o.slot, numero = n } end
    end
    return l
end

lib.callback.register('orion_loterie:proches', function(src)
    local p, l = position(src), {}
    if not acces(src) or not p then return l end
    for _, id in ipairs(GetPlayers()) do
        id = tonumber(id)
        local q, x = position(id), joueur(id)
        if x and q and #(p - q) <= Config.PorteePaiement and (id ~= src or estAdmin(src)) and not interdit(id) then l[#l + 1] = { id = id, nom = x.getName() } end
    end
    return l
end)

lib.callback.register('orion_loterie:payer', function(src, numeros, cible)
    cible = tonumber(cible)
    if not acces(src) or not pres(src, 'scanner') then return { erreur = 'Approchez-vous de la machine.' } end
    local x, p, q = cible and joueur(cible), position(src), cible and position(cible)
    if not x or not q or #(p - q) > Config.PorteePaiement then return { erreur = "Le gagnant n'est plus à côté de vous." } end
    if cible == src and not estAdmin(src) then return { erreur = 'Vous ne pouvez pas vous payer vous-même.' } end
    if interdit(cible) then return { erreur = 'Les agents du pôle ne peuvent pas encaisser de ticket.' } end
    local r, err = seul('paiement', function()
        local bons, total = {}, 0
        for _, o in ipairs(enPoche(src, numeros)) do
            local t, l = ticket(o.numero)
            if verdict(t, l) == 'gagnant' and (t.controle == 1 or t.controle == true) then
                bons[#bons + 1] = { slot = o.slot, numero = o.numero, etat = t.etat }
                total = total + t.gain
            end
        end
        if #bons == 0 then return { erreur = 'Aucun ticket gagnant à payer.' } end
        if not Argent.retirer(total, 'Gains de loterie') then return { erreur = ("Le compte du gouvernement n'a pas %d $."):format(total) } end
        local ph, v = {}, { x.identifier }
        for i, b in ipairs(bons) do ph[i] = '?' v[#v + 1] = b.numero end
        MySQL.update.await(("UPDATE orion_loterie_tickets SET etat = 'paye', paye_a = ? WHERE numero IN (%s)"):format(table.concat(ph, ',')), v)
        for _, b in ipairs(bons) do inv:RemoveItem(src, T_TICKET, 1, nil, b.slot) end
        x.addAccountMoney(Config.CompteJoueur, total, 'Gains de loterie')
        journal(src, 'paiement', ('%d $ à %s, %d ticket(s)'):format(total, x.identifier, #bons))
        dire(cible, ('Vous recevez %d $ de gains.'):format(total), 'success')
        return { ok = true, total = total, nombre = #bons }
    end)
    return r or { erreur = err }
end)

--- Tickets perdants contrôlés : passés au destructeur
lib.callback.register('orion_loterie:detruire', function(src, numeros)
    if not acces(src) or not pres(src, 'scanner') then return { erreur = 'Approchez-vous de la machine.' } end
    local n = 0
    for _, o in ipairs(enPoche(src, numeros)) do
        local t, l = ticket(o.numero)
        if verdict(t, l) == 'perdant' and (MySQL.update.await("UPDATE orion_loterie_tickets SET etat = 'detruit' WHERE numero = ? AND etat <> 'detruit'", { o.numero }) or 0) > 0 then
            inv:RemoveItem(src, T_TICKET, 1, nil, o.slot)
            n = n + 1
        end
    end
    return { ok = true, nombre = n }
end)

---------------------------------------------------------------------------- Poser et retirer les machines
local GENRES = { ligne = true, pupitre = true, scanner = true, sphere = true, comptoir = true }
RegisterCommand(Config.Commandes.poser, function(src, args)
    if src == 0 then return end
    if not estAdmin(src) then return dire(src, 'Réservé aux administrateurs.', 'error') end
    if not GENRES[args[1] or ''] then return dire(src, ('Utilisation : /%s ligne, pupitre, scanner, sphere ou comptoir'):format(Config.Commandes.poser)) end
    TriggerClientEvent('orion_loterie:poser', src, args[1])
end, false)

lib.callback.register('orion_loterie:pose', function(src, genre, d)
    if not pret or not estAdmin(src) or not GENRES[genre] or type(d) ~= 'table' then return false end
    for _, k in ipairs({ 'x', 'y', 'z', 'h' }) do if type(d[k]) ~= 'number' or d[k] ~= d[k] then return false end end
    local p = position(src)
    if not p or #(p - vector3(d.x, d.y, d.z)) > 20.0 then return false end
    local id = MySQL.insert.await('INSERT INTO orion_loterie_machines (genre, x, y, z, h) VALUES (?, ?, ?, ?, ?)', { genre, d.x, d.y, d.z, d.h })
    machines[#machines + 1] = { id = id, genre = genre, x = d.x, y = d.y, z = d.z, h = d.h }
    publierMachines() publier()
    return true
end)

RegisterCommand(Config.Commandes.retirer, function(src)
    if src == 0 then return end
    if not estAdmin(src) then return dire(src, 'Réservé aux administrateurs.', 'error') end
    local p, meilleur, d = position(src), nil, 6.0
    for i, m in ipairs(machines) do
        local e = m.id < 0 and 99.0 or #(p - vector3(m.x, m.y, m.z))
        if e < d then meilleur, d = i, e end
    end
    local m = meilleur and machines[meilleur]
    if not m then return dire(src, 'Aucune machine posée à la main à moins de 6 mètres.', 'error') end
    if m.genre == 'ligne' and ligneDe(m.id).marche then return dire(src, "Attendez la fin de l'impression.", 'error') end
    if scanOccupe[m.id] then return dire(src, 'La machine est occupée.', 'error') end
    table.remove(machines, meilleur)
    MySQL.update.await('DELETE FROM orion_loterie_machines WHERE id = ?', { m.id })
    compterSorties()
    publierMachines() publier()
    dire(src, 'Machine retirée.', 'success')
end, false)
