# Comptes automatiques, Rôles & Services

## 1. Comptes citoyens (1 compte par personnage, 100 % automatique)

- **Plus aucun code à recopier** : lorsqu'un joueur ouvre pour la première fois son espace (tablette, app `lb-tablet` ou commande `/monespace`), `orion_irs` :
  1. Crée automatiquement le compte lié à son `identifier` ESX en base (en local ou synchronisé vers le VPS si actif).
  2. Déclenche une **animation d'auto-authentification dans la NUI** : écran « *SECURE GOV-NET // ENCRYPTED* » qui **remplit automatiquement** l'identifiant et le jeton caractère par caractère (~1,2 s) avant d'ouvrir directement la session.

## 2. Matrice des rôles

| Rôle | Attribution | Accès PC (Orion OS) | Accès Tablette (Orion Tablet) | Accès Web (si actif) |
|---|---|---|---|---|
| **Citoyen** | Automatique (tous) | ❌ (peut voir le 2ᵉ écran si partagé) | ✅ Mon espace citoyen | ✅ Mon espace citoyen |
| **Patron / co-patron** | `bossGrades` | ❌ (peut voir le 2ᵉ écran si partagé) | ✅ Espace entreprise | ✅ Espace entreprise |
| **Autre service gouvernemental** | Job `gouvernement` (hors M.C.C.A) | ❌ **(aucun accès au PC)** | ✅ Dossiers simples de son service | ✅ Dossiers simples |
| **Agent M.C.C.A** | Job `gouvernement` + grade M.C.C.A | ✅ **Orion OS complet + Analyseur + 2ᵉ écran** | ✅ Version limitée | ✅ **Accès complet** (hors séquestre) |
| **Gouverneur / Vice-gouverneur** | Grades direction | ✅ **Orion OS + Validations** | ✅ Résumé + validations | ✅ **Complet + Validations** |
| **Juge DOJ** | Job `doj` | ❌ | ✅ Mandats & autorisations d'accès bancaire | ✅ Mandats |

## 3. Circuit des subventions (Règle validée)

1. L'entreprise dépose une demande de subvention (montant, motif, durée, justificatifs).
2. Le **M.C.C.A gère l'intégralité du dossier** : instruction, vérification, ajustement éventuel du montant, avis.
3. Une fois validé par le M.C.C.A, le dossier passe au statut **« En attente de validation financière »**.
4. Le **Gouvernement / Gouverneur valide uniquement la transaction** (un clic : Approuver / Refuser le paiement).
5. Dès validation, FiveM verse automatiquement la somme (ou planifie les versements hebdomadaires via `Subsidy`).
