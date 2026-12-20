// Tables du domaine « citizen » (déclarées avec table() de ../schema.js).
// Espace citoyen (dossiers), services simplifiés, demandes de subvention, contact entreprise <-> M.C.C.A
// (tickets, créneaux de rendez-vous), publications du gouvernement.
// Colonnes FIGÉES (ARCHITECTURE.md §11) : orion_cases, orion_subsidy_requests, orion_tickets — ne pas renommer.
import { table } from '../schema.js';

// ---------------------------------------------------------------------------
// Dossiers citoyens
// status : 'draft' | 'submitted' | 'review' | 'missing' | 'accepted' | 'refused' | 'closed'
// ---------------------------------------------------------------------------
table('orion_cases', `
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`type\` VARCHAR(40) NOT NULL,
  \`type_label\` VARCHAR(120) NOT NULL DEFAULT '',
  \`service_id\` VARCHAR(40) NOT NULL DEFAULT '',
  \`applicant_identifier\` VARCHAR(100) NOT NULL,
  \`applicant_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`business_job\` VARCHAR(60) NULL,
  \`title\` VARCHAR(200) NOT NULL DEFAULT '',
  \`fields\` LONGTEXT NULL,
  \`links\` LONGTEXT NULL,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'draft',
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`priority\` TINYINT NOT NULL DEFAULT 0,
  \`submitted_at\` BIGINT NULL,
  \`decided_at\` BIGINT NULL,
  \`decision\` VARCHAR(12) NULL,
  \`decision_reason\` TEXT NULL,
  \`decision_letter\` LONGTEXT NULL,
  \`decided_by_name\` VARCHAR(150) NULL,
  \`due_at\` BIGINT NULL,
  \`missing_at\` BIGINT NULL,
  \`missing_items\` LONGTEXT NULL,
  \`checklist\` LONGTEXT NULL,
  \`last_activity_at\` BIGINT NOT NULL DEFAULT 0,
  \`citizen_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`agent_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`closed_at\` BIGINT NULL`, {
  json: ['fields', 'links', 'missing_items', 'checklist'],
  bool: ['citizen_unread', 'agent_unread'],
  indexes: ['KEY `applicant` (`applicant_identifier`, `status`)', 'KEY `queue` (`service_id`, `status`)', 'KEY `number` (`number`)', 'KEY `assignee` (`assignee_identifier`)'],
});

// ---------------------------------------------------------------------------
// Demandes de subvention (circuit : entreprise -> M.C.C.A -> gouverneur -> moteur de versement fiscal)
// status : 'submitted' | 'review' | 'missing' | 'awaiting_gov' | 'approved' | 'refused' | 'active' | 'done'
// ---------------------------------------------------------------------------
table('orion_subsidy_requests', `
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`requester_identifier\` VARCHAR(100) NOT NULL,
  \`requester_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`created_by_mcca\` TINYINT(1) NOT NULL DEFAULT 0,
  \`amount_requested\` BIGINT NOT NULL DEFAULT 0,
  \`amount_proposed\` BIGINT NULL,
  \`weeks\` INT NOT NULL DEFAULT 1,
  \`weeks_requested\` INT NOT NULL DEFAULT 1,
  \`reason\` TEXT NULL,
  \`usage_plan\` TEXT NULL,
  \`links\` LONGTEXT NULL,
  \`status\` VARCHAR(14) NOT NULL DEFAULT 'submitted',
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`opinion\` TEXT NULL,
  \`proposed_by_name\` VARCHAR(150) NULL,
  \`proposed_at\` BIGINT NULL,
  \`missing_note\` TEXT NULL,
  \`gov_identifier\` VARCHAR(100) NULL,
  \`gov_name\` VARCHAR(150) NULL,
  \`gov_reason\` TEXT NULL,
  \`decided_at\` BIGINT NULL,
  \`withdrawn\` TINYINT(1) NOT NULL DEFAULT 0,
  \`subsidy_id\` VARCHAR(26) NULL,
  \`paid_weeks\` INT NOT NULL DEFAULT 0,
  \`paid_total\` BIGINT NOT NULL DEFAULT 0,
  \`paid_log\` LONGTEXT NULL,
  \`last_activity_at\` BIGINT NOT NULL DEFAULT 0,
  \`boss_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`agent_unread\` TINYINT(1) NOT NULL DEFAULT 0`, {
  json: ['links', 'paid_log'],
  bool: ['created_by_mcca', 'withdrawn', 'boss_unread', 'agent_unread'],
  indexes: ['KEY `job` (`job`, `status`)', 'KEY `status` (`status`)', 'KEY `number` (`number`)'],
});

// ---------------------------------------------------------------------------
// Tickets entreprise <-> M.C.C.A
// status : 'open' (attend le M.C.C.A) | 'pending' (attend l'entreprise) | 'closed'
// ---------------------------------------------------------------------------
table('orion_tickets', `
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`subject\` VARCHAR(30) NOT NULL,
  \`title\` VARCHAR(150) NOT NULL DEFAULT '',
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`opened_by_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`opened_by_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`last_message_at\` BIGINT NOT NULL DEFAULT 0,
  \`boss_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`agent_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`closed_at\` BIGINT NULL`, {
  bool: ['boss_unread', 'agent_unread'],
  indexes: ['KEY `job` (`job`, `status`)', 'KEY `status` (`status`, `last_message_at`)'],
});

// ---------------------------------------------------------------------------
// Éléments communs aux dossiers, subventions et tickets (ref_type = 'case' | 'subsidy' | 'ticket')
// ---------------------------------------------------------------------------
// Fil de messages visible par le demandeur ET l'agent. side : 'citizen' | 'agent' | 'system'
table('orion_citizen_messages', `
  \`ref_type\` VARCHAR(12) NOT NULL,
  \`ref_id\` VARCHAR(26) NOT NULL,
  \`side\` VARCHAR(10) NOT NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`body\` TEXT NOT NULL,
  \`links\` LONGTEXT NULL`, { json: ['links'], indexes: ['KEY `ref` (`ref_type`, `ref_id`, `created_at`)'] });

// Chronologie. public = 0 : visible des agents seulement (assignation, priorité...).
table('orion_citizen_events', `
  \`ref_type\` VARCHAR(12) NOT NULL,
  \`ref_id\` VARCHAR(26) NOT NULL,
  \`kind\` VARCHAR(30) NOT NULL,
  \`label\` VARCHAR(300) NOT NULL DEFAULT '',
  \`actor_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`public\` TINYINT(1) NOT NULL DEFAULT 1`, { bool: ['public'], indexes: ['KEY `ref` (`ref_type`, `ref_id`, `created_at`)'] });

// Notes internes : JAMAIS visibles du citoyen ni de l'entreprise.
table('orion_citizen_notes', `
  \`ref_type\` VARCHAR(12) NOT NULL,
  \`ref_id\` VARCHAR(26) NOT NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`body\` TEXT NOT NULL`, { indexes: ['KEY `ref` (`ref_type`, `ref_id`, `created_at`)'] });

// ---------------------------------------------------------------------------
// Créneaux de rendez-vous publiés par les agents ; réservés par un patron.
// status : 'open' | 'booked' | 'cancelled' | 'done'
// ---------------------------------------------------------------------------
table('orion_slots', `
  \`service_id\` VARCHAR(40) NOT NULL DEFAULT '',
  \`agent_identifier\` VARCHAR(100) NOT NULL,
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`starts_at\` BIGINT NOT NULL,
  \`ends_at\` BIGINT NOT NULL,
  \`location\` VARCHAR(150) NOT NULL DEFAULT '',
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`job\` VARCHAR(60) NULL,
  \`job_label\` VARCHAR(100) NULL,
  \`booked_by_identifier\` VARCHAR(100) NULL,
  \`booked_by_name\` VARCHAR(150) NULL,
  \`booked_at\` BIGINT NULL,
  \`subject\` VARCHAR(300) NULL,
  \`ticket_id\` VARCHAR(26) NULL,
  \`cancel_reason\` VARCHAR(300) NULL`, { indexes: ['KEY `when` (`status`, `starts_at`)', 'KEY `agent` (`agent_identifier`, `starts_at`)', 'KEY `job` (`job`)'] });

// ---------------------------------------------------------------------------
// Publications du gouvernement (décrets, annonces, règles) — versionnées par group_id.
// status : 'draft' | 'published' | 'replaced' | 'archived'
// ---------------------------------------------------------------------------
table('orion_publications', `
  \`group_id\` VARCHAR(26) NOT NULL,
  \`version\` INT NOT NULL DEFAULT 1,
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`kind\` VARCHAR(20) NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`summary\` VARCHAR(500) NOT NULL DEFAULT '',
  \`body\` LONGTEXT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'draft',
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`published_at\` BIGINT NULL,
  \`sms\` TINYINT(1) NOT NULL DEFAULT 0`, { bool: ['sms'], indexes: ['KEY `grp` (`group_id`, `version`)', 'KEY `pub` (`status`, `published_at`)'] });
