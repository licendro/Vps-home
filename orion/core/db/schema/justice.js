// Tables du domaine « justice / registre » (déclarées avec table() de ../schema.js).
// Le registre des entreprises lui-même (orion_companies) est déclaré par le socle ; ce domaine en est l'unique rédacteur.
import { table } from '../schema.js';

// Mandats DOJ. Colonnes FIGÉES (ARCHITECTURE.md §11) : number, target_type, target_id, target_label, can_transactions,
// can_freeze, reason, reference, judge_identifier, judge_name, expires_at, revoked, investigation_id.
// Colonnes propres au domaine : hours, request_id, revoked_*, expired_notified, transmitted_at, legacy_id.
table('orion_warrants', `
  \`number\` VARCHAR(30) NOT NULL,
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`can_transactions\` TINYINT(1) NOT NULL DEFAULT 0,
  \`can_freeze\` TINYINT(1) NOT NULL DEFAULT 0,
  \`reason\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`reference\` VARCHAR(60) NOT NULL DEFAULT '',
  \`judge_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`judge_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`expires_at\` BIGINT NOT NULL,
  \`revoked\` TINYINT(1) NOT NULL DEFAULT 0,
  \`investigation_id\` VARCHAR(26) NULL,
  \`hours\` INT NOT NULL DEFAULT 0,
  \`request_id\` VARCHAR(26) NULL,
  \`revoked_at\` BIGINT NULL,
  \`revoked_name\` VARCHAR(150) NULL,
  \`revoke_reason\` VARCHAR(500) NULL,
  \`expired_notified\` TINYINT(1) NOT NULL DEFAULT 0,
  \`transmitted_at\` BIGINT NULL,
  \`doc_mode\` VARCHAR(8) NOT NULL DEFAULT 'none',
  \`doc_url\` VARCHAR(500) NULL,
  \`doc_body\` MEDIUMTEXT NULL,
  \`legacy_id\` INT NULL`, {
  bool: ['can_transactions', 'can_freeze', 'revoked', 'expired_notified'],
  indexes: ['KEY `target` (`target_type`, `target_id`)', 'KEY `expires` (`expires_at`)', 'KEY `investigation` (`investigation_id`)', 'KEY `legacy` (`legacy_id`)'],
});

// Demandes de mandat rédigées par le M.C.C.A, décidées par un juge.
table('orion_warrant_requests', `
  \`number\` VARCHAR(30) NOT NULL,
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`want_transactions\` TINYINT(1) NOT NULL DEFAULT 0,
  \`want_freeze\` TINYINT(1) NOT NULL DEFAULT 0,
  \`hours\` INT NOT NULL DEFAULT 0,
  \`reason\` TEXT NOT NULL,
  \`reference\` VARCHAR(60) NOT NULL DEFAULT '',
  \`investigation_id\` VARCHAR(26) NULL,
  \`agent_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'pending',
  \`judge_identifier\` VARCHAR(100) NULL,
  \`judge_name\` VARCHAR(150) NULL,
  \`decided_at\` BIGINT NULL,
  \`decision\` VARCHAR(1000) NULL,
  \`warrant_id\` VARCHAR(26) NULL,
  \`doc_mode\` VARCHAR(8) NOT NULL DEFAULT 'none',
  \`doc_url\` VARCHAR(500) NULL,
  \`doc_body\` MEDIUMTEXT NULL,
  \`legacy_id\` INT NULL`, {
  bool: ['want_transactions', 'want_freeze'],
  indexes: ['KEY `status` (`status`)', 'KEY `agent` (`agent_identifier`)', 'KEY `legacy` (`legacy_id`)'],
});

// Séquestres. Colonnes FIGÉES : target_type, target_id, target_label, warrant_id, active, total.
// status : 'collecting' (gel en cours) | 'active' | 'releasing' (levée demandée) | 'released'.
table('orion_seizures', `
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`warrant_id\` VARCHAR(26) NOT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`total\` BIGINT NOT NULL DEFAULT 0,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'collecting',
  \`agent_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`last_sweep_at\` BIGINT NULL,
  \`release_reason\` VARCHAR(500) NULL,
  \`released_by\` VARCHAR(150) NULL,
  \`released_at\` BIGINT NULL,
  \`returned\` BIGINT NULL,
  \`legacy_id\` INT NULL`, {
  bool: ['active'],
  indexes: ['KEY `target` (`target_type`, `target_id`, `active`)', 'KEY `warrant` (`warrant_id`)', 'KEY `legacy` (`legacy_id`)'],
});

// Fonds placés sous séquestre (une ligne par prélèvement et par « poche » : banque, compte société, compte FD...).
table('orion_seized_funds', `
  \`seizure_id\` VARCHAR(26) NOT NULL,
  \`source\` VARCHAR(20) NOT NULL,
  \`ref\` VARCHAR(100) NOT NULL DEFAULT '',
  \`label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL DEFAULT 0,
  \`action_id\` VARCHAR(26) NULL,
  \`legacy_id\` INT NULL`, { indexes: ['KEY `seizure` (`seizure_id`)', 'KEY `action` (`action_id`)', 'KEY `legacy` (`legacy_id`)'] });

// Corrections de fiche proposées par un patron, validées par un agent M.C.C.A (mcca.tax).
table('orion_company_proposals', `
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`proposer_identifier\` VARCHAR(100) NOT NULL,
  \`proposer_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`changes\` LONGTEXT NOT NULL,
  \`previous\` LONGTEXT NULL,
  \`message\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'pending',
  \`decided_by\` VARCHAR(100) NULL,
  \`decided_name\` VARCHAR(150) NULL,
  \`decided_at\` BIGINT NULL,
  \`decision\` VARCHAR(1000) NULL`, { json: ['changes', 'previous'], indexes: ['KEY `job` (`job`, `status`)', 'KEY `status` (`status`)'] });

// Annonces lb-phone envoyées aux entreprises (historique).
table('orion_announcements', `
  \`message\` VARCHAR(1200) NOT NULL,
  \`target\` VARCHAR(200) NOT NULL DEFAULT '',
  \`jobs\` LONGTEXT NULL,
  \`companies\` INT NOT NULL DEFAULT 0,
  \`numbers\` INT NOT NULL DEFAULT 0,
  \`sent\` INT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'pending',
  \`action_id\` VARCHAR(26) NULL,
  \`sent_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`sent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`legacy_id\` INT NULL`, { json: ['jobs'], indexes: ['KEY `legacy` (`legacy_id`)', 'KEY `action` (`action_id`)'] });
