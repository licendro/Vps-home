# orion_vehicle — véhicule de service M.C.C.A

Modèle `mccacruiser` (« Sentinelle M.C.C.A »), base NK Police Cruiser. Recréer les fichiers 3D : voir
`orion/tools/vehicle/README.md` (`assemble.py`).

- **Sortir** : `/mccavehicule` (livrée M.C.C.A), `/mccavehicule banalisee`, `/mccavehicule mcca 12` (unité 12, plaque `MCCA 12`).
  Réservé aux agents du pôle finance (via `orion_irs`, sinon métier `gouvernement` + grades de `config.lua`).
  Un seul véhicule par agent : l'ancien est rangé.
- **Ranger** : `/mccaranger` (dans le véhicule ou à moins de 8 m).
- **Pour un script de garage** : `exports.orion_vehicle:Prepare(vehicule, 'mcca' | 'banalisee', numero)` applique
  peinture, livrée, extras, pièces, plaque et teinte.
- Apparence par défaut : bleu nuit métallisé, pas de rampe de toit (extra 1), feux de calandre / pare-brise /
  lunette (extras 2, 3, 4), ordinateur de bord, antennes, équipement de coffre, plaque « exempt ».
- Kit et sirènes : identifiant 4207 (unique). Les portes, le capot et le coffre s'ouvrent (os d'origine).
