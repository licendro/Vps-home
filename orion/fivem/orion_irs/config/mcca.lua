-- ===========================================================================
--  ORION — Configuration du domaine « M.C.C.A » (outils du pôle finance)
--  Données uniquement (envoyées aussi au site web). Valeurs par défaut identiques
--  dans orion/core/modules/mcca/defaults.js : une clé absente ici garde sa valeur par défaut.
-- ===========================================================================
Config = Config or {}
if not Guard.ok then return end

Config.Mcca = {
    -- En-tête des documents officiels (gouvernement, service, ville, devise).
    header = { gov = 'GOUVERNEMENT DE SAN ANDREAS', service = 'Pôle Finance · M.C.C.A.', city = 'Los Santos', motto = 'Department of the Treasury' },

    -- Cycle de rédaction : true = un 2ᵉ agent relit et approuve avant signature.
    requireReview = true,

    -- Statuts juridiques et seuils de CA hebdomadaire (art. 131-133).
    statuts = { 'Auto-entrepreneur', 'Micro-entreprise', 'Entreprise', 'Association' },
    statusLimits = { auto = 10000, micro = 45000 },

    -- Contrôles financiers : types, résultats, points de contrôle (ok / ko / na).
    ctrlTypes = { 'Contrôle comptable', 'Contrôle fiscal (impôts)', 'Contrôle des contrats de travail', 'Contrôle licence de compétition', 'Contrôle général' },
    results = { 'Conforme', 'Avertissement', 'Non conforme' },
    checks = {
        { id = 'compta', label = 'Comptabilité transmise et complète' },
        { id = 'recettes', label = 'Recettes cohérentes avec l\'activité' },
        { id = 'charges', label = 'Charges justifiées' },
        { id = 'impots', label = 'Impôts de la période réglés' },
        { id = 'statut', label = 'Statut juridique conforme au CA (art. 131-133)' },
        { id = 'contrats', label = 'Contrats de travail signés et archivés (art. 313)' },
        { id = 'avocat', label = 'Avocat ou cabinet désigné (art. 216)' },
        { id = 'licence', label = 'Licence de compétition valide si compétitions (art. 435)' },
        { id = 'jeux', label = 'Loteries / jeux d\'argent déclarés (art. 434)' },
    },

    -- Manquements au Code du travail et des entreprises : article, libellé, sanction, amende indicative.
    manquements = {
        { article = '313.4', label = 'Contrats faux, hors délai (72 h) ou non archivés', sanction = 'Avertissement + 35 000 $', amount = 35000 },
        { article = '223', label = 'Revente du fonds de commerce avant 3 semaines', sanction = '80 000 $', amount = 80000 },
        { article = '113', label = 'Entreprise non déclarée sous 48 h après reprise', sanction = '', amount = 0 },
        { article = '216', label = 'Aucun avocat / cabinet désigné', sanction = '', amount = 0 },
        { article = '434', label = 'Loterie / jeu d\'argent non déclaré au M.C.C.A.', sanction = '', amount = 0 },
        { article = '435', label = 'Compétition organisée sans licence', sanction = '', amount = 0 },
    },

    -- Infractions à transmettre au LSPD / DOJ : libellé, classe, amende min / max, peine complémentaire.
    offences = {
        {
            label = 'Refus de transmission de comptabilité / liste employés au Bureau du Gouverneur',
            class = 'Délit majeur',
            min = 1300,
            max = 5200,
            extra = 'Excuses sur réseaux sociaux',
        },
        { label = 'Employé non contractualisé', class = 'Mineure', min = 625, max = 2500, extra = 'Excuses sur réseaux sociaux' },
        { label = 'Licenciement abusif', class = 'Délit majeur', min = 1375, max = 5500, extra = '50 % de l\'amende à la victime si présente' },
        { label = 'Entrave au bon fonctionnement d\'une entreprise', class = 'Délit', min = 550, max = 2200, extra = '90 min tenue de la honte' },
        { label = 'Arnaque d\'une valeur de moins de 5 000 $', class = 'Délit', min = 500, max = 2000, extra = 'Rembourse la victime' },
        { label = 'Arnaque d\'une valeur de plus de 5 000 $', class = 'Délit majeur', min = 1000, max = 4000, extra = 'Rembourse la victime, 2 TIG' },
        { label = 'Blanchiment d\'argent (moins de 20 000 $)', class = 'Crime', min = 1750, max = 7000, extra = 'Saisie de la totalité de l\'argent blanchi' },
        {
            label = 'Blanchiment d\'argent (20 000 à 40 000 $)',
            class = 'Crime majeur',
            min = 2500,
            max = 10000,
            extra = 'Saisie de la totalité de l\'argent blanchi',
        },
        { label = 'Blanchiment d\'argent (plus de 40 000 $)', class = 'Crime majeur', min = 3750, max = 15000, extra = 'Saisie de la totalité de l\'argent blanchi' },
        { label = 'Émission de faux chèques / utilisation de fausse carte', class = 'Délit', min = 200, max = 800, extra = '' },
        { label = 'Possession de plus de 10 000 $ en liquide', class = 'Délit', min = 1250, max = 5000, extra = 'Saisie du surplus' },
        { label = 'Corruption', class = 'Crime', min = 1200, max = 4800, extra = 'Interrogatoire obligatoire' },
        { label = 'Tentative de corruption', class = 'Crime', min = 1000, max = 4000, extra = 'Interrogatoire obligatoire' },
        { label = 'Destruction / dissimulation de preuve', class = 'Crime', min = 1050, max = 4200, extra = 'Bracelet électronique' },
        { label = 'Entrave ou obstruction à la justice', class = 'Crime', min = 1100, max = 4400, extra = 'Bracelet électronique' },
        { label = 'Usurpation d\'identité / de fonction', class = 'Crime', min = 800, max = 3200, extra = '3 TIG' },
    },

    -- Redressement : % de l'impôt éludé (récidive = taux doublé ; obstruction = + 100 % de l'impôt éludé).
    fraud = {
        { label = 'Erreur', rate = 10, description = 'Erreur de bonne foi, corrigée dès la demande' },
        { label = 'Abus', rate = 75, description = 'Dépense non déductible déclarée comme déductible' },
        { label = 'Fraude', rate = 150, description = 'Dissimulation volontaire : faux justificatif, employé fictif, fausse déclaration' },
        { label = 'Fraude grave', rate = 300, description = 'Fraude organisée ou répétée, prête-nom, retour d\'argent aux dirigeants' },
    },

    -- Contrôle d'hygiène et de sécurité (DÉCRET-2026-0003).
    hygiene = {
        decree = 'DÉCRET-2026-0003',
        conflict = 'J\'atteste n\'avoir, ni moi ni un proche, aucun intérêt personnel dans cet établissement.',
        activities = { 'Restaurant ou cuisine (art. 3)', 'Garage ou atelier (art. 4)', 'Hôtel ou espace privatif (art. 5)', 'Bar ou piscine (art. 6)', 'Hôpital, SAMS (art. 7)', 'Locaux du LSPD (art. 8)', 'Entreprise immobilière (art. 9)', 'Bureaux et espaces de travail (art. 10)' },
        suites = { 'Aucun manquement', 'Avertissement', 'Demande de correction immédiate', 'Mise en demeure, correction sous sept jours', 'Mesure d\'urgence : retrait, mise hors service ou fermeture provisoire' },
        noticeSuite = 4,
        sanctions = {
            { label = 'Absence de consigne ou de protection', amount = 1000 },
            { label = 'Matériel dangereux maintenu en service', amount = 2000 },
            { label = 'Manquement à l\'hygiène sans danger immédiat', amount = 1000 },
            { label = 'Entrave à un contrôle', amount = 2000 },
            { label = 'Espace contaminé ou danger sanitaire immédiat', amount = 2500 },
            { label = 'Manquement grave à la sécurité d\'un garage', amount = 2500 },
            { label = 'Danger ou blessure par négligence de l\'employeur', amount = 3500 },
            { label = 'Mise en demeure non respectée', amount = 3000 },
        },
    },

    -- Délais (jours) et amende proposée automatiquement quand une mise en demeure n'est pas respectée.
    failedNoticeFine = 3000,
    noticeDays = 7,
    fineDays = 3,

    -- Licences de compétition (art. 435) : durée, suspension max, délai avant nouvelle demande, fiche hors délai (heures), alerte (jours).
    licence = { days = 21, suspendMax = 10, reapplyDays = 14, sheetHours = 24, warnDays = 3 },

    -- Budget du gouvernement : durée d'une période et lignes proposées à la création.
    budget = {
        days = 14,
        lines = {
            { label = 'Salaire du gouvernement', kind = 'Dépense' },
            { label = 'Subvention LSPD', kind = 'Dépense' },
            { label = 'Subvention DOJ', kind = 'Dépense' },
            { label = 'Subvention des entreprises', kind = 'Dépense' },
            { label = 'Frais repas', kind = 'Dépense' },
            { label = 'Frais véhicules', kind = 'Dépense' },
            { label = 'Frais d\'équipement', kind = 'Dépense' },
            { label = 'Loyer du gouvernement', kind = 'Dépense' },
            { label = 'Impôts encaissés', kind = 'Recette' },
        },
        misc = { 'Taxe Véhicule', 'Taxe Immobilière', 'Taxe vestimentaire', 'Taxe sur le carburant' },
    },

    -- Référence légale (agents + page publique « Lois » ; recherche plein texte).
    legal = {
        { article = '45', text = 'Le Gouvernement peut imposer la gestion et l\'accès aux données comptables de l\'entreprise.' },
        { article = '113', text = 'Toute entreprise se déclare au Gouvernement dans les 48 h après sa reprise.' },
        { article = '131', text = 'Auto-entrepreneur : personne seule, CA hebdomadaire inférieur à 10 000 $.' },
        {
            article = '132',
            text = 'Micro-entreprise : CA hebdomadaire inférieur ou égal à 45 000 $. Pas de retour en micro une fois passée Entreprise (132.1).',
        },
        { article = '133', text = 'Entreprise : au moins 2 salariés et/ou CA hebdomadaire supérieur à 45 000 $.' },
        { article = '151', text = 'Subvention d\'État : sans remboursement, sur nécessité économique ou mission d\'intérêt public.' },
        { article = '152-153', text = 'Prêt d\'État : remboursé avec intérêts, encadré par un contrat négocié.' },
        { article = '214', text = 'Départ du patronat en cours de semaine fiscale : le Gouvernement peut contacter les salariés.' },
        { article = '215', text = 'PDG recherché ou ayant commis un crime : saisie possible de la société (Procureur général).' },
        { article = '216', text = 'Toute entreprise privée doit être représentée par un avocat ou un cabinet.' },
        { article = '222-223', text = 'Vente du fonds : documents d\'activité obligatoires ; conservation 3 semaines minimum, sinon 80 000 $.' },
        { article = '313.1', text = 'Contrat remis au salarié sous 72 h et signé par les deux parties.' },
        { article = '313.4', text = 'Contrat faux, hors délai ou non archivé : avertissement + 35 000 $ d\'amende.' },
        { article = '411', text = 'Association à but non lucratif : aucune taxe prélevée.' },
        {
            article = '431-433',
            text = 'Loterie = tirage payant avec gain ; jeu d\'argent = jeu de hasard avec gains/pertes ; compétition = organisation divertissante payante avec récompense.',
        },
        { article = '434', text = 'Toute loterie ou jeu d\'argent est déclaré au Bureau du M.C.C.A.' },
        { article = '435', text = 'Toute compétition nécessite une licence délivrée par le M.C.C.A.' },
        { article = 'C.P.P. 105', text = 'Récidive dans les 14 jours : amende au maximum.' },
        {
            article = 'C.P.P. 106-107',
            text = 'Circonstances aggravantes : moitié haute de la fourchette ; atténuantes (aveu, coopération, casier vierge) : moitié basse.',
        },
    },

    -- Modèles de documents (app « Rédaction »). Variables : {{entreprise}}, {{dirigeant}}, {{statut}}, {{adresse}}, {{avocat}},
--  {{semaine}}, {{ca}}, {{charges}}, {{benefice}}, {{impot}}, {{statut_impot}}, {{agent}}, {{grade}}, {{date}}, {{heure}}, {{numero}},
--  {{motif}}, {{montant}}, {{echeance}}, {{reference}}, {{licence}}, {{enquete}}, {{dossier}}, {{personne}}, {{periode}},
--  {{article:313.4}} (texte d'un article de Config.Mcca.legal).
--  category : controle | pv | enquete | interne | avis | decision | courrier ; public = transmissible à une entreprise / projetable ;
--  docKind = type de document reçu dans l'Espace entreprise ; prefix = préfixe de numérotation.
--  HTML autorisé : p, br, b, i, u, h1-h4, ul, ol, li, table, tr, th, td, blockquote, hr (le reste est supprimé).
--  Les responsables peuvent aussi modifier les modèles en jeu (sans toucher à ce fichier).
    templates = {
        ctrl_compta = {
            label = 'Rapport de contrôle comptable',
            category = 'controle',
            prefix = 'RAP',
            public = true,
            docKind = 'notice',
            title = 'Rapport de contrôle comptable — {{entreprise}}',
            body = [=[
<h2>Rapport de contrôle comptable</h2>
<p>Contrôle mené le {{date}} par {{agent}} ({{grade}}), Pôle Finance du M.C.C.A, au sein de l'entreprise <b>{{entreprise}}</b>.</p>
<h3>1. Identification</h3><table><tbody><tr><th>Entreprise</th><td>{{entreprise}}</td><th>Dirigeant</th><td>{{dirigeant}}</td></tr>
<tr><th>Statut</th><td>{{statut}}</td><th>Avocat</th><td>{{avocat}}</td></tr></tbody></table>
<h3>Chiffres déclarés — semaine du {{semaine}}</h3>
<table><tbody><tr><th>Chiffre d'affaires</th><td>{{ca}}</td><th>Charges</th><td>{{charges}}</td></tr>
<tr><th>Bénéfice imposable</th><td>{{benefice}}</td><th>Impôt</th><td>{{impot}} ({{statut_impot}})</td></tr></tbody></table>
<h3>2. Objet du contrôle</h3><p>[Objet, période contrôlée, documents demandés]</p>
<h3>Pièces examinées</h3><p>Livre de comptes, justificatifs de charges, relevés de la société.</p>
<h3>3. Constats</h3><ul><li>[Constat 1]</li><li>[Constat 2]</li></ul>
<h3>4. Conclusion</h3><p>Résultat : <b>{{resultat}}</b>. [Suites proposées : avertissement, mise en demeure, amende, transmission LSPD / DOJ]</p>]=],
        },
        ctrl_fiscal = {
            label = 'Rapport de contrôle fiscal',
            category = 'controle',
            prefix = 'RAP',
            public = true,
            docKind = 'notice',
            title = 'Rapport de contrôle fiscal — {{entreprise}}',
            body = [=[
<h2>Rapport de contrôle fiscal</h2>
<p>Contrôle mené le {{date}} par {{agent}} ({{grade}}), Pôle Finance du M.C.C.A, au sein de l'entreprise <b>{{entreprise}}</b>.</p>
<h3>1. Identification</h3><table><tbody><tr><th>Entreprise</th><td>{{entreprise}}</td><th>Dirigeant</th><td>{{dirigeant}}</td></tr>
<tr><th>Statut</th><td>{{statut}}</td><th>Avocat</th><td>{{avocat}}</td></tr></tbody></table>
<h3>Chiffres déclarés — semaine du {{semaine}}</h3>
<table><tbody><tr><th>Chiffre d'affaires</th><td>{{ca}}</td><th>Charges</th><td>{{charges}}</td></tr>
<tr><th>Bénéfice imposable</th><td>{{benefice}}</td><th>Impôt</th><td>{{impot}} ({{statut_impot}})</td></tr></tbody></table>
<h3>2. Objet du contrôle</h3><p>[Objet, période contrôlée, documents demandés]</p>
<h3>Rapprochement</h3><p>Comparaison des déclarations hebdomadaires avec l'activité constatée.</p>
<h3>3. Constats</h3><ul><li>[Constat 1]</li><li>[Constat 2]</li></ul>
<h3>4. Conclusion</h3><p>Résultat : <b>{{resultat}}</b>. [Suites proposées : avertissement, mise en demeure, amende, transmission LSPD / DOJ]</p>]=],
        },
        ctrl_contrats = {
            label = 'Rapport de contrôle des contrats de travail',
            category = 'controle',
            prefix = 'RAP',
            public = true,
            docKind = 'notice',
            title = 'Contrôle des contrats de travail — {{entreprise}}',
            body = [=[
<h2>Rapport de contrôle des contrats de travail</h2>
<p>Contrôle mené le {{date}} par {{agent}} ({{grade}}), Pôle Finance du M.C.C.A, au sein de l'entreprise <b>{{entreprise}}</b>.</p>
<h3>1. Identification</h3><table><tbody><tr><th>Entreprise</th><td>{{entreprise}}</td><th>Dirigeant</th><td>{{dirigeant}}</td></tr>
<tr><th>Statut</th><td>{{statut}}</td><th>Avocat</th><td>{{avocat}}</td></tr></tbody></table>
<h3>Chiffres déclarés — semaine du {{semaine}}</h3>
<table><tbody><tr><th>Chiffre d'affaires</th><td>{{ca}}</td><th>Charges</th><td>{{charges}}</td></tr>
<tr><th>Bénéfice imposable</th><td>{{benefice}}</td><th>Impôt</th><td>{{impot}} ({{statut_impot}})</td></tr></tbody></table>
<h3>2. Objet du contrôle</h3><p>[Objet, période contrôlée, documents demandés]</p>
<blockquote>{{article:313.1}}</blockquote><blockquote>{{article:313.4}}</blockquote>
<h3>3. Constats</h3><ul><li>[Constat 1]</li><li>[Constat 2]</li></ul>
<h3>4. Conclusion</h3><p>Résultat : <b>{{resultat}}</b>. [Suites proposées : avertissement, mise en demeure, amende, transmission LSPD / DOJ]</p>]=],
        },
        ctrl_hygiene = {
            label = 'Rapport de contrôle d\'hygiène et de sécurité',
            category = 'controle',
            prefix = 'RAP',
            public = true,
            docKind = 'notice',
            title = 'Contrôle d\'hygiène et de sécurité — {{entreprise}}',
            body = [=[
<h2>Rapport de contrôle d'hygiène et de sécurité</h2><p>En application du DÉCRET-2026-0003, contrôle réalisé le {{date}} par {{agent}} ({{grade}}).</p>
<h3>Établissement</h3><table><tbody><tr><th>Entreprise</th><td>{{entreprise}}</td><th>Dirigeant</th><td>{{dirigeant}}</td></tr>
<tr><th>Statut</th><td>{{statut}}</td><th>Avocat</th><td>{{avocat}}</td></tr></tbody></table><h3>Constats</h3><p>{{constats}}</p><h3>Suite donnée</h3><p>Résultat : <b>{{resultat}}</b>. [Correction demandée, délai, mesures d'urgence]</p>]=],
        },
        pv = {
            label = 'Procès-verbal',
            category = 'pv',
            prefix = 'PVD',
            public = true,
            docKind = 'notice',
            title = 'Procès-verbal — {{entreprise}}',
            body = [=[
<h2 style="text-align:center">Procès-verbal</h2><p>L'an deux mille vingt-six, le {{date}} à {{heure}}, nous, {{agent}}, {{grade}} au Pôle Finance du M.C.C.A, agissant dans le cadre de nos fonctions,</p>
<p>avons constaté ce qui suit au sein de l'entreprise <b>{{entreprise}}</b> (dirigeant : {{dirigeant}}) :</p><ul><li>[Fait constaté]</li></ul>
<p>Référence : {{reference}}. Les faits sont susceptibles de constituer un manquement / une infraction au titre de : [articles].</p>
<p>Dont acte, clos et signé le {{date}}.</p>]=],
        },
        enquete = {
            label = 'Rapport d\'enquête',
            category = 'enquete',
            prefix = 'RAP',
            public = false,
            docKind = 'other',
            title = 'Rapport d\'enquête — {{enquete}}',
            body = [=[
<h2>Rapport d'enquête</h2><p><b>Dossier :</b> {{enquete}}<br><b>Cible :</b> {{entreprise}}{{personne}}<br><b>Rédacteur :</b> {{agent}}, {{grade}}</p>
<h3>1. Origine de l'enquête</h3><p>[Signalement, anomalie de l'analyseur, contrôle...]</p>
<h3>2. Chronologie des faits</h3><ul><li>[Date — fait]</li></ul>
<h3>3. Éléments recueillis</h3><p>[Pièces, déclarations, mouvements bancaires consultés sous mandat]</p>
<h3>4. Analyse</h3><p>[Qualification des faits]</p><h3>5. Conclusions et suites proposées</h3><p>[Transmission au DOJ / redressement / classement]</p>]=],
        },
        audit = {
            label = 'Rapport d\'audit financier',
            category = 'interne',
            prefix = 'AUD',
            public = false,
            docKind = 'other',
            title = 'Audit financier — {{entreprise}}',
            body = [=[
<h2>Rapport d'audit financier</h2><p>Entreprise : <b>{{entreprise}}</b> — période analysée jusqu'à la semaine du {{semaine}}.</p><table><tbody><tr><th>Entreprise</th><td>{{entreprise}}</td><th>Dirigeant</th><td>{{dirigeant}}</td></tr>
<tr><th>Statut</th><td>{{statut}}</td><th>Avocat</th><td>{{avocat}}</td></tr></tbody></table><h3>Chiffres déclarés — semaine du {{semaine}}</h3>
<table><tbody><tr><th>Chiffre d'affaires</th><td>{{ca}}</td><th>Charges</th><td>{{charges}}</td></tr>
<tr><th>Bénéfice imposable</th><td>{{benefice}}</td><th>Impôt</th><td>{{impot}} ({{statut_impot}})</td></tr></tbody></table>
<h3>Indicateurs</h3><table><tbody><tr><th>Indicateur</th><th>Valeur</th><th>Commentaire</th></tr><tr><td>Marge (bénéfice ÷ CA)</td><td>[ ]</td><td>[ ]</td></tr>
<tr><td>Charges ÷ CA</td><td>[ ]</td><td>[ ]</td></tr><tr><td>Taux effectif d'imposition</td><td>[ ]</td><td>[ ]</td></tr></tbody></table>
<h3>Anomalies relevées</h3><ul><li>[Anomalie]</li></ul><h3>Recommandations</h3><p>[ ]</p>]=],
        },
        synthese = {
            label = 'Note de synthèse',
            category = 'interne',
            prefix = 'NOT',
            public = false,
            docKind = 'other',
            title = 'Note de synthèse — [objet]',
            body = [=[
<h2>Note de synthèse</h2><p><b>À l'attention de :</b> [destinataire]<br><b>Objet :</b> [objet]<br><b>Rédacteur :</b> {{agent}}, {{grade}} — {{date}}</p>
<h3>Contexte</h3><p>[ ]</p><h3>Points clés</h3><ul><li>[ ]</li></ul><h3>Proposition</h3><p>[ ]</p>]=],
        },
        reunion = {
            label = 'Compte rendu de réunion',
            category = 'interne',
            prefix = 'CR',
            public = false,
            docKind = 'other',
            title = 'Compte rendu de réunion du {{date}}',
            body = [=[
<h2>Compte rendu de réunion</h2><p><b>Date :</b> {{date}} à {{heure}}<br><b>Présents :</b> [ ]<br><b>Rédacteur :</b> {{agent}}</p>
<h3>Ordre du jour</h3><ol><li>[ ]</li></ol><h3>Décisions</h3><ul><li>[ ]</li></ul><h3>Actions</h3><table><tbody><tr><th>Action</th><th>Responsable</th><th>Échéance</th></tr><tr><td>[ ]</td><td>[ ]</td><td>[ ]</td></tr></tbody></table>]=],
        },
        avis_dossier = {
            label = 'Avis sur dossier citoyen',
            category = 'avis',
            prefix = 'AV',
            public = true,
            docKind = 'decision',
            title = 'Avis — {{dossier}}',
            body = [=[
<h2>Avis du Pôle Finance</h2><p><b>Dossier :</b> {{dossier}}<br><b>Demandeur :</b> {{personne}}</p>
<h3>Examen</h3><p>[Pièces examinées, conformité]</p><h3>Avis</h3><p><b>[Favorable / Défavorable / Réservé]</b> — [motivation]</p>]=],
        },
        subvention = {
            label = 'Décision de subvention',
            category = 'decision',
            prefix = 'DEC',
            public = true,
            docKind = 'decision',
            title = 'Décision de subvention — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>Après instruction de votre demande ({{reference}}), le Pôle Finance du M.C.C.A a rendu la décision suivante :</p>
<p><b>[Accord / Refus]</b> d'une subvention d'un montant de <b>{{montant}}</b> [versée en une fois / par semaine sur N semaines].</p>
<p>Motivation : {{motif}}</p><blockquote>{{article:151}}</blockquote><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        mise_en_demeure = {
            label = 'Mise en demeure',
            category = 'courrier',
            prefix = 'CRR',
            public = true,
            docKind = 'formal_notice',
            title = 'Mise en demeure — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>À la suite du contrôle mené par le Pôle Finance du M.C.C.A ({{reference}}), les manquements suivants ont été constatés : <b>{{motif}}</b>.</p>
<p>Vous êtes mis en demeure d'y remédier au plus tard le <b>{{echeance}}</b>. À défaut, une amende sera prononcée et le dossier pourra être transmis au DOJ.</p><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        avertissement = {
            label = 'Avertissement',
            category = 'courrier',
            prefix = 'CRR',
            public = true,
            docKind = 'notice',
            title = 'Avertissement — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>Lors de notre contrôle ({{reference}}), nous avons relevé : <b>{{motif}}</b>.</p><p>Le présent avertissement est inscrit à votre dossier. Toute récidive entraînera une sanction financière.</p><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        amende = {
            label = 'Notification d\'amende',
            category = 'courrier',
            prefix = 'CRR',
            public = true,
            docKind = 'notice',
            title = 'Notification d\'amende — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>Une amende de <b>{{montant}}</b> ({{reference}}) vous est notifiée pour le motif suivant : <b>{{motif}}</b>.</p>
<p>Elle est à régler avant le <b>{{echeance}}</b> depuis l'Espace entreprise (rubrique Conformité). Le montant est prélevé sur le compte de la société.</p><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        rappel_impot = {
            label = 'Rappel d\'impôt',
            category = 'courrier',
            prefix = 'CRR',
            public = true,
            docKind = 'reminder',
            title = 'Rappel d\'impôt — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>Sauf erreur de notre part, l'impôt de la semaine du <b>{{semaine}}</b> reste dû ({{impot}}, {{statut_impot}}).</p>
<p>Nous vous invitons à le régler sans délai depuis l'Espace entreprise. Une majoration de retard s'applique chaque jour.</p><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        suspension_licence = {
            label = 'Suspension de licence',
            category = 'courrier',
            prefix = 'CRR',
            public = true,
            docKind = 'decision',
            title = 'Suspension de licence — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>Votre licence de compétition <b>{{licence}}</b> est suspendue jusqu'au <b>{{echeance}}</b> pour le motif suivant : {{motif}}.</p>
<p>Aucune compétition ne peut être organisée pendant la suspension.</p><blockquote>{{article:435}}</blockquote><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        retrait_licence = {
            label = 'Retrait de licence',
            category = 'courrier',
            prefix = 'CRR',
            public = true,
            docKind = 'decision',
            title = 'Retrait de licence — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>Votre licence de compétition <b>{{licence}}</b> vous est retirée pour le motif suivant : {{motif}}.</p>
<p>Une nouvelle demande ne pourra être déposée qu'à compter du <b>{{date_reprise}}</b>.</p><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        libre = {
            label = 'Courrier libre',
            category = 'courrier',
            prefix = 'CRR',
            public = true,
            docKind = 'letter',
            title = 'Courrier — {{entreprise}}',
            body = [=[
<p>Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,</p><p>[Votre texte]</p><p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>]=],
        },
        hebdo = {
            label = 'Rapport hebdomadaire du pôle finance',
            category = 'interne',
            prefix = 'HEB',
            public = false,
            docKind = 'other',
            title = 'Rapport hebdomadaire — semaine du {{semaine}}',
            body = [=[
<h2>Rapport hebdomadaire du Pôle Finance</h2><p>Période : {{periode}} — rédigé par {{agent}}, {{grade}}.</p>
<h3>Activité</h3><table><tbody><tr><th>Contrôles</th><th>Mises en demeure</th><th>Amendes validées</th><th>Amendes encaissées</th></tr><tr><td>[ ]</td><td>[ ]</td><td>[ ]</td><td>[ ]</td></tr></tbody></table>
<h3>Faits marquants</h3><ul><li>[ ]</li></ul><h3>Points d'attention</h3><ul><li>[ ]</li></ul><h3>Objectifs de la semaine suivante</h3><ul><li>[ ]</li></ul>]=],
        },
    },
}
