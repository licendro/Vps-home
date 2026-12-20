-- La ressource doit s'appeler orion_irs (le cœur, les URL NUI et les exports en dépendent).
local EXPECTED = 'orion_irs'
local current  = GetCurrentResourceName()

Guard = { ok = current == EXPECTED }

if not Guard.ok then
    CreateThread(function()
        while true do
            print(('^1[ERREUR CRITIQUE] La ressource a ete renommee en "%s" au lieu de "%s".^7'):format(current, EXPECTED))
            print('^1[ERREUR CRITIQUE] Arret immediat du script pour non-respect des droits d\'auteur.^7')
            StopResource(current)
            Wait(3000)
        end
    end)
    return
end
