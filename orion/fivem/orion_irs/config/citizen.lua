-- ===========================================================================
--  ORION — Domaine « citoyen » : Mon espace citoyen, services simplifiés, subventions,
--  contact entreprise <-> M.C.C.A (tickets, rendez-vous), publications du gouvernement.
--  Uniquement des DONNÉES (envoyées aussi au site web).
-- ===========================================================================
Config = Config or {}

-- ---------------------------------------------------------------------------
--  Réglages généraux
--   allowedHosts        : hébergeurs autorisés pour les liens fournis (https uniquement ; un domaine autorise ses sous-domaines)
--   maxDrafts           : brouillons simultanés par citoyen ; maxOpenCases : dossiers en cours par citoyen
--   replyTemplates      : réponses types des instructeurs ({nom} et {numero} sont remplacés)
--   ticketSubjects      : sujets des messages entreprise -> M.C.C.A
--   subsidies           : bornes des demandes de subvention (montant PAR versement, nombre de versements hebdomadaires)
--   appointments        : créneaux de rendez-vous (durées en minutes)
--   publications        : types de publications du gouvernement ; smsBroadcast = envoi lb-phone possible à la publication
--   directory           : annuaire des services (en plus des libellés de Config.Services)
-- ---------------------------------------------------------------------------
Config.Citizen = {
    allowedHosts = { 'docs.google.com', 'drive.google.com', 'sheets.google.com', 'forms.gle', 'imgur.com', 'i.imgur.com', 'cdn.discordapp.com', 'media.discordapp.net', 'onedrive.live.com', '1drv.ms', 'dropbox.com' },
    maxDrafts = 10,
    maxOpenCases = 8,
    maxLinks = 6,
    replyTemplates = {
        {
            id = 'ack',
            label = 'Accusé de réception',
            text = 'Bonjour {nom},\nVotre dossier {numero} a bien été reçu et est en cours d\'instruction. Nous revenons vers vous dans les meilleurs délais.',
        },
        {
            id = 'missing',
            label = 'Pièces manquantes',
            text = 'Bonjour {nom},\nAprès examen, votre dossier {numero} est incomplet. Merci d\'ajouter les pièces listées ci-dessous depuis votre espace citoyen.',
        },
        {
            id = 'rdv',
            label = 'Convocation',
            text = 'Bonjour {nom},\nMerci de vous présenter au bureau du service avec les originaux des pièces de votre dossier {numero}.',
        },
        {
            id = 'thanks',
            label = 'Complément reçu',
            text = 'Bonjour {nom},\nNous avons bien reçu vos compléments pour le dossier {numero}. L\'instruction reprend.',
        },
    },
    ticketSubjects = {
        { id = 'tax', label = 'Question fiscale' },
        { id = 'dispute', label = 'Contestation' },
        { id = 'appointment', label = 'Demande de rendez-vous' },
        { id = 'report', label = 'Signalement' },
        { id = 'other', label = 'Autre' },
    },
    subsidies = { minAmount = 1000, maxAmount = 1000000, maxWeeks = 12, maxOpenPerJob = 2, requireLinks = 1 },
    appointments = { minDuration = 10, maxDuration = 180, maxPerBatch = 16, maxFutureBookingsPerJob = 3, minNoticeMinutes = 30, horizonDays = 60 },
    publications = {
        kinds = {
            { id = 'decree', label = 'Décret' },
            { id = 'rule', label = 'Règle en vigueur' },
            { id = 'announce', label = 'Annonce publique' },
        },
        smsBroadcast = true,
        smsFrom = 'Gouvernement',
    },
    directory = {
        { service = 'mcca', phone = '999-9999', location = 'Hôtel de ville — aile finance', hours = 'Du lundi au vendredi, 14 h – 22 h' },
    },
}

-- ---------------------------------------------------------------------------
--  Types de dossiers citoyens
--   id        : identifiant unique (ne pas changer une fois des dossiers déposés)
--   service   : service instructeur ('mcca' ou un autre service de Config.Services ; un service sans grade
--               configuré renvoie ses dossiers vers le M.C.C.A)
--   delay     : délai cible d'instruction en jours (indicateur de retard)
--   registry  : 'create' | 'takeover' | 'association' -> traitement automatique par le registre à l'acceptation
--   fields    : { key, label, type, required, options }
--               types : text, textarea, money, number, date, choice (options), job (métier existant), sector
--               (liste Config.Registry.sectors), check (case à cocher)
--   links     : liens à fournir { key, label, required } (Google Docs / Drive... selon allowedHosts)
--   checklist : pièces vérifiées par l'instructeur
-- ---------------------------------------------------------------------------
Config.CaseTypes = {
    {
        id = 'micro_create',
        label = 'Création de micro-entreprise',
        icon = 'briefcase',
        service = 'mcca',
        delay = 3,
        registry = 'create',
        description = 'Immatriculer une petite activité indépendante (régime simplifié).',
        fields = {
            { key = 'label', label = 'Nom commercial', type = 'text', required = true },
            { key = 'activity', label = 'Activité exercée', type = 'textarea', required = true },
            { key = 'sector', label = 'Secteur', type = 'sector', required = true },
            { key = 'address', label = 'Adresse d\'exploitation', type = 'text' },
            { key = 'expected_revenue', label = 'Chiffre d\'affaires hebdomadaire prévu', type = 'money' },
            { key = 'job', label = 'Métier existant en jeu (si déjà créé)', type = 'job' },
        },
        links = {
            { key = 'presentation', label = 'Présentation de l\'activité', required = true },
        },
        checklist = { 'Présentation de l\'activité', 'Adresse d\'exploitation', 'Identité du dirigeant vérifiée' },
    },
    {
        id = 'company_create',
        label = 'Création d\'entreprise',
        icon = 'building',
        service = 'mcca',
        delay = 7,
        registry = 'create',
        description = 'Immatriculer une société au registre du M.C.C.A.',
        fields = {
            { key = 'label', label = 'Raison sociale', type = 'text', required = true },
            {
                key = 'statut',
                label = 'Statut juridique',
                type = 'choice',
                options = { 'Entreprise individuelle', 'Micro-entreprise', 'EURL', 'SARL', 'SAS', 'SA' },
                required = true,
            },
            { key = 'sector', label = 'Secteur', type = 'sector', required = true },
            { key = 'activity', label = 'Objet social / activité', type = 'textarea', required = true },
            { key = 'capital', label = 'Capital social', type = 'money', required = true },
            { key = 'address', label = 'Siège social', type = 'text', required = true },
            { key = 'associates', label = 'Associés et répartition des parts', type = 'textarea' },
            { key = 'job', label = 'Métier existant en jeu (si déjà créé)', type = 'job' },
        },
        links = {
            { key = 'statuts', label = 'Statuts signés', required = true },
            { key = 'business_plan', label = 'Business plan', required = true },
            { key = 'previsionnel', label = 'Prévisionnel / livre comptable' },
        },
        checklist = { 'Statuts signés', 'Business plan', 'Capital social justifié', 'Siège social déclaré' },
    },
    {
        id = 'company_takeover',
        label = 'Reprise d\'entreprise',
        icon = 'briefcase',
        service = 'mcca',
        delay = 7,
        registry = 'takeover',
        description = 'Déclarer la reprise d\'une entreprise existante (changement de dirigeant).',
        fields = {
            { key = 'job', label = 'Entreprise reprise', type = 'job', required = true },
            { key = 'previous_owner', label = 'Cédant (ancien dirigeant)', type = 'text', required = true },
            {
                key = 'statut',
                label = 'Statut juridique après reprise',
                type = 'choice',
                options = { 'Entreprise individuelle', 'Micro-entreprise', 'EURL', 'SARL', 'SAS', 'SA' },
                required = true,
            },
            { key = 'sector', label = 'Secteur', type = 'sector' },
            { key = 'price', label = 'Prix de cession', type = 'money' },
            { key = 'takeover_date', label = 'Date de reprise souhaitée', type = 'date' },
            { key = 'reason', label = 'Projet du repreneur', type = 'textarea', required = true },
        },
        links = {
            { key = 'acte', label = 'Acte de cession', required = true },
            { key = 'accord', label = 'Accord écrit du cédant', required = true },
            { key = 'bilan', label = 'Dernier bilan / livre comptable' },
        },
        checklist = { 'Acte de cession', 'Accord du cédant', 'Situation fiscale à jour', 'Absence de séquestre en cours' },
    },
    {
        id = 'social_aid',
        label = 'Demande d\'aide sociale ou financière',
        icon = 'hand',
        service = 'secretariat',
        delay = 5,
        description = 'Solliciter une aide ponctuelle (logement, situation difficile, projet).',
        fields = {
            {
                key = 'aid_kind',
                label = 'Nature de l\'aide',
                type = 'choice',
                options = { 'Aide sociale', 'Aide au logement', 'Aide financière ponctuelle', 'Autre' },
                required = true,
            },
            { key = 'amount', label = 'Montant demandé', type = 'money', required = true },
            { key = 'situation', label = 'Situation actuelle', type = 'textarea', required = true },
            { key = 'usage', label = 'Utilisation prévue de l\'aide', type = 'textarea', required = true },
        },
        links = {
            { key = 'justificatifs', label = 'Justificatifs' },
        },
        checklist = { 'Situation justifiée', 'Montant cohérent', 'Pas d\'aide en cours' },
    },
    {
        id = 'lottery',
        label = 'Déclaration de loterie ou de jeu d\'argent',
        icon = 'star',
        service = 'mcca',
        delay = 5,
        description = 'Déclarer une loterie, une tombola ou un jeu d\'argent (art. 434).',
        fields = {
            { key = 'event_name', label = 'Nom de l\'événement', type = 'text', required = true },
            { key = 'organizer', label = 'Organisateur', type = 'text', required = true },
            { key = 'job', label = 'Entreprise organisatrice (le cas échéant)', type = 'job' },
            { key = 'event_date', label = 'Date du tirage', type = 'date', required = true },
            { key = 'location', label = 'Lieu', type = 'text' },
            { key = 'ticket_price', label = 'Prix du ticket', type = 'money' },
            { key = 'prizes', label = 'Lots et valeur estimée', type = 'textarea', required = true },
        },
        links = {
            { key = 'reglement', label = 'Règlement du jeu', required = true },
        },
        checklist = { 'Règlement du jeu', 'Valeur des lots déclarée', 'Prélèvement fiscal prévu' },
    },
    {
        id = 'competition_licence',
        label = 'Demande de licence de compétition',
        icon = 'flag',
        service = 'mcca',
        delay = 7,
        description = 'Obtenir une licence pour organiser une compétition (art. 435).',
        fields = {
            {
                key = 'discipline',
                label = 'Discipline',
                type = 'choice',
                options = { 'Course automobile', 'Combat', 'Tir sportif', 'Course à pied', 'Autre' },
                required = true,
            },
            { key = 'event_name', label = 'Nom de la compétition', type = 'text', required = true },
            { key = 'job', label = 'Entreprise organisatrice', type = 'job' },
            { key = 'start_date', label = 'Date de début', type = 'date', required = true },
            { key = 'end_date', label = 'Date de fin', type = 'date' },
            { key = 'participants', label = 'Participants attendus', type = 'number' },
            { key = 'location', label = 'Lieu', type = 'text', required = true },
            { key = 'cashprize', label = 'Dotation totale', type = 'money' },
        },
        links = {
            { key = 'reglement', label = 'Règlement de la compétition', required = true },
            { key = 'securite', label = 'Plan de sécurité' },
        },
        checklist = { 'Règlement', 'Plan de sécurité', 'Assurance', 'Feuille de compétition prévue' },
    },
    {
        id = 'association_create',
        label = 'Création d\'association',
        icon = 'users',
        service = 'mcca',
        delay = 7,
        registry = 'association',
        description = 'Déclarer une association (peut recevoir des dons déductibles).',
        fields = {
            { key = 'name', label = 'Nom de l\'association', type = 'text', required = true },
            { key = 'purpose', label = 'Objet', type = 'textarea', required = true },
            { key = 'president', label = 'Président(e)', type = 'text', required = true },
            { key = 'address', label = 'Siège', type = 'text' },
            { key = 'members', label = 'Nombre de membres', type = 'number' },
        },
        links = {
            { key = 'statuts', label = 'Statuts', required = true },
            { key = 'pv', label = 'Procès-verbal de l\'assemblée constitutive' },
        },
        checklist = { 'Statuts', 'PV d\'assemblée constitutive', 'Bureau déclaré' },
    },
    {
        id = 'fine_contest',
        label = 'Contestation d\'une amende',
        icon = 'scale',
        service = 'mcca',
        delay = 5,
        description = 'Contester une amende ou une majoration reçue.',
        fields = {
            { key = 'fine_ref', label = 'Référence de l\'amende', type = 'text', required = true },
            { key = 'amount', label = 'Montant', type = 'money' },
            { key = 'fine_date', label = 'Date de l\'amende', type = 'date' },
            { key = 'reason', label = 'Motif de la contestation', type = 'textarea', required = true },
        },
        links = {
            { key = 'preuves', label = 'Preuves' },
        },
        checklist = { 'Amende identifiée', 'Motif recevable', 'Preuves examinées' },
    },
    {
        id = 'official_document',
        label = 'Demande de document officiel',
        icon = 'doc',
        service = 'secretariat',
        delay = 3,
        description = 'Obtenir une attestation, un extrait ou un certificat.',
        fields = {
            {
                key = 'doc_kind',
                label = 'Document souhaité',
                type = 'choice',
                options = { 'Attestation de résidence', 'Extrait du registre des entreprises', 'Attestation de situation fiscale', 'Certificat de conformité', 'Autre' },
                required = true,
            },
            { key = 'job', label = 'Entreprise concernée (le cas échéant)', type = 'job' },
            { key = 'purpose', label = 'Motif de la demande', type = 'textarea', required = true },
        },
        links = {},
        checklist = { 'Identité vérifiée', 'Document établi' },
    },
    {
        id = 'other',
        label = 'Autre demande',
        icon = 'folder',
        service = 'secretariat',
        delay = 7,
        description = 'Toute autre démarche auprès du gouvernement.',
        fields = {
            { key = 'subject', label = 'Objet', type = 'text', required = true },
            { key = 'details', label = 'Détail de la demande', type = 'textarea', required = true },
        },
        links = {
            { key = 'pieces', label = 'Pièces jointes' },
        },
        checklist = {},
    },
}
