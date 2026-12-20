// Tables du domaine « mcca » (outils du pôle finance). Colonnes FIGÉES (ARCHITECTURE.md §11) :
//   orion_controls, orion_notices, orion_sanctions, orion_licences, orion_competition_sheets,
//   orion_investigations, orion_investigation_members — les autres colonnes sont propres au domaine.
// Toutes les dates sont des timestamps en ms. `legacy_id` = identifiant dans jdev_irs (reprise idempotente).
import { table } from '../schema.js';

// ---- Contrôles / procès-verbaux (financier 'fin' ou hygiène 'hyg') -------------------------
table('orion_controls', `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`kind\` VARCHAR(5) NOT NULL DEFAULT 'fin',
  \`ctrl_type\` VARCHAR(80) NOT NULL DEFAULT '',
  \`result\` VARCHAR(20) NOT NULL,
  \`transmitted\` TINYINT(1) NOT NULL DEFAULT 0,
  \`at\` BIGINT NOT NULL,
  \`agent_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL DEFAULT 0,
  \`data\` LONGTEXT NULL,
  \`next_at\` BIGINT NULL,
  \`investigation_id\` VARCHAR(26) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  json: ['data'], bool: ['transmitted'],
  indexes: ['KEY `job` (`job`, `at`)', 'KEY `at` (`at`)', 'KEY `legacy` (`legacy_id`)'],
});

// ---- Mises en demeure ------------------------------------------------------------------------
table('orion_notices', `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`control_id\` VARCHAR(26) NULL,
  \`motif\` VARCHAR(600) NOT NULL DEFAULT '',
  \`state\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`due_at\` BIGINT NOT NULL,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`closed_by\` VARCHAR(100) NULL,
  \`closed_name\` VARCHAR(150) NULL,
  \`closed_at\` BIGINT NULL,
  \`close_note\` VARCHAR(600) NULL,
  \`sanction_id\` VARCHAR(26) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  indexes: ['KEY `job` (`job`)', 'KEY `state` (`state`, `due_at`)', 'KEY `legacy` (`legacy_id`)'],
});

// ---- Amendes : proposed -> validated (mcca.taxWaive) -> paying -> paid | cancelled ------------
table('orion_sanctions', `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`control_id\` VARCHAR(26) NULL,
  \`notice_id\` VARCHAR(26) NULL,
  \`motif\` VARCHAR(600) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'proposed',
  \`due_at\` BIGINT NULL,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`decided_by\` VARCHAR(100) NULL,
  \`decided_name\` VARCHAR(150) NULL,
  \`decided_at\` BIGINT NULL,
  \`note\` VARCHAR(600) NULL,
  \`paid_name\` VARCHAR(150) NULL,
  \`paid_at\` BIGINT NULL,
  \`paid_how\` VARCHAR(20) NULL,
  \`pay_attempts\` INT NOT NULL DEFAULT 0,
  \`action_id\` VARCHAR(26) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  indexes: ['KEY `job` (`job`, `status`)', 'KEY `status` (`status`, `due_at`)', 'KEY `legacy` (`legacy_id`)'],
});

// ---- Licences de compétition (art. 435) et fiches de compétition ------------------------------
table('orion_licences', `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`holder\` VARCHAR(150) NOT NULL DEFAULT '',
  \`event\` VARCHAR(200) NOT NULL DEFAULT '',
  \`state\` VARCHAR(10) NOT NULL DEFAULT 'active',
  \`issued_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`issued_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`issued_at\` BIGINT NOT NULL,
  \`starts_at\` BIGINT NOT NULL,
  \`ends_at\` BIGINT NOT NULL,
  \`suspended_until\` BIGINT NULL,
  \`withdrawn_at\` BIGINT NULL,
  \`reason\` VARCHAR(600) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  indexes: ['KEY `job` (`job`)', 'KEY `state` (`state`, `ends_at`)', 'KEY `legacy` (`legacy_id`)'],
});

table('orion_competition_sheets', `
  \`licence_id\` VARCHAR(26) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`event_at\` BIGINT NOT NULL,
  \`received_at\` BIGINT NOT NULL,
  \`late\` TINYINT(1) NOT NULL DEFAULT 0,
  \`details\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`sent_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`sent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`legacy_id\` VARCHAR(40) NULL`, {
  bool: ['late'], indexes: ['KEY `licence` (`licence_id`)', 'KEY `job` (`job`)', 'KEY `legacy` (`legacy_id`)'],
});

// ---- Rédaction : documents, versions, modèles personnalisés ------------------------------------
// status : draft -> review -> approved -> signed (verrouillé). public = projetable / transmissible.
table('orion_documents', `
  \`number\` VARCHAR(30) NOT NULL,
  \`template\` VARCHAR(40) NOT NULL DEFAULT 'libre',
  \`category\` VARCHAR(20) NOT NULL DEFAULT 'courrier',
  \`title\` VARCHAR(200) NOT NULL,
  \`html\` LONGTEXT NOT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'draft',
  \`version\` INT NOT NULL DEFAULT 1,
  \`public\` TINYINT(1) NOT NULL DEFAULT 0,
  \`locked\` TINYINT(1) NOT NULL DEFAULT 0,
  \`job\` VARCHAR(60) NULL,
  \`job_label\` VARCHAR(150) NULL,
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(40) NULL,
  \`ref_label\` VARCHAR(200) NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`reviewer_identifier\` VARCHAR(100) NULL,
  \`reviewer_name\` VARCHAR(150) NULL,
  \`review_requested_at\` BIGINT NULL,
  \`reviewed_at\` BIGINT NULL,
  \`review_note\` VARCHAR(1000) NULL,
  \`signed_by\` VARCHAR(100) NULL,
  \`signed_name\` VARCHAR(150) NULL,
  \`signed_grade\` VARCHAR(100) NULL,
  \`signed_at\` BIGINT NULL,
  \`sent_job\` VARCHAR(60) NULL,
  \`sent_at\` BIGINT NULL,
  \`sent_by\` VARCHAR(150) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  bool: ['public', 'locked'],
  indexes: ['KEY `status` (`status`)', 'KEY `author` (`author_identifier`)', 'KEY `ref` (`ref_type`, `ref_id`)', 'KEY `job` (`job`)', 'KEY `sent` (`sent_job`)', 'KEY `legacy` (`legacy_id`)'],
});

table('orion_document_versions', `
  \`document_id\` VARCHAR(26) NOT NULL,
  \`version\` INT NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`html\` LONGTEXT NOT NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`note\` VARCHAR(300) NOT NULL DEFAULT ''`, { indexes: ['KEY `doc` (`document_id`, `version`)'] });

// Modèles modifiés par les responsables (mcca.manage) sans toucher au code : surchargent la config.
table('orion_document_templates', `
  \`tkey\` VARCHAR(40) NOT NULL,
  \`label\` VARCHAR(120) NOT NULL,
  \`category\` VARCHAR(20) NOT NULL DEFAULT 'courrier',
  \`title\` VARCHAR(200) NOT NULL DEFAULT '',
  \`body\` LONGTEXT NOT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`updated_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { bool: ['active'], indexes: ['KEY `tkey` (`tkey`)'] });

// ---- Enquêtes ----------------------------------------------------------------------------------
table('orion_investigations', `
  \`number\` VARCHAR(30) NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`summary\` TEXT NULL,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'open',
  \`target_type\` VARCHAR(10) NULL,
  \`target_id\` VARCHAR(100) NULL,
  \`target_label\` VARCHAR(200) NULL,
  \`lead_identifier\` VARCHAR(100) NOT NULL,
  \`lead_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`confidential\` TINYINT(1) NOT NULL DEFAULT 0,
  \`priority\` VARCHAR(10) NOT NULL DEFAULT 'normal',
  \`outcome\` VARCHAR(1000) NULL,
  \`closed_at\` BIGINT NULL`, {
  bool: ['confidential'], indexes: ['KEY `status` (`status`)', 'KEY `target` (`target_type`, `target_id`)', 'KEY `lead` (`lead_identifier`)'],
});

table('orion_investigation_members', `
  \`investigation_id\` VARCHAR(26) NOT NULL,
  \`identifier\` VARCHAR(100) NOT NULL,
  \`name\` VARCHAR(150) NOT NULL DEFAULT ''`, { indexes: ['KEY `inv` (`investigation_id`)', 'KEY `who` (`identifier`)'] });

// Contenu d'un dossier : kind 'fact' (chronologie), 'piece' (pièce en lien), 'entity' (personne / entreprise liée),
// 'link' (mandat, contrôle, déclaration, document, transaction consultée...).
table('orion_investigation_items', `
  \`investigation_id\` VARCHAR(26) NOT NULL,
  \`kind\` VARCHAR(10) NOT NULL,
  \`title\` VARCHAR(250) NOT NULL,
  \`body\` TEXT NULL,
  \`url\` VARCHAR(500) NULL,
  \`at\` BIGINT NULL,
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(100) NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { indexes: ['KEY `inv` (`investigation_id`, `kind`)'] });

// ---- Notes (libres ou rattachées : company | person | investigation | case | ticket) -------------
table('orion_notes', `
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(100) NULL,
  \`ref_label\` VARCHAR(200) NULL,
  \`body\` TEXT NOT NULL,
  \`visibility\` VARCHAR(10) NOT NULL DEFAULT 'service',
  \`pinned\` TINYINT(1) NOT NULL DEFAULT 0,
  \`field\` TINYINT(1) NOT NULL DEFAULT 0,
  \`author_identifier\` VARCHAR(100) NOT NULL,
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`mentions\` LONGTEXT NULL`, {
  json: ['mentions'], bool: ['pinned', 'field'],
  indexes: ['KEY `ref` (`ref_type`, `ref_id`)', 'KEY `author` (`author_identifier`)', 'KEY `created` (`created_at`)'],
});

// ---- Agenda & tâches ----------------------------------------------------------------------------
table('orion_calendar_events', `
  \`title\` VARCHAR(200) NOT NULL,
  \`kind\` VARCHAR(12) NOT NULL DEFAULT 'other',
  \`starts_at\` BIGINT NOT NULL,
  \`ends_at\` BIGINT NULL,
  \`location\` VARCHAR(200) NOT NULL DEFAULT '',
  \`details\` VARCHAR(2000) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NULL,
  \`job_label\` VARCHAR(150) NULL,
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(40) NULL,
  \`visibility\` VARCHAR(10) NOT NULL DEFAULT 'service',
  \`owner_identifier\` VARCHAR(100) NOT NULL,
  \`owner_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`attendees\` LONGTEXT NULL`, { json: ['attendees'], indexes: ['KEY `starts` (`starts_at`)', 'KEY `owner` (`owner_identifier`)'] });

table('orion_tasks', `
  \`title\` VARCHAR(200) NOT NULL,
  \`details\` VARCHAR(2000) NOT NULL DEFAULT '',
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'todo',
  \`priority\` VARCHAR(10) NOT NULL DEFAULT 'normal',
  \`due_at\` BIGINT NULL,
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(40) NULL,
  \`ref_label\` VARCHAR(200) NULL,
  \`done_at\` BIGINT NULL`, { indexes: ['KEY `assignee` (`assignee_identifier`, `status`)', 'KEY `ref` (`ref_type`, `ref_id`)', 'KEY `due` (`due_at`)'] });

// ---- Budget du gouvernement (périodes bimensuelles) ----------------------------------------------
table('orion_budgets', `
  \`label\` VARCHAR(120) NOT NULL,
  \`start_date\` CHAR(10) NOT NULL,
  \`end_date\` CHAR(10) NOT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`opening\` BIGINT NOT NULL DEFAULT 0,
  \`items\` LONGTEXT NULL,
  \`misc\` LONGTEXT NULL,
  \`updated_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`legacy_id\` VARCHAR(40) NULL`, { json: ['items', 'misc'], indexes: ['KEY `start` (`start_date`)', 'KEY `legacy` (`legacy_id`)'] });
