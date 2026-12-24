# orion_vehicle — véhicule de service M.C.C.A

Modèle `mccasentinelle` (« Sentinelle M.C.C.A ») : berline **100 % originale**, générée par code
(`orion/tools/vehicle/sentinelle`). Aucun fichier 3D, texture ou réglage n'est repris d'un autre mod.

- **Sortir** : `/mccavehicule` (livrée M.C.C.A), `/mccavehicule banalisee`, `/mccavehicule mcca 12` (unité 12, plaque `MCCA 12`).
  Réservé aux agents du pôle finance (via `orion_irs`, sinon métier `gouvernement` + grades de `config.lua`).
  Un seul véhicule par agent : l'ancien est rangé.
- **Ranger** : `/mccaranger` (dans le véhicule ou à moins de 8 m).
- **Pour un script de garage** : `exports.orion_vehicle:Prepare(vehicule, 'mcca' | 'banalisee', numero)` applique
  peinture, livrée, extras, plaque et teinte.
- **Livrées** (`SetVehicleLivery`) : 0 = M.C.C.A (filets or, lettrage, sceaux), 1 = banalisée.
- **Extras** : 1 antenne aileron, 2 barre LED de plage arrière (montés).
- **Style** : berline de direction, intérieur cuir caramel et bois, tablette M.C.C.A sur bras au centre, feux à éclats LED dissimulés.
- **Ouvrants** : 4 portes, capot et coffre articulés ; vitres cassables, roues, suspensions, sièges et volant sur leurs os.
- **Feux à éclats** : 4 à l'avant (calandre, bouclier), 4 sur la plage arrière ; kit et sirènes identifiant 4207.
- **Fichiers** : `stream/mccasentinelle.yft` (modèle, 4 niveaux de détail, physique), `stream/mccasentinelle.ytd`
  (textures), `data/*.meta` (handling, véhicule, variations, sirènes).
