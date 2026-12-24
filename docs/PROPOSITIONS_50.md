# Orion — 50 ajouts proposés

Classés par domaine. ★ = fort impact pour le RP, ⚙ = surtout technique. Rien de cela n'est encore codé :
choisis les numéros qui t'intéressent.

## M.C.C.A — terrain
1. ★ **Véhicule de service** « Sentinelle » + garage M.C.C.A (voir `VEHICULE_MCCA.md`).
2. ★ **Mallette de contrôle** (objet ox_inventory) : ouvre directement un contrôle sur l'entreprise la plus proche.
3. ★ **Scellés physiques** : objet posé sur une porte / un coffre d'entreprise sous séquestre, visible en jeu.
4. **Photo de contrôle** (screenshot-basic) jointe automatiquement au rapport.
5. **Signature à l'écran** du patron contrôlé sur la tablette (preuve de remise de l'avis).
6. **Badge à montrer** : `/badge montrer` affiche la carte professionnelle (nom, grade, matricule) au joueur en face.
7. **Prise de service / fin de service** avec pointeuse et heures payées depuis le budget.
8. **Points de contrôle routier fiscal** (transport de marchandises) avec formulaire dédié.
9. **Radio M.C.C.A** : canal pma-voice réservé, attribué à la prise de service.
10. **Carte des entreprises** sur le PC : blips colorés selon le risque (analyseur financier).

## Fiscalité
11. ★ **Échéancier de paiement** : étaler une dette fiscale sur N semaines, prélèvement automatique.
12. ★ **Avis d'imposition PDF** envoyé chaque semaine dans les courriers de l'entreprise.
13. **Crédit d'impôt** (embauche, association, quartier défavorisé) décidé par le gouverneur.
14. **Taxe sur les ventes** (TVA) optionnelle, calculée à partir des factures.
15. **Impôt sur le revenu des particuliers** (tranche sur les salaires), désactivé par défaut.
16. **Taxe foncière** sur les propriétés / entrepôts des entreprises.
17. **Relances automatiques** par SMS 24 h avant l'échéance (sans amende, juste un rappel).
18. **Historique des barèmes** : voir quel taux était en vigueur pour chaque semaine passée.
19. **Simulateur d'impôt** pour les patrons (« combien je paierai si… »).
20. **Exonération temporaire** d'une entreprise (création, sinistre) avec date de fin.

## Entreprises
21. ★ **Factures officielles** émises par les entreprises, visibles par le M.C.C.A (alimente l'analyseur).
22. **Registre du personnel** : contrats, salaires déclarés, entrées / sorties.
23. **Demande de licence** en ligne (débit de boissons, armes, jeux) avec instruction par le M.C.C.A.
24. **Note de conformité** publique (A à E) affichée sur la fiche entreprise.
25. **Appels d'offres** du gouvernement auxquels les entreprises répondent.
26. **Prêts d'État** avec remboursement et intérêts (articles 152-153 déjà dans les textes).
27. **Dépôt des comptes** mensuel avec rappel.
28. **Messagerie entreprise ↔ M.C.C.A** avec pièces jointes (liens, photos).

## Citoyens
29. **Demande de documents** (extrait de casier, attestation fiscale) délivrés en PDF.
30. **Signalement anonyme** d'une fraude (boîte aux lettres du M.C.C.A).
31. **Prise de rendez-vous** au guichet du gouvernement.
32. **Journal officiel** : lois, décrets et nominations publiés, avec abonnement SMS.
33. **Pétitions** citoyennes adressées au gouverneur.
34. **Élections / votes** internes (référendum, élection du gouverneur) avec résultats.

## Justice
35. ★ **Audiences programmées** : calendrier du tribunal, convocations SMS aux parties.
36. **Mandat de perquisition** (lieu) en plus des mandats financiers.
37. **Casier fiscal** : condamnations fiscales visibles dans la fiche personne.
38. **Recours** d'une entreprise contre une amende, tranché par un juge.

## Gouvernement
39. ★ **Budget de l'État** complet : recettes (impôts, amendes) / dépenses (subventions, salaires, parc).
40. **Tableau de bord du gouverneur** avec indicateurs (recettes de la semaine, entreprises à risque).
41. **Décrets** rédigés, signés et publiés depuis Orion.
42. **Nominations** (chef de pôle, juges) qui changent les grades ESX automatiquement.

## PC et tablette
43. **Fond d'écran personnalisé** (image par lien) et thème clair.
44. **Explorateur de documents** : tous les PDF générés, classés par entreprise.
45. **Mode présentation** : projeter une fenêtre du PC sur l'écran visiteur en un clic.
46. **Widgets du bureau** (agenda du jour, tâches, alertes de l'analyseur).
47. **Tablette embarquée** dans le véhicule de service (sans objet en inventaire).

## Technique
48. ⚙ **Sauvegarde automatique** de la base Orion sur le VPS (quotidienne, 14 jours).
49. ⚙ **Page d'état** du lien FiveM ↔ VPS (dernière synchro, file d'actions, erreurs) pour l'admin.
50. ⚙ **Journal d'erreurs** remonté dans Orion (plus besoin de la console pour savoir ce qui casse).
