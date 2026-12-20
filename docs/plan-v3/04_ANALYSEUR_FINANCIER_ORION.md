# Analyseur de chiffres haute performance (`Financial Analyzer`)

> **Accès strict** : Disponible **uniquement sur le PC Orion OS** (en jeu) et sur le **site web M.C.C.A** (hors ligne ou en ligne). Totalement bloqué sur **Orion Tablet**.

---

## 1. Module A : Analyse automatique des déclarations fiscales (toutes les entreprises)

Tourne automatiquement à chaque nouvelle déclaration ou en analyse à la demande sur **4, 12 et 26 semaines** :

| Type d'anomalie détectée | Règle / Algorithme | Niveau d'alerte |
|---|---|---|
| **Déclaration « bizarre » / saut brutal** | Variation du CA, des charges ou du bénéfice > `X` % par rapport à la moyenne mobile des 4 dernières semaines (ou > 2 écarts-types). | 🟠 Élevé |
| **Incohérence interne** | `CA - Charges != Bénéfice`, charges non déductibles > plafond légal, ou bénéfice déclaré négatif répété avec trésorerie croissante. | 🔴 Critique |
| **Marge hors secteur** | Marge (`bénéfice ÷ CA`) très éloignée de la médiane/quartiles des autres entreprises du même secteur. | 🟡 Moyen |
| **Charges gonflées** | Ratio `Charges ÷ CA` supérieur à un seuil configurable plusieurs semaines consécutives. | 🟠 Élevé |
| **CA sans masse salariale** | Forte hausse du CA sans variation du nombre d'employés (instantané FiveM) ni nouvelle licence. | 🟠 Élevé |
| **Dons circulaires / répétés** | Dons répétitifs importants vers la même association ou juste en dessous d'un seuil de contrôle. | 🟡 Moyen |
| **Chiffres ronds suspects** | Déclarations successives avec des montants systématiquement ronds (ex. `50 000`, `100 000`). | 🟡 Moyen |

- **Score de risque fiscal (0 à 100)** calculé pour chaque entreprise avec le détail lisible des facteurs déclenchants.
- **Classement des déclarations à vérifier** en priorité pour la semaine en cours.

---

## 2. Module B : Détection de mouvements bancaires suspects *(uniquement sous enquête avec autorisation)*

Pour respecter le RP judiciaire et la confidentialité, **l'accès aux flux financiers détaillés est verrouillé** :
- **Condition obligatoire** : l'agent doit rattacher l'analyse à un **dossier d'enquête ouvert (`INVESTIGATION_ID`)** disposant d'une **autorisation valide** (mandat DOJ / ordonnance approuvée). Sans mandat actif, les transactions détaillées restent masquées.
- **Traçabilité totale** : chaque ouverture, recherche ou export est horodaté et enregistré dans `orion_audit_log`.

### Détections automatiques sur les transactions autorisées
1. **Fractionnement (Structuring / Smurfing)** : plusieurs virements rapprochés dans le temps juste sous le seuil de signalement.
2. **Allers-retours rapides (Layering / Wash Trading)** : fonds envoyés vers un compte/tiers puis revenus presque intégralement sous 24–72 h.
3. **Pics de retraits / dépôts d'espèces** : forte discordance entre le volume d'espèces et le CA déclaré sur la même semaine.
4. **Transactions nocturnes ou hors horaires** répétitives d'un montant élevé.
5. **Liens croisés (Graphe relationnel)** : mise en évidence visuelle des transferts répétés entre un dirigeant, ses employés, des associations et d'autres sociétés.
6. **Écart réel vs déclaré** : comparaison directe entre le **total des entrées bancaires réelles** et le **CA déclaré** sur la semaine (`Delta €` et `%`).

### Livrables depuis l'analyseur
- Graphiques de chronologie des flux et **courbes comparatives (Déclaré vs Réel)**.
- **Bouton « Joindre au dossier d'enquête »** (fige un instantané des preuves chiffrées).
- **Bouton « Générer un rapport d'audit PDF »** pré-rempli dans le module Rédaction PDF (ou export CSV).
