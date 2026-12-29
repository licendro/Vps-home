--[[ Touche affichée dans le monde, à l'emplacement de l'objet (pas de ciblage, pas d'œil).
  Un seul point à la fois : le plus proche et le plus regardé. Fichier autonome, identique dans les ressources Orion.
  option = { nom, icone, label, distance, portee, si = function(ent, dist, coords) → bool, action = function(ent) }
    distance : plafonnée par Touche.max ; portee : distance exacte, sans plafond. ]]
Touche = { max = 2.0, regard = 0.55, bloque = nil, titre = 'Actions' }

local E, G = 38, 47                       -- contrôles du jeu : INPUT_PICKUP et INPUT_DETONATE
local entites, points, modeles, decor = {}, {}, {}, {}
local vise                                -- { cle, ent, ancre, d, l = options valides }

function Touche.entite(ent, l) if ent and ent ~= 0 then entites[ent] = l end end
function Touche.oterEntite(ent) if ent then entites[ent] = nil if vise and vise.ent == ent then vise = nil end end end
function Touche.point(nom, c, r, l) points[nom] = { c = c, r = r or 0.3, l = l } end
function Touche.oterPoint(nom) points[nom] = nil if vise and vise.cle == nom then vise = nil end end
function Touche.modeles(liste, l) for _, h in ipairs(liste) do modeles[type(h) == 'number' and h or joaat(h)] = l end end

---------------------------------------------------------------------------- Images des touches
local TXD, pret = 'orion_touche_' .. GetCurrentResourceName(), false
CreateThread(function()
  local t = CreateRuntimeTxd(TXD)
  for _, k in ipairs({ 'e', 'g' }) do CreateRuntimeTextureFromImage(t, k, 'web/img/touche_' .. k .. '.png') end
  pret = true
end)

---------------------------------------------------------------------------- Choix de l'objet
local function borne(v, a, b) return v < a and a or v > b and b or v end
--- distance entre le joueur (une colonne, des pieds à la tête) et un point
local function ecart(me, p)
  local z = borne(p.z, me.z - 0.95, me.z + 0.75)
  return #(vector3(me.x, me.y, z) - p)
end
--- centre visible de l'objet et distance à sa boîte (l'origine de certains modèles est au sol ou loin du centre)
local function boite(ent, me)
  local mn, mx = GetModelDimensions(GetEntityModel(ent))
  local l = GetOffsetFromEntityGivenWorldCoords(ent, me.x, me.y, me.z)
  local p = GetOffsetFromEntityInWorldCoords(ent, borne(l.x, mn.x, mx.x), borne(l.y, mn.y, mx.y), borne(l.z, mn.z, mx.z))
  local c = GetOffsetFromEntityInWorldCoords(ent, (mn.x + mx.x) / 2, (mn.y + mx.y) / 2, (mn.z + mx.z) / 2)
  return c, ecart(me, p)
end
local function limite(x) return x.portee or math.min(x.distance or Touche.max, Touche.max) end
local function portee(l) local m = 0.0 for _, x in ipairs(l) do m = math.max(m, limite(x)) end return m end
local function valides(l, ent, d, c)
  local o = {}
  for _, x in ipairs(l) do
    if d <= limite(x) then
      local ok, oui = true, true
      if x.si then ok, oui = pcall(x.si, ent, d, c) end
      if ok and oui then o[#o + 1] = x end
    end
  end
  return o
end
--- un mur entre le joueur et l'objet ? (tolérance : l'objet peut être posé contre le mur ou dans un meuble)
local function cache(me, a)
  local r = StartExpensiveSynchronousShapeTestLosProbe(me.x, me.y, me.z + 0.6, a.x, a.y, a.z, 1, PlayerPedId(), 7)
  local _, touche, ou = GetShapeTestResult(r)
  return (touche == 1 or touche == true) and #(ou - a) > 0.7
end
local function regard()
  local r = GetGameplayCamRot(2) local x, z = math.rad(r.x), math.rad(r.z)
  return vector3(-math.sin(z) * math.cos(x), math.cos(z) * math.cos(x), math.sin(x))
end
local function interdit()
  local ped = PlayerPedId()
  return IsNuiFocused() or IsPauseMenuActive() or IsPedInAnyVehicle(ped, true) or IsPedDeadOrDying(ped, true) or IsPedCuffed(ped)
    or lib.progressActive() or (Touche.bloque and Touche.bloque()) or false
end

local function chercher()
  if interdit() then return nil end
  local me, cam, av, l = GetEntityCoords(PlayerPedId()), GetGameplayCamCoord(), regard(), {}
  local function essai(cle, ent, c, d, opts)
    if d > portee(opts) then return end
    local v = c - cam local n = #v local dot = n > 0.01 and (v.x * av.x + v.y * av.y + v.z * av.z) / n or 1.0
    if dot < Touche.regard then return end
    l[#l + 1] = { cle = cle, ent = ent, ancre = c, d = d, opts = opts, note = d + (1.0 - dot) * 4.0 - ((vise and vise.cle == cle) and 0.15 or 0.0) }
  end
  for ent, o in pairs(entites) do
    if not DoesEntityExist(ent) then entites[ent] = nil
    elseif #(GetEntityCoords(ent) - me) < 12.0 then local c, d = boite(ent, me) essai(ent, ent, c, d, o) end
  end
  for ent, o in pairs(decor) do if not entites[ent] and DoesEntityExist(ent) then local c, d = boite(ent, me) essai(ent, ent, c, d, o) end end
  for nom, p in pairs(points) do
    if #(p.c - me) < 12.0 then essai(nom, nil, p.c, math.max(0.0, ecart(me, p.c) - p.r), p.l) end
  end
  table.sort(l, function(a, b) return a.note < b.note end)
  for _, x in ipairs(l) do
    x.l = valides(x.opts, x.ent, x.d, x.ancre)
    if #x.l > 0 and not cache(me, x.ancre) then return x end
  end
end

---------------------------------------------------------------------------- Affichage
local function ligne(k, texte, y, ratio, a, appui)
  local h = 0.034 * (appui and 0.88 or 1.0)
  DrawSprite(TXD, k, 0.0, y, h / ratio, h, 0.0, 255, 255, 255, math.floor(a))
  SetTextFont(0) SetTextScale(0.0, 0.30) SetTextColour(248, 250, 252, math.floor(a)) SetTextDropshadow(2, 0, 0, 0, math.floor(a * 0.9)) SetTextOutline()
  BeginTextCommandDisplayText('STRING') AddTextComponentSubstringPlayerName(texte)
  EndTextCommandDisplayText(0.021 / ratio, y - 0.0115)
end

local fini = 0
local function lancer(x, ent)
  fini = GetGameTimer() + 500
  CreateThread(function() x.action(ent) end)
end
--- ligne d'une liste (sans image de touche) : plus discrète tant qu'elle n'est pas choisie
local function choix(texte, y, ratio, a)
  SetTextFont(0) SetTextScale(0.0, 0.27) SetTextColour(220, 226, 234, math.floor(a * 0.62)) SetTextDropshadow(2, 0, 0, 0, math.floor(a * 0.7)) SetTextOutline()
  BeginTextCommandDisplayText('STRING') AddTextComponentSubstringPlayerName(texte)
  EndTextCommandDisplayText(0.021 / ratio, y - 0.0105)
end

CreateThread(function() -- objets du décor : relevé lent
  while true do
    if next(modeles) then
      local n, me = {}, GetEntityCoords(PlayerPedId())
      for _, e in ipairs(GetGamePool('CObject')) do
        local l = modeles[GetEntityModel(e)] if l and #(GetEntityCoords(e) - me) < 8.0 then n[e] = l end
      end
      decor = n
    end
    Wait(1000)
  end
end)
CreateThread(function()
  while true do
    local ok, v = pcall(chercher)
    vise = ok and v or nil
    Wait(vise and 120 or (next(entites) or next(points) or next(decor)) and 250 or 800)
  end
end)
-- Plusieurs actions : la liste s'affiche sur l'objet, molette ou flèches pour choisir, E pour valider (aucun menu)
CreateThread(function()
  local a, vu, arme, sel = 0.0, nil, nil, 1
  while true do
    local v = vise
    if v and pret and GetGameTimer() > fini and not IsNuiFocused() then
      if vu ~= v.cle then vu, a, arme, sel = v.cle, 0.0, nil, 1 end
      a = math.min(255.0, a + 1800.0 * GetFrameTime())
      local c, n = v.ancre, #v.l
      if v.ent and not DoesEntityExist(v.ent) then vise = nil
      else
        if sel > n then sel = 1 end
        local ratio = GetAspectRatio(false)
        if n > 1 then
          DisableControlAction(0, 14, true) DisableControlAction(0, 15, true) DisableControlAction(0, 16, true) DisableControlAction(0, 17, true)
          DisableControlAction(0, 37, true)
          if IsDisabledControlJustPressed(0, 15) or IsDisabledControlJustPressed(0, 17) or IsControlJustPressed(0, 172) then sel = sel == 1 and n or sel - 1 end
          if IsDisabledControlJustPressed(0, 14) or IsDisabledControlJustPressed(0, 16) or IsControlJustPressed(0, 173) then sel = sel == n and 1 or sel + 1 end
        end
        SetDrawOrigin(c.x, c.y, c.z, false)
        local h = 0.036 local y0 = -h * (n - 1) / 2
        for i, x in ipairs(v.l) do
          if i == sel then ligne('e', x.label, y0 + (i - 1) * h, ratio, a, arme == E) else choix(x.label, y0 + (i - 1) * h, ratio, a) end
        end
        ClearDrawOrigin()
        -- l'appui doit commencer ET finir ici : une touche déjà tenue (fin d'une pose) ne déclenche rien
        if IsControlJustPressed(0, E) then arme = E end
        if arme and IsControlJustReleased(0, arme) then arme = nil lancer(v.l[sel], v.ent) end
      end
      Wait(0)
    else vu, arme = nil, nil Wait(v and 50 or 100) end
  end
end)
